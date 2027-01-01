// Chromium executable resolver: locates a usable Chrome/Edge binary from
// user-configured path, system install locations, or Puppeteer's managed
// browser cache.
import fs from 'fs';
import path from 'path';
import * as PB from '@puppeteer/browsers';
import {
  downloadChromium,
  findManagedBuild,
  listUsableBuilds,
  removeOldBuilds,
  removeStaleDownloads
} from './chromium-download';
import { logWarn, logError } from './logger';
import type { ChromiumSource } from './diagnostics';

// PUPPETEER_REVISIONS is a named export on the CJS module but not on the default export type.
// Use require() to access it reliably at runtime.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const puppeteerModule: { PUPPETEER_REVISIONS: { chrome: string } } = require('puppeteer-core');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const puppeteerPkg: { version: string } = require('puppeteer-core/package.json');

export type ChromiumResolution =
  | { ok: true; path: string; source: ChromiumSource }
  | { ok: false; reason: ChromiumFailureReason };

// Why resolution failed, surfaced to the export error toast (extension.ts maps
// these to user-facing messages + actions). Determined where the raw error is in
// hand (download/fetch), not flattened to a bare null.
export type ChromiumFailureReason = 'autodownload-disabled' | 'network' | 'download-failed';

const NETWORK_ERROR_CODES = ['ETIMEDOUT', 'ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'ECONNRESET'];

// True when the error looks like a network/proxy failure. code-first (stable,
// locale-independent), message-fallback (for errors that lost their code through
// wrapping). Null-safe.
export function isNetworkError(error: unknown): boolean {
  const code = (error as { code?: unknown } | null | undefined)?.code;
  if (typeof code === 'string' && NETWORK_ERROR_CODES.indexOf(code) !== -1) {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /ETIMEDOUT|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ECONNRESET|getaddrinfo|socket hang up/i.test(message);
}

/** Returns the installed puppeteer-core package version (for diagnostics). */
export function getPuppeteerCoreVersion(): string {
  return typeof puppeteerPkg.version === 'string' ? puppeteerPkg.version : '(unknown)';
}

/** Resolves the Chromium executable path from a user-configured setting. */
export function findChromiumFromUserSetting(executablePath: string): string | null {
  if (!executablePath) {
    return null;
  }

  try {
    fs.accessSync(executablePath);
    return executablePath;
  } catch (error) {
    logWarn('Configured executablePath not found: ' + executablePath);
    return null;
  }
}

/** Finds a system-installed Chromium or Edge executable, or null if none is available. */
export function findChromiumFromSystem(): string | null {
  // Why: if Puppeteer's system detection fails, silently fall through to
  // the manual candidate scan below instead of failing the whole lookup.
  try {
    return PB.computeSystemExecutablePath({
      browser: PB.Browser.CHROME,
      channel: PB.ChromeReleaseChannel.STABLE,
      platform: PB.detectBrowserPlatform()
    });
  } catch (error) {
  }

  const candidates = getEdgeAndChromiumCandidates();
  for (let i = 0; i < candidates.length; i++) {
    try {
      fs.accessSync(candidates[i]);
      return candidates[i];
    } catch (error) {
    }
  }

  return null;
}

/** Returns platform-specific candidate paths for Chromium and Edge installs. */
export function getEdgeAndChromiumCandidates(): string[] {
  if (process.platform === 'win32') {
    return getWindowsCandidates();
  }

  if (process.platform === 'darwin') {
    return [
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    ];
  }

  if (process.platform === 'linux') {
    return [
      '/usr/bin/chromium-browser',
      '/usr/bin/chromium',
      '/usr/bin/microsoft-edge',
      '/usr/bin/microsoft-edge-stable'
    ];
  }

  return [];
}

function getWindowsCandidates(): string[] {
  const prefixes = [
    process.env.LOCALAPPDATA,
    process.env.PROGRAMFILES,
    process.env['PROGRAMFILES(X86)'],
    'C:\\Program Files',
    'C:\\Program Files (x86)'
  ];
  const candidates: string[] = [];

  prefixes.forEach(function (prefix) {
    if (!prefix) {
      return;
    }

    candidates.push(path.win32.join(prefix, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
    candidates.push(path.win32.join(prefix, 'Chromium', 'Application', 'chrome.exe'));
  });

  return candidates;
}

/** Returns the Chrome build id that the bundled puppeteer-core expects. */
export function getExpectedBuildId(): string {
  return puppeteerModule.PUPPETEER_REVISIONS.chrome;
}

const CHROME_FOR_TESTING_LATEST_URL =
  'https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions.json';
const FETCH_TIMEOUT_MS = 10_000;
const BUILD_ID_PATTERN = /^\d+\.\d+\.\d+\.\d+$/;

type JsonFetcher = (url: string) => Promise<unknown>;

const defaultJsonFetcher: JsonFetcher = async function (url) {
  const controller = new AbortController();
  const timeout = setTimeout(function () { controller.abort(); }, FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
};

let jsonFetcher: JsonFetcher = defaultJsonFetcher;
let cachedLatestBuildId: string | null = null;
let cachedLatestFetchFailed: boolean = false;
// Whether the last failed latest-version fetch looked like a network/proxy error.
// Lets resolveChromiumPath report reason 'network' even when the fetch (not the
// download) was the network failure.
let cachedLatestFetchNetworkError: boolean = false;
// The build whose download failed while an older one could be used instead. It is
// not requested again in this session, to avoid a large download on every export.
let failedBuildId: string | null = null;

/** Replaces the JSON fetcher used by fetchLatestStableBuildId; intended for unit tests. */
export function setJsonFetcherForTesting(fetcher: JsonFetcher): void {
  jsonFetcher = fetcher;
}

/** Clears the in-memory state about the latest stable build id; intended for unit tests and module reload. */
export function resetLatestBuildIdCache(): void {
  cachedLatestBuildId = null;
  cachedLatestFetchFailed = false;
  cachedLatestFetchNetworkError = false;
  failedBuildId = null;
  jsonFetcher = defaultJsonFetcher;
}

/** Fetches the latest Chrome Stable build id from Chrome for Testing API. Memoizes per session. */
export async function fetchLatestStableBuildId(): Promise<string | null> {
  if (cachedLatestBuildId) {
    return cachedLatestBuildId;
  }
  if (cachedLatestFetchFailed) {
    return null;
  }

  try {
    const json = await jsonFetcher(CHROME_FOR_TESTING_LATEST_URL);
    const version = extractStableVersion(json);
    if (!version || !BUILD_ID_PATTERN.test(version)) {
      cachedLatestFetchFailed = true;
      cachedLatestFetchNetworkError = false;
      logWarn('Latest Chromium version response had unexpected shape');
      return null;
    }
    cachedLatestBuildId = version;
    return version;
  } catch (error) {
    cachedLatestFetchFailed = true;
    cachedLatestFetchNetworkError = isNetworkError(error);
    const msg = error && (error as Error).message ? (error as Error).message : String(error);
    logWarn('Failed to fetch latest Chromium version: ' + msg);
    return null;
  }
}

function extractStableVersion(json: unknown): string | null {
  if (!json || typeof json !== 'object') {
    return null;
  }
  const channels = (json as { channels?: unknown }).channels;
  if (!channels || typeof channels !== 'object') {
    return null;
  }
  const stable = (channels as { Stable?: unknown }).Stable;
  if (!stable || typeof stable !== 'object') {
    return null;
  }
  const version = (stable as { version?: unknown }).version;
  return typeof version === 'string' ? version : null;
}

/** Downloads the specified Chrome build into cacheDir if not already present, and returns its executable path. */
export async function ensureChromiumDownloaded(
  cacheDir: string,
  buildId: string,
  onProgress?: (downloadedBytes: number, totalBytes: number) => void,
  beforeDownload?: () => void
): Promise<string> {
  // Why: an empty path would make the cleanup below work in the current folder.
  if (!cacheDir) {
    throw new Error('The extension storage folder is not available');
  }
  const platform = PB.detectBrowserPlatform();
  if (!platform) {
    throw new Error('Chromium cannot be downloaded for this platform');
  }

  await removeStaleDownloads(cacheDir);

  const existing = findManagedBuild(cacheDir, platform, buildId);
  if (existing) {
    return existing;
  }

  beforeDownload?.();
  const executablePath = await downloadChromium(cacheDir, platform, buildId, onProgress);
  await removeOldBuilds(cacheDir, platform, buildId);
  return executablePath;
}

/**
 * Sync best-effort check: does the cache directory contain a usable Chrome build?
 * Interrupted downloads, stray files and builds of other platforms do not count.
 */
export function hasAnyCachedChromiumSync(cacheDir: string): boolean {
  return findBestCachedChromium(cacheDir) !== null;
}

/** Returns the executable path of the best Chrome build cached under cacheDir, or null if none. */
export async function findLatestCachedChromium(cacheDir: string): Promise<string | null> {
  return findBestCachedChromium(cacheDir);
}

function findBestCachedChromium(cacheDir: string): string | null {
  const platform = PB.detectBrowserPlatform();
  const builds = cacheDir && platform ? listUsableBuilds(cacheDir, platform) : [];
  return builds.length > 0 ? builds[0].executablePath : null;
}

export interface ResolveChromiumPathOptions {
  autoDownload?: boolean;
  onProgress?: (downloadedBytes: number, totalBytes: number) => void;
  /** Called right before a download starts. Not called when a browser is already there. */
  beforeDownload?: () => void;
}

/** Resolves a usable Chromium path: user setting → system → (auto)download or cached. */
export async function resolveChromiumPath(
  userExecutablePath: string,
  cacheDir: string,
  options?: ResolveChromiumPathOptions
): Promise<ChromiumResolution> {
  const autoDownload = options?.autoDownload !== false;
  const onProgress = options?.onProgress;
  const beforeDownload = options?.beforeDownload;

  // A download failure is 'network' if either this error or the earlier
  // latest-version fetch looked like a network/proxy problem; else 'download-failed'.
  const downloadFailureReason = (error: unknown): ChromiumFailureReason =>
    (isNetworkError(error) || cachedLatestFetchNetworkError) ? 'network' : 'download-failed';

  const userPath = findChromiumFromUserSetting(userExecutablePath);
  if (userPath) {
    return { ok: true, path: userPath, source: 'user-setting' };
  }

  const systemPath = findChromiumFromSystem();
  if (systemPath) {
    return { ok: true, path: systemPath, source: 'system' };
  }

  if (!autoDownload) {
    const cached = await findLatestCachedChromium(cacheDir);
    return cached
      ? { ok: true, path: cached, source: 'cached' }
      : { ok: false, reason: 'autodownload-disabled' };
  }

  const latestBuildId = await fetchLatestStableBuildId();
  if (latestBuildId) {
    if (latestBuildId === failedBuildId) {
      const cached = await findLatestCachedChromium(cacheDir);
      if (cached) {
        return { ok: true, path: cached, source: 'cached' };
      }
    }

    try {
      const latestPath = await ensureChromiumDownloaded(cacheDir, latestBuildId, onProgress, beforeDownload);
      return { ok: true, path: latestPath, source: 'latest' };
    } catch (error) {
      logError('Failed to download latest Chromium: ' + (error && (error as Error).message ? (error as Error).message : error));
      const cached = await findLatestCachedChromium(cacheDir);
      if (cached) {
        failedBuildId = latestBuildId;
        logWarn('Falling back to cached Chromium build');
        return { ok: true, path: cached, source: 'cached' };
      }
      return { ok: false, reason: downloadFailureReason(error) };
    }
  }

  // JSON fetch failed: prefer existing cache, then fall back to bundled puppeteer-core build id.
  const cachedPath = await findLatestCachedChromium(cacheDir);
  if (cachedPath) {
    logWarn('Falling back to cached Chromium build');
    return { ok: true, path: cachedPath, source: 'cached' };
  }

  const fallbackBuildId = getExpectedBuildId();
  logWarn('Falling back to bundled Chromium build: ' + fallbackBuildId);
  try {
    const bundled = await ensureChromiumDownloaded(cacheDir, fallbackBuildId, onProgress, beforeDownload);
    return { ok: true, path: bundled, source: 'bundled-fallback' };
  } catch (error) {
    logError('All Chromium acquisition attempts failed: ' + (error && (error as Error).message ? (error as Error).message : error));
    return { ok: false, reason: downloadFailureReason(error) };
  }
}

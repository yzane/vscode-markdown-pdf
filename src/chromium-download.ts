// Storage of the automatically downloaded Chromium: which builds are usable,
// how a new one is downloaded, and which leftovers are removed.
//
// A build is downloaded to a temporary folder and moved into place only when it
// is complete, so an interrupted download never looks like a usable browser.
//
//   <cacheDir>/chromium/chrome/<platform>-<buildId>/  finished builds
//   <cacheDir>/chromium/.download-XXXXXX/             work in progress
//   <cacheDir>/chrome/<platform>-<buildId>/           written by 2.2.0 and earlier,
//                                                     possibly incomplete; read only
import fs from 'fs';
import path from 'path';
import * as PB from '@puppeteer/browsers';
import { logInfo, logWarn } from './logger';

const MANAGED_FOLDER = 'chromium';
const TEMPORARY_PREFIX = '.download-';
const BUILD_ID_PATTERN = /^\d+\.\d+\.\d+\.\d+$/;
const ARCHIVE_PATTERN = /^(\d+\.\d+\.\d+\.\d+)-chrome-.*\.zip$/;

// Errors seen while another program (a virus scanner, another window) holds the files.
const RETRYABLE_MOVE_ERRORS = ['EPERM', 'EACCES', 'EBUSY', 'EEXIST', 'ENOTEMPTY'];
const MOVE_ATTEMPTS = 20;
const MOVE_RETRY_DELAY_MS = 500;

const TRANSFER_STALL_MS = 60 * 1000;
const OTHER_STALL_MS = 10 * 60 * 1000;
const LEFTOVER_AGE_MS = 24 * 60 * 60 * 1000;

export type DownloadProgress = (downloadedBytes: number, totalBytes: number) => void;

export interface CachedBuild {
  buildId: string;
  executablePath: string;
}

interface ActiveDownload {
  promise: Promise<string>;
  isStalled(): boolean;
}

const activeDownloads = new Map<string, ActiveDownload>();

/** Compares two version strings of the form "MAJOR.MINOR.BUILD.PATCH"; returns negative/zero/positive like Array.sort. */
export function compareBuildIds(a: string, b: string): number {
  const partsA = a.split('.').map(function (s) { return parseInt(s, 10) || 0; });
  const partsB = b.split('.').map(function (s) { return parseInt(s, 10) || 0; });
  const len = Math.max(partsA.length, partsB.length);
  for (let i = 0; i < len; i++) {
    const diff = (partsA[i] || 0) - (partsB[i] || 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
}

/** Returns the usable builds, best first: the new location (newest first), then the old one (newest first). */
export function listUsableBuilds(cacheDir: string, platform: PB.BrowserPlatform): CachedBuild[] {
  const archives = listArchives(cacheDir).map(function (archive) { return archive.buildId; });
  const managed = listExecutables(managedRootOf(cacheDir), platform);
  // Why: in the old location a remaining archive means the extraction never finished.
  const old = listExecutables(cacheDir, platform).filter(function (build) {
    return archives.indexOf(build.buildId) === -1;
  });
  return [...managed, ...old];
}

/** Returns the executable of a finished build in the new location, or null. */
export function findManagedBuild(cacheDir: string, platform: PB.BrowserPlatform, buildId: string): string | null {
  return findExecutable(managedRootOf(cacheDir), platform, buildId);
}

/** Downloads a build into the new location and returns its executable. Joins a running download of the same build. */
export function downloadChromium(
  cacheDir: string,
  platform: PB.BrowserPlatform,
  buildId: string,
  onProgress?: DownloadProgress
): Promise<string> {
  const key = cacheDir + '\n' + buildId;
  const running = activeDownloads.get(key);
  if (running && !running.isStalled()) {
    return running.promise;
  }

  let lastProgressAt = Date.now();
  let transferring = false;
  const trackProgress: DownloadProgress = function (downloadedBytes, totalBytes) {
    lastProgressAt = Date.now();
    transferring = downloadedBytes > 0 && downloadedBytes < totalBytes;
    onProgress?.(downloadedBytes, totalBytes);
  };

  const active: ActiveDownload = {
    promise: downloadAndMove(cacheDir, platform, buildId, trackProgress).finally(function () {
      if (activeDownloads.get(key) === active) {
        activeDownloads.delete(key);
      }
    }),
    isStalled: function () {
      return Date.now() - lastProgressAt > (transferring ? TRANSFER_STALL_MS : OTHER_STALL_MS);
    }
  };
  activeDownloads.set(key, active);
  return active.promise;
}

/** Removes the builds that keepBuildId replaces. Logs failures without throwing. */
export async function removeOldBuilds(
  cacheDir: string,
  platform: PB.BrowserPlatform,
  keepBuildId: string,
  now: number = Date.now()
): Promise<void> {
  const managedRoot = managedRootOf(cacheDir);
  // Why: a newer build may belong to another window that learned about it first.
  const replaced = listBuildIds(managedRoot, platform).filter(function (buildId) {
    return compareBuildIds(buildId, keepBuildId) < 0;
  });
  const folders = [
    ...replaced.map(function (buildId) { return buildFolder(managedRoot, platform, buildId); }),
    ...listBuildIds(cacheDir, platform).map(function (buildId) { return buildFolder(cacheDir, platform, buildId); })
  ];
  for (const folder of folders) {
    await removeFolderIfUnused(managedRoot, folder);
  }

  for (const archive of listArchives(cacheDir)) {
    // Why: the archive marks its build as incomplete, so it must not go first.
    if (!fs.existsSync(buildFolder(cacheDir, platform, archive.buildId))) {
      await removeIfOlderThanADay(archive.file, now);
    }
  }
}

/** Removes temporary folders left behind by interrupted downloads. Logs failures without throwing. */
export async function removeStaleDownloads(cacheDir: string, now: number = Date.now()): Promise<void> {
  const managedRoot = managedRootOf(cacheDir);
  for (const entry of readFolder(managedRoot)) {
    if (entry.isDirectory() && entry.name.startsWith(TEMPORARY_PREFIX)) {
      await removeIfOlderThanADay(path.join(managedRoot, entry.name), now);
    }
  }
}

async function downloadAndMove(
  cacheDir: string,
  platform: PB.BrowserPlatform,
  buildId: string,
  onProgress: DownloadProgress
): Promise<string> {
  // Why: an empty cacheDir must fail here, before the relative paths below
  // would point into the current working directory.
  fs.mkdirSync(cacheDir, { recursive: true });
  const managedRoot = managedRootOf(cacheDir);
  fs.mkdirSync(path.join(managedRoot, PB.Browser.CHROME), { recursive: true });

  const temporaryFolder = await fs.promises.mkdtemp(path.join(managedRoot, TEMPORARY_PREFIX));
  try {
    await PB.install({
      browser: PB.Browser.CHROME,
      buildId: buildId,
      cacheDir: temporaryFolder,
      platform: platform,
      downloadProgressCallback: onProgress
    });
    if (!findExecutable(temporaryFolder, platform, buildId)) {
      throw new Error('The downloaded browser is incomplete: its executable is missing');
    }
    return await moveIntoPlace(cacheDir, platform, buildId, temporaryFolder);
  } finally {
    await removePath(temporaryFolder);
  }
}

async function moveIntoPlace(
  cacheDir: string,
  platform: PB.BrowserPlatform,
  buildId: string,
  temporaryFolder: string
): Promise<string> {
  const managedRoot = managedRootOf(cacheDir);
  const source = buildFolder(temporaryFolder, platform, buildId);
  const target = buildFolder(managedRoot, platform, buildId);

  for (let attempt = 1; ; attempt++) {
    // Why: look at the folder before the executable. Builds are moved in whole, so
    // a folder that was already there without an executable is broken, while one that
    // appears in between is another window's finished build and must not be moved.
    const occupied = fs.existsSync(target);
    const finished = findManagedBuild(cacheDir, platform, buildId);
    if (finished) {
      return finished;
    }

    try {
      if (occupied) {
        await moveAside(target, path.join(temporaryFolder, 'replaced-' + attempt));
      }
      await fs.promises.rename(source, target);
      return executableOf(managedRoot, platform, buildId);
    } catch (error) {
      if (attempt >= MOVE_ATTEMPTS || !isRetryableMoveError(error)) {
        throw error;
      }
      await new Promise(function (resolve) { setTimeout(resolve, MOVE_RETRY_DELAY_MS); });
    }
  }
}

async function moveAside(folder: string, destination: string): Promise<void> {
  try {
    await fs.promises.rename(folder, destination);
  } catch (error) {
    // Why: another window that repairs the same build may have moved it already.
    if (errorCodeOf(error) !== 'ENOENT') {
      throw error;
    }
  }
}

function isRetryableMoveError(error: unknown): boolean {
  const code = errorCodeOf(error);
  return typeof code === 'string' && RETRYABLE_MOVE_ERRORS.indexOf(code) !== -1;
}

// Why: deleting the folder of a running Chrome on Windows removes everything but
// the locked files and leaves a broken build. Renaming it first either moves the
// whole folder out of the way or fails without touching it.
async function removeFolderIfUnused(managedRoot: string, folder: string): Promise<void> {
  let temporaryFolder: string | null = null;
  try {
    await fs.promises.mkdir(managedRoot, { recursive: true });
    temporaryFolder = await fs.promises.mkdtemp(path.join(managedRoot, TEMPORARY_PREFIX));
    await fs.promises.rename(folder, path.join(temporaryFolder, path.basename(folder)));
    logInfo('Removed old Chromium: ' + path.basename(folder));
  } catch (error) {
    // Why: exports that shared a download clean up at the same time.
    if (errorCodeOf(error) !== 'ENOENT') {
      logWarn('Failed to remove old Chromium: ' + messageOf(error));
    }
  }
  if (temporaryFolder) {
    await removePath(temporaryFolder);
  }
}

async function removeIfOlderThanADay(target: string, now: number): Promise<void> {
  try {
    const stats = await fs.promises.stat(target);
    if (now - stats.mtimeMs < LEFTOVER_AGE_MS) {
      return;
    }
  } catch (error) {
    if (errorCodeOf(error) !== 'ENOENT') {
      logWarn('Failed to check a leftover of a browser download: ' + messageOf(error));
    }
    return;
  }
  await removePath(target);
}

async function removePath(target: string): Promise<void> {
  try {
    await fs.promises.rm(target, { recursive: true, force: true, maxRetries: 3 });
  } catch (error) {
    logWarn('Failed to remove ' + target + ': ' + messageOf(error));
  }
}

function managedRootOf(cacheDir: string): string {
  return path.join(cacheDir, MANAGED_FOLDER);
}

function buildFolder(root: string, platform: PB.BrowserPlatform, buildId: string): string {
  return path.join(root, PB.Browser.CHROME, platform + '-' + buildId);
}

function executableOf(root: string, platform: PB.BrowserPlatform, buildId: string): string {
  return PB.computeExecutablePath({
    browser: PB.Browser.CHROME,
    buildId: buildId,
    cacheDir: root,
    platform: platform
  });
}

function findExecutable(root: string, platform: PB.BrowserPlatform, buildId: string): string | null {
  try {
    const executablePath = executableOf(root, platform, buildId);
    return fs.existsSync(executablePath) ? executablePath : null;
  } catch (error) {
    // Why: computeExecutablePath throws for a platform that has no Chrome build.
    logWarn('Failed to locate a downloaded browser: ' + messageOf(error));
    return null;
  }
}

function listExecutables(root: string, platform: PB.BrowserPlatform): CachedBuild[] {
  return listBuildIds(root, platform)
    .sort(function (a, b) { return compareBuildIds(b, a); })
    .flatMap(function (buildId) {
      const executablePath = findExecutable(root, platform, buildId);
      return executablePath ? [{ buildId: buildId, executablePath: executablePath }] : [];
    });
}

function listBuildIds(root: string, platform: PB.BrowserPlatform): string[] {
  const prefix = platform + '-';
  return readFolder(path.join(root, PB.Browser.CHROME))
    .filter(function (entry) { return entry.isDirectory() && entry.name.startsWith(prefix); })
    .map(function (entry) { return entry.name.slice(prefix.length); })
    .filter(function (buildId) { return BUILD_ID_PATTERN.test(buildId); });
}

// Archives are left only in the old location; new ones go to a temporary folder.
function listArchives(cacheDir: string): { buildId: string; file: string }[] {
  const folder = path.join(cacheDir, PB.Browser.CHROME);
  return readFolder(folder).flatMap(function (entry) {
    const match = ARCHIVE_PATTERN.exec(entry.name);
    return match && entry.isFile() ? [{ buildId: match[1], file: path.join(folder, entry.name) }] : [];
  });
}

function readFolder(folder: string): fs.Dirent[] {
  try {
    return fs.readdirSync(folder, { withFileTypes: true });
  } catch (error) {
    // Why: the folder does not exist until the first download.
    if (errorCodeOf(error) !== 'ENOENT') {
      logWarn('Failed to read ' + folder + ': ' + messageOf(error));
    }
    return [];
  }
}

function errorCodeOf(error: unknown): unknown {
  return (error as { code?: unknown } | null | undefined)?.code;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

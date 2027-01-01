import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { PB, executableIn, replaceInPB, writeFile } from './helpers/browser-cache';
import type { InstallOptions } from './helpers/browser-cache';
import * as chromiumResolver from '../../src/chromium-resolver';

const LATEST = '131.0.6778.85';
const OLDER = '130.0.6723.91';

describe('chromium-resolver', function () {
  let tmpDir: string;
  let existingExecutablePath: string;
  let missingExecutablePath: string;
  let cacheDir: string;
  let managedRoot: string;
  let installCalls: InstallOptions[];
  let restores: (() => void)[];

  before(function () {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-chromium-resolver-'));
    existingExecutablePath = path.join(tmpDir, 'chromium');
    fs.writeFileSync(existingExecutablePath, '#!/bin/sh\nexit 0\n', 'utf-8');
    missingExecutablePath = path.join(tmpDir, 'missing-chromium');
  });

  after(function () {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  beforeEach(function () {
    cacheDir = fs.mkdtempSync(path.join(tmpDir, 'cache-'));
    managedRoot = path.join(cacheDir, 'chromium');
    installCalls = [];
    restores = [];
    stub('detectBrowserPlatform', function () { return PB.BrowserPlatform.LINUX; });
    stubInstall(async function (options) {
      writeFile(executableIn(options.cacheDir, options.buildId), 'new');
    });
  });

  afterEach(function () {
    restores.reverse().forEach(function (restore) { restore(); });
  });

  function stub(name: keyof typeof PB, value: unknown): void {
    restores.push(replaceInPB(name, value));
  }

  function stubInstall(install: (options: InstallOptions) => Promise<void>): void {
    stub('install', async function (options: InstallOptions) {
      installCalls.push(options);
      await install(options);
    });
  }

  function installedBuildIds(): string[] {
    return installCalls.map(function (options) { return options.buildId; });
  }

  describe('findChromiumFromUserSetting', function () {
    it('should return the path when it exists', function () {
      assert.strictEqual(chromiumResolver.findChromiumFromUserSetting(existingExecutablePath), existingExecutablePath);
    });

    it('should return null when path does not exist', function () {
      assert.strictEqual(chromiumResolver.findChromiumFromUserSetting(missingExecutablePath), null);
    });

    it('should return null for empty string', function () {
      assert.strictEqual(chromiumResolver.findChromiumFromUserSetting(''), null);
    });
  });

  describe('findChromiumFromSystem', function () {
    it('should return a string or null', function () {
      const result = chromiumResolver.findChromiumFromSystem();
      assert.ok(typeof result === 'string' || result === null);
    });
  });

  describe('getExpectedBuildId', function () {
    it('should return a non-empty build id string', function () {
      const buildId = chromiumResolver.getExpectedBuildId();
      assert.strictEqual(typeof buildId, 'string');
      assert.match(buildId, /^\d+\.\d+\.\d+\.\d+$/);
    });
  });

  describe('findLatestCachedChromium', function () {
    it('should return the first usable build, the new location before the old one', async function () {
      writeFile(executableIn(cacheDir, LATEST), 'x');
      writeFile(executableIn(managedRoot, '129.0.6668.100'), 'x');
      const newest = writeFile(executableIn(managedRoot, OLDER), 'x');
      assert.strictEqual(await chromiumResolver.findLatestCachedChromium(cacheDir), newest);
    });

    it('should return null when only an incomplete build exists', async function () {
      fs.mkdirSync(path.join(cacheDir, 'chrome', 'linux-' + OLDER), { recursive: true });
      assert.strictEqual(await chromiumResolver.findLatestCachedChromium(cacheDir), null);
    });

    it('should return null when the cache directory does not exist', async function () {
      assert.strictEqual(await chromiumResolver.findLatestCachedChromium(path.join(cacheDir, 'missing')), null);
    });

    it('should return null on a platform that has no Chrome build', async function () {
      writeFile(executableIn(managedRoot, OLDER), 'x');
      stub('detectBrowserPlatform', function () { return undefined; });
      assert.strictEqual(await chromiumResolver.findLatestCachedChromium(cacheDir), null);
    });
  });

  describe('hasAnyCachedChromiumSync', function () {
    it('should return false when cache dir does not exist', function () {
      assert.strictEqual(chromiumResolver.hasAnyCachedChromiumSync(path.join(cacheDir, 'does-not-exist')), false);
    });

    it('should return false when <cacheDir>/chrome exists but is empty', function () {
      fs.mkdirSync(path.join(cacheDir, 'chrome'), { recursive: true });
      assert.strictEqual(chromiumResolver.hasAnyCachedChromiumSync(cacheDir), false);
    });

    it('should return false when <cacheDir>/chrome contains only a dotfile', function () {
      writeFile(path.join(cacheDir, 'chrome', '.DS_Store'), '');
      assert.strictEqual(chromiumResolver.hasAnyCachedChromiumSync(cacheDir), false);
    });

    it('should return false when the folder of a build is empty', function () {
      fs.mkdirSync(path.join(cacheDir, 'chrome', 'linux-130.0.6723.116'), { recursive: true });
      assert.strictEqual(chromiumResolver.hasAnyCachedChromiumSync(cacheDir), false);
    });

    it('should return true when the old location has an executable', function () {
      writeFile(executableIn(cacheDir, OLDER), 'x');
      assert.strictEqual(chromiumResolver.hasAnyCachedChromiumSync(cacheDir), true);
    });

    it('should return true when the new location has an executable', function () {
      writeFile(executableIn(managedRoot, OLDER), 'x');
      assert.strictEqual(chromiumResolver.hasAnyCachedChromiumSync(cacheDir), true);
    });
  });

  describe('fetchLatestStableBuildId', function () {
    afterEach(function () {
      chromiumResolver.resetLatestBuildIdCache();
    });

    it('should return the version from channels.Stable.version', async function () {
      let calls = 0;
      chromiumResolver.setJsonFetcherForTesting(async function () {
        calls++;
        return { channels: { Stable: { version: '131.0.6778.85' } } };
      });

      const result = await chromiumResolver.fetchLatestStableBuildId();
      assert.strictEqual(result, '131.0.6778.85');
      assert.strictEqual(calls, 1);
    });

    it('should memoize successful results across calls in the same session', async function () {
      let calls = 0;
      chromiumResolver.setJsonFetcherForTesting(async function () {
        calls++;
        return { channels: { Stable: { version: '131.0.6778.85' } } };
      });

      const a = await chromiumResolver.fetchLatestStableBuildId();
      const b = await chromiumResolver.fetchLatestStableBuildId();
      assert.strictEqual(a, '131.0.6778.85');
      assert.strictEqual(b, '131.0.6778.85');
      assert.strictEqual(calls, 1);
    });

    it('should return null on network error and not retry within the same session', async function () {
      let calls = 0;
      chromiumResolver.setJsonFetcherForTesting(async function () {
        calls++;
        throw new Error('ECONNREFUSED');
      });

      const a = await chromiumResolver.fetchLatestStableBuildId();
      const b = await chromiumResolver.fetchLatestStableBuildId();
      assert.strictEqual(a, null);
      assert.strictEqual(b, null);
      assert.strictEqual(calls, 1);
    });

    it('should return null on schema mismatch', async function () {
      chromiumResolver.setJsonFetcherForTesting(async function () {
        return { unexpected: 'shape' };
      });
      assert.strictEqual(await chromiumResolver.fetchLatestStableBuildId(), null);
    });

    it('should return null on malformed version string', async function () {
      chromiumResolver.setJsonFetcherForTesting(async function () {
        return { channels: { Stable: { version: 'not-a-version' } } };
      });
      assert.strictEqual(await chromiumResolver.fetchLatestStableBuildId(), null);
    });

    it('should fetch again after resetLatestBuildIdCache()', async function () {
      let calls = 0;
      chromiumResolver.setJsonFetcherForTesting(async function () {
        calls++;
        return { channels: { Stable: { version: '131.0.6778.85' } } };
      });

      await chromiumResolver.fetchLatestStableBuildId();
      chromiumResolver.resetLatestBuildIdCache();
      // After reset, fetcher returns to default, so re-install our test fetcher
      chromiumResolver.setJsonFetcherForTesting(async function () {
        calls++;
        return { channels: { Stable: { version: '131.0.6778.85' } } };
      });
      await chromiumResolver.fetchLatestStableBuildId();
      assert.strictEqual(calls, 2);
    });
  });

  describe('ensureChromiumDownloaded', function () {
    it('should call PB.install with the given buildId', async function () {
      const result = await chromiumResolver.ensureChromiumDownloaded(cacheDir, LATEST);
      assert.strictEqual(result, executableIn(managedRoot, LATEST));
      assert.strictEqual(fs.readFileSync(result, 'utf-8'), 'new');
      assert.deepStrictEqual(installedBuildIds(), [LATEST]);
    });

    it('should not download a build that the new location already has', async function () {
      const existing = writeFile(executableIn(managedRoot, LATEST), 'x');
      assert.strictEqual(await chromiumResolver.ensureChromiumDownloaded(cacheDir, LATEST), existing);
      assert.deepStrictEqual(installedBuildIds(), []);
    });

    it('should download again and remove the build of the old location', async function () {
      writeFile(executableIn(cacheDir, LATEST), 'old');
      const result = await chromiumResolver.ensureChromiumDownloaded(cacheDir, LATEST);
      assert.strictEqual(fs.readFileSync(result, 'utf-8'), 'new');
      assert.deepStrictEqual(installedBuildIds(), [LATEST]);
      assert.ok(!fs.existsSync(path.join(cacheDir, 'chrome', 'linux-' + LATEST)));
    });

    it('should remove the leftover of an interrupted download', async function () {
      const stale = path.join(managedRoot, '.download-abc123');
      writeFile(path.join(stale, 'chrome', 'partial.zip'), 'x');
      const longAgo = new Date(Date.now() - 25 * 60 * 60 * 1000);
      fs.utimesSync(stale, longAgo, longAgo);
      writeFile(executableIn(managedRoot, LATEST), 'x');

      await chromiumResolver.ensureChromiumDownloaded(cacheDir, LATEST);

      assert.ok(!fs.existsSync(stale));
    });

    it('should fail without touching the working folder when cacheDir is empty', async function () {
      const stale = path.join(cacheDir, 'chromium', '.download-abc123');
      fs.mkdirSync(stale, { recursive: true });
      const longAgo = new Date(Date.now() - 25 * 60 * 60 * 1000);
      fs.utimesSync(stale, longAgo, longAgo);
      writeFile(executableIn(managedRoot, LATEST), 'x');
      const workingFolder = process.cwd();
      process.chdir(cacheDir);
      try {
        await assert.rejects(chromiumResolver.ensureChromiumDownloaded('', LATEST), /storage folder is not available/);
        assert.strictEqual(await chromiumResolver.findLatestCachedChromium(''), null);
      } finally {
        process.chdir(workingFolder);
      }
      assert.ok(fs.existsSync(stale));
      assert.deepStrictEqual(installedBuildIds(), []);
    });

    it('should fail on a platform that has no Chrome build', async function () {
      stub('detectBrowserPlatform', function () { return undefined; });
      await assert.rejects(
        chromiumResolver.ensureChromiumDownloaded(cacheDir, LATEST),
        /Chromium cannot be downloaded for this platform/
      );
      assert.deepStrictEqual(installedBuildIds(), []);
    });
  });

  describe('resolveChromiumPath', function () {
    let originalPlatform: PropertyDescriptor | undefined;

    before(function () {
      // Force getEdgeAndChromiumCandidates() to return [] so the system-detection
      // fallback never accidentally hits a real binary on the dev machine.
      originalPlatform = Object.getOwnPropertyDescriptor(process, 'platform');
      Object.defineProperty(process, 'platform', { configurable: true, value: 'aix' });
    });

    after(function () {
      if (originalPlatform) {
        Object.defineProperty(process, 'platform', originalPlatform);
      }
    });

    beforeEach(function () {
      stub('computeSystemExecutablePath', function () { throw new Error('not found'); });
      latestIs(LATEST);
    });

    afterEach(function () {
      chromiumResolver.resetLatestBuildIdCache();
    });

    function latestIs(version: string): void {
      chromiumResolver.setJsonFetcherForTesting(async function () {
        return { channels: { Stable: { version: version } } };
      });
    }

    function latestIsUnknown(): void {
      chromiumResolver.setJsonFetcherForTesting(async function () {
        throw new Error('ECONNREFUSED');
      });
    }

    function installFailsWith(message: string): void {
      stubInstall(async function () { throw new Error(message); });
    }

    function resolve(autoDownload: boolean) {
      return chromiumResolver.resolveChromiumPath('', cacheDir, { autoDownload: autoDownload });
    }

    it('should return user setting path immediately when valid', async function () {
      const result = await chromiumResolver.resolveChromiumPath(existingExecutablePath, cacheDir, { autoDownload: true });
      assert.deepStrictEqual(result, { ok: true, path: existingExecutablePath, source: 'user-setting' });
      assert.deepStrictEqual(installedBuildIds(), []);
    });

    it('should download latest build id when autoDownload=true and cache misses', async function () {
      assert.deepStrictEqual(await resolve(true), {
        ok: true, path: executableIn(managedRoot, LATEST), source: 'latest'
      });
      assert.deepStrictEqual(installedBuildIds(), [LATEST]);
    });

    it('should call beforeDownload once, before the download starts', async function () {
      const events: string[] = [];
      stubInstall(async function () { events.push('install'); throw new Error('stopped'); });
      await chromiumResolver.resolveChromiumPath('', cacheDir, {
        autoDownload: true,
        beforeDownload: function () { events.push('beforeDownload'); },
      });
      assert.deepStrictEqual(events, ['beforeDownload', 'install']);
    });

    it('should not call beforeDownload when no download is needed', async function () {
      await resolve(true);
      let called = false;
      const beforeDownload = function () { called = true; };
      await chromiumResolver.resolveChromiumPath('', cacheDir, { autoDownload: true, beforeDownload });
      await chromiumResolver.resolveChromiumPath(existingExecutablePath, cacheDir, { autoDownload: true, beforeDownload });
      assert.strictEqual(called, false);
    });

    it('should download again when the last download was interrupted', async function () {
      fs.mkdirSync(path.join(cacheDir, 'chrome', 'linux-' + LATEST), { recursive: true });
      assert.deepStrictEqual(await resolve(true), {
        ok: true, path: executableIn(managedRoot, LATEST), source: 'latest'
      });
    });

    it('should return cached path when autoDownload=true and JSON fetch fails but cache has builds', async function () {
      const cached = writeFile(executableIn(managedRoot, OLDER), 'x');
      latestIsUnknown();
      assert.deepStrictEqual(await resolve(true), { ok: true, path: cached, source: 'cached' });
      assert.deepStrictEqual(installedBuildIds(), []);
    });

    it('should fall back to bundled puppeteer-core build when JSON fetch fails and cache is empty', async function () {
      const bundled = chromiumResolver.getExpectedBuildId();
      latestIsUnknown();
      assert.deepStrictEqual(await resolve(true), {
        ok: true, path: executableIn(managedRoot, bundled), source: 'bundled-fallback'
      });
      assert.deepStrictEqual(installedBuildIds(), [bundled]);
    });

    it('should return cached path when autoDownload=false and cache has builds', async function () {
      const cached = writeFile(executableIn(cacheDir, OLDER), 'x');
      let fetchCalled = false;
      chromiumResolver.setJsonFetcherForTesting(async function () {
        fetchCalled = true;
        return { channels: { Stable: { version: LATEST } } };
      });
      assert.deepStrictEqual(await resolve(false), { ok: true, path: cached, source: 'cached' });
      assert.deepStrictEqual(installedBuildIds(), []);
      assert.strictEqual(fetchCalled, false);
    });

    it('should fail when autoDownload=false and nothing is available', async function () {
      assert.deepStrictEqual(await resolve(false), { ok: false, reason: 'autodownload-disabled' });
      assert.deepStrictEqual(installedBuildIds(), []);
    });

    it('should not use an incomplete build when autoDownload=false', async function () {
      fs.mkdirSync(path.join(cacheDir, 'chrome', 'linux-' + OLDER), { recursive: true });
      assert.deepStrictEqual(await resolve(false), { ok: false, reason: 'autodownload-disabled' });
      assert.deepStrictEqual(installedBuildIds(), []);
    });

    it('should use an older build when the download fails, without trying again', async function () {
      const cached = writeFile(executableIn(managedRoot, OLDER), 'x');
      installFailsWith('unexpected install failure');
      const expected = { ok: true, path: cached, source: 'cached' };
      assert.deepStrictEqual(await resolve(true), expected);
      assert.deepStrictEqual(await resolve(true), expected);
      assert.deepStrictEqual(installedBuildIds(), [LATEST]);
    });

    it('should use a build of the old location when the download fails', async function () {
      const cached = writeFile(executableIn(cacheDir, OLDER), 'x');
      installFailsWith('unexpected install failure');
      assert.deepStrictEqual(await resolve(true), { ok: true, path: cached, source: 'cached' });
    });

    it('should try the download again when the older build is gone', async function () {
      const cached = writeFile(executableIn(managedRoot, OLDER), 'x');
      installFailsWith('unexpected install failure');
      await resolve(true);
      fs.rmSync(cached);
      assert.deepStrictEqual(await resolve(true), { ok: false, reason: 'download-failed' });
      assert.deepStrictEqual(installedBuildIds(), [LATEST, LATEST]);
    });

    it('should return reason "network" when the latest download fails with a network error', async function () {
      installFailsWith('connect ETIMEDOUT 1.2.3.4:443');
      assert.deepStrictEqual(await resolve(true), { ok: false, reason: 'network' });
    });

    it('should return reason "download-failed" for a non-network download error, and try again next time', async function () {
      installFailsWith('unexpected install failure');
      assert.deepStrictEqual(await resolve(true), { ok: false, reason: 'download-failed' });
      assert.deepStrictEqual(await resolve(true), { ok: false, reason: 'download-failed' });
      assert.deepStrictEqual(installedBuildIds(), [LATEST, LATEST]);
    });

    it('should propagate a JSON-fetch network failure to reason "network" even if the bundled download fails non-network', async function () {
      installFailsWith('unexpected install failure');
      latestIsUnknown();
      assert.deepStrictEqual(await resolve(true), { ok: false, reason: 'network' });
    });
  });

  describe('isNetworkError', function () {
    it('returns true for network error codes', function () {
      for (const code of ['ETIMEDOUT', 'ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'ECONNRESET']) {
        const e = new Error('x');
        (e as NodeJS.ErrnoException).code = code;
        assert.strictEqual(chromiumResolver.isNetworkError(e), true);
      }
    });
    it('returns true via message token', function () {
      assert.strictEqual(chromiumResolver.isNetworkError(new Error('connect ETIMEDOUT 1.2.3.4:443')), true);
      assert.strictEqual(chromiumResolver.isNetworkError(new Error('getaddrinfo ENOTFOUND example.com')), true);
    });
    it('returns false for non-network errors', function () {
      const e = new Error('disk full');
      (e as NodeJS.ErrnoException).code = 'ENOSPC';
      assert.strictEqual(chromiumResolver.isNetworkError(e), false);
      assert.strictEqual(chromiumResolver.isNetworkError(new Error('totally unrelated')), false);
    });
    it('returns false for non-Error values', function () {
      assert.strictEqual(chromiumResolver.isNetworkError(null), false);
      assert.strictEqual(chromiumResolver.isNetworkError('a string'), false);
    });
  });
});

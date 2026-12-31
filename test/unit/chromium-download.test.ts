import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
// Use require() to get a mutable CJS object for monkey-patching in tests
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PB: typeof import('@puppeteer/browsers') = require('@puppeteer/browsers');
import {
  downloadChromium,
  findManagedBuild,
  listUsableBuilds,
  removeOldBuilds,
  removeStaleDownloads
} from '../../src/chromium-download';

const LINUX = PB.BrowserPlatform.LINUX;
const BUILD = '131.0.6778.85';
const HOUR_MS = 60 * 60 * 1000;

type InstallOptions = Parameters<typeof PB.install>[0];

function executableIn(root: string, buildId: string, platform = LINUX): string {
  return PB.computeExecutablePath({ browser: PB.Browser.CHROME, buildId, cacheDir: root, platform });
}

function writeFile(file: string, content: string): string {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
}

function setAge(target: string, hours: number): void {
  const time = new Date(Date.now() - hours * HOUR_MS);
  fs.utimesSync(target, time, time);
}

describe('chromium-download', function () {
  const originalInstall = PB.install;
  const originalRename = fs.promises.rename;
  const originalNow = Date.now;
  let cacheDir: string;
  let managedRoot: string;
  let installCalls: InstallOptions[];

  beforeEach(function () {
    cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-chromium-download-'));
    managedRoot = path.join(cacheDir, 'chromium');
    installCalls = [];
    stubInstall(async function () { /* finishes at once */ });
  });

  afterEach(function () {
    Object.defineProperty(PB, 'install', { value: originalInstall, configurable: true, writable: true });
    fs.promises.rename = originalRename;
    Date.now = originalNow;
    fs.rmSync(cacheDir, { recursive: true, force: true });
  });

  // Replaces PB.install with a fake that writes the executable into the given
  // cacheDir, after running `during` (which may block, throw or add files).
  function stubInstall(during: (options: InstallOptions, call: number) => Promise<void>): void {
    const fake = async function (options: InstallOptions) {
      installCalls.push(options);
      await during(options, installCalls.length);
      writeFile(executableIn(options.cacheDir, options.buildId), 'new');
    };
    Object.defineProperty(PB, 'install', { value: fake, configurable: true, writable: true });
  }

  function temporaryFolders(): string[] {
    return fs.existsSync(managedRoot)
      ? fs.readdirSync(managedRoot).filter(function (name) { return name.startsWith('.download-'); })
      : [];
  }

  function read(file: string): string {
    return fs.readFileSync(file, 'utf-8');
  }

  describe('listUsableBuilds', function () {
    it('lists complete builds, the new location first', function () {
      const old131 = writeFile(executableIn(cacheDir, '131.0.6778.85'), 'x');
      const old129 = writeFile(executableIn(cacheDir, '129.0.6668.100'), 'x');
      const new130 = writeFile(executableIn(managedRoot, '130.0.6723.116'), 'x');
      const new99 = writeFile(executableIn(managedRoot, '99.0.4844.84'), 'x');

      const builds = listUsableBuilds(cacheDir, LINUX);

      assert.deepStrictEqual(builds, [
        { buildId: '130.0.6723.116', executablePath: new130 },
        { buildId: '99.0.4844.84', executablePath: new99 },
        { buildId: '131.0.6778.85', executablePath: old131 },
        { buildId: '129.0.6668.100', executablePath: old129 }
      ]);
    });

    it('skips incomplete builds, other platforms and unrelated folders', function () {
      const chromeDir = path.join(cacheDir, 'chrome');
      fs.mkdirSync(path.join(chromeDir, 'linux-130.0.6723.1'), { recursive: true });
      writeFile(path.join(chromeDir, 'linux-130.0.6723.2', 'chrome-linux64', 'readme.txt'), 'x');
      writeFile(executableIn(cacheDir, '130.0.6723.3'), 'x');
      writeFile(path.join(chromeDir, '130.0.6723.3-chrome-linux64.zip'), 'partial');
      writeFile(executableIn(cacheDir, '130.0.6723.4', PB.BrowserPlatform.WIN64), 'x');
      writeFile(path.join(chromeDir, 'linux-notes', 'chrome-linux64', 'chrome'), 'x');

      assert.deepStrictEqual(listUsableBuilds(cacheDir, LINUX), []);
    });

    it('returns nothing when the folder does not exist', function () {
      assert.deepStrictEqual(listUsableBuilds(path.join(cacheDir, 'missing'), LINUX), []);
    });
  });

  describe('downloadChromium', function () {
    it('moves the finished download to the new location', async function () {
      const executablePath = await downloadChromium(cacheDir, LINUX, BUILD);

      assert.strictEqual(executablePath, executableIn(managedRoot, BUILD));
      assert.strictEqual(read(executablePath), 'new');
      assert.deepStrictEqual(temporaryFolders(), []);
      assert.strictEqual(findManagedBuild(cacheDir, LINUX, BUILD), executablePath);
    });

    it('keeps the build out of the new location until the download has finished', async function () {
      let seenDuringInstall: string | null = 'not called';
      stubInstall(async function (options) {
        writeFile(executableIn(options.cacheDir, options.buildId), 'partial');
        seenDuringInstall = findManagedBuild(cacheDir, LINUX, BUILD);
      });

      await downloadChromium(cacheDir, LINUX, BUILD);

      assert.strictEqual(seenDuringInstall, null);
    });

    it('reports the progress of the download', async function () {
      const progress: number[][] = [];
      stubInstall(async function (options) {
        (options.downloadProgressCallback as (d: number, t: number) => void)(50, 200);
      });

      await downloadChromium(cacheDir, LINUX, BUILD, function (downloaded, total) {
        progress.push([downloaded, total]);
      });

      assert.deepStrictEqual(progress, [[50, 200]]);
    });

    const leftovers: { name: string; create(): string }[] = [
      {
        name: 'an empty folder',
        create: function () {
          const dir = path.join(cacheDir, 'chrome', 'linux-' + BUILD);
          fs.mkdirSync(dir, { recursive: true });
          return dir;
        }
      },
      {
        name: 'a partial zip',
        create: function () {
          return writeFile(path.join(cacheDir, 'chrome', BUILD + '-chrome-linux64.zip'), 'partial');
        }
      },
      {
        name: 'an executable and a zip',
        create: function () {
          writeFile(path.join(cacheDir, 'chrome', BUILD + '-chrome-linux64.zip'), 'partial');
          return writeFile(executableIn(cacheDir, BUILD), 'partial');
        }
      }
    ];
    for (const leftover of leftovers) {
      it('succeeds and leaves the old location alone when it has ' + leftover.name, async function () {
        const leftoverPath = leftover.create();
        const before = fs.readdirSync(path.join(cacheDir, 'chrome'), { recursive: true });

        const executablePath = await downloadChromium(cacheDir, LINUX, BUILD);

        assert.strictEqual(read(executablePath), 'new');
        assert.ok(fs.existsSync(leftoverPath));
        assert.deepStrictEqual(fs.readdirSync(path.join(cacheDir, 'chrome'), { recursive: true }), before);
      });
    }

    it('replaces a folder in the new location that has lost its executable', async function () {
      const stray = writeFile(path.join(managedRoot, 'chrome', 'linux-' + BUILD, 'readme.txt'), 'x');

      const executablePath = await downloadChromium(cacheDir, LINUX, BUILD);

      assert.strictEqual(read(executablePath), 'new');
      assert.ok(!fs.existsSync(stray));
      assert.deepStrictEqual(temporaryFolders(), []);
    });

    it('uses the build that another window finished first', async function () {
      stubInstall(async function () {
        writeFile(executableIn(managedRoot, BUILD), 'other');
      });

      const executablePath = await downloadChromium(cacheDir, LINUX, BUILD);

      assert.strictEqual(read(executablePath), 'other');
      assert.deepStrictEqual(temporaryFolders(), []);
    });

    it('rejects with the original error and removes its temporary folder', async function () {
      const failure = new Error('install failed');
      stubInstall(async function (options) {
        writeFile(path.join(options.cacheDir, 'chrome', 'partial.zip'), 'partial');
        throw failure;
      });

      await assert.rejects(downloadChromium(cacheDir, LINUX, BUILD), function (error) {
        return error === failure;
      });

      assert.deepStrictEqual(temporaryFolders(), []);
      assert.strictEqual(findManagedBuild(cacheDir, LINUX, BUILD), null);
    });

    it('rejects when the finished download has no executable', async function () {
      Object.defineProperty(PB, 'install', {
        value: async function (options: InstallOptions) {
          writeFile(path.join(options.cacheDir, 'chrome', 'linux-' + BUILD, 'readme.txt'), 'x');
        },
        configurable: true,
        writable: true
      });

      await assert.rejects(downloadChromium(cacheDir, LINUX, BUILD), /executable is missing/);

      assert.ok(!fs.existsSync(path.join(managedRoot, 'chrome', 'linux-' + BUILD)));
      assert.deepStrictEqual(temporaryFolders(), []);
    });

    it('retries the move while another program holds the files', async function () {
      let failures = 0;
      fs.promises.rename = async function (from, to) {
        if (failures < 2) {
          failures++;
          throw Object.assign(new Error('busy'), { code: 'EPERM' });
        }
        return originalRename(from, to);
      };

      const executablePath = await downloadChromium(cacheDir, LINUX, BUILD);

      assert.strictEqual(failures, 2);
      assert.strictEqual(read(executablePath), 'new');
    });

    it('does not retry the move after another kind of error', async function () {
      let calls = 0;
      fs.promises.rename = async function () {
        calls++;
        throw Object.assign(new Error('cross-device'), { code: 'EXDEV' });
      };

      await assert.rejects(downloadChromium(cacheDir, LINUX, BUILD), { code: 'EXDEV' });

      assert.strictEqual(calls, 1);
      assert.deepStrictEqual(temporaryFolders(), []);
    });

    it('shares a running download of the same build', async function () {
      const results = await Promise.all([
        downloadChromium(cacheDir, LINUX, BUILD),
        downloadChromium(cacheDir, LINUX, BUILD)
      ]);

      assert.strictEqual(installCalls.length, 1);
      assert.strictEqual(results[0], results[1]);
    });

    // Starts a download that blocks after reporting `progress`, then calls again
    // after `elapsedMs`. Returns how many downloads were started.
    async function installsAfterWaiting(progress: [number, number] | null, elapsedMs: number): Promise<number> {
      let release: () => void = function () { /* replaced below */ };
      const blocked = new Promise<void>(function (resolve) { release = resolve; });
      stubInstall(async function (options, call) {
        if (call > 1) {
          return;
        }
        if (progress) {
          (options.downloadProgressCallback as (d: number, t: number) => void)(progress[0], progress[1]);
        }
        await blocked;
      });

      const first = downloadChromium(cacheDir, LINUX, BUILD);
      while (installCalls.length === 0) {
        await new Promise(function (resolve) { setImmediate(resolve); });
      }
      const later = originalNow() + elapsedMs;
      Date.now = function () { return later; };
      const second = downloadChromium(cacheDir, LINUX, BUILD);
      for (let i = 0; i < 50 && installCalls.length === 1; i++) {
        await new Promise(function (resolve) { setImmediate(resolve); });
      }
      const started = installCalls.length;
      if (started === 2) {
        assert.strictEqual(read(await second), 'new');
      }
      release();
      assert.strictEqual(await first, await second);
      return started;
    }

    it('starts again when the transfer has stopped for more than 60 seconds', async function () {
      assert.strictEqual(await installsAfterWaiting([100, 200], 61_000), 2);
    });

    it('keeps sharing a transfer that moved within 60 seconds', async function () {
      assert.strictEqual(await installsAfterWaiting([100, 200], 50_000), 1);
    });

    it('waits up to 10 minutes before the transfer starts', async function () {
      assert.strictEqual(await installsAfterWaiting(null, 61_000), 1);
    });

    it('starts again when nothing was received for more than 10 minutes', async function () {
      assert.strictEqual(await installsAfterWaiting(null, 601_000), 2);
    });

    it('waits up to 10 minutes after the transfer has finished', async function () {
      assert.strictEqual(await installsAfterWaiting([200, 200], 61_000), 1);
    });

    it('starts again when the extraction took more than 10 minutes', async function () {
      assert.strictEqual(await installsAfterWaiting([200, 200], 601_000), 2);
    });

    it('starts again after a failure', async function () {
      stubInstall(async function (_options, call) {
        if (call === 1) {
          throw new Error('first');
        }
      });

      await assert.rejects(downloadChromium(cacheDir, LINUX, BUILD), /first/);
      await downloadChromium(cacheDir, LINUX, BUILD);

      assert.strictEqual(installCalls.length, 2);
    });

    it('fails without touching the working folder when cacheDir is empty', async function () {
      const workingFolder = process.cwd();
      process.chdir(cacheDir);
      try {
        await assert.rejects(downloadChromium('', LINUX, BUILD));
        assert.strictEqual(installCalls.length, 0);
        assert.deepStrictEqual(fs.readdirSync(cacheDir), []);
      } finally {
        process.chdir(workingFolder);
      }
    });
  });

  describe('removeOldBuilds', function () {
    it('removes older builds and the builds of the old location only', async function () {
      const chromeDir = path.join(cacheDir, 'chrome');
      const removed = [
        writeFile(executableIn(managedRoot, '130.0.6723.91'), 'x'),
        writeFile(executableIn(cacheDir, '130.0.6723.91'), 'x'),
        writeFile(executableIn(cacheDir, BUILD), 'x'),
        writeFile(path.join(chromeDir, '130.0.6723.91-chrome-linux64.zip'), 'x')
      ];
      const kept = [
        writeFile(executableIn(managedRoot, BUILD), 'x'),
        writeFile(executableIn(managedRoot, '132.0.6834.83'), 'x'),
        writeFile(executableIn(cacheDir, '130.0.6723.91', PB.BrowserPlatform.WIN64), 'x'),
        writeFile(path.join(chromeDir, '131.0.6778.85-chrome-linux64.zip'), 'x'),
        writeFile(path.join(chromeDir, 'notes.zip'), 'x')
      ];
      setAge(removed[3], 25);
      setAge(kept[3], 1);
      setAge(kept[4], 25);

      await removeOldBuilds(cacheDir, LINUX, BUILD);

      assert.deepStrictEqual(removed.filter(fs.existsSync), []);
      assert.ok(!fs.existsSync(path.join(chromeDir, 'linux-130.0.6723.91')));
      assert.deepStrictEqual(kept.filter(fs.existsSync), kept);
      assert.deepStrictEqual(temporaryFolders(), []);
    });

    it('leaves a build that is in use complete', async function () {
      const files = [
        writeFile(executableIn(managedRoot, '130.0.6723.91'), 'x'),
        writeFile(path.join(managedRoot, 'chrome', 'linux-130.0.6723.91', 'chrome-linux64', 'icudtl.dat'), 'x')
      ];
      fs.promises.rename = async function () {
        throw Object.assign(new Error('in use'), { code: 'EPERM' });
      };

      await removeOldBuilds(cacheDir, LINUX, BUILD);

      assert.deepStrictEqual(files.filter(fs.existsSync), files);
      assert.deepStrictEqual(temporaryFolders(), []);
    });
  });

  describe('removeStaleDownloads', function () {
    it('removes only temporary folders older than 24 hours', async function () {
      const stale = path.join(managedRoot, '.download-abc123');
      const recent = path.join(managedRoot, '.download-def456');
      const unrelated = path.join(managedRoot, 'downloads');
      for (const dir of [stale, recent, unrelated]) {
        writeFile(path.join(dir, 'chrome', 'file'), 'x');
      }
      setAge(stale, 25);
      setAge(recent, 1);
      setAge(unrelated, 25);

      await removeStaleDownloads(cacheDir);

      assert.ok(!fs.existsSync(stale));
      assert.ok(fs.existsSync(path.join(recent, 'chrome', 'file')));
      assert.ok(fs.existsSync(path.join(unrelated, 'chrome', 'file')));
    });

    it('does not fail when the folder does not exist', async function () {
      await removeStaleDownloads(path.join(cacheDir, 'missing'));
    });
  });
});

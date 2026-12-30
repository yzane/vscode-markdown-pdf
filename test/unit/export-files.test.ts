import { describe, it, before, after, beforeEach, afterEach, mock } from 'node:test';
import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { buildExportFilename, createTmpHtml, isSameFile, removeTmpHtml } from '../../src/export-files';
import { setLogSink } from '../../src/logger';

describe('export-files', function () {
  describe('buildExportFilename', function () {
    const cases: Array<[string, string]> = [
      ['doc.md', 'doc.pdf'],
      ['a.b.md', 'a.b.pdf'],
      ['A.MD', 'A.pdf'],
      ['README', 'README.pdf'],
      ['.md', '.md.pdf'],
    ];
    for (const [source, expected] of cases) {
      it(`turns ${source} into ${expected}, whatever the folder is called`, function () {
        for (const folder of ['notes', 'notes.md', 'v1.MD']) {
          const dir = path.join(path.sep, 'work', folder);
          assert.strictEqual(buildExportFilename(path.join(dir, source), 'pdf'), path.join(dir, expected));
        }
      });
    }
  });

  describe('isSameFile', function () {
    let dir = '';
    let source = '';

    before(function () {
      dir = fs.mkdtempSync(path.join(os.tmpdir(), 'export-files-'));
      source = path.join(dir, 'page.html');
      fs.writeFileSync(source, 'source', 'utf-8');
      fs.mkdirSync(path.join(dir, 'sub'));
    });

    after(function () {
      fs.rmSync(dir, { recursive: true, force: true });
    });

    it('is true for the same path', function () {
      assert.strictEqual(isSameFile(source, source), true);
    });

    it('is true for another spelling of the same path', function () {
      assert.strictEqual(isSameFile(source, dir + '/sub/../page.html'), true);
    });

    it('is true for a hard link', function () {
      const link = path.join(dir, 'link.html');
      fs.linkSync(source, link);
      assert.strictEqual(isSameFile(source, link), true);
    });

    it('is true for a symbolic link', function (t) {
      const link = path.join(dir, 'symlink.html');
      try {
        fs.symlinkSync(source, link);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EPERM') {
          throw error;
        }
        t.skip('symbolic links cannot be created here');
        return;
      }
      assert.strictEqual(isSameFile(source, link), true);
    });

    it('is false for another file', function () {
      const other = path.join(dir, 'other.html');
      fs.writeFileSync(other, 'source', 'utf-8');
      assert.strictEqual(isSameFile(source, other), false);
    });

    it('is false for an output that does not exist yet', function () {
      assert.strictEqual(isSameFile(source, path.join(dir, 'page.pdf')), false);
    });

    it('follows the file system on a change of letter case', function () {
      const upper = path.join(dir, 'PAGE.HTML');
      assert.strictEqual(isSameFile(source, upper), fs.existsSync(upper));
    });

    it('compares real paths when the file system gives no file number', function () {
      const stat = mock.method(fs, 'statSync', () => ({ dev: BigInt(0), ino: BigInt(0) }));
      try {
        assert.strictEqual(isSameFile(source, dir + '/sub/../page.html'), true);
        assert.strictEqual(isSameFile(source, path.join(dir, 'sub')), false);
      } finally {
        stat.mock.restore();
      }
    });

    it('throws errors other than a missing file', function () {
      const stat = mock.method(fs, 'statSync', () => {
        throw Object.assign(new Error('denied'), { code: 'EACCES' });
      });
      try {
        assert.throws(() => isSameFile(source, source), { code: 'EACCES' });
      } finally {
        stat.mock.restore();
      }
    });
  });

  describe('temporary HTML', function () {
    const HTML = '<p>\u65e5\u672c\u8a9e</p>';
    let dir = '';
    let source = '';

    beforeEach(function () {
      dir = fs.mkdtempSync(path.join(os.tmpdir(), 'export-files-tmp-'));
      source = path.join(dir, 'doc.md');
    });

    afterEach(function () {
      mock.restoreAll();
      setLogSink(undefined);
      fs.rmSync(dir, { recursive: true, force: true });
    });

    function inDir(name: string): string {
      return path.join(dir, name);
    }

    function failWriting(failure: Error): void {
      const realOpen = fs.promises.open;
      mock.method(fs.promises, 'open', async (...args: Parameters<typeof realOpen>) => {
        const handle = await realOpen(...args);
        mock.method(handle, 'writeFile', async () => {
          throw failure;
        });
        return handle;
      });
    }

    it('creates <name>_tmp.html with the HTML in UTF-8', async function () {
      const created = await createTmpHtml(source, HTML);
      assert.strictEqual(created, inDir('doc_tmp.html'));
      assert.deepStrictEqual(fs.readFileSync(created), Buffer.from(HTML, 'utf-8'));
    });

    it('leaves an existing file alone and takes the next name', async function () {
      fs.writeFileSync(inDir('doc_tmp.html'), 'mine', 'utf-8');
      assert.strictEqual(await createTmpHtml(source, HTML), inDir('doc-2_tmp.html'));
      assert.strictEqual(fs.readFileSync(inDir('doc_tmp.html'), 'utf-8'), 'mine');
    });

    it('leaves an existing folder alone and takes the next name', async function () {
      fs.mkdirSync(inDir('doc_tmp.html'));
      fs.writeFileSync(path.join(inDir('doc_tmp.html'), 'keep.txt'), 'mine', 'utf-8');
      assert.strictEqual(await createTmpHtml(source, HTML), inDir('doc-2_tmp.html'));
      assert.strictEqual(fs.readFileSync(path.join(inDir('doc_tmp.html'), 'keep.txt'), 'utf-8'), 'mine');
    });

    it('gives simultaneous exports their own files', async function () {
      const contents = [1, 2, 3, 4, 5].map((n) => `<p>${n}</p>`);
      const created = await Promise.all(contents.map((html) => createTmpHtml(source, html)));
      assert.strictEqual(new Set(created).size, contents.length);
      assert.deepStrictEqual(created.map((file) => fs.readFileSync(file, 'utf-8')), contents);
    });

    it('gives up after 1,000 names', async function () {
      const open = mock.method(fs.promises, 'open', async () => {
        throw Object.assign(new Error('exists'), { code: 'EEXIST' });
      });
      await assert.rejects(createTmpHtml(source, HTML), /doc_tmp\.html/);
      assert.strictEqual(open.mock.callCount(), 1000);
    });

    it('removes the file it created when writing fails', async function () {
      const failure = new Error('disk full');
      failWriting(failure);
      await assert.rejects(createTmpHtml(source, HTML), (error) => error === failure);
      assert.deepStrictEqual(fs.readdirSync(dir), []);
    });

    function collectWarnings(): string[] {
      const warnings: string[] = [];
      setLogSink({ info: () => {}, warn: (message) => warnings.push(message), error: () => {}, show: () => {} });
      return warnings;
    }

    // close() really closes the file and then fails, so that the file can be removed.
    function failClosing(failure: Error, writeFailure?: Error): void {
      const realOpen = fs.promises.open;
      mock.method(fs.promises, 'open', async (...args: Parameters<typeof realOpen>) => {
        const handle = await realOpen(...args);
        const realClose = handle.close.bind(handle);
        mock.method(handle, 'close', async () => {
          await realClose();
          throw failure;
        });
        if (writeFailure) {
          mock.method(handle, 'writeFile', async () => {
            throw writeFailure;
          });
        }
        return handle;
      });
    }

    it('removes the file when closing fails after the write', async function () {
      const failure = new Error('close failed');
      const warnings = collectWarnings();
      failClosing(failure);
      await assert.rejects(createTmpHtml(source, HTML), (error) => error === failure);
      assert.deepStrictEqual(fs.readdirSync(dir), []);
      assert.deepStrictEqual(warnings, []);
    });

    it('logs a failed close after a write error and still throws the write error', async function () {
      const failure = new Error('disk full');
      const warnings = collectWarnings();
      failClosing(new Error('close failed'), failure);
      await assert.rejects(createTmpHtml(source, HTML), (error) => error === failure);
      assert.deepStrictEqual(fs.readdirSync(dir), []);
      assert.strictEqual(warnings.length, 1);
      assert.ok(warnings[0].includes('close failed'), warnings[0]);
    });

    it('logs a failed removal and still throws the write error', async function () {
      const failure = new Error('disk full');
      const warnings = collectWarnings();
      failWriting(failure);
      mock.method(fs.promises, 'unlink', async () => {
        throw new Error('locked');
      });
      await assert.rejects(createTmpHtml(source, HTML), (error) => error === failure);
      assert.strictEqual(warnings.length, 1);
      assert.ok(warnings[0].includes('locked'), warnings[0]);
    });

    it('reports a missing folder as ENOENT', async function () {
      await assert.rejects(createTmpHtml(path.join(dir, 'none', 'doc.md'), HTML), { code: 'ENOENT' });
    });

    it('removes only the created file, and not twice', async function () {
      fs.writeFileSync(inDir('other.html'), 'mine', 'utf-8');
      const created = await createTmpHtml(source, HTML);
      await removeTmpHtml(created);
      await removeTmpHtml(created);
      assert.deepStrictEqual(fs.readdirSync(dir), ['other.html']);
    });

    it('does not remove a folder', async function () {
      fs.mkdirSync(inDir('doc_tmp.html'));
      fs.writeFileSync(path.join(inDir('doc_tmp.html'), 'keep.txt'), 'mine', 'utf-8');
      await assert.rejects(removeTmpHtml(inDir('doc_tmp.html')));
      assert.strictEqual(fs.readFileSync(path.join(inDir('doc_tmp.html'), 'keep.txt'), 'utf-8'), 'mine');
    });
  });
});

import { describe, it, before, after, mock } from 'node:test';
import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { buildExportFilename, isSameFile } from '../../src/export-files';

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
});

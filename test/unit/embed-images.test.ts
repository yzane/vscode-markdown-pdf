import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createImageEmbedder } from '../../src/embed-images';

const isWindows = process.platform === 'win32';

describe('createImageEmbedder', function () {
  let root: string;
  let documentPath: string;

  function writeFile(relativePath: string, content = 'x'): string {
    const filePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
    return filePath;
  }

  function dataUri(mime: string, content = 'x'): string {
    return 'data:' + mime + ';base64,' + Buffer.from(content).toString('base64');
  }

  beforeEach(function () {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'embed-images-'));
    documentPath = path.join(root, 'docs', 'sample.md');
    fs.mkdirSync(path.dirname(documentPath));
  });

  afterEach(function () {
    mock.restoreAll();
    fs.rmSync(root, { recursive: true, force: true });
  });

  describe('embedSrc', function () {
    const MIME_TYPES: Array<[string, string]> = [
      ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'],
      ['.gif', 'image/gif'], ['.svg', 'image/svg+xml'], ['.webp', 'image/webp'],
      ['.bmp', 'image/bmp'], ['.avif', 'image/avif'], ['.ico', 'image/x-icon'],
    ];
    for (const [extension, mime] of MIME_TYPES) {
      it('embeds ' + extension + ' as ' + mime, function () {
        writeFile('docs/a' + extension);
        assert.strictEqual(createImageEmbedder(documentPath).embedSrc('a' + extension), dataUri(mime));
      });
    }

    const LOCAL_SOURCES: Array<[string, string]> = [
      ['docs/images/a.png', 'images/a.png'],
      ['docs/images/a.png', 'images%5Ca.png'],
      ['docs/upper.PNG', 'upper.PNG'],
      ['docs/a#b.png', 'a%23b.png'],
      ['docs/a.png', 'a.png?raw=true'],
      ["docs/it's.png", "it's.png"],
      ['docs/画像.png', '%E7%94%BB%E5%83%8F.png'],
      ['outside.png', '../outside.png'],
    ];
    for (const [file, src] of LOCAL_SOURCES) {
      it('reads ' + file + ' for ' + src, function () {
        writeFile(file);
        const embedder = createImageEmbedder(documentPath);
        assert.strictEqual(embedder.embedSrc(src), dataUri('image/png'));
        assert.deepStrictEqual(embedder.getWarnings(), []);
      });
    }

    it('reads an absolute path outside the document folder', function () {
      const filePath = writeFile('outside.png').replace(/\\/g, '/');
      assert.strictEqual(createImageEmbedder(documentPath).embedSrc(encodeURI(filePath)), dataUri('image/png'));
    });

    it('decodes a file: URL only once', function () {
      const url = pathToFileURL(writeFile('docs/a#b.png')).href;
      assert.ok(url.endsWith('a%23b.png'));
      assert.strictEqual(createImageEmbedder(documentPath).embedSrc(url), dataUri('image/png'));
    });

    for (const src of ['', 'https://example.com/a.png', 'HTTP://example.com/a.png', 'data:image/png;base64,AA', '//cdn.example/a.png']) {
      it('leaves "' + src + '" alone without a warning', function () {
        const embedder = createImageEmbedder(documentPath);
        assert.strictEqual(embedder.embedSrc(src), null);
        assert.deepStrictEqual(embedder.getWarnings(), []);
      });
    }

    for (const src of ['sprite.svg#icon', 'img%FF.png', 'img%zz.png', 'missing.png', 'a.txt', 'noextension', 'folder.png']) {
      it('warns when "' + src + '" cannot be embedded', function () {
        writeFile('docs/a.txt');
        writeFile('docs/sprite.svg');
        fs.mkdirSync(path.join(root, 'docs', 'folder.png'));
        const embedder = createImageEmbedder(documentPath);
        assert.strictEqual(embedder.embedSrc(src), null);
        const warnings = embedder.getWarnings();
        assert.strictEqual(warnings.length, 1);
        assert.ok(warnings[0].includes(src));
        assert.ok(!warnings[0].includes(root), 'the absolute path must not be logged: ' + warnings[0]);
      });
    }

    it('warns about a file URL that is not valid', function () {
      const embedder = createImageEmbedder(documentPath);
      assert.strictEqual(embedder.embedSrc('file:///C:/a%FF.png'), null);
      assert.strictEqual(embedder.getWarnings().length, 1);
    });

    it('keeps the fragment of an image that is not SVG, because CSS may select on it', function () {
      const url = pathToFileURL(writeFile('docs/a.png')).href;
      const embedder = createImageEmbedder(documentPath);
      assert.strictEqual(embedder.embedSrc('a.png#gh-dark-mode-only'), dataUri('image/png') + '#gh-dark-mode-only');
      assert.strictEqual(embedder.embedSrc('a.png?raw=true#x@2'), dataUri('image/png') + '#x@2');
      assert.strictEqual(embedder.embedSrc(url + '#x'), dataUri('image/png') + '#x');
      assert.deepStrictEqual(embedder.getWarnings(), []);
    });

    it('drops a fragment that could break out of an attribute', function () {
      writeFile('docs/a.png');
      assert.strictEqual(createImageEmbedder(documentPath).embedHtmlAttribute('a.png#&quot;&gt;'), dataUri('image/png'));
    });

    for (const directory of ['C:%5CUsers%5Csomeone%5C', '%2Fhome%2Fsomeone%2F', 'C:/Users/someone/', 'C:\\Users\\someone\\', '/home/someone/', 'file:///C:/Users/someone/']) {
      it('logs only the file name of a path under ' + directory, function () {
        const embedder = createImageEmbedder(documentPath);
        embedder.embedSrc(directory + 'missing.png');
        embedder.checkSrcset(directory + 'missing.png 2x');
        assert.strictEqual(embedder.getWarnings().length, 2);
        for (const warning of embedder.getWarnings()) {
          assert.ok(warning.includes('missing.png') && !warning.includes('someone'), warning);
        }
      });
    }

    it('shortens a long src in the warning', function () {
      const embedder = createImageEmbedder(documentPath);
      embedder.embedSrc('a'.repeat(5000) + '.png');
      assert.ok(embedder.getWarnings()[0].length < 400);
    });

    it('does not embed an image name that links to another type of file', function (t) {
      const target = writeFile('docs/.env', 'SECRET=1');
      try {
        fs.symlinkSync(target, path.join(root, 'docs', 'logo.png'));
      } catch {
        t.skip('symbolic links cannot be created here');
        return;
      }
      const embedder = createImageEmbedder(documentPath);
      assert.strictEqual(embedder.embedSrc('logo.png'), null);
      assert.strictEqual(embedder.getWarnings().length, 1);
    });
  });

  // Runs everywhere, unlike the test above that needs permission to create a link.
  it('checks the file type of the resolved path', function () {
    writeFile('docs/logo.png');
    const target = writeFile('docs/.env', 'SECRET=1');
    mock.method(fs, 'realpathSync', () => target);
    const embedder = createImageEmbedder(documentPath);
    assert.strictEqual(embedder.embedSrc('logo.png'), null);
    assert.strictEqual(embedder.getWarnings().length, 1);
  });

  describe('size limits', function () {
    it('skips a file over the per-file limit', function () {
      writeFile('docs/big.png', '12345');
      writeFile('docs/small.png', '1234');
      const embedder = createImageEmbedder(documentPath, { maxFileBytes: 4 });
      assert.strictEqual(embedder.embedSrc('big.png'), null);
      assert.strictEqual(embedder.embedSrc('small.png'), dataUri('image/png', '1234'));
      assert.strictEqual(embedder.getWarnings().length, 1);
    });

    it('skips a file that does not fit in the rest of the total, and only counts embedded files', function () {
      writeFile('docs/a.png', '123');
      writeFile('docs/b.png', '1234');
      writeFile('docs/c.png', '12');
      const embedder = createImageEmbedder(documentPath, { maxTotalBytes: 5 });
      assert.strictEqual(embedder.embedSrc('a.png'), dataUri('image/png', '123'));
      assert.strictEqual(embedder.embedSrc('b.png'), null);
      assert.strictEqual(embedder.embedSrc('c.png'), dataUri('image/png', '12'));
      assert.strictEqual(embedder.getWarnings().length, 1);
    });
  });

  describe('network shares', { skip: !isWindows }, function () {
    // Throwing keeps the test from ever contacting the host in the path.
    function stubFileAccess(): () => number {
      const stubs = (['realpathSync', 'statSync', 'readFileSync'] as const).map((name) =>
        mock.method(fs, name, () => { throw Object.assign(new Error('stub'), { code: 'STUB' }); }));
      return () => stubs.reduce((sum, stub) => sum + stub.mock.callCount(), 0);
    }

    for (const src of [
      '\\\\192.0.2.1\\share\\a.png', '%5C%5C192.0.2.1%5Cshare%5Ca.png', '%2F%2F192.0.2.1/share/a.png',
      'file://192.0.2.1/share/a.png', '\\\\%3F\\C:\\a.png',
    ]) {
      it('does not touch ' + src + ' from a local document', function () {
        const embedder = createImageEmbedder('C:\\docs\\sample.md');
        const fileAccessCount = stubFileAccess();
        assert.strictEqual(embedder.embedSrc(src), null);
        assert.strictEqual(fileAccessCount(), 0);
        assert.strictEqual(embedder.getWarnings().length, 1);
      });
    }

    // Windows treats every server below this prefix as one root.
    it('does not touch another share from a document opened by an extended path', function () {
      const embedder = createImageEmbedder('\\\\?\\UNC\\server\\docs\\sample.md');
      const fileAccessCount = stubFileAccess();
      assert.strictEqual(embedder.embedSrc('\\\\%3F\\UNC\\192.0.2.1\\share\\a.png'), null);
      assert.strictEqual(fileAccessCount(), 0);
    });

    it('does not touch another share from a document on a share', function () {
      const embedder = createImageEmbedder('\\\\server\\docs\\sample.md');
      const fileAccessCount = stubFileAccess();
      embedder.embedSrc('\\\\server\\other\\a.png');
      assert.strictEqual(fileAccessCount(), 0);
    });

    for (const src of ['images/a.png', '\\\\SERVER\\Docs\\a.png']) {
      it('reads ' + src + ' when the document is on the same share', function () {
        const embedder = createImageEmbedder('\\\\server\\docs\\sample.md');
        const fileAccessCount = stubFileAccess();
        embedder.embedSrc(src);
        assert.ok(fileAccessCount() > 0);
      });
    }
  });

  describe('embedHtmlAttribute', function () {
    it('decodes character references exactly once', function () {
      writeFile('docs/a&b.png', '1');
      writeFile('docs/a&amp;b.png', '2');
      const embedder = createImageEmbedder(documentPath);
      assert.strictEqual(embedder.embedHtmlAttribute('a&amp;b.png'), dataUri('image/png', '1'));
      assert.strictEqual(embedder.embedHtmlAttribute('a&amp;amp;b.png'), dataUri('image/png', '2'));
    });

    it('recognizes a URL written with character references', function () {
      const embedder = createImageEmbedder(documentPath);
      assert.strictEqual(embedder.embedHtmlAttribute('https&colon;//example.com/a.png'), null);
      assert.deepStrictEqual(embedder.getWarnings(), []);
    });
  });

  describe('surrounding whitespace in a raw attribute', function () {
    it('is ignored, as browsers do', function () {
      writeFile('docs/a.png');
      const embedder = createImageEmbedder(documentPath);
      assert.strictEqual(embedder.embedHtmlAttribute(' \n a.png\t'), dataUri('image/png'));
      assert.strictEqual(embedder.embedHtmlAttribute(' https://example.com/a.png'), null);
      assert.strictEqual(embedder.embedHtmlAttribute(' data:image/png;base64,AA '), null);
      assert.deepStrictEqual(embedder.getWarnings(), []);
    });
  });

  describe('checkSrcset', function () {
    for (const value of ['dark.png', 'https://example.com/a.png 1x, b.png 2x', 'https://example.com/a.png 1x,b.png 2x', 'a.png, b.png 2x']) {
      it('warns about "' + value + '"', function () {
        const embedder = createImageEmbedder(documentPath);
        embedder.checkSrcset(value);
        assert.strictEqual(embedder.getWarnings().length, 1);
      });
    }

    for (const value of ['', 'https://example.com/a.png 1x', 'https://example.com/w_1,h_2/a.png 1x, //cdn.example/b.png 2x', 'data:image/png;base64,AA 1x']) {
      it('accepts "' + value + '"', function () {
        const embedder = createImageEmbedder(documentPath);
        embedder.checkSrcset(value);
        assert.deepStrictEqual(embedder.getWarnings(), []);
      });
    }
  });
});

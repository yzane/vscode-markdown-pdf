import { after, before, describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createWorkspaceImageResolver } from '../../src/workspace-images';

const isWindows = process.platform === 'win32';

describe('createWorkspaceImageResolver', function () {
  let root: string;
  let workspace: string;

  function writeFile(filePath: string): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, 'x');
  }

  function resolve(document: string, src: string): string | null {
    return createWorkspaceImageResolver(path.join(workspace, document), workspace)(src);
  }

  before(function () {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'workspace-images-'));
    workspace = path.join(root, 'workspace');
    for (const file of ['img/a.png', 'img/a b.png', 'img/C#.png', 'img/画像.png', '.attachments/a.png']) {
      writeFile(path.join(workspace, file));
    }
    fs.mkdirSync(path.join(workspace, 'docs', 'sub'), { recursive: true });
    // Next to the folder, so that only leaving the folder can reach it.
    writeFile(path.join(root, 'secret.png'));
  });

  after(function () {
    fs.rmSync(root, { recursive: true, force: true });
  });

  const REWRITTEN: Array<[document: string, src: string, expected: string]> = [
    ['docs/x.md', '/img/a.png', '../img/a.png'],
    ['docs/sub/x.md', '/img/a.png', '../../img/a.png'],
    ['x.md', '/img/a.png', './img/a.png'],
    ['docs/x.md', '/.attachments/a.png', '../.attachments/a.png'],
    ['docs/x.md', '/img/a%20b.png?v=1#top', '../img/a%20b.png?v=1#top'],
    ['docs/x.md', '/img/C%23.png', '../img/C%23.png'],
    ['docs/x.md', '/img/%E7%94%BB%E5%83%8F.png', '../img/%E7%94%BB%E5%83%8F.png'],
    ['docs/x.md', '/img/画像.png', '../img/画像.png'],
    ['docs/x.md', '/docs/../img/a.png', '../docs/../img/a.png'],
    // PDF output reads a backslash as a separator on every platform.
    ['docs/x.md', '/img\\a.png', '../img\\a.png'],
  ];
  for (const [document, src, expected] of REWRITTEN) {
    it('rewrites ' + JSON.stringify(src) + ' in ' + document, function () {
      assert.strictEqual(resolve(document, src), expected);
    });
  }

  const UNCHANGED: string[] = [
    '/img/missing.png',
    '/img',
    '/',
    '',
    'img/a.png',
    '../img/a.png',
    '//img/a.png',
    '/%2Fimg/a.png',
    '/%5Cimg/a.png',
    '%2Fimg/a.png',
    '/img/a.png/',
    '/img/a.png/.',
    '/img/a.png/x/..',
    '/img/a.png%5C',
    '\\img\\a.png',
    '/../secret.png',
    '/%2E%2E/secret.png',
    '/img\\..\\..\\secret.png',
    '/img%FF.png',
    '/img/a.png%00',
    '/img/a.png\u0000',
    '/img/\uD800.png',
    '/' + 'a'.repeat(100000),
    'https://example.com/img/a.png',
    'data:image/png;base64,AAAA',
  ];
  for (const src of UNCHANGED) {
    it('leaves ' + JSON.stringify(src.slice(0, 40)) + ' as written', function () {
      assert.strictEqual(resolve('docs/x.md', src), null);
    });
  }

  it('leaves the absolute path of a file as written', function () {
    assert.strictEqual(resolve('docs/x.md', path.join(workspace, 'img', 'a.png')), null);
  });

  it('does nothing for a document outside the folder', function () {
    assert.strictEqual(resolve('../x.md', '/img/a.png'), null);
    assert.strictEqual(resolve('../other/x.md', '/img/a.png'), null);
  });

  it('does not touch the file system for a rejected path', function (t) {
    const statSync = t.mock.method(fs, 'statSync');
    for (const src of ['//host/x.png', '/%5Chost/x.png', '/../secret.png']) {
      assert.strictEqual(resolve('docs/x.md', src), null);
    }
    assert.strictEqual(statSync.mock.callCount(), 0);
    // Shows that the mock sees the calls of the resolver.
    resolve('docs/x.md', '/img/a.png');
    assert.strictEqual(statSync.mock.callCount(), 1);
  });

  // ':' starts a drive letter or an alternate data stream on Windows.
  it('leaves a path with a colon as written on Windows', { skip: !isWindows }, function () {
    assert.strictEqual(resolve('docs/x.md', '/img/a.png:stream'), null);
    assert.strictEqual(resolve('docs/x.md', '/C:/img/a.png'), null);
    // statSync() reports this stream name as a file, so only the colon check rejects it.
    assert.strictEqual(resolve('docs/x.md', '/img/a.png::$DATA'), null);
  });

  it('finds a file name with a colon outside Windows', { skip: isWindows }, function () {
    writeFile(path.join(workspace, 'img', 'a:b.png'));
    assert.strictEqual(resolve('docs/x.md', '/img/a:b.png'), '../img/a:b.png');
  });
});

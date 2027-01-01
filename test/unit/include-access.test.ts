import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  INCLUDE_LIMITS,
  createIncludeReader,
  hasIncludableExtension,
  resolveIncludeRoots,
} from '../../src/include-access';
import type { IncludeLimits, IncludeReader, IncludeResult } from '../../src/include-access';

const isWindows = process.platform === 'win32';

const HINT = 'To allow another folder, add it to markdown-pdf.markdown-it-include.additionalFolders in your user or remote settings.';

function outsideMessage(target: string): string {
  return `'${target}' is outside the folders that files can be included from.`;
}

function limitMessage(target: string): string {
  return `'${target}' was not included because the document includes too much content.`;
}

let tmp: string;
let ws: string;
let documentPath: string;

function writeFile(relativePath: string, content = 'x'): string {
  const filePath = path.join(tmp, relativePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
  return filePath;
}

// The 'junction' type needs no privilege on Windows and is ignored elsewhere.
function linkFolder(target: string, relativePath: string): string {
  const linkPath = path.join(tmp, relativePath);
  fs.symlinkSync(target, linkPath, 'junction');
  return linkPath;
}

function createReader(roots: readonly string[] = [ws], limits?: IncludeLimits): IncludeReader {
  return createIncludeReader({ documentPath, roots, limits });
}

function read(reader: IncludeReader, target: string): IncludeResult {
  return reader.read(target, reader.rootContext);
}

function messageOf(result: IncludeResult): string {
  return result.ok ? assert.fail('expected the include to fail') : result.message;
}

/** Counts the calls of every fs function that could reach a path. */
function spyOnFileSystem(): () => number {
  const spies = [
    mock.method(fs.realpathSync, 'native'),
    mock.method(fs, 'existsSync'),
    mock.method(fs, 'lstatSync'),
    mock.method(fs, 'statSync'),
    mock.method(fs, 'accessSync'),
    mock.method(fs, 'openSync'),
    mock.method(fs, 'readFileSync'),
  ];
  return () => spies.reduce((total, spy) => total + spy.mock.callCount(), 0);
}

beforeEach(function () {
  tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'include-access-')));
  ws = path.join(tmp, 'ws');
  documentPath = writeFile('ws/docs/main.md', 'main');
  writeFile('ws/b/b.md', 'from b');
  writeFile('ws/docs-private/a.md', 'private');
  writeFile('outside/a.md', 'outside');
});

afterEach(function () {
  mock.restoreAll();
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('createIncludeReader', function () {
  it('reads a file in a sibling folder inside the workspace folder', function () {
    const result = read(createReader(), '../b/b.md');
    assert.deepStrictEqual(result, {
      ok: true,
      text: 'from b',
      context: { dir: path.join(ws, 'b'), chain: [documentPath, path.join(ws, 'b', 'b.md')] },
    });
  });

  it('resolves a nested include from the folder of the including file', function () {
    writeFile('ws/b/c.md', 'from c');
    const reader = createReader();
    const first = read(reader, '../b/b.md');
    assert.ok(first.ok);
    const second = reader.read('c.md', first.context);
    assert.ok(second.ok);
    assert.strictEqual(second.text, 'from c');
  });

  it('rejects a path outside the roots without touching the disk', function () {
    const reader = createReader();
    const targets = ['../../outside/a.md', path.join(tmp, 'outside', 'a.md')];
    if (isWindows) {
      const otherDrive = tmp[0].toUpperCase() === 'Z' ? 'Y' : 'Z';
      targets.push(otherDrive + ':\\a.md', '\\\\host\\share\\a.md');
    }
    const countCalls = spyOnFileSystem();
    for (const target of targets) {
      const result = read(reader, target);
      assert.deepStrictEqual(result, {
        ok: false,
        message: outsideMessage(target),
        resolvedPath: path.resolve(path.dirname(documentPath), target),
        hint: HINT,
      });
    }
    assert.strictEqual(countCalls(), 0);
  });

  it('does not take a folder with the same prefix as inside', function () {
    const reader = createReader([path.join(ws, 'docs')]);
    const target = '../docs-private/a.md';
    assert.strictEqual(messageOf(read(reader, target)), outsideMessage(target));
  });

  it('takes a name that starts with two dots as inside', function () {
    writeFile('ws/..notes.md', 'notes');
    assert.ok(read(createReader(), '../..notes.md').ok);
  });

  it('takes everything under a file system root as inside', function () {
    assert.ok(read(createReader([path.parse(tmp).root]), '../../outside/a.md').ok);
  });

  it('ignores the case of the path on Windows', { skip: !isWindows }, function () {
    assert.ok(read(createReader([ws.toUpperCase()]), '../b/b.md').ok);
  });

  it('rejects a link that leads outside', function () {
    linkFolder(path.join(tmp, 'outside'), 'ws/link');
    const result = read(createReader(), '../link/a.md');
    assert.strictEqual(messageOf(result), outsideMessage('../link/a.md'));
    assert.strictEqual(result.ok ? '' : result.resolvedPath, path.join(tmp, 'outside', 'a.md'));
  });

  it('accepts files when the root itself is a link', function () {
    const link = linkFolder(ws, 'ws-link');
    documentPath = path.join(link, 'docs', 'main.md');
    const reader = createReader([link]);
    assert.ok(read(reader, '../b/b.md').ok);
    assert.ok(read(reader, path.join(ws, 'b', 'b.md')).ok);
  });

  it('uses the written path alone for a root whose real path cannot be read', function () {
    mock.method(fs.realpathSync, 'native', () => {
      throw Object.assign(new Error('denied'), { code: 'EPERM' });
    });
    const reader = createReader();
    mock.restoreAll();
    assert.ok(read(reader, '../b/b.md').ok);
    assert.strictEqual(messageOf(read(reader, '../../outside/a.md')), outsideMessage('../../outside/a.md'));
  });

  it('takes a path with a stray colon as missing without touching the disk', { skip: !isWindows }, function () {
    writeFile('ws/docs/a.txt');
    const reader = createReader();
    const countCalls = spyOnFileSystem();
    // path.relative() takes the last one, a share path, for a file inside the root.
    for (const target of ['./a.txt:x.md', 'notes: p.md', '\\\\' + path.join(ws, 'b', 'b.md')]) {
      assert.deepStrictEqual(read(reader, target), {
        ok: false,
        message: `File '${target}' not found.`,
        resolvedPath: path.resolve(path.dirname(documentPath), target),
      });
    }
    assert.strictEqual(countCalls(), 0);
  });

  it('checks the range and the type again after following links', function () {
    writeFile('ws/docs/a.md');
    const reader = createReader();

    // One fake only: restoreAll() does not undo two fakes of the same method.
    let linkTarget = path.join(ws, 'docs', 'a.env');
    mock.method(fs.realpathSync, 'native', () => linkTarget);
    assert.strictEqual(messageOf(read(reader, 'a.md')), "'a.md' is not a type of file that can be included.");

    linkTarget = path.join(tmp, 'outside', 'a.md');
    assert.strictEqual(messageOf(read(reader, 'a.md')), outsideMessage('a.md'));
  });

  it('leaves out the front matter of Markdown files only, also from the cache', function () {
    const source = '---\ntitle: t\n---\ntext';
    for (const name of ['fm.md', 'fm.txt', 'fm.html']) {
      writeFile('ws/b/' + name, source);
    }
    const reader = createReader();
    for (const attempt of ['first read', 'cached read']) {
      const markdown = read(reader, '../b/fm.md');
      assert.ok(markdown.ok, attempt);
      assert.strictEqual(markdown.text, 'text', attempt);
      assert.strictEqual(markdown.frontMatterRemoved, true, attempt);
      for (const target of ['../b/fm.txt', '../b/fm.html']) {
        const other = read(reader, target);
        assert.ok(other.ok, attempt);
        assert.strictEqual(other.text, source, attempt);
        assert.ok(!('frontMatterRemoved' in other), attempt);
      }
    }
  });

  it('counts the front matter that is left out against the size limit', function () {
    const source = '---\ntitle: t\n---\ntext';
    writeFile('ws/b/fm.md', source);
    const reader = createReader([ws], { ...INCLUDE_LIMITS, maxTotalBytes: source.length * 2 - 1 });
    assert.ok(read(reader, '../b/fm.md').ok);
    assert.strictEqual(messageOf(read(reader, '../b/fm.md')), limitMessage('../b/fm.md'));
  });

  describe('comparing real paths', function () {
    /** Reads a.md, with fakes for the real path of the root and of the file. */
    function readWithRealPaths(realRoot: string, realFile: string): IncludeResult {
      let realPath = realRoot;
      mock.method(fs.realpathSync, 'native', () => realPath);
      mock.method(fs, 'statSync', () => ({ isFile: () => true, size: 1 }));
      mock.method(fs, 'readFileSync', () => Buffer.from('x'));
      const reader = createReader();
      const { rootContext } = reader;
      realPath = realFile;
      return reader.read('a.md', { ...rootContext, chain: [] });
    }

    const WINDOWS_CASES: Record<string, [string, string, boolean]> = {
      'the same spelling': ['C:\\ws\\Docs', 'C:\\ws\\Docs\\a.md', true],
      'a sibling folder that differs in case': ['C:\\ws\\Docs', 'C:\\ws\\docs\\a.md', false],
      'a sibling folder with a Kelvin sign': ['C:\\ws\\k', 'C:\\ws\\\u212A\\a.md', false],
      'a folder with the same prefix': ['C:\\ws\\docs', 'C:\\ws\\docs-private\\a.md', false],
      'the folder itself': ['C:\\ws\\a.md', 'C:\\ws\\a.md', false],
      'a drive root': ['C:\\', 'C:\\ws\\a.md', true],
      'another drive': ['C:\\', 'D:\\ws\\a.md', false],
      'a lower-case drive letter': ['c:\\ws', 'C:\\ws\\a.md', true],
      'a share root that differs in case': ['\\\\Host\\Share\\', '\\\\host\\share\\ws\\a.md', true],
      'a share root without a separator at the end': ['\\\\host\\share', '\\\\host\\share\\a.md', true],
      'a folder on a share that differs in case': ['\\\\host\\share\\ws', '\\\\host\\share\\WS\\a.md', false],
      'another share': ['\\\\host\\share', '\\\\host\\share2\\a.md', false],
      'another share with a Kelvin sign': ['\\\\host\\k', '\\\\host\\\u212A\\a.md', false],
    };
    const POSIX_CASES: Record<string, [string, string, boolean]> = {
      'the same spelling': ['/ws/Docs', '/ws/Docs/a.md', true],
      'a sibling folder that differs in case': ['/ws/Docs', '/ws/docs/a.md', false],
      'a folder with the same prefix': ['/ws/docs', '/ws/docs-private/a.md', false],
      'the root folder': ['/', '/ws/a.md', true],
    };

    for (const [name, [realRoot, realFile, isInside]] of Object.entries(isWindows ? WINDOWS_CASES : POSIX_CASES)) {
      it(`${isInside ? 'accepts' : 'rejects'} ${name}`, function () {
        const result = readWithRealPaths(realRoot, realFile);
        assert.strictEqual(result.ok ? 'inside' : result.message, isInside ? 'inside' : outsideMessage('a.md'));
      });
    }

    it('rejects a file when the real path of the root cannot be read and its case differs', { skip: !isWindows }, function () {
      const fake = mock.method(fs.realpathSync, 'native', () => {
        throw Object.assign(new Error('denied'), { code: 'EPERM' });
      });
      const reader = createReader([ws.toUpperCase()]);
      fake.mock.restore();
      assert.strictEqual(messageOf(read(reader, '../b/b.md')), outsideMessage('../b/b.md'));
    });
  });

  it('does not read something that is not a file', function () {
    writeFile('ws/docs/a.md');
    const reader = createReader();
    mock.method(fs, 'statSync', () => ({ isFile: () => false, size: 0 }));
    const spy = mock.method(fs, 'readFileSync');
    assert.strictEqual(messageOf(read(reader, 'a.md')), "File 'a.md' could not be read.");
    assert.strictEqual(spy.mock.callCount(), 0);
  });

  it('reports a missing file, a folder and a circular reference', function () {
    fs.mkdirSync(path.join(ws, 'docs', 'dir.md'));
    writeFile('ws/docs/a.md');
    const reader = createReader();
    assert.strictEqual(messageOf(read(reader, 'nope.md')), "File 'nope.md' not found.");
    assert.strictEqual(messageOf(read(reader, 'a.md/nope.md')), "File 'a.md/nope.md' not found.");
    assert.strictEqual(messageOf(read(reader, 'dir.md')), "File 'dir.md' could not be read.");
    const first = read(reader, 'a.md');
    assert.ok(first.ok);
    assert.strictEqual(messageOf(reader.read('a.md', first.context)), "Circular reference to 'a.md'.");
  });

  it('reports a file that cannot be read without its full path', function () {
    writeFile('ws/docs/a.md');
    const reader = createReader();
    mock.method(fs, 'readFileSync', () => {
      throw Object.assign(new Error('EACCES: ' + ws), { code: 'EACCES' });
    });
    assert.strictEqual(messageOf(read(reader, 'a.md')), "File 'a.md' could not be read.");
  });

  it('takes the exported document itself as circular', function () {
    assert.strictEqual(messageOf(read(createReader(), 'main.md')), "Circular reference to 'main.md'.");
  });

  it('normalizes text', function () {
    writeFile('ws/docs/a.md', '\uFEFF# A\r\nb\rc\0');
    const result = read(createReader(), 'a.md');
    assert.strictEqual(result.ok ? result.text : '', '# A\nb\nc\uFFFD');
  });

  it('reads the same file from the disk only once', function () {
    const reader = createReader();
    const spy = mock.method(fs, 'readFileSync');
    read(reader, '../b/b.md');
    const again = read(reader, '../b/b.md');
    assert.strictEqual(again.ok ? again.text : '', 'from b');
    assert.strictEqual(spy.mock.callCount(), 1);
  });

  it('has the default limits', function () {
    assert.deepStrictEqual(INCLUDE_LIMITS, { maxCount: 1000, maxTotalBytes: 10 * 1024 * 1024, maxDepth: 20 });
  });

  it('stops at each limit', function () {
    writeFile('ws/docs/a.md', '0123456789');

    const byCount = createReader([ws], { ...INCLUDE_LIMITS, maxCount: 2 });
    read(byCount, 'nope.md');
    assert.ok(read(byCount, 'a.md').ok);
    const countCalls = spyOnFileSystem();
    assert.strictEqual(messageOf(read(byCount, 'a.md')), limitMessage('a.md'));
    assert.strictEqual(countCalls(), 0);
    mock.restoreAll();

    const bySize = createReader([ws], { ...INCLUDE_LIMITS, maxTotalBytes: 15 });
    assert.ok(read(bySize, 'a.md').ok);
    assert.strictEqual(messageOf(read(bySize, 'a.md')), limitMessage('a.md'));

    const byDepth = createReader([ws], { ...INCLUDE_LIMITS, maxDepth: 1 });
    const first = read(byDepth, '../b/b.md');
    assert.ok(first.ok);
    assert.strictEqual(messageOf(byDepth.read('../docs/a.md', first.context)), limitMessage('../docs/a.md'));
  });

  it('does not read a file that is larger than what is left', function () {
    writeFile('ws/docs/a.md', '0123456789');
    const reader = createReader([ws], { ...INCLUDE_LIMITS, maxTotalBytes: 9 });
    const spy = mock.method(fs, 'readFileSync');
    assert.strictEqual(messageOf(read(reader, 'a.md')), limitMessage('a.md'));
    assert.strictEqual(spy.mock.callCount(), 0);
  });
});

describe('hasIncludableExtension', function () {
  it('accepts Markdown, text, HTML, SVG and PlantUML files in any case', function () {
    const extensions = [
      'md', 'mkd', 'mdwn', 'mdown', 'markdown', 'markdn', 'mdtxt', 'mdtext', 'workbook',
      'txt', 'html', 'htm', 'svg', 'puml', 'plantuml',
    ];
    for (const extension of extensions) {
      assert.ok(hasIncludableExtension('a.' + extension), extension);
    }
    assert.ok(hasIncludableExtension('a.MD'));
  });

  it('rejects other targets', function () {
    for (const target of ['a.md#frag', 'a.pdf', '.env', 'a.csv']) {
      assert.strictEqual(hasIncludableExtension(target), false, target);
    }
  });
});

describe('resolveIncludeRoots', function () {
  function resolveRoots(workspaceFolder: string | undefined, additionalFolders: unknown) {
    return resolveIncludeRoots({ documentPath, workspaceFolder, additionalFolders, homeDir: path.join(tmp, 'home') });
  }

  it('uses the workspace folder of the document', function () {
    assert.deepStrictEqual(resolveRoots(ws, []), { roots: [ws], ignored: [] });
  });

  it('uses the folder of the document without a workspace folder', function () {
    assert.deepStrictEqual(resolveRoots(undefined, []), { roots: [path.join(ws, 'docs')], ignored: [] });
  });

  it('adds absolute folders and folders under the home folder', function () {
    fs.mkdirSync(path.join(tmp, 'home', 'x'), { recursive: true });
    const outside = path.join(tmp, 'outside');
    assert.deepStrictEqual(resolveRoots(ws, ['~/x', outside]), {
      roots: [ws, path.join(tmp, 'home', 'x'), outside],
      ignored: [],
    });
  });

  it('ignores other values', function () {
    fs.mkdirSync(path.join(tmp, 'home'));
    const missing = path.join(tmp, 'missing');
    const file = path.join(tmp, 'outside', 'a.md');
    assert.deepStrictEqual(resolveRoots(ws, ['../outside', '~user/x', '~', missing, file, 1, null]), {
      roots: [ws],
      ignored: ['../outside', '~user/x', '~', missing, file, '1', 'null'],
    });
  });

  it('lists ignored objects as JSON', function () {
    assert.deepStrictEqual(resolveRoots(ws, [{ toString: null }, { a: 1 }, ['x']]), {
      roots: [ws],
      ignored: ['{"toString":null}', '{"a":1}', '["x"]'],
    });
  });

  it('ignores a folder without a drive or a share on Windows', { skip: !isWindows }, function () {
    const entries = ['/', '\\Windows', '/Users'];
    assert.deepStrictEqual(resolveRoots(ws, entries), { roots: [ws], ignored: entries });
  });

  it('accepts a folder on a share on Windows', { skip: !isWindows }, function () {
    // Faked so that no server is contacted.
    mock.method(fs, 'statSync', () => ({ isDirectory: () => true }));
    assert.deepStrictEqual(resolveRoots(ws, ['\\\\server\\share\\x']), {
      roots: [ws, '\\\\server\\share\\x'],
      ignored: [],
    });
  });

  it('ignores a value that is not an array', function () {
    for (const value of [undefined, null, path.join(tmp, 'outside'), {}]) {
      assert.deepStrictEqual(resolveRoots(ws, value), { roots: [ws], ignored: [] });
    }
  });
});

describe('the additionalFolders setting', () => {
  // machine scope keeps a settings file that comes with a folder from widening the include range.
  it('cannot be changed by workspace settings', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'package.json'), 'utf-8'));
    const setting = manifest.contributes.configuration.properties['markdown-pdf.markdown-it-include.additionalFolders'];
    assert.equal(setting?.scope, 'machine');
    assert.equal(setting.type, 'array');
    assert.deepEqual(setting.default, []);
  });
});

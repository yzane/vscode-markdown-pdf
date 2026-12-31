import { describe, it, before, after, mock } from 'node:test';
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import * as utils from '../../src/utils';
import * as logger from '../../src/logger';
import { fileUri } from './helpers/path-platform';

describe('utils', function () {
  describe('setBooleanValue', function () {
    it('should return false when first argument is explicitly false', function () {
      assert.strictEqual(utils.setBooleanValue(false, true), false);
    });

    it('should return second argument when first is undefined', function () {
      assert.strictEqual(utils.setBooleanValue(undefined, true), true);
      assert.strictEqual(utils.setBooleanValue(undefined, false), false);
    });

    it('should return first argument when it is truthy', function () {
      assert.strictEqual(utils.setBooleanValue(true, false), true);
    });

    it('should return second argument when first is null', function () {
      assert.strictEqual(utils.setBooleanValue(null, true), true);
    });

    it('should return undefined when both arguments are undefined', function () {
      assert.strictEqual(utils.setBooleanValue(undefined, undefined), undefined);
    });
  });

  describe('isExistsPath', function () {
    it('should return false for empty string', function () {
      assert.strictEqual(utils.isExistsPath(''), false);
    });

    it('should return true for a path that exists', function () {
      assert.strictEqual(utils.isExistsPath(__filename), true);
    });

    it('should return false for a path that does not exist', function () {
      assert.strictEqual(utils.isExistsPath('/nonexistent/path/file.txt'), false);
    });
  });

  describe('isExistsDir', function () {
    it('should return false for empty string', function () {
      assert.strictEqual(utils.isExistsDir(''), false);
    });

    it('should return true for a directory that exists', function () {
      const path = require('path');
      assert.strictEqual(utils.isExistsDir(path.dirname(__filename)), true);
    });

    it('should return false for a directory that does not exist', function () {
      assert.strictEqual(utils.isExistsDir('/nonexistent/directory'), false);
    });

    it('should return false for a file path', function () {
      assert.strictEqual(utils.isExistsDir(__filename), false);
    });
  });

  describe('Slug', function () {
    it('should convert basic text to slug', function () {
      assert.strictEqual(utils.Slug('Hello World'), 'hello-world');
    });

    it('should handle Japanese text', function () {
      assert.strictEqual(utils.Slug('日本語の見出し'), '日本語の見出し');
    });

    it('should remove punctuation', function () {
      assert.strictEqual(utils.Slug('What\'s this?!'), 'whats-this');
    });

    it('should preserve leading and trailing hyphens', function () {
      assert.strictEqual(utils.Slug(' -hello- '), '-hello-');
    });

    it('should preserve underscores', function () {
      assert.strictEqual(utils.Slug('snake_case'), 'snake_case');
    });

    it('should return empty string for empty input', function () {
      assert.strictEqual(utils.Slug(''), '');
    });

    it('should return empty string for whitespace only', function () {
      assert.strictEqual(utils.Slug('   '), '');
    });

    it('should replace each space with a hyphen', function () {
      assert.strictEqual(utils.Slug('hello   world'), 'hello---world');
    });

    it('should handle mixed content', function () {
      assert.strictEqual(utils.Slug('Hello World! #1'), 'hello-world-1');
    });

    it('should return empty string for punctuation-only input', function () {
      assert.strictEqual(utils.Slug('!@#$%^&*()'), '');
    });

    it('should be idempotent for already-slugified input', function () {
      assert.strictEqual(utils.Slug('hello-world'), 'hello-world');
    });

    it('should handle mixed CJK and Latin scripts', function () {
      assert.strictEqual(utils.Slug('日本語 English テスト'), '日本語-english-テスト');
    });

    it('should handle emoji in text', function () {
      assert.strictEqual(utils.Slug('Hello 🎉 World'), 'hello--world');
    });
  });

  describe('transformTemplate', function () {
    it('should replace %%ISO-DATE%% with YYYY-MM-DD format', function () {
      const result = utils.transformTemplate('Date: %%ISO-DATE%%');
      assert.match(result, /^Date: \d{4}-\d{2}-\d{2}$/);
    });

    it('should replace %%ISO-DATETIME%% with YYYY-MM-DD hh:mm:ss format', function () {
      const result = utils.transformTemplate('DateTime: %%ISO-DATETIME%%');
      assert.match(result, /^DateTime: \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    });

    it('should replace %%ISO-TIME%% with hh:mm:ss format', function () {
      const result = utils.transformTemplate('Time: %%ISO-TIME%%');
      assert.match(result, /^Time: \d{2}:\d{2}:\d{2}$/);
    });

    it('should return text unchanged when no placeholders are present', function () {
      assert.strictEqual(utils.transformTemplate('no placeholders here'), 'no placeholders here');
    });

    it('should handle multiple different placeholders', function () {
      const result = utils.transformTemplate('%%ISO-DATE%% at %%ISO-TIME%%');
      assert.match(result, /^\d{4}-\d{2}-\d{2} at \d{2}:\d{2}:\d{2}$/);
    });

    it('should handle empty string', function () {
      assert.strictEqual(utils.transformTemplate(''), '');
    });
  });

  describe('local date and time placeholders', function () {
    let originalTz: string;

    before(function () {
      // Deleting TZ does not bring the system time zone back, so remember its name.
      originalTz = process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
      process.env.TZ = 'Asia/Tokyo';
      mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-04T16:05:07Z') });
    });

    after(function () {
      mock.timers.reset();
      process.env.TZ = originalTz;
    });

    it('should keep ISO placeholders in UTC and replace LOCAL ones in local time', function () {
      assert.strictEqual(
        utils.transformTemplate('%%ISO-DATETIME%% %%LOCAL-DATETIME%%'),
        '2026-01-04 16:05:07 2026-01-05 01:05:07'
      );
    });

    it('should replace LOCAL placeholders in headerTemplate and footerTemplate', function () {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '',
        format: 'A4',
        orientation: '',
        scale: 1,
        displayHeaderFooter: true,
        headerTemplate: '%%LOCAL-DATE:DD/MM/YYYY%%',
        footerTemplate: '%%LOCAL-TIME:hh:mm%%',
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      assert.strictEqual(result.headerTemplate, '05/01/2026');
      assert.strictEqual(result.footerTemplate, '01:05');
    });
  });

  describe('readFile', function () {
    const fs = require('fs');
    const os = require('os');
    const path = require('path');
    let tmpFile: string;
    let tmpFileWithSpace: string;
    let tmpFileWithBom: string;

    before(function () {
      tmpFile = path.join(__dirname, 'test-read-file.tmp');
      fs.writeFileSync(tmpFile, 'hello world', 'utf-8');
      tmpFileWithSpace = path.join(__dirname, 'test read file.tmp');
      fs.writeFileSync(tmpFileWithSpace, 'space content', 'utf-8');
      tmpFileWithBom = path.join(__dirname, 'test-read-file-bom.tmp');
      fs.writeFileSync(tmpFileWithBom, '\uFEFFhello BOM', 'utf-8');
    });

    after(function () {
      [tmpFile, tmpFileWithSpace, tmpFileWithBom].forEach(function (filename) {
        if (fs.existsSync(filename)) {
          fs.unlinkSync(filename);
        }
      });
    });

    it('should return file contents for an existing file', function () {
      assert.strictEqual(utils.readFile(tmpFile), 'hello world');
    });

    it('should return empty string for a non-existent file', function () {
      assert.strictEqual(utils.readFile('/nonexistent/file.txt'), '');
    });

    it('should return empty string for an empty path', function () {
      assert.strictEqual(utils.readFile('', 'utf-8'), '');
    });

    it('should return a Buffer when encode is null', function () {
      const result = utils.readFile(tmpFile, null);
      assert.ok(Buffer.isBuffer(result));
      assert.strictEqual(result.toString(), 'hello world');
    });

    it('should handle file:// prefix on non-Windows paths', function () {
      assert.strictEqual(utils.readFile('file://' + tmpFile), 'hello world');
    });

    it('should read file with spaces in path', function () {
      assert.strictEqual(utils.readFile(tmpFileWithSpace), 'space content');
    });

    it('should handle file:// prefix with spaces in path', function () {
      assert.strictEqual(utils.readFile('file://' + tmpFileWithSpace), 'space content');
    });

    (process.platform === 'win32' ? it : it.skip)('should handle file:///C:/ prefix on Windows', function () {
      const winTmpFile = path.join(os.tmpdir(), 'mdpdf-test-win.tmp');
      fs.writeFileSync(winTmpFile, 'win content', 'utf-8');
      try {
        const result = utils.readFile('file:///' + winTmpFile.replace(/\\/g, '/'));
        assert.strictEqual(result, 'win content');
      } finally {
        if (fs.existsSync(winTmpFile)) {
          fs.unlinkSync(winTmpFile);
        }
      }
    });

    it('should return empty string when path is a directory', function () {
      assert.strictEqual(utils.readFile(__dirname), '');
    });

    it('should preserve BOM in UTF-8 file', function () {
      const result = utils.readFile(tmpFileWithBom) as string;
      assert.strictEqual(result.charCodeAt(0), 0xFEFF, 'Expected BOM at start of file');
      assert.ok(result.indexOf('hello BOM') !== -1, 'Expected content after BOM');
    });

    it('logs "File not found" via logWarn for a non-existent file', function () {
      const calls: unknown[][] = [];
      logger.setLogSink({ info() {}, warn: (...a: unknown[]) => { calls.push(a); }, error() {}, show() {} });
      try {
        const result = utils.readFile('/nonexistent/file.txt');
        assert.strictEqual(result, '');
        assert.strictEqual(calls.length, 1);
        assert.match(String(calls[0][0]), /^File not found:/);
      } finally {
        logger.setLogSink(undefined);
      }
    });

    it('logs "Failed to read file" via logWarn when given a directory', function () {
      const calls: unknown[][] = [];
      logger.setLogSink({ info() {}, warn: (...a: unknown[]) => { calls.push(a); }, error() {}, show() {} });
      try {
        const result = utils.readFile(__dirname);
        assert.strictEqual(result, '');
        assert.strictEqual(calls.length, 1);
        assert.match(String(calls[0][0]), /^Failed to read file:/);
      } finally {
        logger.setLogSink(undefined);
      }
    });
  });

  describe('makeCss', function () {
    const fs = require('fs');
    const path = require('path');
    let tmpCssFile: string;

    before(function () {
      tmpCssFile = path.join(__dirname, 'test-make-css.tmp.css');
      fs.writeFileSync(tmpCssFile, 'body { color: red; }', 'utf-8');
    });

    after(function () {
      if (fs.existsSync(tmpCssFile)) {
        fs.unlinkSync(tmpCssFile);
      }
    });

    it('should wrap CSS content in style tags', function () {
      const result = utils.makeCss(tmpCssFile);
      assert.strictEqual(result, '\n<style>\nbody { color: red; }\n</style>\n');
    });

    it('should return empty string for a non-existent file', function () {
      assert.strictEqual(utils.makeCss('/nonexistent/file.css'), '');
    });
  });

  describe('convertImgPath', function () {
    it('should convert a relative path to a file URI', function () {
      assert.strictEqual(utils.convertImgPath('image.png', '/home/user/doc.md'), fileUri(path.resolve('/home/user', 'image.png')));
    });

    it('should convert an absolute path to a file URI', function () {
      assert.strictEqual(utils.convertImgPath('/images/photo.png', '/home/user/doc.md'), fileUri(path.resolve('/images/photo.png')));
    });

    it('should return https URLs unchanged', function () {
      assert.strictEqual(utils.convertImgPath('https://example.com/img.png', '/home/user/doc.md'), 'https://example.com/img.png');
    });

    it('should return http URLs unchanged', function () {
      assert.strictEqual(utils.convertImgPath('http://example.com/img.png', '/home/user/doc.md'), 'http://example.com/img.png');
    });

    it('should escape # in the path as %23', function () {
      const result = utils.convertImgPath('image#1.png', '/home/user/doc.md');
      assert.ok(result.indexOf('%23') !== -1, 'Expected %23 in result: ' + result);
    });

    it('should remove quotes from the path', function () {
      const result = utils.convertImgPath('"image.png"', '/home/user/doc.md');
      assert.ok(result.indexOf('"') === -1, 'Expected no quotes in result: ' + result);
    });

    it('should normalize file:// to file:///', function () {
      const result = utils.convertImgPath('file://image.png', '/home/user/doc.md');
      assert.ok(result.indexOf('file:///') === 0, 'Expected file:/// prefix in result: ' + result);
    });

    it('should return file:/// URLs unchanged', function () {
      assert.strictEqual(utils.convertImgPath('file:///home/user/image.png', '/home/user/doc.md'), 'file:///home/user/image.png');
    });

    it('should handle path with spaces', function () {
      assert.strictEqual(utils.convertImgPath('my image.png', '/home/user/doc.md'), fileUri(path.resolve('/home/user', 'my image.png')));
    });

    it('should resolve ../ in relative path', function () {
      assert.strictEqual(utils.convertImgPath('../../assets/img.png', '/home/user/docs/sub/doc.md'), fileUri(path.resolve('/home/user/docs/sub', '../../assets/img.png')));
    });

    it('should return data: URL unchanged', function () {
      assert.strictEqual(utils.convertImgPath('data:image/png;base64,abc', '/home/user/doc.md'), 'data:image/png;base64,abc');
    });

    it('should handle empty string src', function () {
      assert.strictEqual(utils.convertImgPath('', '/home/user/doc.md'), fileUri(path.resolve('/home/user', '')));
    });

    (process.platform === 'win32' ? it : it.skip)('should handle Windows absolute path', function () {
      assert.strictEqual(utils.convertImgPath('C:\\Users\\img.png', 'C:\\docs\\doc.md'), 'file:///C:/Users/img.png');
    });

    it('should decode %20 encoded spaces in path', function () {
      assert.strictEqual(utils.convertImgPath('my%20image.png', '/home/user/doc.md'), fileUri(path.resolve('/home/user', 'my image.png')));
    });

    it('should return https URL with query string unchanged', function () {
      assert.strictEqual(utils.convertImgPath('https://example.com/img.png?v=1', '/home/user/doc.md'), 'https://example.com/img.png?v=1');
    });

    it('should return https URL with fragment unchanged', function () {
      assert.strictEqual(utils.convertImgPath('https://example.com/img.svg#icon', '/home/user/doc.md'), 'https://example.com/img.svg#icon');
    });

    it('should convert Unicode relative path to file URI', function () {
      assert.strictEqual(utils.convertImgPath('画像/テスト.png', '/home/user/doc.md'), fileUri(path.resolve('/home/user', '画像/テスト.png')));
    });

    it('should escape all # characters in path', function () {
      const result = utils.convertImgPath('path/to/C#/image#1.png', '/home/user/doc.md');
      assert.ok(result.indexOf('#') === -1, 'Expected no # in result: ' + result);
      assert.ok(result.indexOf('%23') !== -1, 'Expected %23 in result: ' + result);
    });

    it('should keep a path as written when its percent-encoding is not valid', function () {
      const inDocs = function (name: string) { return fileUri(path.resolve('/home/user')) + '/' + name; };
      assert.strictEqual(utils.convertImgPath('img%FF.png', '/home/user/doc.md'), inDocs('img%FF.png'));
      assert.strictEqual(utils.convertImgPath('my%20img%E3%81.png', '/home/user/doc.md'), inDocs('my%20img%E3%81.png'));
      assert.strictEqual(utils.convertImgPath('50%.png', '/home/user/doc.md'), inDocs('50%.png'));
      assert.strictEqual(utils.convertImgPath('/home/user/img%FF.png', '/other/doc.md'), inDocs('img%FF.png'));
      assert.strictEqual(utils.convertImgPath('file:///home/user/img%FF.png', '/other/doc.md'), 'file:///home/user/img%FF.png');
    });

    it('should remove quotes and escape # when the percent-encoding is not valid', function () {
      const result = utils.convertImgPath('"a\'b#c%FF.png"', '/home/user/doc.md');
      assert.ok(result.endsWith('/ab%23c%FF.png'), result);
    });

    it('should return remote URLs unchanged when the percent-encoding is not valid UTF-8', function () {
      for (const url of ['https://example.com/caf%E9.png', 'https://example.com/img.png?scale=50%', 'data:image/svg+xml,<svg width="50%"/>']) {
        assert.strictEqual(utils.convertImgPath(url, '/home/user/doc.md'), url);
      }
    });

    it('should not crash when filename is empty string', function () {
      assert.doesNotThrow(function () {
        utils.convertImgPath('image.png', '');
      });
    });
  });

  describe('isExcludeFile', function () {
    it('should return false for an empty patterns array', function () {
      assert.strictEqual(utils.isExcludeFile('README.md', []), false);
    });

    it('should return false for undefined patterns', function () {
      assert.strictEqual(utils.isExcludeFile('README.md', undefined), false);
    });

    it('should return true when filename matches a pattern', function () {
      assert.strictEqual(utils.isExcludeFile('DRAFT-report.md', ['^DRAFT']), true);
    });

    it('should return true when filename matches the second pattern', function () {
      assert.strictEqual(utils.isExcludeFile('notes.txt', ['^DRAFT', '\\.txt$']), true);
    });

    it('should return false when filename matches no patterns', function () {
      assert.strictEqual(utils.isExcludeFile('report.md', ['^DRAFT', '\\.txt$']), false);
    });

    it('should match filename with regex special characters when pattern escapes them', function () {
      assert.strictEqual(utils.isExcludeFile('test[1].md', ['test\\[1\\]']), true);
    });

    it('should be case-sensitive by default', function () {
      assert.strictEqual(utils.isExcludeFile('README.md', ['^readme']), false);
    });

    it('should match empty filename against .* pattern', function () {
      assert.strictEqual(utils.isExcludeFile('', ['.*']), true);
    });
  });

  describe('resolveHref', function () {
    const path = require('path');
    const os = require('os');

    it('should return empty string for empty href', function () {
      assert.strictEqual(utils.resolveHref('', '/home/user/doc.md', false, '/workspace'), '');
    });

    it('should return undefined for undefined href', function () {
      assert.strictEqual(utils.resolveHref(undefined, '/home/user/doc.md', false, '/workspace'), undefined);
    });

    it('should return null for null href', function () {
      assert.strictEqual(utils.resolveHref(null, '/home/user/doc.md', false, '/workspace'), null);
    });

    it('should return http URL unchanged', function () {
      assert.strictEqual(
        utils.resolveHref('http://example.com/style.css', '/home/user/doc.md', false, '/workspace'),
        'http://example.com/style.css'
      );
    });

    it('should return https URL unchanged', function () {
      assert.strictEqual(
        utils.resolveHref('https://example.com/style.css', '/home/user/doc.md', false, '/workspace'),
        'https://example.com/style.css'
      );
    });

    it('should keep "@" in a versioned CDN URL', function () {
      assert.strictEqual(
        utils.resolveHref('https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css', '/home/user/doc.md', false, '/workspace'),
        'https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css'
      );
    });

    it('should return data URL unchanged', function () {
      assert.strictEqual(
        utils.resolveHref('data:text/css;base64,abc', '/home/user/doc.md', false, '/workspace'),
        'data:text/css;base64,abc'
      );
    });

    it('should expand ~ to the home directory as a file URI', function () {
      const expected = 'file://' + os.homedir() + '/styles/custom.css';
      assert.strictEqual(utils.resolveHref('~/styles/custom.css', '/home/user/doc.md', false, '/workspace'), expected);
    });

    it('should convert an absolute path to a file URI', function () {
      assert.strictEqual(utils.resolveHref('/etc/styles/custom.css', '/home/user/doc.md', false, '/workspace'), 'file:///etc/styles/custom.css');
    });

    it('should resolve a workspace-relative path when stylesRelativePathFile is false', function () {
      assert.strictEqual(utils.resolveHref('assets/style.css', '/home/user/doc.md', false, '/workspace'), 'file://' + path.join('/workspace', 'assets/style.css'));
    });

    it('should resolve a file-relative path when stylesRelativePathFile is true', function () {
      assert.strictEqual(utils.resolveHref('assets/style.css', '/home/user/doc.md', true, '/workspace'), 'file://' + path.join('/home/user', 'assets/style.css'));
    });

    it('should resolve a file-relative path when there is no workspace', function () {
      assert.strictEqual(utils.resolveHref('assets/style.css', '/home/user/doc.md', false, undefined), 'file://' + path.join('/home/user', 'assets/style.css'));
    });

    it('should resolve ../ in workspace-relative path', function () {
      const expected = 'file://' + path.join('/workspace', '../styles/custom.css');
      assert.strictEqual(utils.resolveHref('../styles/custom.css', '/home/user/doc.md', false, '/workspace'), expected);
    });

    it('should resolve ../ in file-relative path', function () {
      assert.strictEqual(
        utils.resolveHref('../styles/custom.css', '/home/user/doc.md', true, '/workspace'),
        'file://' + path.join('/home/user', '../styles/custom.css')
      );
    });

    it('should handle relative path with spaces', function () {
      assert.strictEqual(
        utils.resolveHref('my styles/custom.css', '/home/user/doc.md', false, '/workspace'),
        'file://' + path.join('/workspace', 'my styles/custom.css')
      );
    });

    it('should resolve fragment-bearing href as file-relative path', function () {
      assert.strictEqual(
        utils.resolveHref('style.css#print', '/home/user/doc.md', true, '/workspace'),
        'file://' + path.join('/home/user', 'style.css#print')
      );
    });

    it('should treat protocol-relative URL as absolute path', function () {
      assert.strictEqual(
        utils.resolveHref('//cdn.example.com/style.css', '/home/user/doc.md', false, '/workspace'),
        'file:////cdn.example.com/style.css'
      );
    });

    it('should treat file:// scheme href as relative path', function () {
      assert.strictEqual(
        utils.resolveHref('file:///home/user/style.css', '/home/user/doc.md', false, '/workspace'),
        'file://' + path.join('/workspace', 'file:/home/user/style.css')
      );
    });

    it('should resolve href with trailing slash as file-relative path', function () {
      assert.strictEqual(
        utils.resolveHref('styles/', '/home/user/doc.md', true, '/workspace'),
        'file://' + path.join('/home/user', 'styles/')
      );
    });

    it('should handle Windows absolute path', function () {
      assert.strictEqual(
        utils.resolveHref('C:\\styles\\custom.css', 'C:\\docs\\doc.md', false, 'C:\\workspace'),
        'file://C:\\styles\\custom.css'
      );
    });

    it('should handle UNC absolute path', function () {
      assert.strictEqual(
        utils.resolveHref('\\\\server\\share\\styles\\custom.css', 'C:\\docs\\doc.md', false, 'C:\\workspace'),
        'file://\\\\server\\share\\styles\\custom.css'
      );
    });
  });

  describe('resolveOutputDir', function () {
    const fs = require('fs');
    const os = require('os');
    const path = require('path');
    let tmpDir: string;
    let spaceDir: string;

    before(function () {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdpdf-test-'));
      spaceDir = path.join(tmpDir, 'my output');
      fs.mkdirSync(spaceDir);
    });

    after(function () {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    });

    it('should return filename when outputDirectory is empty', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', '', false, '/home/user/doc.md', '/workspace'),
        '/home/user/doc.pdf'
      );
    });

    it('should return filename when outputDirectory is null', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', null, false, '/home/user/doc.md', '/workspace'),
        '/home/user/doc.pdf'
      );
    });

    it('should return filename when outputDirectory is undefined', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', undefined, false, '/home/user/doc.md', '/workspace'),
        '/home/user/doc.pdf'
      );
    });

    it('should expand ~ to the home directory', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', '~/output', false, '/home/user/doc.md', '/workspace'),
        path.join(os.homedir(), 'output', 'doc.pdf')
      );
    });

    it('should use an absolute path when the directory exists', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', tmpDir, false, '/home/user/doc.md', '/workspace'),
        path.join(tmpDir, 'doc.pdf')
      );
    });

    it('should return null when the absolute directory does not exist', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', '/nonexistent/output', false, '/home/user/doc.md', '/workspace'),
        null
      );
    });

    it('should resolve a workspace-relative path when outputDirectoryRelativePathFile is false', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', 'build', false, '/home/user/doc.md', '/workspace'),
        path.join('/workspace', 'build', 'doc.pdf')
      );
    });

    it('should resolve a file-relative path when outputDirectoryRelativePathFile is true', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', 'build', true, '/home/user/doc.md', '/workspace'),
        path.join('/home/user', 'build', 'doc.pdf')
      );
    });

    it('should resolve a file-relative path when there is no workspace', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', 'build', false, '/home/user/doc.md', undefined),
        path.join('/home/user', 'build', 'doc.pdf')
      );
    });

    it('should handle relative path with spaces', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', 'my output', false, '/home/user/doc.md', '/workspace'),
        path.join('/workspace', 'my output', 'doc.pdf')
      );
    });

    it('should handle relative path with ../', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', '../build', false, '/home/user/doc.md', '/workspace'),
        path.join('/workspace', '../build', 'doc.pdf')
      );
    });

    it('should handle absolute path with spaces', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', spaceDir, false, '/home/user/doc.md', '/workspace'),
        path.join(spaceDir, 'doc.pdf')
      );
    });

    it('should handle trailing slash in absolute directory path', function () {
      const dirWithSlash = tmpDir + '/';
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', dirWithSlash, false, '/home/user/doc.md', '/workspace'),
        path.join(tmpDir, 'doc.pdf')
      );
    });

    it('should not expand ~ in the middle of path', function () {
      assert.strictEqual(
        utils.resolveOutputDir('/home/user/doc.pdf', 'foo/~/bar', false, '/home/user/doc.md', '/workspace'),
        path.join('/workspace', 'foo/~/bar', 'doc.pdf')
      );
    });

    (process.platform === 'win32' ? it : it.skip)('should handle Windows absolute path', function () {
      assert.strictEqual(
        utils.resolveOutputDir('C:\\docs\\doc.pdf', 'build', false, 'C:\\docs\\doc.md', 'C:\\workspace'),
        path.join('C:\\workspace', 'build', 'doc.pdf')
      );
    });
  });

  describe('escapeHtmlAttribute', function () {
    it('should escape characters that are special in an attribute value', function () {
      assert.strictEqual(utils.escapeHtmlAttribute('a&b"c<d>e'), 'a&amp;b&quot;c&lt;d&gt;e');
      assert.strictEqual(utils.escapeHtmlAttribute("it's"), 'it&#39;s');
    });

    it('should escape an ampersand that is already part of an entity', function () {
      assert.strictEqual(utils.escapeHtmlAttribute('&amp;'), '&amp;amp;');
    });

    it('should leave an ordinary URL unchanged', function () {
      assert.strictEqual(utils.escapeHtmlAttribute('https://example.com/x@2.css'), 'https://example.com/x@2.css');
    });
  });

  describe('buildStyleTags', function () {
    const baseDir = require('path').join(__dirname, '..', '..');

    it('should escape href values of markdown.styles and markdown-pdf.styles', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: true,
        highlight: false,
        highlightStyle: '',
        markdownStyles: ['https://example.com/m.css?a=1&b=2'],
        markdownPdfStyles: ['https://example.com/a"b.css'],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });
      assert.ok(result.includes('<link rel="stylesheet" href="https://example.com/m.css?a=1&amp;b=2" type="text/css">'));
      assert.ok(result.includes('<link rel="stylesheet" href="https://example.com/a&quot;b.css" type="text/css">'));
    });

    it('should include default styles when includeDefaultStyles is true', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: true,
        highlight: false,
        highlightStyle: '',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });
      assert.ok(result.indexOf('<style>') !== -1, 'Expected <style> tags in result');
    });

    it('should skip default styles when includeDefaultStyles is false', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: false,
        highlightStyle: '',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });
      assert.strictEqual(result, '');
    });

    it('should include highlight style when highlight is true with highlightStyle', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: true,
        highlightStyle: 'github.css',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });
      assert.ok(result.indexOf('<style>') !== -1, 'Expected highlight style in result');
    });

    it('should use tomorrow.css as the default highlight style', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: true,
        highlightStyle: '',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });
      assert.ok(result.indexOf('<style>') !== -1, 'Expected default highlight style in result');
    });

    it('should map legacy highlight style aliases to supported v11 style names', function () {
      const fallbacks: string[][] = [];
      const legacyResult = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: true,
        highlightStyle: 'github-gist.css',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        onMissingHighlightStyle: function (requestedStyle: string, resolvedStyle: string) {
          fallbacks.push([requestedStyle, resolvedStyle]);
        },
        resolveHrefFn: function (href: string) { return href; },
      });
      const currentResult = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: true,
        highlightStyle: 'github.css',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });

      assert.strictEqual(legacyResult, currentResult);
      assert.deepStrictEqual(fallbacks, [['github-gist.css', 'github.css']]);
    });

    it('should fallback to the default highlight style when the configured style does not exist', function () {
      const fallbacks: string[][] = [];
      const missingResult = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: true,
        highlightStyle: 'darcula.css',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        onMissingHighlightStyle: function (requestedStyle: string, resolvedStyle: string) {
          fallbacks.push([requestedStyle, resolvedStyle]);
        },
        resolveHrefFn: function (href: string) { return href; },
      });
      const defaultResult = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: true,
        highlightStyle: '',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });

      assert.strictEqual(missingResult, defaultResult);
      assert.deepStrictEqual(fallbacks, [['darcula.css', 'tomorrow.css']]);
    });

    it('should not warn before falling back when the configured highlight style does not exist', function () {
      const warnings: string[] = [];
      const originalWarn = console.warn;
      console.warn = function (message: string) {
        warnings.push(message);
      };

      try {
        const missingResult = utils.buildStyleTags({
          includeDefaultStyles: false,
          highlight: true,
          highlightStyle: 'darcula.css',
          markdownStyles: [],
          markdownPdfStyles: [],
          baseDir: baseDir,
          resolveHrefFn: function (href: string) { return href; },
        });
        const defaultResult = utils.buildStyleTags({
          includeDefaultStyles: false,
          highlight: true,
          highlightStyle: '',
          markdownStyles: [],
          markdownPdfStyles: [],
          baseDir: baseDir,
          resolveHrefFn: function (href: string) { return href; },
        });

        assert.strictEqual(missingResult, defaultResult);
        assert.deepStrictEqual(warnings, []);
      } finally {
        console.warn = originalWarn;
      }
    });

    it('should skip highlight style when highlight is false', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: false,
        highlightStyle: 'github.css',
        markdownStyles: [],
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return href; },
      });
      assert.strictEqual(result, '');
    });

    it('should add link tags for markdownPdfStyles', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: false,
        highlightStyle: '',
        markdownStyles: [],
        markdownPdfStyles: ['custom.css'],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return 'file:///resolved/' + href; },
      });
      assert.ok(result.indexOf('<link rel="stylesheet"') !== -1, 'Expected <link> tag');
      assert.ok(result.indexOf('file:///resolved/custom.css') !== -1, 'Expected resolved href');
    });

    it('should skip markdownStyles when value is a string instead of array', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: true,
        highlight: false,
        highlightStyle: '',
        markdownStyles: 'style.css' as any,
        markdownPdfStyles: [],
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return 'file:///resolved/' + href; },
      });
      assert.ok(result.indexOf('file:///resolved/style.css') === -1, 'Expected no link tag for string markdownStyles');
    });

    it('should use link tags for markdownPdfStyles when stylesInline is false', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: false,
        highlightStyle: '',
        markdownStyles: [],
        markdownPdfStyles: ['custom.css'],
        stylesInline: false,
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return 'file:///resolved/' + href; },
      });
      assert.ok(result.indexOf('<link rel="stylesheet"') !== -1, 'Expected <link> tag');
      assert.ok(result.indexOf('file:///resolved/custom.css') !== -1, 'Expected resolved href');
    });

    describe('with stylesInline', function () {
      const fs = require('fs');
      const os = require('os');
      let workspaceDir: string;
      let markdownFile: string;
      let warnings: string[];

      before(function () {
        workspaceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'styles-inline-'));
        fs.mkdirSync(path.join(workspaceDir, 'docs'));
        markdownFile = path.join(workspaceDir, 'docs', 'manual.md');
        fs.writeFileSync(path.join(workspaceDir, 'a.css'), 'h1 { color: red; }');
        fs.writeFileSync(path.join(workspaceDir, 'docs', 'a.css'), 'h1 { color: blue; }');
        fs.writeFileSync(path.join(workspaceDir, 'bom.css'), '\uFEFFh1 { color: red; }');
        fs.writeFileSync(path.join(workspaceDir, 'empty.css'), '');
        fs.writeFileSync(path.join(workspaceDir, 'utf16.css'), Buffer.from('\uFEFFh1 { color: red; }', 'utf16le'));
        // "\x96\xBE\x92\xA9" is a Japanese font name (Mincho) in Shift_JIS.
        fs.writeFileSync(path.join(workspaceDir, 'shift-jis.css'), Buffer.from('@charset "Shift_JIS"; h1 { font-family: "\x96\xBE\x92\xA9"; }', 'latin1'));
        fs.writeFileSync(path.join(workspaceDir, 'escape.css'), 'h1 { color: red; }</STYLE ><script>alert(1)</script>');
      });

      after(function () {
        fs.rmSync(workspaceDir, { recursive: true, force: true });
      });

      // Resolves hrefs with the real resolveHref(), as extension.ts does.
      function build(href: string | string[], stylesInline: unknown, stylesRelativePathFile = false): string {
        warnings = [];
        logger.setLogSink({ info() {}, warn: (message: string) => { warnings.push(message); }, error() {}, show() {} });
        try {
          return utils.buildStyleTags({
            includeDefaultStyles: false,
            highlight: false,
            highlightStyle: '',
            markdownStyles: [],
            markdownPdfStyles: Array.isArray(href) ? href : [href],
            stylesInline: stylesInline as boolean,
            baseDir: baseDir,
            resolveHrefFn: function (h: string) {
              return utils.resolveHref(h, markdownFile, stylesRelativePathFile, workspaceDir) || '';
            },
          });
        } finally {
          logger.setLogSink(undefined);
        }
      }

      it('should embed a file given as an absolute path', function () {
        assert.strictEqual(build(path.join(workspaceDir, 'a.css'), true), '\n<style>\nh1 { color: red; }\n</style>\n');
      });

      // Later stylesheets override earlier ones, so the order matters.
      it('should keep the order of embedded and linked stylesheets', function () {
        const url = 'https://example.com/b.css';
        assert.strictEqual(
          build(['a.css', url, 'docs/a.css'], true),
          '\n<style>\nh1 { color: red; }\n</style>\n' +
          '<link rel="stylesheet" href="' + url + '" type="text/css">' +
          '\n<style>\nh1 { color: blue; }\n</style>\n'
        );
      });

      it('should resolve a relative path from the workspace folder', function () {
        assert.strictEqual(build('a.css', true), '\n<style>\nh1 { color: red; }\n</style>\n');
      });

      it('should resolve a relative path from the Markdown file when stylesRelativePathFile is true', function () {
        assert.strictEqual(build('a.css', true, true), '\n<style>\nh1 { color: blue; }\n</style>\n');
      });

      it('should expand a path that starts with ~', function () {
        const saved = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE };
        process.env.HOME = workspaceDir;
        process.env.USERPROFILE = workspaceDir;
        try {
          assert.strictEqual(build('~/a.css', true), '\n<style>\nh1 { color: red; }\n</style>\n');
        } finally {
          for (const [key, value] of Object.entries(saved)) {
            if (value === undefined) {
              delete process.env[key];
            } else {
              process.env[key] = value;
            }
          }
        }
      });

      for (const href of ['https://example.com/a.css', 'http://example.com/a.css', 'data:text/css,h1%7Bcolor:red%7D']) {
        it('should keep a link tag for ' + href, function () {
          assert.strictEqual(build(href, true), '<link rel="stylesheet" href="' + href + '" type="text/css">');
          assert.deepStrictEqual(warnings, []);
        });
      }

      it('should remove a byte order mark so that the first rule applies', function () {
        assert.strictEqual(build('bom.css', true), '\n<style>\nh1 { color: red; }\n</style>\n');
      });

      it('should fall back to a link tag and warn when the CSS contains a closing style tag', function () {
        const result = build('escape.css', true);
        assert.ok(result.startsWith('<link rel="stylesheet" href="file://'), result);
        assert.ok(!result.includes('<script>'), result);
        assert.strictEqual(warnings.length, 1);
        assert.match(warnings[0], /escape\.css/);
      });

      // The browser may still resolve the link, for example when the path is percent-encoded.
      it('should keep a link tag and warn when the file cannot be read', function () {
        assert.ok(build('my%20style.css', true).startsWith('<link rel="stylesheet" href="file://'));
        assert.strictEqual(warnings.length, 1);
        assert.match(warnings[0], /^File not found:/);
      });

      for (const name of ['utf16.css', 'shift-jis.css']) {
        it('should keep a link tag and warn when the file is not UTF-8: ' + name, function () {
          assert.ok(build(name, true).startsWith('<link rel="stylesheet" href="file://'));
          assert.strictEqual(warnings.length, 1);
          assert.match(warnings[0], /not valid UTF-8/);
        });
      }

      it('should write nothing for an empty file', function () {
        assert.strictEqual(build('empty.css', true), '');
        assert.deepStrictEqual(warnings, []);
      });

      for (const value of [false, 'false', 'true', 1, null, undefined]) {
        it('should use a link tag when stylesInline is ' + JSON.stringify(value), function () {
          assert.ok(build('a.css', value).startsWith('<link rel="stylesheet" href="file://'));
        });
      }
    });

    describe('with chosenByDocument', function () {
      const os = require('os');
      const { execFileSync } = require('child_process');
      let dir: string;
      let warnings: string[];

      before(function () {
        dir = fs.mkdtempSync(path.join(os.tmpdir(), 'styles-css-file-'));
        fs.writeFileSync(path.join(dir, 'a.css'), 'h1 { color: red; }');
        fs.writeFileSync(path.join(dir, 'import.css'), '@IMPORT "b.css";');
      });

      after(function () {
        fs.rmSync(dir, { recursive: true, force: true });
      });

      /** Builds the tag for a style sheet. With realName, the path is a link to that file. */
      function build(name: string, chosenByDocument: boolean | undefined, realName?: string): string {
        warnings = [];
        logger.setLogSink({ info() {}, warn: (message: string) => { warnings.push(message); }, error() {}, show() {} });
        const realpath = realName ? mock.method(fs.realpathSync, 'native', () => path.join(dir, realName)) : undefined;
        try {
          return utils.buildStyleTags({
            includeDefaultStyles: false,
            highlight: false,
            highlightStyle: '',
            markdownStyles: [],
            markdownPdfStyles: [name],
            stylesInline: true,
            chosenByDocument,
            baseDir,
            resolveHrefFn: (href: string) => utils.resolveHref(href, path.join(dir, 'main.md'), true, undefined) || '',
          });
        } finally {
          realpath?.mock.restore();
          logger.setLogSink(undefined);
        }
      }

      it('should embed a file whose real name ends with .css', function () {
        assert.strictEqual(build('a.css', true), '\n<style>\nh1 { color: red; }\n</style>\n');
        assert.deepStrictEqual(warnings, []);
      });

      it('should keep a link tag and warn when the path leads to another kind of file', function () {
        const result = build('a.css', true, 'secret.txt');
        assert.ok(result.startsWith('<link rel="stylesheet" href="file://'), result);
        assert.strictEqual(warnings.length, 1);
        assert.match(warnings[0], /does not end with "\.css"/);
      });

      it('should keep a link tag and warn when the file does not exist', function () {
        assert.ok(build('missing.css', true).startsWith('<link rel="stylesheet" href="file://'));
        assert.strictEqual(warnings.length, 1);
      });

      it('should keep a link tag and warn when the CSS contains @import', function () {
        const result = build('import.css', true);
        assert.ok(result.startsWith('<link rel="stylesheet" href="file://'), result);
        assert.strictEqual(warnings.length, 1);
        assert.match(warnings[0], /contains "@import"/);
      });

      it('should find the real name behind a Windows short name', function (t) {
        const longPath = path.join(dir, 'notes long.css_backup');
        fs.writeFileSync(longPath, 'SECRET TEXT');
        const shortPath: string = process.platform === 'win32'
          ? execFileSync('cmd.exe', ['/d', '/c', `for %I in ("${longPath}") do @echo %~sI`], { encoding: 'utf-8', windowsVerbatimArguments: true }).trim()
          : '';
        if (!/~\d+\.css$/i.test(shortPath)) {
          t.skip('short names are not available');
          return;
        }
        const result = build(path.basename(shortPath), true);
        assert.ok(result.startsWith('<link rel="stylesheet" href="file://'), result);
        assert.match(warnings[0], /does not end with "\.css"/);
      });

      it('should embed as before when it is not set', function () {
        assert.strictEqual(build('a.css', undefined, 'secret.txt'), '\n<style>\nh1 { color: red; }\n</style>\n');
        assert.strictEqual(build('import.css', undefined), '\n<style>\n@IMPORT "b.css";\n</style>\n');
        assert.deepStrictEqual(warnings, []);
      });
    });

    it('should skip markdownPdfStyles when value is a string instead of array', function () {
      const result = utils.buildStyleTags({
        includeDefaultStyles: false,
        highlight: false,
        highlightStyle: '',
        markdownStyles: [],
        markdownPdfStyles: 'custom.css' as any,
        baseDir: baseDir,
        resolveHrefFn: function (href: string) { return 'file:///resolved/' + href; },
      });
      assert.strictEqual(result, '');
    });

    it('should propagate exception from resolveHrefFn', function () {
      assert.throws(function () {
        utils.buildStyleTags({
          includeDefaultStyles: false,
          highlight: false,
          highlightStyle: '',
          markdownStyles: [],
          markdownPdfStyles: ['will-throw.css'],
          baseDir: baseDir,
          resolveHrefFn: function () { throw new Error('resolve failed'); },
        });
      }, /resolve failed/);
    });
  });

  describe('buildPdfOptions', function () {
    it('should use format when width and height are both empty', function () {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '',
        format: 'A4',
        orientation: '',
        scale: 1,
        displayHeaderFooter: false,
        headerTemplate: '',
        footerTemplate: '',
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      assert.strictEqual(result.format, 'A4');
      assert.strictEqual(result.width, '');
      assert.strictEqual(result.height, '');
    });

    it('should clear format when width is specified', function () {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '10cm',
        height: '',
        format: 'A4',
        orientation: '',
        scale: 1,
        displayHeaderFooter: false,
        headerTemplate: '',
        footerTemplate: '',
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      assert.strictEqual(result.format, '');
      assert.strictEqual(result.width, '10cm');
    });

    it('should clear format when height is specified', function () {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '15cm',
        format: 'A4',
        orientation: '',
        scale: 1,
        displayHeaderFooter: false,
        headerTemplate: '',
        footerTemplate: '',
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      assert.strictEqual(result.format, '');
      assert.strictEqual(result.height, '15cm');
    });

    it('should set landscape true when orientation is landscape', function () {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '',
        format: 'A4',
        orientation: 'landscape',
        scale: 1,
        displayHeaderFooter: false,
        headerTemplate: '',
        footerTemplate: '',
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      assert.strictEqual(result.landscape, true);
    });

    it('should set landscape false when orientation is not landscape', function () {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '',
        format: 'A4',
        orientation: 'portrait',
        scale: 1,
        displayHeaderFooter: false,
        headerTemplate: '',
        footerTemplate: '',
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      assert.strictEqual(result.landscape, false);
    });

    it('should apply transformTemplate to headerTemplate and footerTemplate', function () {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '',
        format: 'A4',
        orientation: '',
        scale: 1,
        displayHeaderFooter: true,
        headerTemplate: '%%ISO-DATE%%',
        footerTemplate: '%%ISO-TIME%%',
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      assert.ok((result.headerTemplate as string).match(/^\d{4}-\d{2}-\d{2}$/), 'headerTemplate should be a date: ' + result.headerTemplate);
      assert.ok((result.footerTemplate as string).match(/^\d{2}:\d{2}:\d{2}$/), 'footerTemplate should be a time: ' + result.footerTemplate);
    });
  });

  describe('buildImageOptions', function () {
    it('should set quality to undefined for PNG', function () {
      const result = utils.buildImageOptions({
        path: '/out/test.png',
        type: 'png',
        quality: 100,
        clip: { x: null, y: null, width: null, height: null },
        omitBackground: false,
      });
      assert.strictEqual(result.quality, undefined);
      assert.strictEqual(result.fullPage, true);
      assert.strictEqual(result.clip, undefined);
    });

    it('should use quality value for JPEG', function () {
      const result = utils.buildImageOptions({
        path: '/out/test.jpeg',
        type: 'jpeg',
        quality: 85,
        clip: { x: null, y: null, width: null, height: null },
        omitBackground: false,
      });
      assert.strictEqual(result.quality, 85);
      assert.strictEqual(result.fullPage, true);
    });

    it('should use clip and set fullPage false when all clip values are non-null', function () {
      const result = utils.buildImageOptions({
        path: '/out/test.jpeg',
        type: 'jpeg',
        quality: 100,
        clip: { x: 0, y: 0, width: 800, height: 600 },
        omitBackground: false,
      });
      assert.strictEqual(result.fullPage, false);
      assert.deepStrictEqual(result.clip, { x: 0, y: 0, width: 800, height: 600 });
    });

    it('should ignore clip and set fullPage true when any clip value is null', function () {
      const result = utils.buildImageOptions({
        path: '/out/test.png',
        type: 'png',
        quality: 100,
        clip: { x: 0, y: null, width: 800, height: 600 },
        omitBackground: true,
      });
      assert.strictEqual(result.fullPage, true);
      assert.strictEqual(result.clip, undefined);
      assert.strictEqual(result.omitBackground, true);
    });

    it('should set omitBackground false when specified', function () {
      const result = utils.buildImageOptions({
        path: '/out/test.png',
        type: 'png',
        quality: 100,
        clip: { x: null, y: null, width: null, height: null },
        omitBackground: false,
      });
      assert.strictEqual(result.omitBackground, false);
    });

    it('should set fullPage true when all clip values are null', function () {
      const result = utils.buildImageOptions({
        path: '/out/test.jpeg',
        type: 'jpeg',
        quality: 80,
        clip: { x: null, y: null, width: null, height: null },
        omitBackground: false,
      });
      assert.strictEqual(result.fullPage, true);
      assert.strictEqual(result.clip, undefined);
      assert.strictEqual(result.quality, 80);
    });

    it('should accept quality 0 for JPEG as valid boundary', function () {
      const result = utils.buildImageOptions({
        path: '/out/test.jpeg',
        type: 'jpeg',
        quality: 0,
        clip: { x: null, y: null, width: null, height: null },
        omitBackground: false,
      });
      assert.strictEqual(result.quality, 0);
    });
  });

  describe('buildHighlightCallback', function () {
    const hljs = require('highlight.js');
    const escapeHtml = require('markdown-it')().utils.escapeHtml;

    it('should return mermaid div when lang matches mermaid', function () {
      const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
      const result = highlight('graph TD;', 'mermaid');
      assert.strictEqual(result, '<div class="mermaid">graph TD;</div>');
    });

    it('should return mermaid div for case-insensitive match', function () {
      const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
      const result = highlight('graph TD;', 'Mermaid');
      assert.strictEqual(result, '<div class="mermaid">graph TD;</div>');
    });

    it('should highlight known language with hljs', function () {
      const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
      const result = highlight('var x = 1;', 'javascript');
      assert.ok(result.indexOf('<pre class="hljs"><code><div>') === 0);
      assert.ok(result.indexOf('</div></code></pre>') > 0);
      assert.ok(result.indexOf('<span') > 0);
    });

    it('should call hljs.highlight with v11 options object', function () {
      const stubHljs = {
        getLanguage: function () { return true; },
        highlight: function (str: string, options: any) {
          assert.strictEqual(str, 'var x = 1;');
          assert.deepStrictEqual(options, { language: 'javascript', ignoreIllegals: true });
          return { value: '<span class="hljs-keyword">var</span> x = 1;' };
        },
      };
      const highlight = utils.buildHighlightCallback(stubHljs as any, escapeHtml);
      const result = highlight('var x = 1;', 'javascript');
      assert.strictEqual(result, '<pre class="hljs"><code><div><span class="hljs-keyword">var</span> x = 1;</div></code></pre>');
    });

    it('should escape and wrap when lang is unknown', function () {
      const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
      const result = highlight('<script>alert("xss")</script>', 'unknownlang999');
      assert.ok(result.indexOf('<pre class="hljs"><code><div>') === 0);
      assert.ok(result.indexOf('<script>') === -1, 'should escape HTML');
      assert.ok(result.indexOf('&lt;script&gt;') > 0);
    });

    it('should escape and wrap when lang is empty string', function () {
      const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
      const result = highlight('plain text', '');
      assert.strictEqual(result, '<pre class="hljs"><code><div>plain text</div></code></pre>');
    });

    it('should fallback to escapeHtml when hljs.highlight throws', function () {
      const badHljs = {
        getLanguage: function () { return true; },
        highlight: function () { throw new Error('hljs error'); },
      };
      const highlight = utils.buildHighlightCallback(badHljs as any, escapeHtml);
      const result = highlight('<b>code</b>', 'javascript');
      assert.ok(result.indexOf('<pre class="hljs"><code><div>') === 0);
      assert.ok(result.indexOf('&lt;b&gt;') > 0);
    });

    it('should escape only angle brackets in a mermaid diagram', function () {
      const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
      const source = 'graph TD\nA["<b>x</b>"] & B --> C["\'1 &lt; 2\'"]\n';
      assert.strictEqual(
        highlight(source, 'mermaid'),
        '<div class="mermaid">graph TD\nA["&lt;b&gt;x&lt;/b&gt;"] & B --&gt; C["\'1 &lt; 2\'"]\n</div>'
      );
    });

    it('should keep </br> in a mermaid diagram as a line break', function () {
      const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
      assert.strictEqual(
        highlight('A->>B: a</br>b</BR >c</br/>d<br/>e</brx>f', 'mermaid'),
        '<div class="mermaid">A-&gt;&gt;B: a&lt;br&gt;b&lt;br&gt;c&lt;br&gt;d&lt;br/&gt;e&lt;/brx&gt;f</div>'
      );
    });
  });

  describe('buildMarkdownItOptions', function () {
    it('should always set html to true', function () {
      const result = utils.buildMarkdownItOptions({
        breaks: false,
        hljs: {} as any,
        escapeHtml: function (s: string) { return s; },
      });
      assert.strictEqual(result.html, true);
    });

    it('should pass through breaks value', function () {
      const result = utils.buildMarkdownItOptions({
        breaks: true,
        hljs: {} as any,
        escapeHtml: function (s: string) { return s; },
      });
      assert.strictEqual(result.breaks, true);
    });

    it('should set highlight as a function', function () {
      const result = utils.buildMarkdownItOptions({
        breaks: false,
        hljs: { getLanguage: function () { return false; } } as any,
        escapeHtml: function (s: string) { return s; },
      });
      assert.strictEqual(typeof result.highlight, 'function');
    });

    it('should handle undefined breaks', function () {
      const result = utils.buildMarkdownItOptions({
        breaks: undefined,
        hljs: {} as any,
        escapeHtml: function (s: string) { return s; },
      });
      assert.strictEqual(result.breaks, undefined);
    });
  });

  describe('buildPlantumlOptions', function () {
    it('should use frontmatter values when provided', function () {
      const result = utils.buildPlantumlOptions({
        frontmatterOpenMarker: '@startgantt',
        frontmatterCloseMarker: '@endgantt',
        settingsOpenMarker: '@startuml',
        settingsCloseMarker: '@enduml',
        server: 'http://plantuml.example.com',
      });
      assert.strictEqual(result.openMarker, '@startgantt');
      assert.strictEqual(result.closeMarker, '@endgantt');
      assert.strictEqual(result.server, 'http://plantuml.example.com');
    });

    it('should fallback to settings when frontmatter is undefined', function () {
      const result = utils.buildPlantumlOptions({
        frontmatterOpenMarker: undefined,
        frontmatterCloseMarker: undefined,
        settingsOpenMarker: '@startuml',
        settingsCloseMarker: '@enduml',
        server: 'http://server.example.com',
      });
      assert.strictEqual(result.openMarker, '@startuml');
      assert.strictEqual(result.closeMarker, '@enduml');
    });

    it('should fallback to defaults when both frontmatter and settings are empty', function () {
      const result = utils.buildPlantumlOptions({
        frontmatterOpenMarker: undefined,
        frontmatterCloseMarker: undefined,
        settingsOpenMarker: '',
        settingsCloseMarker: '',
        server: '',
      });
      assert.strictEqual(result.openMarker, '@startuml');
      assert.strictEqual(result.closeMarker, '@enduml');
      assert.strictEqual(result.server, '');
    });

    it('should pass server value through', function () {
      const result = utils.buildPlantumlOptions({
        frontmatterOpenMarker: undefined,
        frontmatterCloseMarker: undefined,
        settingsOpenMarker: '@startuml',
        settingsCloseMarker: '@enduml',
        server: 'https://custom.plantuml.server/svg',
      });
      assert.strictEqual(result.server, 'https://custom.plantuml.server/svg');
    });

    it('should allow mixed frontmatter and settings overrides', function () {
      const result = utils.buildPlantumlOptions({
        frontmatterOpenMarker: '@startmindmap',
        frontmatterCloseMarker: undefined,
        settingsOpenMarker: '@startuml',
        settingsCloseMarker: '@enduml',
        server: '',
      });
      assert.strictEqual(result.openMarker, '@startmindmap');
      assert.strictEqual(result.closeMarker, '@enduml');
    });
  });

  describe('buildHtmlViewData', function () {
    it('should build script tag from mermaidServer', function () {
      const result = utils.buildHtmlViewData({
        content: '<h1>Hello</h1>',
        title: 'test.md',
        style: '<style>body{}</style>',
        mermaidServer: 'https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js',
      });
      assert.strictEqual(result.mermaid, '<script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>');
    });

    it('should pass through title, style, and content', function () {
      const result = utils.buildHtmlViewData({
        content: '<p>body</p>',
        title: 'README.md',
        style: '<style>h1{color:red}</style>',
        mermaidServer: '',
      });
      assert.strictEqual(result.title, 'README.md');
      assert.strictEqual(result.style, '<style>h1{color:red}</style>');
      assert.strictEqual(result.content, '<p>body</p>');
    });

    it('should handle empty mermaidServer', function () {
      const result = utils.buildHtmlViewData({
        content: '',
        title: '',
        style: '',
        mermaidServer: '',
      });
      assert.strictEqual(result.mermaid, '<script src=""></script>');
    });

    describe('in the template', function () {
      const template = fs.readFileSync(path.join(__dirname, '..', '..', 'template', 'template.html'), 'utf-8');
      const config = { content: '<p>x</p>', title: 't', style: '', mermaidServer: 'https://example.com/mermaid.js' };

      function readMermaidConfig(html: string): Record<string, unknown> {
        const script = /<script>([\s\S]*?)<\/script>/.exec(html)![1];
        let result: Record<string, unknown> = {};
        new Function('mermaid', 'document', script)(
          { initialize: (value: Record<string, unknown>) => { result = value; } },
          { body: { classList: { contains: () => false } } },
        );
        return result;
      }

      it('should not change the Mermaid settings by default', function () {
        const html = utils.renderTemplate(template, utils.buildHtmlViewData(config));
        assert.deepStrictEqual(readMermaidConfig(html), { startOnLoad: true, theme: 'default' });
        assert.match(html, /mermaid\.initialize\(\{\r?\n {6}startOnLoad: true,\r?\n {6}theme: /);
        assert.strictEqual(utils.renderTemplate(template, utils.buildHtmlViewData({ ...config, lockDiagramStyles: false })), html);
      });

      it('should keep diagrams from setting CSS when asked to', function () {
        const html = utils.renderTemplate(template, utils.buildHtmlViewData({ ...config, lockDiagramStyles: true }));
        assert.deepStrictEqual(readMermaidConfig(html), {
          startOnLoad: true,
          secure: [
            'secure', 'securityLevel', 'startOnLoad', 'maxTextSize', 'suppressErrorRendering', 'maxEdges',
            'themeCSS', 'fontFamily', 'altFontFamily',
          ],
          theme: 'default',
        });
      });
    });

    it('should pass through empty content fields unchanged', function () {
      const result = utils.buildHtmlViewData({
        content: '',
        title: 'empty.md',
        style: '',
        mermaidServer: 'https://example.com/mermaid.js',
      });
      assert.strictEqual(result.title, 'empty.md');
      assert.strictEqual(result.content, '');
    });
  });

  describe('buildPdfOptions edge cases', function () {
    it('should pass through margin object', function () {
      const margin = { top: '10mm', right: '15mm', bottom: '10mm', left: '15mm' };
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '',
        format: 'A4',
        orientation: '',
        scale: 1,
        displayHeaderFooter: false,
        headerTemplate: '',
        footerTemplate: '',
        printBackground: true,
        pageRanges: '',
        margin: margin,
      });
      assert.deepStrictEqual(result.margin, margin);
    });

    // Chromium prints its own header or footer when the template is an empty string (#405).
    const buildTemplates = (headerTemplate: string, footerTemplate: string) => {
      const result = utils.buildPdfOptions({
        path: '/out/test.pdf',
        width: '',
        height: '',
        format: 'A4',
        orientation: '',
        scale: 1,
        displayHeaderFooter: true,
        headerTemplate: headerTemplate,
        footerTemplate: footerTemplate,
        printBackground: true,
        pageRanges: '',
        margin: { top: '', right: '', bottom: '', left: '' },
      });
      return { header: result.headerTemplate, footer: result.footerTemplate };
    };

    it('should replace an empty headerTemplate with an empty element and keep the footer', function () {
      assert.deepStrictEqual(buildTemplates('', '<p>footer</p>'), { header: '<div></div>', footer: '<p>footer</p>' });
    });

    it('should replace an empty footerTemplate with an empty element and keep the header', function () {
      assert.deepStrictEqual(buildTemplates('<p>header</p>', ''), { header: '<p>header</p>', footer: '<div></div>' });
    });
  });

  describe('resolveExportTypes', function () {
    it('should return single-element array for direct format "pdf"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('pdf', undefined), ['pdf']);
    });

    it('should return single-element array for direct format "html"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('html', undefined), ['html']);
    });

    it('should return single-element array for direct format "png"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('png', undefined), ['png']);
    });

    it('should return single-element array for direct format "jpeg"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('jpeg', undefined), ['jpeg']);
    });

    it('should return all formats for "all"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('all', undefined), ['html', 'pdf', 'png', 'jpeg']);
    });

    it('should wrap string configuredType in array for "settings"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('settings', 'html'), ['html']);
    });

    it('should return array configuredType as-is for "settings"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('settings', ['pdf', 'html']), ['pdf', 'html']);
    });

    it('should default to ["pdf"] when configuredType is undefined for "settings"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('settings', undefined), ['pdf']);
    });

    it('should default to ["pdf"] when configuredType is empty string for "settings"', function () {
      assert.deepStrictEqual(utils.resolveExportTypes('settings', ''), ['pdf']);
    });

    it('should return null for invalid type "docx"', function () {
      assert.strictEqual(utils.resolveExportTypes('docx', undefined), null);
    });

    it('should return null for empty string', function () {
      assert.strictEqual(utils.resolveExportTypes('', undefined), null);
    });

    it('should return null for undefined', function () {
      assert.strictEqual(utils.resolveExportTypes(undefined, undefined), null);
    });
  });

  describe('transformImageHref', function () {
    it('should decode URI and remove quotes for html type', function () {
      assert.strictEqual(utils.transformImageHref('image%20file.png', 'html', '/doc/test.md'), 'image file.png');
    });

    it('should remove single quotes from href for html type', function () {
      assert.strictEqual(utils.transformImageHref('\'image.png\'', 'html', '/doc/test.md'), 'image.png');
    });

    it('should remove double quotes from href for html type', function () {
      assert.strictEqual(utils.transformImageHref('"image.png"', 'html', '/doc/test.md'), 'image.png');
    });

    it('should return plain path unchanged for html type', function () {
      assert.strictEqual(utils.transformImageHref('image.png', 'html', '/doc/test.md'), 'image.png');
    });

    it('should delegate to convertImgPath for pdf type', function () {
      assert.strictEqual(utils.transformImageHref('image.png', 'pdf', '/doc/test.md'), utils.convertImgPath('image.png', '/doc/test.md'));
    });

    it('should delegate to convertImgPath for png type', function () {
      assert.strictEqual(utils.transformImageHref('image.png', 'png', '/doc/test.md'), utils.convertImgPath('image.png', '/doc/test.md'));
    });

    it('should delegate to convertImgPath for jpeg type', function () {
      assert.strictEqual(utils.transformImageHref('image.png', 'jpeg', '/doc/test.md'), utils.convertImgPath('image.png', '/doc/test.md'));
    });

    it('should handle encoded special characters for html type', function () {
      assert.strictEqual(utils.transformImageHref('img%23%26name.png', 'html', '/doc/test.md'), 'img#&name.png');
    });
  });

  describe('transformHtmlBlock', function () {
    it('should transform a single img tag src', function () {
      const result = utils.transformHtmlBlock('<img src="photo.png">', '/doc/test.md');
      assert.ok(result.indexOf('file://') >= 0);
      assert.ok(result.indexOf('photo.png') >= 0);
    });

    it('should transform multiple img tags', function () {
      const result = utils.transformHtmlBlock('<img src="a.png"><img src="b.png">', '/doc/test.md');
      assert.ok(result.indexOf('a.png') >= 0);
      assert.ok(result.indexOf('b.png') >= 0);
      const matches = result.match(/file:\/\//g);
      assert.strictEqual(matches!.length, 2);
    });

    it('should return html unchanged when no img tags', function () {
      const result = utils.transformHtmlBlock('<p>Hello world</p>', '/doc/test.md');
      assert.ok(result.indexOf('Hello world') >= 0);
    });

    it('should handle empty html string', function () {
      assert.strictEqual(utils.transformHtmlBlock('', '/doc/test.md'), '');
    });

    it('should keep the other images when the percent-encoding of one src is not valid', function () {
      const result = utils.transformHtmlBlock('<img src="img%FF.png"><img src="50%.png"><img src="photo.png">', '/doc/test.md');
      const folder = fileUri(path.resolve('/doc'));
      assert.strictEqual(result, ['img%FF.png', '50%.png', 'photo.png'].map((name) => `<img src="${folder}/${name}">`).join(''));
    });

    it('should handle relative path images', function () {
      const result = utils.transformHtmlBlock('<img src="images/photo.png">', '/doc/test.md');
      assert.ok(result.indexOf('file://') >= 0);
      assert.ok(result.indexOf('photo.png') >= 0);
    });

    it('should handle absolute path images', function () {
      const result = utils.transformHtmlBlock('<img src="/abs/photo.png">', '/doc/test.md');
      assert.ok(result.indexOf('file://') >= 0);
      assert.ok(result.indexOf('/abs/photo.png') >= 0);
    });

    it('should rewrite the real src attribute and preserve data-src', function () {
      const result = utils.transformHtmlBlock('<img data-src="lazy.png" src="real.png">', '/doc/test.md');
      const realUri = fileUri(path.resolve('/doc', 'real.png'));
      assert.ok(result.indexOf('data-src="lazy.png"') >= 0);
      assert.ok(result.indexOf('src="' + realUri + '"') >= 0);
      assert.ok(result.indexOf('data-src="lazy.png" src="' + realUri + '"') >= 0);
    });

    it('should handle spacing around src equals', function () {
      const result = utils.transformHtmlBlock('<img src = "photo.png">', '/doc/test.md');
      assert.strictEqual(result, '<img src = "' + fileUri(path.resolve('/doc', 'photo.png')) + '">');
    });

    it('should handle unquoted src attributes', function () {
      const result = utils.transformHtmlBlock('<img src=photo.png>', '/doc/test.md');
      assert.ok(result.indexOf('src="' + fileUri(path.resolve('/doc', 'photo.png')) + '"') >= 0);
    });

    it('should handle multiple images with mixed attribute ordering', function () {
      const result = utils.transformHtmlBlock(
        '<img data-src="lazy.png" src="real.png"><img alt="desc" src = "photo.png">',
        '/doc/test.md',
      );
      const realUri = fileUri(path.resolve('/doc', 'real.png'));
      const photoUri = fileUri(path.resolve('/doc', 'photo.png'));
      assert.strictEqual(
        result,
        '<img data-src="lazy.png" src="' + realUri + '"><img alt="desc" src = "' + photoUri + '">',
      );
    });

    it('should handle self-closing img tags', function () {
      const result = utils.transformHtmlBlock('<img src="photo.png" />', '/doc/test.md');
      assert.ok(result.indexOf('file://') >= 0);
      assert.ok(result.indexOf('photo.png') >= 0);
    });

    it('should handle img tags with other attributes', function () {
      const result = utils.transformHtmlBlock('<img alt="desc" src="photo.png" width="100">', '/doc/test.md');
      assert.ok(result.indexOf('alt="desc"') >= 0);
      assert.ok(result.indexOf('width="100"') >= 0);
      assert.ok(result.indexOf('src="' + fileUri(path.resolve('/doc', 'photo.png')) + '"') >= 0);
    });

    it('should handle quotes that contain a greater-than sign', function () {
      const result = utils.transformHtmlBlock('<img alt="a > b" src="photo.png">', '/doc/test.md');
      assert.ok(result.indexOf('alt="a > b"') >= 0);
      assert.ok(result.indexOf('src="' + fileUri(path.resolve('/doc', 'photo.png')) + '"') >= 0);
    });

    it('should preserve quoted non-src attributes that contain src text', function () {
      const result = utils.transformHtmlBlock('<img alt="look src=bad.png" src="real.png">', '/doc/test.md');
      assert.strictEqual(result, '<img alt="look src=bad.png" src="' + fileUri(path.resolve('/doc', 'real.png')) + '">');
    });

    it('should ignore img text inside comments', function () {
      const result = utils.transformHtmlBlock('<!-- <img src="x.png"> -->', '/doc/test.md');
      assert.strictEqual(result, '<!-- <img src="x.png"> -->');
    });

    it('should ignore img text inside quoted attributes on other tags', function () {
      const result = utils.transformHtmlBlock('<p title="<img src=x.png>">x</p>', '/doc/test.md');
      assert.strictEqual(result, '<p title="<img src=x.png>">x</p>');
    });

    it('should ignore custom element names that start with img', function () {
      const result = utils.transformHtmlBlock('<img-card src="x.png"></img-card>', '/doc/test.md');
      assert.strictEqual(result, '<img-card src="x.png"></img-card>');
    });

    it('should ignore img text inside script content', function () {
      const result = utils.transformHtmlBlock('<script>const html = "<img src=x.png>";</script>', '/doc/test.md');
      assert.strictEqual(result, '<script>const html = "<img src=x.png>";</script>');
    });

    it('should ignore img text inside style content', function () {
      const result = utils.transformHtmlBlock('<style>.icon { background: url("<img src=x.png>"); }</style>', '/doc/test.md');
      assert.strictEqual(result, '<style>.icon { background: url("<img src=x.png>"); }</style>');
    });

    it('should ignore img text inside textarea content', function () {
      const result = utils.transformHtmlBlock('<textarea><img src=x.png></textarea>', '/doc/test.md');
      assert.strictEqual(result, '<textarea><img src=x.png></textarea>');
    });

    it('should handle whitespace before the closing raw-text tag', function () {
      const result = utils.transformHtmlBlock('<script>const html = "<img src=x.png>";</script ><img src=real.png>', '/doc/test.md');
      assert.strictEqual(result, '<script>const html = "<img src=x.png>";</script ><img src="' + fileUri(path.resolve('/doc', 'real.png')) + '">');
    });

    it('should preserve surrounding html', function () {
      const result = utils.transformHtmlBlock('<p>before</p><img src="photo.png"><p>after</p>', '/doc/test.md');
      assert.ok(result.indexOf('<p>before</p>') >= 0);
      assert.ok(result.indexOf('<p>after</p>') >= 0);
      assert.ok(result.indexOf('file://') >= 0);
    });

    it('should normalize self-closing div to open/close pair', function () {
      const result = utils.transformHtmlBlock('<div class="page" />', '/doc/test.md');
      assert.strictEqual(result, '<div class="page"></div>');
    });

    it('should normalize self-closing div without space before slash', function () {
      const result = utils.transformHtmlBlock('<div class="page"/>', '/doc/test.md');
      assert.strictEqual(result, '<div class="page"></div>');
    });

    it('should normalize self-closing span', function () {
      const result = utils.transformHtmlBlock('<span/>', '/doc/test.md');
      assert.strictEqual(result, '<span></span>');
    });

    it('should normalize self-closing p with attributes', function () {
      const result = utils.transformHtmlBlock('<p class="note" />', '/doc/test.md');
      assert.strictEqual(result, '<p class="note"></p>');
    });

    it('should not normalize self-closing void elements', function () {
      assert.strictEqual(utils.transformHtmlBlock('<hr class="page"/>', '/doc/test.md'), '<hr class="page"/>');
      assert.strictEqual(utils.transformHtmlBlock('<br/>', '/doc/test.md'), '<br/>');
      assert.strictEqual(utils.transformHtmlBlock('<input type="text" />', '/doc/test.md'), '<input type="text" />');
    });

    it('should not modify non-self-closing tags', function () {
      const result = utils.transformHtmlBlock('<div class="page"></div>', '/doc/test.md');
      assert.strictEqual(result, '<div class="page"></div>');
    });

    const transform = (html: string): string => utils.transformHtmlBlock(html, '/doc/test.md');
    const aUri = (): string => fileUri(path.resolve('/doc', 'a.png'));

    for (const before of ['1 < 2', "1 < 2, isn't it", '<3', 'x << y', '<!-->', '<!-- a --!>', "<p '>", "<p a=b'>"]) {
      it('transforms an image after ' + JSON.stringify(before), function () {
        assert.strictEqual(
          transform('<p>' + before + ' <img src="a.png"></p>'),
          '<p>' + before + ' <img src="' + aUri() + '"></p>',
        );
      });
    }

    it('escapes a quote in a rewritten value', function () {
      assert.strictEqual(
        transform('<img src=\'http://x/" title="y\'>'),
        '<img src="http://x/&quot; title=&quot;y">',
      );
    });

    it('leaves no "<" or quote inside a decoded src', function () {
      const match = /^<img src="([^"]*)">$/.exec(transform('<img src="%3C/noscript%3E%22x.png">'));
      assert.ok(match);
      assert.ok(match[1].indexOf('<') === -1);
      assert.ok(match[1].indexOf('&lt;/noscript') >= 0);
    });

    const cdataExample = '<svg><text><![CDATA[Example: "1 > 0, <img src=\'test.png\'>".]]></text></svg>';

    it('keeps the text of a CDATA section as written', function () {
      assert.strictEqual(transform(cdataExample), cdataExample);
      assert.strictEqual(transform(cdataExample + '<img src="a.png">'), cdataExample + '<img src="' + aUri() + '">');
    });

    it('finds an image after the ">" of a CDATA start without "]]>"', function () {
      for (const before of ['<![CDATA[ x > <![CDATA[ y > ', '<svg><![CDATA[ x > <![CDATA[ y > ']) {
        assert.strictEqual(transform(before + '<img src="a.png">'), before + '<img src="' + aUri() + '">');
      }
    });

    for (const before of ['<div><![CDATA[1 > ', '<svg></svg><![CDATA[1 > ', '<svg></svg></svg><![CDATA[1 > ']) {
      it('reads a CDATA start as HTML after ' + JSON.stringify(before), function () {
        assert.strictEqual(
          transform(before + '<img src="a.png"> ]]></div>'),
          before + '<img src="' + aUri() + '"> ]]></div>',
        );
      });
    }

    it('reads a CDATA start as HTML after a self-closing svg', function () {
      assert.strictEqual(
        transform('<svg/><![CDATA[1 > <img src="a.png"> ]]>'),
        '<svg></svg><![CDATA[1 > <img src="' + aUri() + '"> ]]>',
      );
    });

    for (const before of ['<math>', '<SVG><svg></svg>', '<svg><svg/>']) {
      it('skips a CDATA section after ' + JSON.stringify(before), function () {
        const html = before + '<![CDATA[1 > <img src="a.png"> ]]>';
        assert.strictEqual(transform(html).indexOf('file:'), -1);
      });
    }

    it('leaves an unclosed tag as written', function () {
      const html = '<p title="oops>\n<img src=a.png>';
      assert.strictEqual(transform(html), html);
    });

    it('ends raw text at a closing tag with extra content', function () {
      const script = '<script>"<img src=x.png>"</script x>';
      assert.strictEqual(transform(script + '<img src="a.png">'), script + '<img src="' + aUri() + '">');
    });

    it('does not complete a closing tag that ends with "/>"', function () {
      assert.strictEqual(transform('<div></div/>'), '<div></div/>');
    });

    it('completes a self-closing tag with its whole name', function () {
      assert.strictEqual(transform('<o:p/>'), '<o:p></o:p>');
    });

    it('keeps a no-break space when it completes a self-closing tag', function () {
      assert.strictEqual(transform('<div a\u00a0/>'), '<div a\u00a0></div>');
    });
  });

  describe('rewriteImageSources', function () {
    const resolve = (src: string): string | null => (src.startsWith('/img/') ? '..' + src : null);
    const cases: Array<[html: string, expected: string]> = [
      ['<img src="/img/a.png">', '<img src="../img/a.png">'],
      ["<p>\n<IMG alt=\"1 > 2\" SRC='/img/a.png' width=10/></p>", '<p>\n<IMG alt="1 > 2" SRC="../img/a.png" width=10/></p>'],
      ['<img src=/img/a.png>', '<img src="../img/a.png">'],
      ['<img src=" &#47;img/a.png&amp;b ">', '<img src="../img/a.png&amp;b">'],
      // Only the first of two attributes counts
      ['<img src="b.png" src="/img/a.png">', '<img src="b.png" src="/img/a.png">'],
      ['<img src src="/img/a.png">', '<img src src="/img/a.png">'],
      // Everything else stays as written
      ['<div class="page" />', '<div class="page" />'],
      ['<img src="b.png" />', '<img src="b.png" />'],
      ['<a href="/img/a.png">x</a>', '<a href="/img/a.png">x</a>'],
      ['<img srcset="/img/a.png 2x">', '<img srcset="/img/a.png 2x">'],
      ['<source src="/img/a.png">', '<source src="/img/a.png">'],
      ['<!-- <img src="/img/a.png"> -->', '<!-- <img src="/img/a.png"> -->'],
      ['<script>"<img src=/img/a.png>"</script>', '<script>"<img src=/img/a.png>"</script>'],
      ['<style><img src="/img/a.png"></style>', '<style><img src="/img/a.png"></style>'],
      ['<textarea><img src="/img/a.png"></textarea>', '<textarea><img src="/img/a.png"></textarea>'],
      ['<img src="/img/a.png"', '<img src="/img/a.png"'],
      ['', ''],
    ];

    for (const [html, expected] of cases) {
      it('rewrites ' + JSON.stringify(html), function () {
        assert.strictEqual(utils.rewriteImageSources(html, resolve), expected);
      });
    }

    it('escapes what the resolver returns', function () {
      assert.strictEqual(
        utils.rewriteImageSources('<img src="a">', () => '&amp;"<'),
        '<img src="&amp;amp;&quot;&lt;">',
      );
    });
  });

  describe('buildEmojiTag', function () {
    it('should return img tag with base64 data when emojiData is provided', function () {
      assert.strictEqual(utils.buildEmojiTag('smile', 'aGVsbG8='), '<img class="emoji" alt="smile" src="data:image/png;base64,aGVsbG8=" />');
    });

    it('should return fallback text when emojiData is empty string', function () {
      assert.strictEqual(utils.buildEmojiTag('smile', ''), ':smile:');
    });

    it('should return fallback text when emojiData is null', function () {
      assert.strictEqual(utils.buildEmojiTag('smile', null), ':smile:');
    });

    it('should return fallback text when emojiData is undefined', function () {
      assert.strictEqual(utils.buildEmojiTag('smile', undefined), ':smile:');
    });

    it('should handle emoji name with special characters in alt attribute', function () {
      assert.strictEqual(utils.buildEmojiTag('+1', 'aGVsbG8='), '<img class="emoji" alt="+1" src="data:image/png;base64,aGVsbG8=" />');
    });

    it('should handle emoji name with hyphen', function () {
      assert.strictEqual(utils.buildEmojiTag('heavy-check-mark', 'data123'), '<img class="emoji" alt="heavy-check-mark" src="data:image/png;base64,data123" />');
    });
  });

  describe('buildContainerRenderer', function () {
    let renderer: any;

    before(function () {
      renderer = utils.buildContainerRenderer();
    });

    describe('validate', function () {
      it('should return truthy for non-empty name', function () {
        assert.ok(renderer.validate('warning'));
      });

      it('should return falsy for empty string', function () {
        assert.ok(!renderer.validate(''));
      });

      it('should return falsy for whitespace-only string', function () {
        assert.ok(!renderer.validate('   '));
      });

      it('should return truthy for name with surrounding spaces', function () {
        assert.ok(renderer.validate('  warning  '));
      });
    });

    describe('render', function () {
      it('should return opening div with class when info is non-empty', function () {
        const tokens = [{ info: 'warning' }];
        assert.strictEqual(renderer.render(tokens, 0), '<div class="warning">\n');
      });

      it('should return closing div when info is empty', function () {
        const tokens = [{ info: '' }];
        assert.strictEqual(renderer.render(tokens, 0), '</div>\n');
      });

      it('should trim whitespace from class name', function () {
        const tokens = [{ info: '  note  ' }];
        assert.strictEqual(renderer.render(tokens, 0), '<div class="note">\n');
      });

      it('should return closing div when info is whitespace-only', function () {
        const tokens = [{ info: '   ' }];
        assert.strictEqual(renderer.render(tokens, 0), '</div>\n');
      });

      it('should handle class name with multiple words', function () {
        const tokens = [{ info: 'alert danger' }];
        assert.strictEqual(renderer.render(tokens, 0), '<div class="alert danger">\n');
      });

      it('should escape the class name', function () {
        const tokens = [{ info: ' a&b "c" <d> \'e\' ' }];
        assert.strictEqual(renderer.render(tokens, 0), '<div class="a&amp;b &quot;c&quot; &lt;d&gt; &#39;e&#39;">\n');
      });

      it('should keep a non-ASCII class name as it is', function () {
        const tokens = [{ info: ' 注意 重要' }];
        assert.strictEqual(renderer.render(tokens, 0), '<div class="注意 重要">\n');
      });
    });
  });

  describe('generateTmpHtmlFilename', function () {
    const path = require('path');

    it('should replace extension with _tmp.html', function () {
      assert.strictEqual(utils.generateTmpHtmlFilename('/path/to/file.md'), path.join('/path/to', 'file_tmp.html'));
    });

    it('should handle file without extension', function () {
      assert.strictEqual(utils.generateTmpHtmlFilename('/path/to/file'), path.join('/path/to', 'file_tmp.html'));
    });

    it('should handle deeply nested path', function () {
      assert.strictEqual(utils.generateTmpHtmlFilename('/a/b/c/d/document.md'), path.join('/a/b/c/d', 'document_tmp.html'));
    });

    it('should handle filename with dots', function () {
      assert.strictEqual(utils.generateTmpHtmlFilename('/path/to/my.file.name.md'), path.join('/path/to', 'my.file.name_tmp.html'));
    });

    it('should number the name from the second attempt', function () {
      assert.strictEqual(utils.generateTmpHtmlFilename('/path/to/file.md', 2), path.join('/path/to', 'file-2_tmp.html'));
    });
  });
  describe('renderTemplate', function () {
    it('should replace triple-brace variables with view values', function () {
      const template = '<title>{{{title}}}</title><style>{{{style}}}</style>';
      const view = { title: 'My Doc', style: '.body { color: red; }' };
      assert.strictEqual(utils.renderTemplate(template, view), '<title>My Doc</title><style>.body { color: red; }</style>');
    });

    it('should leave unmatched variables as-is', function () {
      const template = '{{{title}}} {{{unknown}}}';
      const view = { title: 'Hello' };
      assert.strictEqual(utils.renderTemplate(template, view), 'Hello {{{unknown}}}');
    });

    it('should handle template with no variables', function () {
      const template = '<p>No variables here</p>';
      const view = { title: 'Hello' };
      assert.strictEqual(utils.renderTemplate(template, view), '<p>No variables here</p>');
    });

    it('should not escape HTML in values', function () {
      const template = '{{{content}}}';
      const view = { content: '<h1>Title</h1>' };
      assert.strictEqual(utils.renderTemplate(template, view), '<h1>Title</h1>');
    });

    it('should replace multiple occurrences of the same variable', function () {
      const template = '{{{x}}} and {{{x}}}';
      const view = { x: 'val' };
      assert.strictEqual(utils.renderTemplate(template, view), 'val and val');
    });
  });

  describe('parseFrontMatter', function () {
    it('should parse YAML front matter and return data and content', function () {
      const text = '---\nbreaks: true\nemoji: false\n---\n# Hello';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, { breaks: true, emoji: false });
      assert.strictEqual(result.content, '# Hello');
    });

    it('should parse front matter after a UTF-8 BOM', function () {
      const text = '\uFEFF---\nbreaks: true\n---\nbody';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, { breaks: true });
      assert.strictEqual(result.content, 'body');
    });

    it('should return empty data when no front matter exists', function () {
      const text = '# Hello\nWorld';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, {});
      assert.strictEqual(result.content, '# Hello\nWorld');
    });

    it('should handle front matter with string values', function () {
      const text = '---\nplantumlOpenMarker: "@startuml"\n---\nContent';
      const result = utils.parseFrontMatter(text);
      assert.strictEqual(result.data.plantumlOpenMarker, '@startuml');
      assert.strictEqual(result.content, 'Content');
    });

    it('should return empty data when front matter is a YAML sequence', function () {
      const text = '---\n- a\n---\nbody';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, {});
      assert.strictEqual(result.content, 'body');
    });

    it('should parse front matter at EOF without a trailing newline', function () {
      const text = '---\nbreaks: true\n---';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, { breaks: true });
      assert.strictEqual(result.content, '');
    });

    it('should return empty data when front matter is a scalar value', function () {
      const text = '---\n42\n---\nbody';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, {});
      assert.strictEqual(result.content, 'body');
    });

    it('should return empty data when front matter is a timestamp scalar', function () {
      const text = '---\n2020-01-01\n---\nbody';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, {});
      assert.strictEqual(result.content, 'body');
    });

    it('should handle empty front matter block', function () {
      const text = '---\n---\n# Hello';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, {});
      assert.strictEqual(result.content, '# Hello');
    });

    it('should handle front matter with trailing newline', function () {
      const text = '---\nbreaks: true\n---\n\n# Hello\n';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, { breaks: true });
      assert.strictEqual(result.content, '\n# Hello\n');
    });

    it('should not treat --- in body as front matter delimiter', function () {
      const text = '# Hello\n---\nbreaks: true\n---\n';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, {});
      assert.strictEqual(result.content, '# Hello\n---\nbreaks: true\n---\n');
    });

    it('should handle empty string', function () {
      const text = '';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, {});
      assert.strictEqual(result.content, '');
    });

    it('should handle front matter only (no content after)', function () {
      const text = '---\nbreaks: true\n---\n';
      const result = utils.parseFrontMatter(text);
      assert.deepStrictEqual(result.data, { breaks: true });
      assert.strictEqual(result.content, '');
    });
  });

  describe('getDisallowedTags', function () {
    it('should return GFM disallowed tag set for "gfm" mode', function () {
      const tags = utils.getDisallowedTags('gfm');
      const expected = ['title', 'textarea', 'style', 'xmp', 'iframe', 'noembed', 'noframes', 'script', 'plaintext'];
      for (const tag of expected) {
        assert.ok(tags.has(tag), `expected tag "${tag}" to be disallowed in gfm mode`);
      }
      assert.strictEqual(tags.size, expected.length);
    });

    it('should exclude <style> in "gfm-allow-style" mode', function () {
      const tags = utils.getDisallowedTags('gfm-allow-style');
      assert.strictEqual(tags.has('style'), false);
      assert.ok(tags.has('script'));
      assert.ok(tags.has('iframe'));
    });

    it('should return empty set for "none" mode', function () {
      const tags = utils.getDisallowedTags('none');
      assert.strictEqual(tags.size, 0);
    });
  });

  describe('sanitizeRawHtml', function () {
    describe('disallowed tags (gfm mode)', function () {
      it('should escape opening < of <script> tag', function () {
        const result = utils.sanitizeRawHtml('<script>alert(1)</script>', 'gfm').html;
        assert.strictEqual(result, '&lt;script>alert(1)&lt;/script>');
      });

      it('should escape <iframe>', function () {
        const result = utils.sanitizeRawHtml('<iframe src="a"></iframe>', 'gfm').html;
        assert.strictEqual(result, '&lt;iframe src="a">&lt;/iframe>');
      });

      it('should escape <style> in gfm mode', function () {
        const result = utils.sanitizeRawHtml('<style>body{}</style>', 'gfm').html;
        assert.strictEqual(result, '&lt;style>body{}&lt;/style>');
      });

      it('should keep <style> in gfm-allow-style mode', function () {
        const result = utils.sanitizeRawHtml('<style>body{}</style>', 'gfm-allow-style').html;
        assert.strictEqual(result, '<style>body{}</style>');
      });

      it('should escape <textarea>, <title>, <xmp>, <noembed>, <noframes>, <plaintext>', function () {
        const tags = ['textarea', 'title', 'xmp', 'noembed', 'noframes', 'plaintext'];
        for (const tag of tags) {
          const input = `<${tag}>x</${tag}>`;
          const expected = `&lt;${tag}>x&lt;/${tag}>`;
          assert.strictEqual(utils.sanitizeRawHtml(input, 'gfm').html, expected, `tag: ${tag}`);
        }
      });

      it('should be case-insensitive', function () {
        const result = utils.sanitizeRawHtml('<SCRIPT>x</SCRIPT>', 'gfm').html;
        assert.strictEqual(result, '&lt;SCRIPT>x&lt;/SCRIPT>');
      });

      it('should leave normal tags untouched', function () {
        const result = utils.sanitizeRawHtml('<div class="note">text</div>', 'gfm').html;
        assert.strictEqual(result, '<div class="note">text</div>');
      });

      it('should leave <b>, <i>, <a> etc untouched', function () {
        const result = utils.sanitizeRawHtml('<b>bold</b> <i>italic</i> <a href="x">link</a>', 'gfm').html;
        assert.strictEqual(result, '<b>bold</b> <i>italic</i> <a href="x">link</a>');
      });

      it('should pass through everything in none mode', function () {
        const input = '<script>alert(1)</script><div onclick="x">y</div>';
        assert.strictEqual(utils.sanitizeRawHtml(input, 'none').html, input);
      });

      it('should handle empty string', function () {
        assert.strictEqual(utils.sanitizeRawHtml('', 'gfm').html, '');
      });

      it('should preserve HTML comments', function () {
        const input = '<!-- <script>not a tag</script> -->';
        assert.strictEqual(utils.sanitizeRawHtml(input, 'gfm').html, input);
      });

      it('should handle text without any tags', function () {
        assert.strictEqual(utils.sanitizeRawHtml('plain text', 'gfm').html, 'plain text');
      });

      it('should preserve whitespace before self-closing tag slash', function () {
        const input = '<div class="page" />';
        assert.strictEqual(utils.sanitizeRawHtml(input, 'gfm').html, input);
      });

      it('should escape <plaintext> together with a nested <script>', function () {
        const result = utils.sanitizeRawHtml('<plaintext><script>x</script>', 'gfm').html;
        assert.strictEqual(result, '&lt;plaintext>&lt;script>x&lt;/script>');
      });
    });

    describe('on* event attributes', function () {
      it('should strip onclick attribute (double-quoted)', function () {
        const result = utils.sanitizeRawHtml('<div onclick="alert(1)">x</div>', 'gfm').html;
        assert.strictEqual(result, '<div>x</div>');
      });

      it('should strip onload attribute (single-quoted)', function () {
        const result = utils.sanitizeRawHtml("<body onload='x()'>y</body>", 'gfm').html;
        assert.strictEqual(result, '<body>y</body>');
      });

      it('should strip unquoted on* attribute', function () {
        const result = utils.sanitizeRawHtml('<div onclick=foo()>x</div>', 'gfm').html;
        assert.strictEqual(result, '<div>x</div>');
      });

      it('should strip on* without value', function () {
        const result = utils.sanitizeRawHtml('<div onclick>x</div>', 'gfm').html;
        assert.strictEqual(result, '<div>x</div>');
      });

      it('should preserve other attributes when stripping on*', function () {
        const result = utils.sanitizeRawHtml('<a href="x" onclick="y" class="z">t</a>', 'gfm').html;
        assert.strictEqual(result, '<a href="x" class="z">t</a>');
      });

      it('should be case-insensitive for attribute name', function () {
        const result = utils.sanitizeRawHtml('<div ONCLICK="x">y</div>', 'gfm').html;
        assert.strictEqual(result, '<div>y</div>');
      });

      it('should not treat "one" or "only" as on* attribute', function () {
        const result = utils.sanitizeRawHtml('<div one="1" only="2">x</div>', 'gfm').html;
        assert.strictEqual(result, '<div one="1" only="2">x</div>');
      });
    });

    describe('javascript: URLs', function () {
      it('should strip href="javascript:..." on <a>', function () {
        const result = utils.sanitizeRawHtml('<a href="javascript:alert(1)">x</a>', 'gfm').html;
        assert.strictEqual(result, '<a>x</a>');
      });

      it('should strip src="javascript:..." on <img>', function () {
        const result = utils.sanitizeRawHtml('<img src="javascript:alert(1)">', 'gfm').html;
        assert.strictEqual(result, '<img>');
      });

      it('should tolerate leading whitespace before javascript:', function () {
        const result = utils.sanitizeRawHtml('<a href=" javascript:x">y</a>', 'gfm').html;
        assert.strictEqual(result, '<a>y</a>');
      });

      it('should be case-insensitive for javascript: scheme', function () {
        const result = utils.sanitizeRawHtml('<a href="JavaScript:x">y</a>', 'gfm').html;
        assert.strictEqual(result, '<a>y</a>');
      });

      it('should preserve normal href', function () {
        const input = '<a href="https://example.com">x</a>';
        assert.strictEqual(utils.sanitizeRawHtml(input, 'gfm').html, input);
      });

      it('should preserve mailto and relative URLs', function () {
        const input = '<a href="mailto:a@b.c">x</a><a href="./page">y</a>';
        assert.strictEqual(utils.sanitizeRawHtml(input, 'gfm').html, input);
      });

      it('should not strip javascript: on non-href/src attributes', function () {
        const input = '<div data-note="javascript:foo">x</div>';
        assert.strictEqual(utils.sanitizeRawHtml(input, 'gfm').html, input);
      });
    });

    describe('removeWithContent (block context)', function () {
      const BLOCK = { removeWithContent: true };

      it('removes <style> with its content', function () {
        const r = utils.sanitizeRawHtml('<style>body{color:red}</style>', 'gfm', BLOCK);
        assert.strictEqual(r.html, '');
        assert.deepEqual(r.report.removedElements, ['style']);
      });

      it('removes <script> with its content', function () {
        const r = utils.sanitizeRawHtml('<script>alert(1)</script>', 'gfm', BLOCK);
        assert.strictEqual(r.html, '');
        assert.deepEqual(r.report.removedElements, ['script']);
      });

      it('removes <iframe> with its content', function () {
        const r = utils.sanitizeRawHtml('<iframe src="x">fallback</iframe>', 'gfm', BLOCK);
        assert.strictEqual(r.html, '');
        assert.deepEqual(r.report.removedElements, ['iframe']);
      });

      it('removes a <style> embedded in surrounding markup, keeping the rest', function () {
        const r = utils.sanitizeRawHtml('<div>a<style>x{}</style>b</div>', 'gfm', BLOCK);
        assert.strictEqual(r.html, '<div>ab</div>');
        assert.deepEqual(r.report.removedElements, ['style']);
      });

      it('is case-insensitive for the closing tag', function () {
        const r = utils.sanitizeRawHtml('<SCRIPT>x</SCRIPT>', 'gfm', BLOCK);
        assert.strictEqual(r.html, '');
        assert.deepEqual(r.report.removedElements, ['script']);
      });

      it('degrades to removing only the opening tag when no closing tag is present', function () {
        const r = utils.sanitizeRawHtml('<style>x{}', 'gfm', BLOCK);
        assert.strictEqual(r.html, 'x{}');
        assert.deepEqual(r.report.removedElements, ['style']);
      });

      it('keeps the escape set escaped even in block context', function () {
        const r = utils.sanitizeRawHtml('<textarea>x</textarea>', 'gfm', BLOCK);
        assert.strictEqual(r.html, '&lt;textarea>x&lt;/textarea>');
        assert.deepEqual(r.report.removedElements, []);
      });

      it('does not remove <style> in gfm-allow-style mode', function () {
        const r = utils.sanitizeRawHtml('<style>body{}</style>', 'gfm-allow-style', BLOCK);
        assert.strictEqual(r.html, '<style>body{}</style>');
        assert.deepEqual(r.report.removedElements, []);
      });

      it('accumulates one report entry per removed element, in order', function () {
        const r = utils.sanitizeRawHtml('<script>a</script><style>b</style><script>c</script>', 'gfm', BLOCK);
        assert.strictEqual(r.html, '');
        assert.deepEqual(r.report.removedElements, ['script', 'style', 'script']);
      });

      it('drops a stray closing tag of a remove-set element without recording it', function () {
        const r = utils.sanitizeRawHtml('text</style>more', 'gfm', BLOCK);
        assert.strictEqual(r.html, 'textmore');
        assert.deepEqual(r.report.removedElements, []);
      });
    });

    describe('inline context (removeWithContent omitted = escape)', function () {
      it('escapes <script> and reports no removal', function () {
        const r = utils.sanitizeRawHtml('<script>', 'gfm');
        assert.strictEqual(r.html, '&lt;script>');
        assert.deepEqual(r.report.removedElements, []);
      });
    });

    describe('attribute stripping report', function () {
      it('reports stripped on* attribute', function () {
        const r = utils.sanitizeRawHtml('<div onclick="x">y</div>', 'gfm');
        assert.strictEqual(r.html, '<div>y</div>');
        assert.deepEqual(r.report.strippedAttributes, ['onclick']);
      });

      it('reports stripped javascript: href', function () {
        const r = utils.sanitizeRawHtml('<a href="javascript:alert(1)">y</a>', 'gfm');
        assert.strictEqual(r.html, '<a>y</a>');
        assert.deepEqual(r.report.strippedAttributes, ['href(javascript:)']);
      });
    });
  });

  describe('buildSanitizeSummary', function () {
    it('lists removed element kinds and notes stripped attributes', function () {
      const summary = utils.buildSanitizeSummary({
        removedElements: ['style', 'script', 'script'],
        strippedAttributes: ['onclick'],
      });
      assert.match(summary, /<style>/);
      assert.match(summary, /<script>/);
      assert.match(summary, /attribute/i);
      assert.match(summary, /See output for details\.$/);
    });

    it('handles removals only (no attributes)', function () {
      const summary = utils.buildSanitizeSummary({ removedElements: ['iframe'], strippedAttributes: [] });
      assert.match(summary, /<iframe>/);
      assert.doesNotMatch(summary, /attribute/i);
    });

    it('handles attributes only (no removals)', function () {
      const summary = utils.buildSanitizeSummary({ removedElements: [], strippedAttributes: ['onclick'] });
      assert.match(summary, /attribute/i);
      assert.doesNotMatch(summary, /</);
    });

    it('stays well-formed for an empty report (no double space)', function () {
      const summary = utils.buildSanitizeSummary({ removedElements: [], strippedAttributes: [] });
      assert.doesNotMatch(summary, /  /);
      assert.match(summary, /See output for details\.$/);
    });
  });

  describe('buildSanitizeLogDetail', function () {
    it('includes mode and per-kind counts', function () {
      const detail = utils.buildSanitizeLogDetail({
        removedElements: ['style', 'script', 'script'],
        strippedAttributes: ['onclick', 'href(javascript:)'],
      }, 'gfm');
      assert.match(detail, /mode: gfm/);
      assert.match(detail, /<style>×1/);
      assert.match(detail, /<script>×2/);
      assert.match(detail, /onclick×1/);
      assert.match(detail, /href\(javascript:\)×1/);
    });

    it('adds the gfm-allow-style tip only when <style> was removed', function () {
      const withStyle = utils.buildSanitizeLogDetail({ removedElements: ['style'], strippedAttributes: [] }, 'gfm');
      assert.match(withStyle, /gfm-allow-style/);
      const withoutStyle = utils.buildSanitizeLogDetail({ removedElements: ['script'], strippedAttributes: [] }, 'gfm');
      assert.doesNotMatch(withoutStyle, /gfm-allow-style/);
    });
  });

  describe('buildPlantumlImgTag', function () {
    it('should produce an <img> tag whose src points to the encoded plantuml URL', function () {
      const source = 'Bob -> Alice : hello\n';
      const server = 'http://www.plantuml.com/plantuml';

      const result = utils.buildPlantumlImgTag(source, server);

      assert.match(result, /^<img src="http:\/\/www\.plantuml\.com\/plantuml\/svg\/[A-Za-z0-9_-]+" alt="uml diagram">$/);
    });

    it('should not throw on empty input and still return an <img> tag', function () {
      const result = utils.buildPlantumlImgTag('', 'http://www.plantuml.com/plantuml');
      assert.match(result, /^<img src="http:\/\/www\.plantuml\.com\/plantuml\/svg\/[A-Za-z0-9_-]*" alt="uml diagram">$/);
    });

    it('should produce the same <img> tag shape as markdown-it-plantuml plugin', async function () {
      const MarkdownIt = (await import('markdown-it')).default;
      const markdownItPlantuml = (await import('markdown-it-plantuml')).default;
      const server = 'http://www.plantuml.com/plantuml';
      const source = 'Bob -> Alice : hello\nAlice -> Bob : ok\n';

      const md = new MarkdownIt();
      md.use(markdownItPlantuml, { openMarker: '@startuml', closeMarker: '@enduml', server });
      const pluginRendered = md.render('@startuml\n' + source + '@enduml\n').trim();

      const helperRendered = utils.buildPlantumlImgTag(source, server);

      // Both produce <img src="<server>/svg/<encoded>" alt="uml diagram">.
      // Encoded payload differs across DEFLATE implementations (both valid),
      // so compare the tag structure rather than exact bytes.
      const imgPattern = /^<img src="http:\/\/www\.plantuml\.com\/plantuml\/svg\/[A-Za-z0-9_-]+" alt="uml diagram">$/;
      assert.match(helperRendered, imgPattern);
      assert.match(pluginRendered, imgPattern);
    });
  });

  describe('buildKatexStyleTag', function () {
    const baseDir = path.resolve(__dirname, '..', '..');

    it('should return an inline <style> tag for KaTeX CSS', function () {
      const result = utils.buildKatexStyleTag(baseDir);
      assert.match(result, /^\s*<style>[\s\S]*<\/style>\s*$/);
      assert.match(result, /\.katex\s*\{/);
    });

    it('should rewrite font url(...) references to base64 data: URIs', function () {
      const result = utils.buildKatexStyleTag(baseDir);
      assert.doesNotMatch(result, /url\(\s*['"]?fonts\//);
      assert.doesNotMatch(result, /url\(\s*['"]?\.\//);
      assert.match(result, /url\(\s*['"]?data:font\/woff2;base64,[A-Za-z0-9+/=]+['"]?\s*\)/);
    });

    it('should return an empty string when KaTeX CSS is missing', function () {
      const result = utils.buildKatexStyleTag('/nonexistent-base-dir-for-test');
      assert.strictEqual(result, '');
    });
  });
});

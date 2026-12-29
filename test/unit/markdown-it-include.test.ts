import assert from 'node:assert/strict';
import { describe, it, before, after } from 'node:test';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { markdownItInclude } from '../../src/markdown-it-include';

// markdownItInclude only registers a markdown-it core rule; it doesn't need a
// real MarkdownIt instance to exercise, so a minimal stub with the one method
// it calls is enough and keeps these tests fast and dependency-free.
function expand(src: string, root: string): string {
  let coreRule: ((state: { src: string }) => void) | undefined;
  const fakeMd = {
    core: {
      ruler: {
        before: (_anchor: string, _name: string, rule: (state: { src: string }) => void) => {
          coreRule = rule;
        },
      },
    },
  };
  markdownItInclude(fakeMd as any, { root, throwError: false });
  const state = { src };
  coreRule!(state);
  return state.src;
}

describe('markdownItInclude', () => {
  let tmpDir: string;

  before(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-include-'));
    fs.writeFileSync(path.join(tmpDir, 'part.md'), 'Included content.');
  });

  after(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('expands a legitimate :[alt](path) directive', () => {
    const out = expand('Before.\n\n:[alt](part.md)\n\nAfter.', tmpDir);
    assert.equal(out, 'Before.\n\nIncluded content.\n\nAfter.');
  });

  it('reports a missing include target instead of throwing', () => {
    const out = expand(':[alt](missing.md)', tmpDir);
    assert.match(out, /INCLUDE ERROR: File .* not found\./);
  });

  for (const url of [
    'https://www.usb.org/compliance',
    'http://example.com/a.md',
    'ftp://example.com/a.md',
    'HTTPS://example.com/a.md',
    'mailto:someone@example.com',
  ]) {
    it(`leaves a link to ${url} right after a colon unchanged`, () => {
      const src = `## 1.1. USB-IF:[Compliance](${url})`;
      assert.equal(expand(src, tmpDir), src);
    });
  }

  it('leaves a URL link unchanged when spaces surround the URL', () => {
    const src = 'See:[docs](  https://example.com/a.md  )';
    assert.equal(expand(src, tmpDir), src);
  });

  it('leaves a link whose URL is in angle brackets unchanged', () => {
    const src = 'See:[docs](<https://example.com/a.md>)';
    assert.equal(expand(src, tmpDir), src);
  });

  it('does not take the target of a later link when a URL link follows a colon', () => {
    const src = 'See:[docs](https://example.com/a.md) and [part](part.md).';
    assert.equal(expand(src, tmpDir), src);
  });

  it('still expands an include that follows a URL link on the same line', () => {
    // The first URL has no dot, so a match must not run on to the include.
    const src = 'See:[docs](https://localhost/a) :[alt](part.md)';
    assert.equal(expand(src, tmpDir), 'See:[docs](https://localhost/a) Included content.');
  });

  it('leaves URL links inside an included file unchanged', () => {
    const link = 'See:[docs](https://example.com/a.md)';
    fs.writeFileSync(path.join(tmpDir, 'with-link.md'), `${link}\n`);
    assert.equal(expand(':[alt](with-link.md)', tmpDir), link);
  });

  // These files do not exist, so the error shows that the path was taken as an
  // include. The names cannot be created on every platform.
  for (const target of ['C:\\missing.md', 'notes: draft.md']) {
    it(`treats ${target} as a file path, not a URL`, () => {
      assert.match(expand(`:[alt](${target})`, tmpDir), /INCLUDE ERROR: File .* not found\./);
    });
  }

  it('expands an include given as an absolute path', () => {
    const src = `:[alt](${path.join(tmpDir, 'part.md')})`;
    assert.equal(expand(src, tmpDir), 'Included content.');
  });

  it('does not expand include syntax inside inline code', () => {
    const src = 'Text `:[alt](part.md)` more text.';
    assert.equal(expand(src, tmpDir), src);
  });

  it('does not expand include syntax inside a fenced code block', () => {
    const src = 'Text.\n\n```\n:[alt](part.md)\n```\n\nMore text.';
    assert.equal(expand(src, tmpDir), src);
  });

  it('still protects a code span that spans multiple lines within one paragraph', () => {
    const src = 'Some `code\nspanning :[a](part.md) two lines` end.';
    assert.equal(expand(src, tmpDir), src);
  });

  it('does not protect include syntax across a blank line (different paragraph)', () => {
    // A single backtick run can't open a code span that reaches past a blank
    // line, so this is *not* inline code — the include directive on the
    // second paragraph is expected to expand normally.
    const src = 'Stray ` backtick.\n\n:[alt](part.md)';
    const out = expand(src, tmpDir);
    assert.equal(out, 'Stray ` backtick.\n\nIncluded content.');
  });

  it('expands an include after a CRLF paragraph break', () => {
    const src = 'Stray ` backtick.\r\n\r\n:[a](part.md) and `code` here.';
    const out = expand(src, tmpDir);
    assert.equal(out, 'Stray ` backtick.\r\n\r\nIncluded content. and `code` here.');
  });

  it('leaves a tilde fence that interrupts a paragraph unchanged', () => {
    const src = 'Text with stray `backtick.\n~~~txt\nraw\n~~~\nLater `ok` here.';
    assert.equal(expand(src, tmpDir), src);
  });

  // Regression test for a real-world bug: on documents with enough inline
  // code spans, an unmatched/odd backtick run could pair with a backtick
  // several paragraphs later, treating everything in between — including a
  // fenced code block — as "inline code" content. `replaceIncludes` then
  // reconstructed the document with that swallowed region appended a second
  // time as raw text, silently duplicating a chunk of the document in the
  // rendered output. See the fenced block that sits between the stray
  // backtick and the later, unrelated code span below: a correct scanner
  // must fail to find a closer for the stray backtick (it's on the other
  // side of a fence, which a code span can never cross) instead of matching
  // it against `` `ok` ``.
  it('does not let a stray backtick swallow a later fenced block and duplicate content', () => {
    const src = 'Text with a stray `backtick here.\n\n```txt\n```\n\nLater text with `ok`.';
    assert.equal(expand(src, tmpDir), src);
  });
});

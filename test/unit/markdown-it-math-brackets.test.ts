import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import MarkdownIt from 'markdown-it';
import { mathBracketsPlugin } from '../../src/markdown-it-math-brackets';

function tokenize(src: string) {
  const md = new MarkdownIt();
  md.use(mathBracketsPlugin);
  return md.parse(src, {});
}

describe('mathBracketsPlugin', () => {
  it('emits math_inline token for \\(...\\) on a single line', () => {
    const tokens = tokenize('Hello \\(E = mc^2\\) world.');
    const inline = tokens.find((t) => t.type === 'inline');
    const math = inline?.children?.find((t) => t.type === 'math_inline');
    assert.ok(math, 'math_inline token should be emitted');
    assert.strictEqual(math?.content, 'E = mc^2');
    assert.strictEqual(math?.markup, '\\(');
  });

  it('emits math_inline token with display markup for inline \\[...\\]', () => {
    const tokens = tokenize('See \\[\\alpha\\] here.');
    const inline = tokens.find((t) => t.type === 'inline');
    const math = inline?.children?.find((t) => t.type === 'math_inline');
    assert.ok(math, 'math_inline token should be emitted');
    assert.strictEqual(math?.content, '\\alpha');
    assert.strictEqual(math?.markup, '\\[');
  });

  it('emits math_block token for \\[...\\] on its own block', () => {
    const src = '\\[\n\\gamma^2\n\\]\n';
    const tokens = tokenize(src);
    const block = tokens.find((t) => t.type === 'math_block');
    assert.ok(block, 'math_block token should be emitted');
    assert.strictEqual(block?.content.trim(), '\\gamma^2');
    assert.strictEqual(block?.markup, '\\[');
  });

  it('emits math_block token for single-line \\[...\\]', () => {
    const tokens = tokenize('\\[x + y\\]\n');
    const block = tokens.find((t) => t.type === 'math_block');
    assert.ok(block, 'math_block token should be emitted');
    assert.strictEqual(block?.content, 'x + y');
    assert.strictEqual(block?.markup, '\\[');
  });

  it('does not emit math tokens for escaped delimiters (\\\\( / \\\\[)', () => {
    const tokens = tokenize('Literal: \\\\(x\\\\) and \\\\[y\\\\].');
    const inline = tokens.find((t) => t.type === 'inline');
    const math = inline?.children?.find((t) => t.type === 'math_inline' || t.type === 'math_block');
    assert.strictEqual(math, undefined);
  });

  it('does not treat \\(...\\) inside a code span as math', () => {
    const tokens = tokenize('Code: `\\(x\\)` here.');
    const inline = tokens.find((t) => t.type === 'inline');
    const math = inline?.children?.find((t) => t.type === 'math_inline');
    assert.strictEqual(math, undefined);
  });

  const html = (src: string) => new MarkdownIt().use(mathBracketsPlugin).render(src);
  const mathContents = (src: string) =>
    tokenize(src).filter((t) => t.type === 'math_block').map((t) => t.content);

  it('does not start display math at an escaped footnote reference', () => {
    const src = '\\[^abc]: any other letter\n\nText\n\n\\[\nx\n\\]\n\nEnd';
    assert.ok(html(src).startsWith('<p>[^abc]: any other letter</p>\n<p>Text</p>\n'), html(src));
    assert.deepStrictEqual(mathContents(src), ['x']);
    assert.deepStrictEqual(mathContents('\\[^1] is not a note\n\nText \\]'), []);
    assert.deepStrictEqual(mathContents('\\[^\\s]: not a space\n\nText\n\n\\[x\\]'), ['x']);
  });

  it('does not start inline math at an escaped footnote reference', () => {
    const inlineMath = (src: string) => tokenize(src).flatMap((t) => t.children ?? [])
      .filter((t) => t.type === 'math_inline').map((t) => t.content);
    assert.deepStrictEqual(inlineMath('\\[^abc]: literal and \\[x\\]'), ['x']);
    assert.deepStrictEqual(inlineMath('Text \\[^1] and \\[x\\]'), ['x']);
    assert.deepStrictEqual(inlineMath('Text \\[^\\s] and \\[x\\]'), ['x']);
  });

  it('keeps math that starts with a superscript', () => {
    const contents = (src: string) => tokenize(src).flatMap((t) => [t, ...(t.children ?? [])])
      .filter((t) => t.type.startsWith('math_')).map((t) => t.content);
    const isotope = '^{14}\\mathrm{C}';
    assert.deepStrictEqual(contents(`Written \\[${isotope}\\].`), [isotope]);
    assert.deepStrictEqual(contents(`\\[${isotope}\\]`), [isotope]);
    assert.deepStrictEqual(contents(`\\[${isotope}\n\\]`), [isotope]);
  });

  it('keeps display math with lines that are not indented in a list item', () => {
    assert.deepStrictEqual(mathContents('- \\[\nx\n\\]'), ['x']);
  });

  it('keeps blank lines inside display math', () => {
    assert.deepStrictEqual(mathContents('\\[\nx\n\ny\n\\]'), ['x\n\ny']);
    assert.deepStrictEqual(mathContents('- \\[\n  x\n\n  y\n  \\]'), ['x\n\ny']);
  });

  it('does not read display math past the end of its list item', () => {
    const src = '- \\[\n  x\n\nVisible \\] end.\n\nTail';
    assert.deepStrictEqual(mathContents(src), []);
    assert.ok(html(src).includes('</ul>\n<p>Visible ] end.</p>'), html(src));
  });

  it('keeps the text after display math on the same line', () => {
    const tokens = tokenize('\\[x\\] where x is the value.');
    assert.ok(!tokens.some((t) => t.type === 'math_block'));
    const children = tokens.find((t) => t.type === 'inline')?.children ?? [];
    assert.deepStrictEqual(children.map((t) => [t.type, t.content]), [
      ['math_inline', 'x'],
      ['text', ' where x is the value.'],
    ]);
  });

  it('emits math_block when only spaces follow the closing \\]', () => {
    assert.ok(tokenize('\\[x\\]  ').some((t) => t.type === 'math_block'));
  });

  it('does not match an unclosed \\( delimiter', () => {
    const tokens = tokenize('Dangling: \\(x + y.');
    const inline = tokens.find((t) => t.type === 'inline');
    const math = inline?.children?.find((t) => t.type === 'math_inline');
    assert.strictEqual(math, undefined);
  });
});

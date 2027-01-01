import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import markdownIt from 'markdown-it';
import hljs from 'highlight.js';
import { installSanitizeRules } from '../../src/markdown-it-sanitize';
import { buildHighlightCallback, transformHtmlBlock } from '../../src/utils';
import type { SanitizeMode, SanitizeReport } from '../../src/utils';

function render(source: string, mode: 'gfm' | 'gfm-allow-style' | 'none' = 'gfm'): { html: string; report: SanitizeReport } {
  const md = markdownIt({ html: true });
  const report: SanitizeReport = { removedElements: [], strippedAttributes: [] };
  installSanitizeRules(md, mode, report);
  const html = md.render(source);
  return { html, report };
}

describe('installSanitizeRules', function () {
  describe('block-level removal', function () {
    it('removes a block <style> with its content', function () {
      const { html, report } = render('<style>body{color:red}</style>\n');
      assert.doesNotMatch(html, /body\{color:red\}/);
      assert.doesNotMatch(html, /<style/);
      assert.deepEqual(report.removedElements, ['style']);
    });

    it('removes a block <script> with its content', function () {
      const { html, report } = render('<script>alert(1)</script>\n');
      assert.doesNotMatch(html, /alert\(1\)/);
      assert.deepEqual(report.removedElements, ['script']);
    });

    it('removes a block <iframe>', function () {
      const { html, report } = render('<iframe src="x"></iframe>\n');
      assert.doesNotMatch(html, /<iframe/);
      assert.deepEqual(report.removedElements, ['iframe']);
    });
  });

  describe('inline raw HTML stays escaped (not removed)', function () {
    it('escapes inline <script> and keeps its text content', function () {
      const { html, report } = render('foo <script>alert(1)</script> bar');
      // No executable script tag in the output.
      assert.doesNotMatch(html, /<script>/);
      // The text content survives as visible text, and the tag is escaped.
      assert.match(html, /alert\(1\)/);
      assert.match(html, /&lt;script/);
      assert.deepEqual(report.removedElements, []);
    });

    it('escapes inline <style>', function () {
      const { html, report } = render('foo <style>body{}</style> bar');
      assert.match(html, /&lt;style/);
      assert.match(html, /body\{\}/);
      assert.deepEqual(report.removedElements, []);
    });

    it('escapes inline <iframe>', function () {
      const { html, report } = render('foo <iframe>fallback</iframe> bar');
      assert.match(html, /&lt;iframe/);
      assert.match(html, /fallback/);
      assert.deepEqual(report.removedElements, []);
    });
  });

  describe('embedding elements lose only their tags', function () {
    it('keeps the content of a block <object> split by blank lines', function () {
      const { html, report } = render('<object data="x">\n\n**a**\n\n</object>\n');
      assert.match(html, /<strong>a<\/strong>/);
      assert.doesNotMatch(html, /object/);
      assert.deepEqual(report.removedElements, ['object']);
    });

    it('removes the tags of an inline <object>', function () {
      const { html, report } = render('a <object data="x">b</object> c');
      assert.equal(html, '<p>a b c</p>\n');
      assert.deepEqual(report.removedElements, ['object']);
    });

    it('removes an inline <embed>', function () {
      assert.equal(render('a <embed src="x"> b').html, '<p>a  b</p>\n');
    });
  });

  describe('mode interactions', function () {
    it('keeps block <style> in gfm-allow-style mode', function () {
      const { html, report } = render('<style>body{}</style>\n', 'gfm-allow-style');
      assert.match(html, /<style>body\{\}<\/style>/);
      assert.deepEqual(report.removedElements, []);
    });
  });
});

function createRenderer(mode: SanitizeMode, transform?: (html: string) => string): (source: string) => string {
  const md = markdownIt({ html: true });
  installSanitizeRules(md, mode, { removedElements: [], strippedAttributes: [] }, transform, transform);
  return (source) => md.render(source);
}

const toFileUrls = (html: string): string => transformHtmlBlock(html, '/work/doc.md');

describe('installSanitizeRules: comments that span tokens', function () {
  const splitComment = '<div>\n<!-- note\n\n<p>Text</p>\n-->\n<p>After</p>\n</div>\n';

  it('outputs nothing from a later block until the comment closes', function () {
    assert.equal(render(splitComment).html, '<div>\n<!-- note\n-->\n<p>After</p>\n</div>\n');
  });

  it('keeps the comment open across several blocks', function () {
    const { html } = render('<div>\n<!--\n\n<p>x</p>\n\n<p>y</p>\n-->\n</div>\n');
    assert.doesNotMatch(html, /<p>[xy]<\/p>/);
    assert.equal(html.split('-->').length, 2);
  });

  it('leaves a comment open when no raw HTML closes it', function () {
    const { html } = render('<div>\n<!-- note\n\nPrivate note\n-->\n\n<p>After</p>\n');
    assert.match(html, /<!-- note[^]*Private note/);
    assert.doesNotMatch(html, /<!-- note[^]*-->[^]*Private note/);
  });

  it('carries a comment opened by an inline token to the next block', function () {
    const { html } = render('x <? > <!-- ?> y\n\n<b title="--><script>x</script>">\n');
    assert.match(html, /<!--/);
    assert.doesNotMatch(html, /<script/);
  });

  it('carries a comment opened by an inline token to the next paragraph', function () {
    const { html } = render('x <? > <!-- ?> y\n\ntext <b title="--><script>x</script>">t</b>\n');
    assert.doesNotMatch(html, /<script/);
  });

  it('applies the open comment to inline tags', function () {
    const { html } = render('<div>\n<!-- a\n\ntext <b title="--><script>x</script>">t</b>\n');
    assert.doesNotMatch(html, /<script/);
  });

  for (const [mode, name] of [['gfm', 'noscript'], ['gfm-allow-style', 'noscript'], ['gfm-allow-style', 'style']] as const) {
    it(`does not let a later block end a <${name}> left open (${mode})`, function () {
      const { html } = render(`<div><${name}>\n\n<p title="</${name}><script>x</script>">\n`, mode);
      assert.ok(!html.includes(`</${name}><script`), html);
    });
  }

  it('does not let a block ending in "</" change the next block', function () {
    const second = '<p title="><img src=x onerror=1>">\n';
    const { html } = render('<div>\n</\n\n' + second);
    assert.ok(html.endsWith(second), html);
  });

  it('does not touch a split comment in none mode', function () {
    // markdown-it itself drops the blank line between the two blocks.
    assert.equal(render(splitComment, 'none').html, splitComment.replace('\n\n', '\n'));
  });

  it('does not let a transformed value end a <noscript> left open', function () {
    const toHtml = createRenderer('gfm', toFileUrls);
    const html = toHtml('<div><noscript>\n\n<img src="%3C/noscript%3E%3Cimg src=x onerror=1%3E">\n');
    assert.ok(!html.includes('</noscript'), html);
    assert.ok(!html.includes('<img src=x'), html);
  });

  it('outputs no transformed raw HTML while a comment is open', function () {
    const toHtml = createRenderer('gfm', toFileUrls);
    const blocks = toHtml('<div>\n<!-- a\n\n<img src="--%3E%3Cscript%3E">\n');
    const inline = toHtml('<div>\n<!-- a\n\ntext <img src="--%3E%3Cscript%3E"> end\n');
    assert.equal(blocks, '<div>\n<!-- a\n');
    assert.equal(inline, '<div>\n<!-- a\n<p>text  end</p>\n');
  });

  // markdown-it 14.1.1 ended the comment at the blank line, so the rest of the document was hidden.
  it('ends a comment with a blank line in a list item where it closes', function () {
    const { html } = render('- item\n  <!-- a\n\n  b -->\n- two\n\n<div>after</div>\n');
    assert.match(html, /<!-- a\n\n\s*b -->/);
    assert.match(html, /<li>two<\/li>/);
    assert.match(html, /<div>after<\/div>/);
  });

  // markdown-it 14.3.3 and 14.3.4 showed such a comment as text.
  it('keeps a comment hidden after an unclosed processing instruction', function () {
    const { html } = render('Use <? here. <!-- note --> End.');
    assert.match(html, /<!-- note -->/);
    assert.doesNotMatch(html, /&lt;!--/);
  });

  it('starts every parse outside a comment', function () {
    const toHtml = createRenderer('gfm');
    toHtml('<div>\n<!-- never closed\n');
    assert.equal(toHtml('<p>x</p>\n'), '<p>x</p>\n');
  });
});

describe('installSanitizeRules: large reports and tag boundaries', function () {
  it('reports a very long list of stripped attributes', function () {
    const { report } = render('<div' + ' onclick=x'.repeat(200000) + '>\n');
    assert.equal(report.strippedAttributes.length, 200000);
  });

  it('does not take a no-break space for the end of a raw text tag name', function () {
    const toHtml = createRenderer('gfm', (html) => html.replace('a.png', 'b.png'));
    assert.match(toHtml('x <textarea\u00a0a> <img src="a.png">\n'), /b\.png/);
  });
});

describe('installSanitizeRules: comment ends outside raw HTML', function () {
  const later = '<p>After</p>\n\n<img src="a.png">\n\ntext <b>bold</b>\n';

  function renderHighlighted(source: string, mode: SanitizeMode = 'gfm'): string {
    const highlight = buildHighlightCallback(hljs, markdownIt().utils.escapeHtml);
    const md = markdownIt({ html: true, highlight });
    installSanitizeRules(md, mode, { removedElements: [], strippedAttributes: [] });
    return md.render(source);
  }

  function assertLaterHtmlKept(html: string): void {
    for (const expected of ['<p>After</p>', '<img src="a.png">', '<b>bold</b>']) {
      assert.ok(html.includes(expected), html);
    }
  }

  it('keeps a commented-out mermaid fence hidden up to the closing "-->"', function () {
    const source = '<div>\n<!-- old\n\n```mermaid\nA --> B\n```\n\n<p>Hidden</p>\n\n</div> -->\n\n' + later;
    const html = renderHighlighted(source);
    assert.ok(html.includes('A --&gt; B'), html);
    assert.ok(!html.includes('<p>Hidden</p>'), html);
    assert.ok(html.includes('</code></pre>\n-->\n<p>After</p>'), html);
    assertLaterHtmlKept(html);
  });

  for (const [name, body] of [
    ['a highlighted fence', '```js\nx --> 0;\n```'],
    ['a mermaid fence', '```mermaid\nA --> B\n```'],
    ['inline code', 'code `a --> b` here'],
    ['image alt text', '![a --> b](a.png)'],
  ]) {
    it(`leaves the comment open after an escaped "-->" in ${name}`, function () {
      const html = renderHighlighted('<div>\n<!-- old\n\n' + body + '\n\n' + later);
      assert.match(html, /--&gt;/);
      assert.ok(!html.includes('<p>After</p>'), html);
    });
  }

  it('escapes a mermaid fence in none mode as well', function () {
    const source = '```mermaid\nA --> B<br/>\n```\n';
    assert.ok(renderHighlighted(source, 'none').includes('<div class="mermaid">A --&gt; B&lt;br/&gt;\n</div>'));
  });
});

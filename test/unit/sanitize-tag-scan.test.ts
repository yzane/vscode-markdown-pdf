import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sanitizeRawHtml } from '../../src/utils';
import type { SanitizeMode, SanitizeOptions } from '../../src/utils';

const BLOCK: SanitizeOptions = { removeWithContent: true };
const NOTHING_REPORTED = { removedElements: [], strippedAttributes: [] };

function sanitizeBlock(html: string, mode: SanitizeMode = 'gfm'): string {
  return sanitizeRawHtml(html, mode, BLOCK).html;
}

// A null output means that the input comes out unchanged.
function checkTable(rows: [string, string | null][], sanitize: (html: string) => string): void {
  for (const [input, output] of rows) {
    it('handles ' + JSON.stringify(input), function () {
      assert.equal(sanitize(input), output ?? input);
    });
  }
}

describe('sanitizeRawHtml tag scanning', function () {
  describe('sanitizes what follows malformed markup', function () {
    const prefixes = [
      '1 < 2 ', "1 < 2, isn't it ", '<3 ', 'x << y ', "<!x ' >", "<? ' >", "</ ' >",
      '<!-->', '<!-- a --!>', "<p '>", "<p a=b'>", '<p =">',
    ];
    for (const prefix of prefixes) {
      it('after ' + JSON.stringify(prefix), function () {
        const output = sanitizeBlock(prefix + '<script>x</script><img src="a.png" onerror="x">');
        assert.doesNotMatch(output, /<script/);
        assert.doesNotMatch(output, /onerror/);
        assert.ok(output.endsWith('<img src="a.png">'), output);
      });
    }
  });

  describe('block output (gfm)', function () {
    checkTable([
      ['<video controls src="a.mp4">', null],
      ['<input disabled value=x>', null],
      ['<img\n  src="a.png"\n  width="10">', null],
      ['Map<String, List<int>>', null],
      ["<p ='a onclick=x '>", "<p '>"],
      ['<p title="oops>\n<img src=a.png>', '&lt;p title="oops>\n<img src=a.png>'],
      ['<div>\n<!-- note\n', null],
      ['a <!x', 'a <!x>'],
      ['<textarea <img src=x onerror=1>>', '&lt;textarea &lt;img src=x onerror=1>>'],
      ['<<script>x</script>img src=x onerror=1>', '&lt;img src=x onerror=1>'],
      ['<</script>img src=x onerror=1>', '&lt;img src=x onerror=1>'],
      ['<<!-- </noscript> -->img src=x onerror=1>', '&lt;img src=x onerror=1>'],
      ['<a href=java onclick="1"script:x>', '<a href=java script:x>'],
      ['<a href onclick=1 =javascript:x>', '<a href>'],
      ['<img src="a" onerror="x"/>', '<img src="a" />'],
      ['<script>a</script x>b', 'b'],
      ['<noscript><p title="</noscript><script>x</script>">', '<noscript>&lt;p title="</noscript>">'],
      ['<p title="</NOSCRIPT><b>">x</p>', '<p title="&lt;/NOSCRIPT>&lt;b>">x</p>'],
      ['<p title="</noscript>" onclick="x">y</p>', '<p title="&lt;/noscript>">y</p>'],
      ['<!-- </noscript> -->a', 'a'],
      ['<textarea </noscript>>', '&lt;textarea &lt;/noscript>>'],
      ['<script </noscript>x</script>a', 'a'],
      ['a <', 'a &lt;'],
    ], sanitizeBlock);
  });

  describe('CDATA', function () {
    checkTable([
      ['<svg><text><![CDATA[1 > 0 & <b>]]></text></svg>', '<svg><text>1 &gt; 0 &amp; &lt;b&gt;</text></svg>'],
      ['<svg><text><![CDATA[1 > 0]]></text></svg>', null],
      ['<svg><text><![CDATA[1 > 0; </noscript>]]></text></svg>', '<svg><text>1 &gt; 0; &lt;/noscript&gt;</text></svg>'],
      ['<!DOCTYPE html>', null],
      ['<![CDATA[ x ]]>', null],
      ['<![CDATA[ x > y', '&lt;![CDATA[ x > y'],
      ['<![CDATA[ </noscript ]]>a', 'a'],
      // Dropping the CDATA marker must not join the "<" before it to the text.
      ['<<![CDATA[img src=x onerror=1 <b>]]>', '&lt;img src=x onerror=1 &lt;b&gt;'],
    ], sanitizeBlock);
  });

  describe('inline output (gfm)', function () {
    checkTable([
      ['<iframe <img src=x onerror=1>', '&lt;iframe &lt;img src=x onerror=1>'],
    ], (html) => sanitizeRawHtml(html, 'gfm').html);
  });

  describe('gfm-allow-style', function () {
    checkTable([
      ['<style>@media (width < 600px){a{color:red}}</style>', null],
      ['<style><!-- a{} --></style>', null],
      ['<style>/*<![CDATA[*/ a>b{color:red} /*]]>*/</style>', null],
      [
        '<style>p::before{content:"<!--";}</style><p>after</p>',
        '<style>p::before{content:"&lt;!--";}</style><p>after</p>',
      ],
      ['<!-- <style>a{}</style> -->', ''],
      ['<div data-x="</style>">ok</div>', '<div data-x="&lt;/style>">ok</div>'],
      ['<svg><style><img src=x onerror=1></style></svg>', '<svg><style><img src=x></style></svg>'],
    ], (html) => sanitizeBlock(html, 'gfm-allow-style'));
  });

  // Expected outputs keep the image tag only inside a quoted attribute value.
  describe('attribute removal does not form a raw text end', function () {
    const cases: [string, SanitizeMode, string, string][] = [
      [
        'inside noscript', 'gfm',
        '<noscript><p </onclick="1"noscript ="><img src=x onerror=1>">',
        '<noscript><p </ noscript ="><img src=x onerror=1>">',
      ],
      [
        'inside style', 'gfm-allow-style',
        '<style><p </onclick="1"style ="><img src=x onerror=1>">',
        '<style><p </ style ="><img src=x onerror=1>">',
      ],
      [
        'after a noscript of an earlier token', 'gfm',
        '<p </onclick="1"noscript ="><img src=x onerror=1>">',
        '<p </ noscript ="><img src=x onerror=1>">',
      ],
      [
        'when a name that starts with "=" is removed', 'gfm',
        '<p </=="1"noscript ="><img src=x onerror=1>">',
        '<p </ noscript ="><img src=x onerror=1>">',
      ],
      [
        'when several attributes are removed', 'gfm',
        '<p </onclick="1"onload="2"noscript ="><img src=x onerror=1>">',
        '<p </  noscript ="><img src=x onerror=1>">',
      ],
    ];
    for (const [name, mode, input, output] of cases) {
      it(name, function () {
        const actual = sanitizeBlock(input, mode);
        assert.doesNotMatch(actual, /<\/(?:noscript|style)/i);
        assert.equal(actual, output);
      });
    }

    it('checks the tag as it is after the removal', function () {
      const result = sanitizeRawHtml('<p onclick="</noscript>" title="a">b</p>', 'gfm', BLOCK);
      assert.equal(result.html, '<p title="a">b</p>');
      assert.deepEqual(result.report.strippedAttributes, ['onclick']);
    });
  });

  describe('comment state', function () {
    it('leaves an unclosed comment open', function () {
      const input = '<div>\n<!-- a\n';
      assert.deepEqual(sanitizeRawHtml(input, 'gfm', BLOCK), { html: input, report: NOTHING_REPORTED, commentOpen: true });
    });

    it('keeps only the start of an open comment that hides a raw text end', function () {
      const result = sanitizeRawHtml('<div><!-- </noscript> a', 'gfm', BLOCK);
      assert.equal(result.html, '<div><!--');
      assert.equal(result.commentOpen, true);
    });

    it('reports no open comment when every comment is closed', function () {
      assert.equal(sanitizeRawHtml('<!-- a --><p>b</p>', 'gfm', BLOCK).commentOpen, false);
    });

    it('treats an unclosed comment inside noscript as text', function () {
      const result = sanitizeRawHtml('<noscript><!-- a</noscript><p>b</p>', 'gfm', BLOCK);
      assert.equal(result.html, '<noscript>&lt;!-- a</noscript><p>b</p>');
      assert.equal(result.commentOpen, false);
    });

    for (const input of ['<p title="x">y', '']) {
      it('drops a token inside an open comment: ' + JSON.stringify(input), function () {
        const result = sanitizeRawHtml(input, 'gfm', { startsInComment: true });
        assert.equal(result.html, '');
        assert.equal(result.commentOpen, true);
      });
    }

    it('continues after the end of an open comment', function () {
      const input = '<p>x</p>\n-->\n<script>x</script><p>z</p>';
      const result = sanitizeRawHtml(input, 'gfm', { startsInComment: true, removeWithContent: true });
      assert.equal(result.html, '-->\n<p>z</p>');
      assert.equal(result.commentOpen, false);
    });

    it('changes nothing in the none mode', function () {
      for (const input of ['<div>\n<!-- a\n', '<p title="x">y', 'a <']) {
        const result = sanitizeRawHtml(input, 'none', { startsInComment: true });
        assert.deepEqual(result, { html: input, report: NOTHING_REPORTED, commentOpen: false });
      }
    });
  });

  describe('limits', function () {
    const repeat = (text: string): string => text.repeat(Math.ceil(200_000 / text.length));
    const hostile: [string, string][] = [
      ['unclosed tags', repeat('<a ')],
      ['quotes', repeat('<a b="') + '>'],
      ['comments', repeat('<!--')],
      ['nested iframe tags', repeat('<iframe ') + '>'],
      ['raw text ends inside a tag', repeat('<a </noscript ') + '>'],
      ['unclosed scripts', repeat('<script>')],
      ['scripts before an unclosed closing tag', repeat('<script>') + '</script '],
      ['unclosed noscripts', repeat('<noscript>')],
    ];
    for (const [name, input] of hostile) {
      it('finishes in time: ' + name, function () {
        const started = performance.now();
        sanitizeBlock(input);
        assert.ok(performance.now() - started < 20_000);
      });
    }

    it('escapes every remaining "<" after too many rescans', function () {
      const output = sanitizeBlock('<a </noscript '.repeat(101) + '<img src=x onerror=1>');
      assert.equal(output.includes('<'), false);
    });

    it('handles a large data URI quickly and unchanged', function () {
      const input = '<img src="data:image/png;base64,' + 'A'.repeat(1024 * 1024) + '">';
      const started = performance.now();
      const output = sanitizeBlock(input);
      assert.ok(performance.now() - started < 1000);
      assert.ok(output === input);
    });
  });

  describe('report', function () {
    const rewrites = [
      '<p title="oops>', 'a <!x', 'a <', '<textarea <b>>', '<p =a>', '<p title="</noscript>">',
      '<!-- </noscript> -->', '<![CDATA[ > <b> ]]>', '<div><!-- </noscript>',
    ];
    for (const input of rewrites) {
      it('leaves out the rewrite of ' + JSON.stringify(input), function () {
        const result = sanitizeRawHtml(input, 'gfm', BLOCK);
        assert.notEqual(result.html, input);
        assert.deepEqual(result.report, NOTHING_REPORTED);
      });
    }

    it('lists removed elements and attributes in order, also inside noscript', function () {
      const input = '<p onclick="a">1 < 2</p><noscript onload=b><script>c</script>'
        + '<a href="javascript:d">e</a></noscript><iframe></iframe>';
      assert.deepEqual(sanitizeRawHtml(input, 'gfm', BLOCK).report, {
        removedElements: ['script', 'iframe'],
        strippedAttributes: ['onclick', 'onload', 'href(javascript:)'],
      });
    });
  });
});

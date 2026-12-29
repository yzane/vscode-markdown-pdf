// Covers how the HTML transforms use an image embedder. The embedder itself is
// tested in embed-images.test.ts, so a recording stub stands in for it here.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import markdownIt from 'markdown-it';
import * as utils from '../../src/utils';
import type { ImageEmbedder } from '../../src/embed-images';
import { installSanitizeRules } from '../../src/markdown-it-sanitize';

const DOCUMENT = '/doc/test.md';
const DATA_URI = 'data:image/png;base64,AA';

function createStub(result: string | null): { embedder: ImageEmbedder; calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    embedder: {
      embedSrc: (src) => { calls.push('src ' + src); return result; },
      embedHtmlAttribute: (value) => { calls.push('attribute ' + value); return result; },
      checkSrcset: (value) => { calls.push('srcset ' + value); },
      getWarnings: () => [],
    },
  };
}

describe('transformImageHref with an embedder', function () {
  it('returns the data URI for html', function () {
    const { embedder, calls } = createStub(DATA_URI);
    assert.equal(utils.transformImageHref('a%20b.png', 'html', DOCUMENT, embedder), DATA_URI);
    assert.deepEqual(calls, ['src a%20b.png']);
  });

  it('falls back to the current html result when the image is not embedded', function () {
    const { embedder } = createStub(null);
    assert.equal(utils.transformImageHref('a%20b.png', 'html', DOCUMENT, embedder), 'a b.png');
    assert.equal(utils.transformImageHref('img%FF.png', 'html', DOCUMENT, embedder), 'img%FF.png');
  });

  it('keeps an href that cannot be decoded instead of throwing', function () {
    assert.equal(utils.transformImageHref('img%FF.png', 'html', DOCUMENT), 'img%FF.png');
  });

  it('does not use the embedder for other types', function () {
    const { embedder, calls } = createStub(DATA_URI);
    assert.equal(utils.transformImageHref('a.png', 'pdf', DOCUMENT, embedder), utils.convertImgPath('a.png', DOCUMENT));
    assert.deepEqual(calls, []);
  });
});

describe('transformHtmlBlock with an embedder', function () {
  it('replaces only the src of img tags', function () {
    const { embedder, calls } = createStub(DATA_URI);
    const html = '<div class="x"/><p><img alt="src=b.png" data-src="c.png" src=\'a&amp;b.png\' width="10"/></p><video src="v.mp4"></video>';
    assert.equal(
      utils.transformHtmlBlock(html, DOCUMENT, embedder),
      '<div class="x"/><p><img alt="src=b.png" data-src="c.png" src="' + DATA_URI + '" width="10"/></p><video src="v.mp4"></video>',
    );
    assert.deepEqual(calls, ['attribute a&amp;b.png']);
  });

  for (const html of [
    '<img src="a&amp;b.png">', "<img src='a.png'>", '<img src=a.png>', '<IMG  SRC = "a.png"  />', '<img src>', '<img alt="no src">',
  ]) {
    it('keeps ' + html + ' exactly as written when the image is not embedded', function () {
      assert.equal(utils.transformHtmlBlock(html, DOCUMENT, createStub(null).embedder), html);
    });
  }

  for (const html of [
    '<!-- <img src="a.png"> -->', '<script>"<img src=a.png>"</script>', '<style>/* <img src=a.png> */</style>', '<textarea><img src=a.png></textarea>',
  ]) {
    it('ignores the image in ' + html, function () {
      const { embedder, calls } = createStub(DATA_URI);
      assert.equal(utils.transformHtmlBlock(html, DOCUMENT, embedder), html);
      assert.deepEqual(calls, []);
    });
  }

  for (const text of ['1 < 2', "it's 5 < 6, isn't it", '<', '<3']) {
    it('finds an image after the text "' + text + '"', function () {
      const { embedder, calls } = createStub(DATA_URI);
      assert.equal(
        utils.transformHtmlBlock('<p>' + text + ' <img src="a.png"></p>', DOCUMENT, embedder),
        '<p>' + text + ' <img src="' + DATA_URI + '"></p>',
      );
      assert.deepEqual(calls, ['attribute a.png']);
    });
  }

  for (const before of ['<!-->', "<p '>"]) {
    it('finds an image after ' + before, function () {
      const { embedder, calls } = createStub(DATA_URI);
      assert.equal(
        utils.transformHtmlBlock(before + '<img src="a.png">', DOCUMENT, embedder),
        before + '<img src="' + DATA_URI + '">',
      );
      assert.deepEqual(calls, ['attribute a.png']);
    });
  }

  it('does not embed an image written in a CDATA section', function () {
    const { embedder, calls } = createStub(DATA_URI);
    const svg = '<svg><text><![CDATA[Example: "1 > 0, <img src=\'test.png\'>".]]></text></svg>';
    assert.equal(
      utils.transformHtmlBlock(svg + '<img src="a.png">', DOCUMENT, embedder),
      svg + '<img src="' + DATA_URI + '">',
    );
    assert.deepEqual(calls, ['attribute a.png']);
  });

  it('embeds an image after a CDATA start in ordinary HTML', function () {
    const { embedder, calls } = createStub(DATA_URI);
    assert.equal(
      utils.transformHtmlBlock('<div><![CDATA[1 > <img src="a.png"> ]]></div>', DOCUMENT, embedder),
      '<div><![CDATA[1 > <img src="' + DATA_URI + '"> ]]></div>',
    );
    assert.deepEqual(calls, ['attribute a.png']);
  });

  it('escapes what the embedder returns', function () {
    const { embedder } = createStub('a"<b');
    assert.equal(utils.transformHtmlBlock("<img src = 'a.png'>", DOCUMENT, embedder), '<img src = "a&quot;&lt;b">');
  });

  it('reads only the first of duplicate attributes, as browsers do', function () {
    const { embedder, calls } = createStub(DATA_URI);
    const html = '<img src="a.png" SRC="b.png" srcset="c.png" srcset="d.png">';
    assert.equal(
      utils.transformHtmlBlock(html, DOCUMENT, embedder),
      '<img src="' + DATA_URI + '" SRC="b.png" srcset="c.png" srcset="d.png">',
    );
    assert.deepEqual(calls, ['attribute a.png', 'srcset c.png']);
  });

  it('reports srcset on img and source, and leaves the src of source alone', function () {
    const { embedder, calls } = createStub(null);
    const html = '<picture><source srcset="dark.png" src="x.png"><img srcset="a.png 2x" src="a.png"></picture>';
    assert.equal(utils.transformHtmlBlock(html, DOCUMENT, embedder), html);
    assert.deepEqual(calls, ['srcset dark.png', 'srcset a.png 2x', 'attribute a.png']);
  });
});

describe('installSanitizeRules with transformInline', function () {
  const SOURCE = '<img src="block.png">\n\ntext <img src="inline.png"> <script>x</script>\n';

  function render(transformInline?: (html: string) => string): string {
    const md = markdownIt({ html: true });
    installSanitizeRules(md, 'gfm', { removedElements: [], strippedAttributes: [] }, (html) => html.replace('block', 'BLOCK'), transformInline);
    return md.render(SOURCE);
  }

  it('transforms images inside a line of text after sanitizing', function () {
    const seen: string[] = [];
    const html = render((tag) => { seen.push(tag); return tag.replace('inline', 'INLINE'); });
    assert.match(html, /BLOCK\.png/);
    assert.match(html, /INLINE\.png/);
    assert.ok(seen.some((tag) => tag.startsWith('&lt;script')));
  });

  for (const name of ['script', 'style', 'textarea']) {
    const inside = '<' + name + '><img src="inside.png"></' + name + '>';

    it('does not transform the text of ' + name + ' in the none mode', function () {
      const html = renderInline('none', 'text ' + inside + ' <img src="after.png">');
      assert.equal(html, '<p>text ' + inside + ' <img src="AFTER.png"></p>\n');
    });

    it('transforms an image that the gfm mode takes out of ' + name, function () {
      assert.match(renderInline('gfm', 'text ' + inside), /<img src="INSIDE\.png">/);
    });
  }

  it('does not transform the text of a style element that the sanitizer keeps', function () {
    const source = 'text <style>/* <img src="inside.png"> */</style> <img src="after.png">';
    assert.equal(renderInline('gfm-allow-style', source), '<p>' + source.replace('after', 'AFTER') + '</p>\n');
  });

  it('ends the text only at the matching closing tag', function () {
    const source = 'text <textarea></style><img src="inside.png"></textarea>';
    assert.equal(renderInline('none', source), '<p>' + source + '</p>\n');
  });

  it('starts each line of text afresh', function () {
    assert.match(renderInline('none', 'text <textarea>\n\ntext <img src="next.png">'), /NEXT\.png/);
  });

  function renderInline(mode: utils.SanitizeMode, source: string): string {
    const md = markdownIt({ html: true });
    const toUpper = (tag: string): string => tag.replace(/(\w+)\.png/, (_, name: string) => name.toUpperCase() + '.png');
    installSanitizeRules(md, mode, { removedElements: [], strippedAttributes: [] }, undefined, toUpper);
    return md.render(source);
  }

  it('leaves them alone when it is omitted', function () {
    assert.match(render(), /<img src="inline\.png">/);
  });
});

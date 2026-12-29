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

  it('leaves them alone when it is omitted', function () {
    assert.match(render(), /<img src="inline\.png">/);
  });
});

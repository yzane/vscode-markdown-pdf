import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractExplicitAnchors, extractHeadingAnchors, extractLinks } from './helpers/guide-docs';

describe('guide-docs helpers', function () {
  it('ignores anchors and links inside fenced and inline code', function () {
    const md = [
      '<a id="real"></a>', '## Real', '[ok](options.md#styles-path)',
      '```html', '<a id="fake"></a>', '[no](missing.md)', '```',
      'Inline `<a id="fake2"></a>` and `[no](missing2.md)`.',
    ].join('\r\n');
    assert.deepStrictEqual(extractExplicitAnchors(md), ['real']);
    assert.deepStrictEqual(extractLinks(md), [{ target: 'options.md', anchor: 'styles-path' }]);
  });

  it('numbers duplicate heading anchors the way GitHub does', function () {
    const md = '## What\'s New\n### 2.2.0\n## Breaking Changes\n### 2.2.0\n### List\n### List\n';
    assert.deepStrictEqual(extractHeadingAnchors(md), ['whats-new', '220', 'breaking-changes', '220-1', 'list', 'list-1']);
  });

  it('keeps Japanese headings and option headings as anchors', function () {
    assert.deepStrictEqual(
      extractHeadingAnchors('## 仕様変更\n#### `markdown-pdf.headerTemplate`\n'),
      ['仕様変更', 'markdown-pdfheadertemplate']
    );
  });

  it('returns images and anchor-only links, and skips external URLs', function () {
    const md = '![a](../images/math.png)\n<img src="images/banner.png" alt="x">\n[top](#chromium)\n[ext](https://example.com/a.md)\n';
    assert.deepStrictEqual(extractLinks(md), [
      { target: '../images/math.png', anchor: null },
      { target: 'images/banner.png', anchor: null },
      { target: '', anchor: 'chromium' },
    ]);
  });

  it('does not treat a line with backticks in its info string as a fence', function () {
    const md = '```` ```plantuml ```` text\n\n## After\n';
    assert.deepStrictEqual(extractHeadingAnchors(md), ['after']);
  });
});

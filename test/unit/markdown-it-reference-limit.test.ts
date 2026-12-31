import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import MarkdownIt from 'markdown-it';
import { markdownItReferenceLimit } from '../../src/markdown-it-reference-limit';

function render(source: string): string {
  return new MarkdownIt().use(markdownItReferenceLimit).render(source);
}

function countLinks(html: string): number {
  return html.split('<a href=').length - 1;
}

describe('markdownItReferenceLimit', () => {
  it('keeps every reference link of a long document', () => {
    const count = 3000;
    const html = render(`${'See [r].\n\n'.repeat(count)}[r]: https://example.com/${'a'.repeat(100)}\n`);
    assert.equal(countLinks(html), count);
  });

  it('still limits how much text repeated reference links can add', () => {
    const html = render(`${'[r]\n\n'.repeat(2000)}[r]: https://example.com/${'a'.repeat(50_000)}\n`);
    assert.ok(countLinks(html) > 0);
    assert.ok(html.length < 21_000_000, String(html.length));
  });

  it('renders the same as markdown-it below the limit', () => {
    const source = '# *a* [r]\n\n- `b` ![i][r]\n\n| x |\n|---|\n| [r] |\n\n[r]: https://example.com/ "t"\n';
    assert.equal(render(source), new MarkdownIt().render(source));
  });
});

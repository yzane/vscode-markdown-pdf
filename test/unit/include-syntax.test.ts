import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createIncludeMatcher } from '../../src/include-syntax';
import type { IncludeMatch } from '../../src/include-syntax';

function matchAll(src: string): (IncludeMatch | null)[] {
  const matchAt = createIncludeMatcher(src);
  return [...src.matchAll(/:\[/g)].map(({ index }) => matchAt(index, src.length));
}

describe('createIncludeMatcher', () => {
  const CASES: Record<string, [string, string | null]> = {
    'a plain include': [':[a](b.md)', 'b.md'],
    'spaces around the path': [':[a]( \t b.md \t )', 'b.md'],
    'line breaks around the path': [':[a](\nb.md\n)', 'b.md'],
    'a path that contains spaces and parentheses': [':[a](b (1).md)', 'b (1).md'],
    'a path in a parent folder': [':[a](../b.md)', '../b.md'],
    'a path that starts with a dot after a space': [':[a]( .a)', '.a'],
    'a path that starts with a dot': [':[a](.a)', null],
    'a path that starts with a dot on its own line': [':[a](\n.a)', null],
    'a parenthesis right after the dot': [':[a](b.)c)', 'b.)c'],
    'a line break inside the path': [':[a](b\n.md)', null],
    'text on the line of the closing parenthesis': [':[a](b.md\nc)', null],
    'an empty label': [':[](b.md)', null],
    'a line break in the label': [':[a\nb](b.md)', null],
    'no dot': [':[a](b)', null],
    'no closing parenthesis': [':[a](b.md', null],
    'a URL': [':[a](https://example.invalid/a.md)', null],
    'a URL in angle brackets after a space': [':[a]( <HTTPS://example.invalid/a.md>)', null],
    'a URL without a scheme': [':[a](//example.invalid/a.md)', null],
    'a URL without a scheme in angle brackets': [':[a]( <//example.invalid/a.md>)', null],
    'a share path': [':[a](\\\\host\\share\\b.md)', '\\\\host\\share\\b.md'],
    'an absolute path': [':[a](/b.md)', '/b.md'],
    'code in the label': [':[`a` and `b`](b.md)', 'b.md'],
    'an escaped backtick in the label': [':[a \\` b](b.md)', 'b.md'],
    'an escaped backtick before code in the label': [':[\\` `b`](b.md)', 'b.md'],
    'an escaped backtick at the start of a run': [':[\\``b`](b.md)', 'b.md'],
    'a backslash at the end of code in the label': [':[`a\\`](b.md)', 'b.md'],
    'a backtick inside code in the label': [':[`` a`b `` c](b.md)', 'b.md'],
    'a label that ends inside code': [':[a] `:[b](b.md)', null],
    'a label that ends inside code with two backticks': [':[a] ``:[b](b.md)', null],
    'a label that ends inside code after other code': [':[`a`] ``b` :[c](b.md)', null],
    'an escaped backslash before a backtick': [':[a \\\\` b](b.md)', null],
    'a stray backtick in the label': [':[a ` b](b.md)', null],
    'a Windows drive': [':[a](C:\\b.md)', 'C:\\b.md'],
    'a colon followed by a space': [':[a](notes: b.md)', 'notes: b.md'],
  };

  for (const [name, [src, target]] of Object.entries(CASES)) {
    it(name, () => {
      assert.deepEqual(createIncludeMatcher(src)(0, src.length), target === null ? null : { target, end: src.length });
    });
  }

  it('does not match past the given end', () => {
    const src = ':[a](b.md)';
    assert.equal(createIncludeMatcher(src)(0, src.length - 1), null);
  });

  it('reads the code in a label from the start of that label', () => {
    // The backtick belongs to the first label only, and the code to both.
    assert.deepEqual(matchAll(':[a ` :[b `` c`d ``](b.md)').map((match) => match?.target), [undefined, 'b.md']);
    // The code before a link does not reach into the next label.
    assert.deepEqual(matchAll('`:[a](b.md) :[`c`](d.md)').map((match) => match?.target), ['b.md', 'd.md']);
  });

  it('gives the same answer for positions in any order', () => {
    const src = ':[a](b.md) :[c](https://example.invalid/) :[:[d](e.md\n) :[a ` :[`b`](c.md) :[f](g';
    const starts = [...src.matchAll(/:\[/g)].map(({ index }) => index);
    const matchAt = createIncludeMatcher(src);
    for (const pos of [...starts, ...starts.reverse(), ...starts]) {
      assert.deepEqual(matchAt(pos, src.length), createIncludeMatcher(src)(pos, src.length), String(pos));
    }
  });

  it('matches the same as the pattern it replaced', () => {
    // This pattern defined the syntax before includes were parsed on their own. It is exact, but backtracks too much.
    const pattern = /:\[(?:(?!\]\().)+\]\((?!\s*<?[a-z][a-z0-9+.-]+:\S)\s*(.+?\..+?)\s*\)/iy;
    const parts = [':[', ':[a](', '](', ')', ')', '.', '.', ' ', ' ', '\t', '\n', '\r', '\u2028', '\uFEFF', 'a', 'ab:', '<', '\uD83D'];
    let seed = 1;
    const random = (max: number): number => {
      seed = (seed * 48271) % 2147483647;
      return seed % max;
    };
    let matches = 0;
    for (let i = 0; i < 100_000; i++) {
      const src = ':[a](' + Array.from({ length: 1 + random(12) }, () => parts[random(parts.length)]).join('');
      const matchAt = createIncludeMatcher(src);
      for (const { index } of src.matchAll(/:\[/g)) {
        pattern.lastIndex = index;
        const match = pattern.exec(src);
        const expected = match && { target: match[1].trim(), end: pattern.lastIndex };
        assert.deepEqual(matchAt(index, src.length), expected, JSON.stringify(src));
        matches += match ? 1 : 0;
      }
    }
    assert.ok(matches > 1000, String(matches));
  });

  // Quadratic time would take minutes for these, so the bound can be generous.
  const N = 200_000;
  const LONG_CASES: Record<string, string> = {
    'spaces around an unfinished path': ':[a](' + ' '.repeat(N) + 'x.' + ' '.repeat(N) + 'b',
    'labels that share one end': ':['.repeat(N) + '](',
    'labels with code that share one end': ':[`'.repeat(N) + '](b.md)',
    'labels with code that each have an end': ':[`a`](b.md) '.repeat(N),
    'labels before runs of growing length':
      ':['.repeat(N) + Array.from({ length: 1000 }, (_, i) => '`'.repeat(i + 1)).join(' ') + '](b.md)',
    'backslashes before a backtick': ':[' + '\\'.repeat(N) + '`](b.md)',
    'labels that share one URL': ':['.repeat(N) + '](https://example.invalid/)',
    'paths without a dot': ':[a](x'.repeat(N) + '.y',
    'paths without an end': ':[a](x.y'.repeat(N),
    'paths that end after the line': ':[a](x.y\n'.repeat(N) + ' '.repeat(N) + ')',
    'paths that share one end': ':[a](x.y'.repeat(N) + ' '.repeat(N) + ')',
  };

  for (const [name, src] of Object.entries(LONG_CASES)) {
    it(`takes linear time for ${name}`, () => {
      const start = Date.now();
      matchAll(src);
      assert.ok(Date.now() - start < 10_000);
    });
  }
});

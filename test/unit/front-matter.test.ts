import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { removeFrontMatter } from '../../src/front-matter';

describe('removeFrontMatter', () => {
  const CASES: readonly (readonly [string, string, string | null])[] = [
    ['returns the text after the front matter', '---\ntitle: a\n---\n# H\n', '# H\n'],
    ['keeps CRLF line breaks of the rest', '---\r\ntitle: a\r\n---\r\n# H\r\n', '# H\r\n'],
    ['returns an empty text for a file of front matter only', '---\ntitle: a\n---', ''],
    ['leaves a block that does not start the file', '# H\n\n---\na: b\n---\n', null],
    ['leaves plain text between rules', '---\njust text\n---\nbody', null],
    ['leaves a list between rules', '---\n- a\n---\nbody', null],
    ['leaves text that is not valid YAML', '---\na: b: c\n---\nbody', null],
    ['leaves two adjacent rules', '---\n---\nbody', null],
    ['leaves an empty line between rules', '---\n\n---\nbody', null],
  ];

  for (const [name, input, expected] of CASES) {
    it(name, () => {
      assert.equal(removeFrontMatter(input), expected);
    });
  }
});

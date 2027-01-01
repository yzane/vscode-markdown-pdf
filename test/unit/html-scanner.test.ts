import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findClosingTag, findCommentEnd, scanMarkup } from '../../src/html-scanner';
import type { Markup, ScannedAttribute } from '../../src/html-scanner';

type Tag = Extract<Markup, { kind: 'tag' }>;

function scanTag(html: string): Tag {
  const markup = scanMarkup(html, 0);
  assert.equal(markup.kind, 'tag', html);
  return markup as Tag;
}

function pairs(attributes: ScannedAttribute[]): [string, string | null][] {
  return attributes.map((attribute) => [attribute.name, attribute.value]);
}

function asciiLower(text: string): string {
  return text.replace(/[A-Z]/g, (char) => char.toLowerCase());
}

describe('scanMarkup: text', function () {
  for (const input of ['< 2', '<3', '<<b>', '<', '<=', '<\u212A>', '< script>']) {
    it(`treats ${JSON.stringify(input)} as text`, function () {
      assert.deepEqual(scanMarkup(input, 0), { kind: 'text' });
    });
  }
});

describe('scanMarkup: comments', function () {
  // [input, type, remainder after end, or null when not closed]
  const cases: [string, 'comment' | 'cdata' | 'bogus', string | null][] = [
    ['<!-- a -->x', 'comment', 'x'],
    ['<!-- a --!>x', 'comment', 'x'],
    ['<!-->x', 'comment', 'x'],
    ['<!--->x', 'comment', 'x'],
    ['<!---->x', 'comment', 'x'],
    ['<!----!>x', 'comment', 'x'],
    ['<!---!>x', 'comment', null],
    ['<!-- a', 'comment', null],
    ['<!--', 'comment', null],
    ["<!x ' >x", 'bogus', 'x'],
    ['<!DOCTYPE a ">">', 'bogus', '">'],
    ["<? ' >x", 'bogus', 'x'],
    ["</ ' >x", 'bogus', 'x'],
    ['</>x', 'bogus', 'x'],
    ['</3>x', 'bogus', 'x'],
    ['<!>x', 'bogus', 'x'],
    ['<?>x', 'bogus', 'x'],
    ['<![CDATA[ a > b ]]>', 'cdata', ' b ]]>'],
    ['<![CDATA[ a', 'cdata', null],
    ['</', 'bogus', null],
    ['<!', 'bogus', null],
    ['<?', 'bogus', null],
  ];

  for (const [input, type, rest] of cases) {
    it(`scans ${JSON.stringify(input)}`, function () {
      const end = rest === null ? input.length : input.length - rest.length;
      assert.deepEqual(scanMarkup(input, 0), { kind: 'comment', type, end, closed: rest !== null });
    });
  }
});

describe('scanMarkup: tag ends', function () {
  // [input, remainder after end, or null when not closed]
  const cases: [string, string | null][] = [
    ["<p '>x", 'x'],
    ["<p a=b'>x", 'x'],
    ['<p =">x', 'x'],
    ['<p a= >x', 'x'],
    ['<p a="x>y">z', 'z'],
    ["<p a = '>'>z", 'z'],
    ['<p a="x>', null],
    ['<p', null],
    ['<p a', null],
    ['<p a=', null],
    ['<p a=b', null],
    ['<p/', null],
    ['</p', null],
  ];

  for (const [input, rest] of cases) {
    it(`finds the end of ${JSON.stringify(input)}`, function () {
      const tag = scanTag(input);
      assert.equal(tag.closed, rest !== null);
      assert.equal(tag.end, rest === null ? input.length : input.length - rest.length);
    });
  }

  it('reports absolute positions from a non-zero index', function () {
    const tag = scanMarkup('ab<p x="1">c', 2) as Tag;
    assert.equal(tag.end, 11);
    assert.deepEqual(tag.attributes, [{
      name: 'x', value: '1', wsStart: 4, start: 5, nameEnd: 6,
      quote: '"', valueStart: 8, valueEnd: 9, end: 10,
    }]);
  });
});

describe('scanMarkup: names and attributes', function () {
  // [input, tag name, attribute pairs]
  const cases: [string, string, [string, string | null][]][] = [
    ['<IMG SRC="a.png"/>', 'img', [['src', 'a.png']]],
    ['<video controls src=a.mp4>', 'video', [['controls', null], ['src', 'a.mp4']]],
    ["<p ='a onclick=x '>", 'p', [["='a", null], ['onclick', 'x'], ["'", null]]],
    ['<a href=x/onclick=y>', 'a', [['href', 'x/onclick=y']]],
    ['<p/a/b>', 'p', [['a', null], ['b', null]]],
    ['<p a=\u00a0"x b=1>', 'p', [['a', '\u00a0"x'], ['b', '1']]],
    ['<p a="1"b=2>', 'p', [['a', '1'], ['b', '2']]],
    ['<p a= >', 'p', [['a', '']]],
    ['<p\ta\n=\f"1"\rb>', 'p', [['a', '1'], ['b', null]]],
    ['<p a\u00a0b\vc>', 'p', [['a\u00a0b\vc', null]]],
    ['<img alt="a < b > c" src="a.png">', 'img', [['alt', 'a < b > c'], ['src', 'a.png']]],
    ['<p data-\u212A=1>', 'p', [['data-\u212A', '1']]],
    ['<a\u212A>', 'a\u212A', []],
  ];

  for (const [input, name, expected] of cases) {
    it(`reads ${JSON.stringify(input)}`, function () {
      const tag = scanTag(input);
      assert.equal(tag.name, name);
      assert.equal(tag.closing, false);
      assert.equal(tag.closed, true);
      assert.deepEqual(pairs(tag.attributes), expected);
      for (const attribute of tag.attributes) {
        assert.equal(attribute.name, asciiLower(input.slice(attribute.start, attribute.nameEnd)));
        assert.match(input.slice(attribute.wsStart, attribute.start), /^[\t\n\f\r ]*$/);
        if (attribute.value === null) {
          assert.equal(attribute.valueStart, attribute.nameEnd);
          assert.equal(attribute.end, attribute.nameEnd);
        } else {
          assert.equal(input.slice(attribute.valueStart, attribute.valueEnd), attribute.value);
          assert.equal(attribute.end, attribute.valueEnd + (attribute.quote ? 1 : 0));
        }
      }
    });
  }

  // [input, wsStart and start of each attribute]
  const whitespace: [string, [number, number][]][] = [
    ['<p \t\n a>', [[2, 6]]],
    ['<p a="1"  b>', [[2, 3], [8, 10]]],
    ['<p a  b>', [[2, 3], [4, 6]]],
    ['<p/ a/  b>', [[3, 4], [6, 8]]],
  ];

  for (const [input, expected] of whitespace) {
    it(`reports where the whitespace starts in ${JSON.stringify(input)}`, function () {
      const actual = scanTag(input).attributes.map((attribute) => [attribute.wsStart, attribute.start]);
      assert.deepEqual(actual, expected);
    });
  }

  it('marks a closing tag', function () {
    const tag = scanTag('</DIV x>');
    assert.equal(tag.name, 'div');
    assert.equal(tag.closing, true);
  });

  it('keeps the attributes read before an unclosed quoted value', function () {
    const tag = scanTag('<p a=1 b="x>');
    assert.equal(tag.closed, false);
    assert.equal(tag.end, 12);
    assert.deepEqual(pairs(tag.attributes), [['a', '1']]);
  });
});

describe('findClosingTag', function () {
  for (const closing of ['</script>', '</SCRIPT x>', '</script/>', '</script\n>', '</script a=">">']) {
    it(`finds ${JSON.stringify(closing)}`, function () {
      const html = `ab${closing}cd`;
      assert.deepEqual(findClosingTag(html, 'script', 0), { start: 2, end: 2 + closing.length });
    });
  }

  for (const input of ['a</scripts>', 'a</script', 'a</script x="1>', 'a<script>', 'a</scrip', '']) {
    it(`returns null for ${JSON.stringify(input)}`, function () {
      assert.equal(findClosingTag(input, 'script', 0), null);
    });
  }

  it('skips look-alikes and starts at from', function () {
    const html = '</style></styles></style>';
    assert.deepEqual(findClosingTag(html, 'style', 1), { start: 17, end: 25 });
  });
});

describe('findCommentEnd', function () {
  it('returns the position after "-->" or "--!>"', function () {
    assert.equal(findCommentEnd('a --> b', 0), 5);
    assert.equal(findCommentEnd('a --!> b', 0), 6);
    assert.equal(findCommentEnd('--> a -->', 1), 9);
  });

  it('returns -1 when the comment does not end', function () {
    assert.equal(findCommentEnd('a -- > ->', 0), -1);
  });
});

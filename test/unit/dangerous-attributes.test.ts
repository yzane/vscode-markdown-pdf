import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { describeDanger } from '../../src/dangerous-attributes';
import { sanitizeRawHtml } from '../../src/html-sanitizer';

// Elements, attributes, values, expected result. Every combination is one case.
type Row = [string[], string[], (string | null)[], string | null];

function checkRows(rows: Row[]): void {
  for (const [tags, names, values, expected] of rows) {
    for (const tag of tags) {
      for (const name of names) {
        for (const value of values) {
          it(`${tag} ${name}=${JSON.stringify(value)} -> ${expected}`, function () {
            assert.equal(describeDanger(tag, name, value), expected);
          });
        }
      }
    }
  }
}

describe('describeDanger', function () {
  describe('event handlers', function () {
    checkRows([
      [['a'], ['onclick'], ['x', null], 'onclick'],
      [['a'], ['one'], ['x'], null],
    ]);
  });

  describe('javascript: URLs', function () {
    checkRows([
      [['a'], ['href'], [
        'javascript:x', 'JavaScript:x', 'java&#10;script:x', 'java&NewLine;script:x',
        'java&Tab;script:x', 'java\nscript:x', '&#106;avascript:x', '&#x6A;avascript:x',
        '&#0000106avascript:x', 'javascript&colon;x', '&#1; javascript:x', '&nbsp;javascript:x',
      ], 'href(javascript:)'],
      [['img'], ['src'], ['javascript:x'], 'src(javascript:)'],
      [['a'], ['xlink:href'], ['javascript:x'], 'xlink:href(javascript:)'],
      [['form'], ['action'], ['javascript:x'], 'action(javascript:)'],
      [['button'], ['formaction'], ['javascript:x'], 'formaction(javascript:)'],
      [['a'], ['href'], [
        'https://example.com/', '#a', 'a.md', 'java script:x', '%6Aavascript:x',
        'x?javascript:x', '&amp;#106;avascript:x', '', null,
      ], null],
      [['a'], ['title'], ['javascript: the good parts'], null],
    ]);
  });

  describe('meta http-equiv', function () {
    checkRows([
      [['meta'], ['http-equiv'], ['refresh', '&#114;efresh', 'Cache-Control', '', null], 'http-equiv'],
      [['meta'], ['http-equiv'], ['Content-Type', 'content-language', 'X-UA-Compatible'], null],
      [['meta'], ['charset'], ['utf-8'], null],
      [['meta'], ['name'], ['viewport'], null],
      [['meta'], ['content'], ['0;url=a'], null],
      [['p'], ['http-equiv'], ['refresh'], null],
    ]);
  });

  describe('references of use', function () {
    const external = [
      'a.svg#b', 'https://example.com/a.svg#b', '&#9;a.svg#b', ' #b', '&#9;#b',
      '&nbsp;#b', '&#x3000;#b', '', null,
    ];
    checkRows([
      [['use'], ['href'], external, 'href(external)'],
      [['use'], ['xlink:href'], external, 'xlink:href(external)'],
      [['use'], ['href'], ['javascript:x'], 'href(javascript:)'],
      [['use'], ['href', 'xlink:href'], ['#b', '&#35;b'], null],
      [['image'], ['href'], ['a.png'], null],
    ]);
  });

  describe('animated links', function () {
    checkRows([
      [['set', 'animate', 'p'], ['attributename'], [
        'href', '&#104;ref', ' HREF ', 'xlink:href', 'a:href',
      ], 'attributeName(href)'],
      [['animate'], ['attributename'], ['x', 'fill', 'hreflang', null], null],
    ]);
  });
});

describe('sanitizeRawHtml dangerous attributes', function () {
  it('removes only the http-equiv that is not allowed', function () {
    const input = '<meta http-equiv="content-type" http-equiv="refresh" content="1">';
    const result = sanitizeRawHtml(input, 'gfm');
    assert.equal(result.html, '<meta http-equiv="content-type" content="1">');
    assert.deepEqual(result.report.strippedAttributes, ['http-equiv']);
  });

  it('keeps meta charset and reports nothing', function () {
    const result = sanitizeRawHtml('<meta charset="utf-8">', 'gfm');
    assert.equal(result.html, '<meta charset="utf-8">');
    assert.deepEqual(result.report, { removedElements: [], strippedAttributes: [] });
  });

  it('removes attributeName that targets a link', function () {
    const result = sanitizeRawHtml('<set attributeName="href" to="x"/>', 'gfm');
    assert.equal(result.html, '<set to="x"/>');
    assert.deepEqual(result.report.strippedAttributes, ['attributeName(href)']);
  });

  it('removes an external use reference written in uppercase', function () {
    const result = sanitizeRawHtml('<USE HREF="a.svg#b"></USE>', 'gfm');
    assert.equal(result.html, '<USE></USE>');
    assert.deepEqual(result.report.strippedAttributes, ['href(external)']);
  });

  it('leaves the same input unchanged with mode none', function () {
    const input = '<set attributeName="href" to="x"/>';
    assert.equal(sanitizeRawHtml(input, 'none').html, input);
  });
});

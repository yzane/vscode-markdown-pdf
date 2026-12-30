import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sanitizeRawHtml } from '../../src/utils';
import type { SanitizeMode } from '../../src/utils';

interface Row {
  input: string;
  output: string;
  removedElements: string[];
  strippedAttributes?: string[];
}

const GFM_ROWS: Row[] = [
  {
    input: 'a<object data="x.svg" onclick="y"><img src="x.png"></object>b',
    output: 'a<img src="x.png">b',
    removedElements: ['object'],
  },
  {
    input: '<OBJECT data=x><p onclick="y">t</p></OBJECT>',
    output: '<p>t</p>',
    removedElements: ['object'],
    strippedAttributes: ['onclick'],
  },
  { input: 'a<embed src="x">b</embed>c<embed src="y"/>', output: 'abc', removedElements: ['embed', 'embed'] },
  { input: '<link rel="stylesheet" href="x">', output: '', removedElements: ['link'] },
  { input: '<<object>img src=x onerror=y>', output: '&lt;img src=x onerror=y>', removedElements: ['object'] },
  { input: '<objects>a</objects>', output: '<objects>a</objects>', removedElements: [] },
  {
    input: '<noscript><object data="x">a</object></noscript>',
    output: '<noscript>a</noscript>',
    removedElements: ['object'],
  },
];

const ALLOW_STYLE_ROWS: Row[] = [
  { input: '<link rel="stylesheet" href="x">', output: '<link rel="stylesheet" href="x">', removedElements: [] },
  { input: 'a<object data="x">b</object>c<embed src="y">', output: 'abc', removedElements: ['object', 'embed'] },
  { input: '<style>a{content:"<embed>"}</style>', output: '<style>a{content:""}</style>', removedElements: ['embed'] },
];

const NONE_ROWS: Row[] = [...GFM_ROWS, ...ALLOW_STYLE_ROWS].map(({ input }) => ({
  input,
  output: input,
  removedElements: [],
}));

function checkRows(mode: SanitizeMode, rows: Row[]): void {
  for (const { input, output, removedElements, strippedAttributes = [] } of rows) {
    for (const removeWithContent of [true, false]) {
      it(`handles ${JSON.stringify(input)} with removeWithContent ${removeWithContent}`, function () {
        const result = sanitizeRawHtml(input, mode, { removeWithContent });
        assert.equal(result.html, output);
        assert.deepEqual(result.report, { removedElements, strippedAttributes });
      });
    }
  }
}

describe('sanitizeRawHtml tag-only removal', function () {
  describe('gfm', () => checkRows('gfm', GFM_ROWS));
  describe('gfm-allow-style', () => checkRows('gfm-allow-style', ALLOW_STYLE_ROWS));
  describe('none', () => checkRows('none', NONE_ROWS));
});

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PNG } from 'pngjs';

import { trimPngWhitespace } from '../sample/trim-png';

type Rgba = [number, number, number, number];
type Rect = { x0: number; y0: number; x1: number; y1: number };

const WHITE: Rgba = [255, 255, 255, 255];
const BLACK: Rgba = [0, 0, 0, 255];
const TRANSPARENT: Rgba = [0, 0, 0, 0];

// Builds a PNG filled with `background`, with `rect` (inclusive bounds) painted in `color`.
function makePng(width: number, height: number, background: Rgba, rect?: Rect, color: Rgba = BLACK): Buffer {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inside = rect !== undefined && x >= rect.x0 && x <= rect.x1 && y >= rect.y0 && y <= rect.y1;
      png.data.set(inside ? color : background, (y * width + x) * 4);
    }
  }
  return PNG.sync.write(png);
}

function pixel(png: PNG, x: number, y: number): number[] {
  const offset = (y * png.width + x) * 4;
  return Array.from(png.data.subarray(offset, offset + 4));
}

describe('trimPngWhitespace', () => {
  const centered = makePng(100, 80, WHITE, { x0: 40, y0: 30, x1: 59, y1: 49 });

  it('crops to the content plus the default 8px margin', () => {
    const out = PNG.sync.read(trimPngWhitespace(centered));
    assert.deepStrictEqual([out.width, out.height], [36, 36]);
    assert.deepStrictEqual(pixel(out, 8, 8), BLACK);
    assert.deepStrictEqual(pixel(out, 27, 27), BLACK);
    assert.deepStrictEqual(pixel(out, 0, 0), WHITE);
    assert.deepStrictEqual(pixel(out, 7, 8), WHITE);
    assert.deepStrictEqual(pixel(out, 28, 27), WHITE);
  });

  it('crops tightly with margin 0', () => {
    const out = PNG.sync.read(trimPngWhitespace(centered, 0));
    assert.deepStrictEqual([out.width, out.height], [20, 20]);
    assert.deepStrictEqual(pixel(out, 0, 0), BLACK);
  });

  it('stops the margin at the image edge', () => {
    const input = makePng(100, 80, WHITE, { x0: 1, y0: 0, x1: 20, y1: 10 });
    const out = PNG.sync.read(trimPngWhitespace(input));
    assert.deepStrictEqual([out.width, out.height], [29, 19]);
    assert.deepStrictEqual(pixel(out, 0, 0), WHITE);
    assert.deepStrictEqual(pixel(out, 1, 0), BLACK);
  });

  it('returns the input unchanged when every pixel is background', () => {
    const input = makePng(50, 50, WHITE);
    assert.strictEqual(trimPngWhitespace(input), input);
  });

  it('treats a transparent top-left pixel as the background', () => {
    const input = makePng(50, 50, TRANSPARENT, { x0: 10, y0: 10, x1: 19, y1: 19 });
    const out = PNG.sync.read(trimPngWhitespace(input, 2));
    assert.deepStrictEqual([out.width, out.height], [14, 14]);
    assert.deepStrictEqual(pixel(out, 2, 2), BLACK);
    assert.deepStrictEqual(pixel(out, 0, 0), TRANSPARENT);
  });

  it('does not modify the input buffer', () => {
    const copy = Buffer.from(centered);
    trimPngWhitespace(centered);
    assert.ok(centered.equals(copy));
  });

  it('rejects a negative margin', () => {
    assert.throws(() => trimPngWhitespace(centered, -1), /margin/);
  });
});

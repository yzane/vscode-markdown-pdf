import { PNG } from 'pngjs';

const BYTES_PER_PIXEL = 4;
const DEFAULT_MARGIN = 8;

interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// Returns the smallest rectangle (inclusive) holding every pixel that differs
// from the top-left pixel, or null when the whole image is background.
function findContentBounds(png: PNG): Bounds | null {
  const { width, height, data } = png;
  let bounds: Bounds | null = null;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * BYTES_PER_PIXEL;
      let isBackground = true;
      for (let c = 0; c < BYTES_PER_PIXEL; c++) {
        if (data[offset + c] !== data[c]) {
          isBackground = false;
          break;
        }
      }
      if (isBackground) {
        continue;
      }
      bounds = bounds === null
        ? { left: x, top: y, right: x, bottom: y }
        : {
          left: Math.min(bounds.left, x),
          top: Math.min(bounds.top, y),
          right: Math.max(bounds.right, x),
          bottom: Math.max(bounds.bottom, y),
        };
    }
  }

  return bounds;
}

/**
 * Crops the surrounding background off a PNG, keeping `margin` pixels around
 * the content (clamped to the image edges). The background colour is taken
 * from the top-left pixel. Returns the input buffer itself when the image has
 * no content to crop to.
 */
export function trimPngWhitespace(png: Buffer, margin: number = DEFAULT_MARGIN): Buffer {
  if (!Number.isInteger(margin) || margin < 0) {
    throw new Error('margin must be a non-negative integer: ' + margin);
  }

  const source = PNG.sync.read(png);
  const bounds = findContentBounds(source);
  if (bounds === null) {
    return png;
  }

  const left = Math.max(0, bounds.left - margin);
  const top = Math.max(0, bounds.top - margin);
  const right = Math.min(source.width - 1, bounds.right + margin);
  const bottom = Math.min(source.height - 1, bounds.bottom + margin);
  const width = right - left + 1;
  const height = bottom - top + 1;

  const trimmed = new PNG({ width, height });
  PNG.bitblt(source, trimmed, left, top, width, height, 0, 0);
  return PNG.sync.write(trimmed);
}

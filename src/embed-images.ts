// Embeds local images in HTML output as base64 data URIs. Kept free of any
// 'vscode' import and of logging, so it stays unit-testable: callers read the
// warnings and decide how to report them.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { decodeHTMLAttribute } from 'entities';

const MEGABYTE = 1024 * 1024;
export const EMBED_IMAGE_MAX_BYTES = 10 * MEGABYTE;
export const EMBED_IMAGES_TOTAL_MAX_BYTES = 100 * MEGABYTE;

// Data URIs written in a document can be very long, so warnings quote only the start.
const WARNING_SRC_MAX_LENGTH = 200;

const IMAGE_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
};

export interface ImageEmbedderLimits {
  maxFileBytes?: number;
  maxTotalBytes?: number;
}

export interface ImageEmbedder {
  /** Returns a data URI, or null when the original src has to stay. The src must not contain HTML character references. */
  embedSrc(src: string): string | null;
  /** Same as embedSrc() for the value of a raw HTML attribute. */
  embedHtmlAttribute(rawValue: string): string | null;
  /** Records a warning when a raw srcset value refers to a local file, because srcset is never embedded. */
  checkSrcset(rawValue: string): void;
  /** One entry for each local image that stays a reference. */
  getWarnings(): readonly string[];
}

type ImageSource =
  | { kind: 'external' }
  | { kind: 'local'; filePath: string }
  | { kind: 'invalid'; reason: string };

type ImageData =
  | { ok: true; mime: string; content: Buffer }
  | { ok: false; reason: string };

const EXTERNAL: ImageSource = { kind: 'external' };
const HAS_FRAGMENT: ImageSource = { kind: 'invalid', reason: 'it refers to a part of a file (#...)' };

function resolveFileUrl(src: string): ImageSource {
  try {
    const url = new URL(src);
    // fileURLToPath() decodes percent-encoding itself, so src must not be decoded before.
    return url.hash ? HAS_FRAGMENT : { kind: 'local', filePath: fileURLToPath(url) };
  } catch {
    return { kind: 'invalid', reason: 'the file URL is not valid' };
  }
}

function resolveLocalPath(src: string, documentPath: string): ImageSource {
  if (src.includes('#')) {
    return HAS_FRAGMENT;
  }
  let decoded: string;
  try {
    decoded = decodeURIComponent(src.split('?')[0]);
  } catch {
    return { kind: 'invalid', reason: 'the percent-encoding is not valid' };
  }
  // PDF output accepts backslashes on every platform (see convertImgPath in utils.ts).
  const localPath = process.platform === 'win32' ? decoded : decoded.replace(/\\/g, '/');
  return { kind: 'local', filePath: path.resolve(path.dirname(documentPath), localPath) };
}

/** Tells local files apart from URLs. Works on the text only and never touches the file system. */
function classifySource(src: string, documentPath: string): ImageSource {
  if (!src) {
    return EXTERNAL;
  }
  if (src.startsWith('\\\\')) {
    return resolveLocalPath(src, documentPath);
  }
  if (src.startsWith('//')) {
    return EXTERNAL; // Browsers read this as a web URL without a scheme.
  }
  if (/^file:/i.test(src)) {
    return resolveFileUrl(src);
  }
  // A single letter before the colon is a Windows drive, not a scheme.
  if (/^[a-z][a-z0-9+.-]+:/i.test(src)) {
    return EXTERNAL;
  }
  return resolveLocalPath(src, documentPath);
}

/**
 * Returns true for a path on a network share other than the document's own.
 * On Windows, merely touching such a path connects to the server it names.
 */
function isOnOtherShare(filePath: string, documentPath: string): boolean {
  const root = path.parse(filePath).root;
  return root.startsWith('\\\\') && root.toLowerCase() !== path.parse(documentPath).root.toLowerCase();
}

function getImageMime(filePath: string): string | undefined {
  return IMAGE_MIME[path.extname(filePath).toLowerCase()];
}

function readImage(filePath: string, documentPath: string, maxFileBytes: number, remainingBytes: number): ImageData {
  // This check has to stay before the first file system call.
  if (isOnOtherShare(filePath, documentPath)) {
    return { ok: false, reason: 'it is on another network share' };
  }
  const unsupportedType: ImageData = { ok: false, reason: 'the file type is not supported' };
  if (!getImageMime(filePath)) {
    return unsupportedType;
  }
  try {
    // Check the target of a symbolic link too, so that an image name cannot expose another type of file.
    const realPath = fs.realpathSync(filePath);
    const mime = getImageMime(realPath);
    if (!mime) {
      return unsupportedType;
    }
    const stats = fs.statSync(realPath);
    if (!stats.isFile()) {
      return { ok: false, reason: 'it is not a file' };
    }
    if (stats.size > maxFileBytes) {
      return { ok: false, reason: 'the file is too large' };
    }
    if (stats.size > remainingBytes) {
      return { ok: false, reason: 'the images in the document are too large in total' };
    }
    return { ok: true, mime, content: fs.readFileSync(realPath) };
  } catch (error: unknown) {
    // error.message contains the absolute path, which must not end up in logs shared in issues.
    const code = (error as NodeJS.ErrnoException).code;
    return { ok: false, reason: code === 'ENOENT' ? 'the file was not found' : `the file could not be read (${code ?? 'unknown error'})` };
  }
}

/** Extracts the URLs of a srcset value, following the parsing steps of the HTML standard. */
function parseSrcsetUrls(srcset: string): string[] {
  const urls: string[] = [];
  let rest = srcset.replace(/^[\s,]+/, '');
  while (rest) {
    const url = rest.split(/\s/, 1)[0];
    rest = rest.slice(url.length);
    if (url.endsWith(',')) {
      urls.push(url.replace(/,+$/, ''));
    } else {
      urls.push(url);
      const descriptorEnd = rest.indexOf(',');
      rest = descriptorEnd === -1 ? '' : rest.slice(descriptorEnd);
    }
    rest = rest.replace(/^[\s,]+/, '');
  }
  return urls;
}

/** Creates an embedder for one export. It keeps the size budget and the warnings of that export. */
export function createImageEmbedder(documentPath: string, limits: ImageEmbedderLimits = {}): ImageEmbedder {
  const maxFileBytes = limits.maxFileBytes ?? EMBED_IMAGE_MAX_BYTES;
  let remainingBytes = limits.maxTotalBytes ?? EMBED_IMAGES_TOTAL_MAX_BYTES;
  let warnings: readonly string[] = [];

  function warn(src: string, reason: string): void {
    const shown = src.length > WARNING_SRC_MAX_LENGTH ? src.slice(0, WARNING_SRC_MAX_LENGTH) + '...' : src;
    warnings = [...warnings, `Image not embedded because ${reason}: ${shown}`];
  }

  function embedSrc(src: string): string | null {
    const source = classifySource(src, documentPath);
    if (source.kind === 'external') {
      return null;
    }
    if (source.kind === 'invalid') {
      warn(src, source.reason);
      return null;
    }
    const image = readImage(source.filePath, documentPath, maxFileBytes, remainingBytes);
    if (!image.ok) {
      warn(src, image.reason);
      return null;
    }
    remainingBytes -= image.content.length;
    return `data:${image.mime};base64,${image.content.toString('base64')}`;
  }

  return {
    embedSrc,
    // Browsers ignore whitespace around a URL in an attribute.
    embedHtmlAttribute: (rawValue) => embedSrc(decodeHTMLAttribute(rawValue).replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, '')),
    checkSrcset: (rawValue) => {
      const urls = parseSrcsetUrls(decodeHTMLAttribute(rawValue));
      if (urls.some((url) => classifySource(url, documentPath).kind !== 'external')) {
        warn(rawValue, 'srcset is not supported');
      }
    },
    getWarnings: () => warnings,
  };
}

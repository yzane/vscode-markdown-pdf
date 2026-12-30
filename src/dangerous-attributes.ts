/**
 * Judges attributes of allowed elements, reading their values the way browsers do.
 */
import { decodeHTMLAttribute } from 'entities';

const URL_ATTRIBUTES = new Set(['href', 'src', 'xlink:href', 'action', 'formaction']);
const REFERENCE_ATTRIBUTES = new Set(['href', 'xlink:href']);
const ALLOWED_HTTP_EQUIV = new Set(['content-type', 'content-language', 'x-ua-compatible']);

/**
 * Returns how the report names an attribute that has to go; null when it may stay.
 * Names are lowercase. rawValue is as written, or null without "=".
 */
export function describeDanger(tagName: string, attributeName: string, rawValue: string | null): string | null {
  if (/^on[a-z]{3}/.test(attributeName)) {
    return attributeName;
  }
  const written = rawValue ?? '';
  if (URL_ATTRIBUTES.has(attributeName) && isScriptUrl(written)) {
    return attributeName + '(javascript:)';
  }
  if (tagName === 'use' && REFERENCE_ATTRIBUTES.has(attributeName) && isExternalReference(written)) {
    return attributeName + '(external)';
  }
  // Compared as written, so that no spelling of another value can pass.
  if (tagName === 'meta' && attributeName === 'http-equiv' && !ALLOWED_HTTP_EQUIV.has(written.toLowerCase())) {
    return attributeName;
  }
  if (attributeName === 'attributename' && isLinkTarget(written)) {
    return 'attributeName(href)';
  }
  return null;
}

// URL parsing drops tabs and line breaks anywhere, and leading spaces and control characters.
function isScriptUrl(written: string): boolean {
  const url = decodeHTMLAttribute(written).replace(/[\t\n\r]/g, '').replace(/^[\0-\x20\s]+/, '');
  return /^javascript:/i.test(url);
}

// Leading whitespace is not skipped: browsers may resolve such a value to another file.
function isExternalReference(written: string): boolean {
  return !decodeHTMLAttribute(written).startsWith('#');
}

// Whether an SVG animation of this attribute would change where a link or image points.
function isLinkTarget(written: string): boolean {
  return /(?:^|:)href$/i.test(decodeHTMLAttribute(written).trim());
}

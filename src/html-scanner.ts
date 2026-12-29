/**
 * Finds where tags, comments and attributes start and end, following the
 * tokenization rules of the HTML standard. Nothing here rewrites the input.
 * https://html.spec.whatwg.org/multipage/parsing.html#tokenization
 */

export interface ScannedAttribute {
  name: string;         // ASCII-lowercased
  value: string | null; // raw text without quotes; null when there is no "="
  wsStart: number;      // start of the whitespace before the name
  start: number;        // start of the name
  nameEnd: number;
  quote: '"' | "'" | null;
  valueStart: number;   // without the opening quote; equals nameEnd when value is null
  valueEnd: number;
  end: number;          // after the closing quote
}

// When closed is false, a tag's attributes may be incomplete.
export type Markup =
  | { kind: 'text' }
  | { kind: 'comment'; type: 'comment' | 'cdata' | 'bogus'; end: number; closed: boolean }
  | { kind: 'tag'; name: string; closing: boolean; attributes: ScannedAttribute[]; end: number; closed: boolean };

type AttributeValue = Pick<ScannedAttribute, 'value' | 'quote' | 'valueStart' | 'valueEnd' | 'end'>;

// HTML whitespace only. A no-break space and the like are ordinary characters.
function isSpace(char: string): boolean {
  return char === ' ' || char === '\n' || char === '\t' || char === '\r' || char === '\f';
}

function isAsciiLetter(char: string): boolean {
  return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z');
}

// toLowerCase() would also fold non-ASCII letters such as the Kelvin sign.
function asciiLower(text: string): string {
  return text.replace(/[A-Z]/g, (char) => char.toLowerCase());
}

function endsTagName(char: string): boolean {
  return isSpace(char) || char === '/' || char === '>';
}

function skipSpaces(html: string, from: number): number {
  let i = from;
  while (i < html.length && isSpace(html[i])) {
    i++;
  }
  return i;
}

/** Classifies what starts at html[index], which must be "<". All positions are absolute. */
export function scanMarkup(html: string, index: number): Markup {
  const next = html[index + 1] ?? '';
  if (isAsciiLetter(next)) {
    return scanTag(html, index + 1, false);
  }
  if (next === '/') {
    return isAsciiLetter(html[index + 2] ?? '')
      ? scanTag(html, index + 2, true)
      : scanBogus(html, index, 'bogus');
  }
  if (next === '!') {
    if (html.startsWith('<!--', index)) {
      return scanComment(html, index);
    }
    return scanBogus(html, index, html.startsWith('<![CDATA[', index) ? 'cdata' : 'bogus');
  }
  return next === '?' ? scanBogus(html, index, 'bogus') : { kind: 'text' };
}

// Ends at the first ">", whatever quotes come before it.
function scanBogus(html: string, index: number, type: 'cdata' | 'bogus'): Markup {
  const close = html.indexOf('>', index + 2);
  return { kind: 'comment', type, end: close === -1 ? html.length : close + 1, closed: close !== -1 };
}

function scanComment(html: string, index: number): Markup {
  const body = index + '<!--'.length;
  let end: number;
  if (html[body] === '>') {
    end = body + 1;
  } else if (html.startsWith('->', body)) {
    end = body + 2;
  } else {
    end = findCommentEnd(html, body);
  }
  return { kind: 'comment', type: 'comment', end: end === -1 ? html.length : end, closed: end !== -1 };
}

/** Finds the end of a "<!--" comment that is already open at from; -1 when there is none. */
export function findCommentEnd(html: string, from: number): number {
  const terminator = /--!?>/g;
  terminator.lastIndex = from;
  return terminator.exec(html) ? terminator.lastIndex : -1;
}

function scanTag(html: string, nameStart: number, closing: boolean): Markup {
  let i = nameStart;
  while (i < html.length && !endsTagName(html[i])) {
    i++;
  }
  const name = asciiLower(html.slice(nameStart, i));
  const attributes: ScannedAttribute[] = [];
  const tag = (end: number, closed: boolean): Markup =>
    ({ kind: 'tag', name, closing, attributes, end, closed });

  let wsStart = i;
  while (i < html.length) {
    const char = html[i];
    if (char === '>') {
      return tag(i + 1, true);
    }
    if (isSpace(char)) {
      i++;
    } else if (char === '/') {
      i++;
      wsStart = i;
    } else {
      const attribute = scanAttribute(html, wsStart, i);
      if (!attribute) {
        break;
      }
      attributes.push(attribute);
      i = attribute.end;
      wsStart = i;
    }
  }
  return tag(html.length, false);
}

/** Reads the attribute whose name starts at start; null when its quoted value never closes. */
function scanAttribute(html: string, wsStart: number, start: number): ScannedAttribute | null {
  // The first character belongs to the name even when it is "=".
  let nameEnd = start + 1;
  while (nameEnd < html.length && !endsTagName(html[nameEnd]) && html[nameEnd] !== '=') {
    nameEnd++;
  }
  const equals = skipSpaces(html, nameEnd);
  const value: AttributeValue | null = html[equals] === '='
    ? scanValue(html, skipSpaces(html, equals + 1))
    : { value: null, quote: null, valueStart: nameEnd, valueEnd: nameEnd, end: nameEnd };
  if (!value) {
    return null;
  }
  return { name: asciiLower(html.slice(start, nameEnd)), wsStart, start, nameEnd, ...value };
}

function scanValue(html: string, from: number): AttributeValue | null {
  const quote = html[from];
  if (quote === '"' || quote === "'") {
    const close = html.indexOf(quote, from + 1);
    if (close === -1) {
      return null;
    }
    const value = html.slice(from + 1, close);
    return { value, quote, valueStart: from + 1, valueEnd: close, end: close + 1 };
  }
  let i = from;
  while (i < html.length && !isSpace(html[i]) && html[i] !== '>') {
    i++;
  }
  return { value: html.slice(from, i), quote: null, valueStart: from, valueEnd: i, end: i };
}

// name must be lowercase. Compares in place so that a search does not allocate a substring per candidate.
function matchesName(html: string, at: number, name: string): boolean {
  for (let i = 0; i < name.length; i++) {
    if (asciiLower(html[at + i] ?? '') !== name[i]) {
      return false;
    }
  }
  return true;
}

/** Finds the next closing tag of name at or after from; null when there is none, or it is not closed. */
export function findClosingTag(html: string, name: string, from: number): { start: number; end: number } | null {
  const wanted = asciiLower(name);
  for (let start = html.indexOf('</', from); start !== -1; start = html.indexOf('</', start + 2)) {
    const after = start + 2 + wanted.length;
    if (matchesName(html, start + 2, wanted) && endsTagName(html[after] ?? '')) {
      const markup = scanMarkup(html, start);
      return markup.kind === 'tag' && markup.closed ? { start, end: markup.end } : null;
    }
  }
  return null;
}

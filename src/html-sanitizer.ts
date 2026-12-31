/**
 * Removes disallowed elements and attributes from raw HTML. Markup is split where
 * browsers split it (see html-scanner.ts), and nothing that is malformed or removed
 * may change how the rest of the document is read.
 */
import { describeDanger } from './dangerous-attributes';
import { findClosingTag, findCommentEnd, scanMarkup } from './html-scanner';
import type { Markup, ScannedAttribute } from './html-scanner';

// Sanitize mode for raw HTML in Markdown. 'gfm' removes dangerous tags per
// GitHub Flavored Markdown and the tags of <object>, <embed> and <link>;
// 'gfm-allow-style' keeps <style> and <link>; 'none' disables.
export type SanitizeMode = 'gfm' | 'gfm-allow-style' | 'none';

export interface SanitizeReport {
  // Tag names of removed elements, one entry per occurrence. Block-level style, script and
  // iframe go with their content; of object, embed and link only the tags are removed.
  removedElements: string[];
  // Identifiers of attributes stripped (e.g. 'onclick', 'href(javascript:)'), one per occurrence.
  strippedAttributes: string[];
}

export interface SanitizeOptions {
  // true = block context: remove style/script/iframe with their content.
  // false/omitted = inline context: escape them like the other disallowed tags.
  removeWithContent?: boolean;
  // true = a comment is still open from an earlier token.
  startsInComment?: boolean;
}

export interface SanitizeResult {
  html: string;
  report: SanitizeReport;
  // true = the output ends inside a comment that a later token has to close.
  commentOpen: boolean;
}

type CommentMarkup = Extract<Markup, { kind: 'comment' }>;
export type TagMarkup = Extract<Markup, { kind: 'tag' }>;

interface Rules {
  disallowed: ReadonlySet<string>;
  // Elements whose tags are removed while the content between them stays.
  tagOnlyRemoved: ReadonlySet<string>;
  removeWithContent: boolean;
  // Allowed elements whose content browsers read as text up to the closing tag.
  rawTextElements: readonly string[];
  // Matches the start of a closing tag of one of rawTextElements.
  rawTextEnd: RegExp;
}

interface Scan {
  html: string;
  rules: Rules;
  // true = html is the content of a raw text element.
  nested: boolean;
  findClosing: (name: string, from: number) => { start: number; end: number } | null;
}

interface Step {
  output: string;
  next: number;
  // Something was dropped before output, so a "<" already written must not join what follows.
  dropped?: boolean;
  opensComment?: boolean;
  report?: SanitizeReport;
}

// Disallowed tags removed with their content (block context only). They render as
// noise or are unsafe in a PDF: <style>/<script> dump text; <iframe> cannot function.
const REMOVE_WITH_CONTENT = new Set(['style', 'script', 'iframe']);

// After a "<" of a malformed tag becomes text, scanning restarts right behind it. The limit
// keeps hostile input from taking quadratic time.
const MAX_LITERAL_RESCANS = 100;

const COMMENT_START = '<!--';
const CDATA_START = '<![CDATA[';
const CDATA_END = ']]>';

/**
 * Returns the set of lowercase tag names to strip for the given sanitize mode.
 * See GFM 6.11 Disallowed Raw HTML extension:
 * https://github.github.com/gfm/#disallowed-raw-html-extension-
 */
export function getDisallowedTags(mode: SanitizeMode): Set<string> {
  if (mode === 'none') {
    return new Set();
  }
  const tags = new Set(['title', 'textarea', 'style', 'xmp', 'iframe', 'noembed', 'noframes', 'script', 'plaintext']);
  if (mode === 'gfm-allow-style') {
    tags.delete('style');
  }
  return tags;
}

/**
 * Sanitizes raw HTML per GFM's disallowed raw HTML extension, returning the
 * sanitized string and a report of what was neutralized.
 * - With `options.removeWithContent` (block context): <style>/<script>/<iframe>
 *   are removed together with their content; other disallowed tags are escaped.
 * - Without it (inline context, default): all disallowed tags have every '<'
 *   escaped to '&lt;' (content preserved as text).
 * - In both contexts, the tags of <object>, <embed> and <link> are removed and
 *   the content between them is sanitized as usual ('gfm-allow-style' keeps <link>).
 * - Dangerous attributes (see dangerous-attributes.ts) are stripped from
 *   non-disallowed tags.
 * - Unclosed tags become text. An unclosed comment stays open: pass the returned
 *   `commentOpen` as `options.startsInComment` for the next token.
 * Returns the input unchanged with an empty report when mode is 'none'.
 */
export function sanitizeRawHtml(html: string, mode: SanitizeMode, options?: SanitizeOptions): SanitizeResult {
  if (mode === 'none') {
    return { html, report: emptyReport(), commentOpen: false };
  }
  const rules = buildRules(mode, options?.removeWithContent === true);
  if (!options?.startsInComment) {
    return sanitizeFragment(html, rules, false);
  }
  const commentEnd = findCommentEnd(html, 0);
  if (commentEnd === -1) {
    return { html: '', report: emptyReport(), commentOpen: true };
  }
  const rest = sanitizeFragment(html.slice(commentEnd), rules, false);
  return { ...rest, html: '-->' + rest.html };
}

function emptyReport(): SanitizeReport {
  return { removedElements: [], strippedAttributes: [] };
}

function buildRules(mode: SanitizeMode, removeWithContent: boolean): Rules {
  const disallowed = getDisallowedTags(mode);
  // <link> can load a stylesheet, so the mode that allows styles keeps it.
  const tagOnlyRemoved = new Set(mode === 'gfm-allow-style' ? ['object', 'embed'] : ['object', 'embed', 'link']);
  const rawTextElements = ['noscript', 'style'].filter((name) => !disallowed.has(name));
  const rawTextEnd = new RegExp('</(?:' + rawTextElements.join('|') + ')', 'i');
  return { disallowed, tagOnlyRemoved, removeWithContent, rawTextElements, rawTextEnd };
}

function sanitizeFragment(html: string, rules: Rules, nested: boolean): SanitizeResult {
  const scan: Scan = { html, rules, nested, findClosing: createClosingTagFinder(html) };
  const output = new OutputBuffer();
  const report = emptyReport();
  let rescans = 0;
  let index = 0;
  while (index < html.length) {
    const open = html.indexOf('<', index);
    if (open === -1) {
      output.append(html.slice(index));
      break;
    }
    output.append(html.slice(index, open));
    const step = sanitizeMarkup(scan, open);
    if (!step) {
      rescans++;
      if (rescans > MAX_LITERAL_RESCANS) {
        output.append(escapeLessThan(html.slice(open)));
        break;
      }
      output.append('&lt;');
      index = open + 1;
      continue;
    }
    if (step.dropped) {
      output.escapeFinalLessThan();
    }
    output.append(step.output);
    addToReport(report, step.report);
    if (step.opensComment) {
      return { html: output.toString(), report, commentOpen: true };
    }
    index = step.next;
  }
  // The next token's output may start with a letter. Nested content is followed by its closing tag.
  if (!nested) {
    output.escapeFinalLessThan();
  }
  return { html: output.toString(), report, commentOpen: false };
}

/** Collects output in pieces, so that looking at its end does not copy everything before it. */
class OutputBuffer {
  private readonly pieces: string[] = [];

  append(text: string): void {
    if (text !== '') {
      this.pieces.push(text);
    }
  }

  escapeFinalLessThan(): void {
    const last: string | undefined = this.pieces[this.pieces.length - 1];
    if (last?.endsWith('<')) {
      this.pieces[this.pieces.length - 1] = last.slice(0, -1) + '&lt;';
    }
  }

  toString(): string {
    return this.pieces.join('');
  }
}

// Remembers the names without a usable closing tag: searching again from further on cannot help.
function createClosingTagFinder(html: string): Scan['findClosing'] {
  const missing = new Set<string>();
  return function (name, from) {
    if (missing.has(name)) {
      return null;
    }
    const closingTag = findClosingTag(html, name, from);
    if (!closingTag) {
      missing.add(name);
    }
    return closingTag;
  };
}

// Appends one by one: spreading a very long list into push() overflows the stack.
export function addToReport(report: SanitizeReport, addition: SanitizeReport | undefined): void {
  addition?.removedElements.forEach((name) => report.removedElements.push(name));
  addition?.strippedAttributes.forEach((name) => report.strippedAttributes.push(name));
}

/** Returns a new report with the entries of all the given ones. */
export function mergeReports(reports: readonly SanitizeReport[]): SanitizeReport {
  const merged = emptyReport();
  reports.forEach((report) => addToReport(merged, report));
  return merged;
}

function escapeLessThan(text: string): string {
  return text.replace(/</g, '&lt;');
}

/** Handles the markup at html[start]; null when its "<" has to become text. */
function sanitizeMarkup(scan: Scan, start: number): Step | null {
  const markup = scanMarkup(scan.html, start);
  if (markup.kind === 'text') {
    return { output: '<', next: start + 1 };
  }
  if (markup.kind === 'tag') {
    return markup.closed ? sanitizeTag(scan, start, markup) : null;
  }
  return markup.type === 'cdata' ? sanitizeCdata(scan, start, markup) : sanitizeComment(scan, start, markup);
}

function sanitizeComment(scan: Scan, start: number, comment: CommentMarkup): Step | null {
  const asWritten = scan.html.slice(start, comment.end);
  const hidesRawTextEnd = scan.rules.rawTextEnd.test(asWritten);
  if (!comment.closed && scan.nested) {
    return null;
  }
  if (!comment.closed && comment.type === 'comment') {
    return { output: hidesRawTextEnd ? COMMENT_START : asWritten, next: comment.end, opensComment: true };
  }
  if (hidesRawTextEnd) {
    return { output: '', next: comment.end, dropped: true };
  }
  return { output: comment.closed ? asWritten : asWritten + '>', next: comment.end };
}

/** HTML ends a CDATA section at the first ">", SVG at "]]>". Keeps only sections that are safe either way. */
function sanitizeCdata(scan: Scan, start: number, comment: CommentMarkup): Step | null {
  const bodyStart = start + CDATA_START.length;
  const bodyEnd = scan.html.indexOf(CDATA_END, bodyStart);
  if (bodyEnd === -1) {
    return null;
  }
  const end = bodyEnd + CDATA_END.length;
  if (end === comment.end) {
    return sanitizeComment(scan, start, comment);
  }
  const body = scan.html.slice(bodyStart, bodyEnd);
  if (!body.includes('<')) {
    return { output: scan.html.slice(start, end), next: end };
  }
  const text = escapeLessThan(body.replace(/&/g, '&amp;')).replace(/>/g, '&gt;');
  return { output: text, next: end, dropped: true };
}

function sanitizeTag(scan: Scan, start: number, tag: TagMarkup): Step | null {
  const { html, rules } = scan;
  if (rules.tagOnlyRemoved.has(tag.name)) {
    return removeTag(tag);
  }
  if (rules.disallowed.has(tag.name)) {
    return rules.removeWithContent && REMOVE_WITH_CONTENT.has(tag.name)
      ? removeElement(scan, tag)
      : { output: escapeLessThan(html.slice(start, tag.end)), next: tag.end };
  }
  const { kept, stripped } = tag.closing
    ? { kept: html.slice(start, tag.end), stripped: [] }
    : stripDangerousAttributes(html, start, tag);
  // Has to come last: it must hold for the tag as it is output.
  const output = hideRawTextEnds(kept, rules);
  if (output === null) {
    return null;
  }
  const step: Step = {
    output,
    next: tag.end,
    report: { removedElements: [], strippedAttributes: stripped },
  };
  return !tag.closing && !scan.nested && rules.rawTextElements.includes(tag.name)
    ? appendRawTextContent(scan, tag.name, step)
    : step;
}

/**
 * Escapes "<" in the attribute values of a tag that contains the closing tag of a raw
 * text element. That element may have been opened in an earlier token, and would end
 * here. Returns null when such a closing tag remains outside the values.
 */
function hideRawTextEnds(tagText: string, rules: Rules): string | null {
  if (!rules.rawTextEnd.test(tagText.slice(1))) {
    return tagText;
  }
  const markup = scanMarkup(tagText, 0);
  if (markup.kind !== 'tag') {
    return null;
  }
  let escaped = '';
  let copied = 0;
  for (const attribute of markup.attributes) {
    if (attribute.value !== null) {
      escaped += tagText.slice(copied, attribute.valueStart) + escapeLessThan(attribute.value);
      copied = attribute.valueEnd;
    }
  }
  escaped += tagText.slice(copied);
  return rules.rawTextEnd.test(escaped.slice(1)) ? null : escaped;
}

function removeTag(tag: TagMarkup): Step {
  const removedElements = tag.closing ? [] : [tag.name];
  return { output: '', next: tag.end, dropped: true, report: { removedElements, strippedAttributes: [] } };
}

// Without a closing tag in this token, drops just the opening tag (graceful degrade).
function removeElement(scan: Scan, tag: TagMarkup): Step {
  if (tag.closing) {
    return { output: '', next: tag.end, dropped: true };
  }
  const closingTag = scan.findClosing(tag.name, tag.end);
  return {
    output: '',
    next: closingTag ? closingTag.end : tag.end,
    dropped: true,
    report: { removedElements: [tag.name], strippedAttributes: [] },
  };
}

/**
 * Browsers read this content as text, or as HTML inside SVG or without scripting.
 * Sanitizing it on its own keeps anything in it from swallowing the closing tag.
 */
function appendRawTextContent(scan: Scan, name: string, opening: Step): Step {
  const end = scan.findClosing(name, opening.next)?.start ?? scan.html.length;
  const content = sanitizeFragment(scan.html.slice(opening.next, end), scan.rules, true);
  const report = emptyReport();
  addToReport(report, opening.report);
  addToReport(report, content.report);
  return { output: opening.output + content.html, next: end, report };
}

function stripDangerousAttributes(html: string, start: number, tag: TagMarkup): { kept: string; stripped: string[] } {
  const stripped: string[] = [];
  const kept = removeAttributes(html, start, tag, ({ name, value }) => {
    const danger = describeDanger(tag.name, name, value);
    if (danger !== null) {
      stripped.push(danger);
    }
    return danger !== null;
  });
  return { kept, stripped };
}

/** Returns the tag at html[start] without the attributes that shouldRemove picks. */
export function removeAttributes(
  html: string,
  start: number,
  tag: TagMarkup,
  shouldRemove: (attribute: ScannedAttribute) => boolean,
): string {
  let kept = '';
  let copied = start;
  for (const attribute of tag.attributes) {
    // A name that starts with "=" would become the value of the attribute before a removed one.
    if (!shouldRemove(attribute) && !attribute.name.startsWith('=')) {
      continue;
    }
    // Unless a separator follows, keep or add a space, so that the neighbors do not join.
    const separated = /[\t\n\f\r >]/.test(html[attribute.end]);
    kept += html.slice(copied, attribute.wsStart);
    kept += separated ? '' : html.slice(attribute.wsStart, attribute.start) || ' ';
    copied = attribute.end;
  }
  return kept + html.slice(copied, tag.end);
}

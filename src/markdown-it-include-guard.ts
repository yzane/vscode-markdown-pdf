// Limits the raw HTML that a browser would apply to included text: elements that
// Mermaid reads as a diagram, and <base>. Included files are parsed on their own,
// but the document around them can still load URLs built from their text. Kept
// free of any 'vscode' import so it stays unit-testable.
import type MarkdownIt from 'markdown-it';
import { removeAttributes } from './html-sanitizer';
import type { TagMarkup } from './html-sanitizer';
import { scanMarkup } from './html-scanner';
import type { IncludeWarning } from './markdown-it-include';

const MERMAID_RE = /mermaid/i;

// Browsers always end these at their closing tag when only text and <br> come
// between. Others can stay open and take in what follows: <body> adds its class to
// the page itself, and the closing tags of some SVG and MathML elements are ignored.
const DIAGRAM_ELEMENTS: ReadonlySet<string> = new Set(['div', 'p', 'pre', 'span']);

const DIAGRAM_WARNING: IncludeWarning = {
  kind: 'guarded',
  message: 'A Mermaid diagram written as raw HTML was not drawn, because this document includes other files.',
  hint: 'Write it as a mermaid code block.',
};

const BASE_WARNING: IncludeWarning = {
  kind: 'guarded',
  message: 'The href of a <base> element was removed, because this document includes other files.',
  hint: 'Write full URLs instead.',
};

function readClasses(tag: TagMarkup): readonly string[] {
  return tag.attributes.filter(({ name }) => name === 'class').map(({ value }) => value ?? '');
}

/** True when the element ends in this HTML, with nothing but text and <br> inside. */
function isWholeDiagram(html: string, tag: TagMarkup): boolean {
  if (!DIAGRAM_ELEMENTS.has(tag.name)) {
    return false;
  }
  let open = html.indexOf('<', tag.end);
  while (open !== -1) {
    const markup = scanMarkup(html, open);
    if (markup.kind === 'comment') {
      return false;
    }
    if (markup.kind === 'tag' && (markup.closing || markup.name !== 'br' || markup.attributes.length > 0)) {
      return markup.closing && markup.closed && markup.name === tag.name;
    }
    open = html.indexOf('<', markup.kind === 'tag' ? markup.end : open + 1);
  }
  return false;
}

/** Returns the opening tag at html[start], without the attributes that could reach included text. */
function guardTag(
  html: string,
  start: number,
  tag: TagMarkup,
  isBlock: boolean,
  onWarning: (warning: IncludeWarning) => void,
): string {
  const removed = new Set<string>();
  if (tag.name === 'base' && tag.attributes.some(({ name }) => name === 'href')) {
    onWarning(BASE_WARNING);
    removed.add('href');
  }
  const classes = readClasses(tag);
  const isMermaid = classes.some((value) => MERMAID_RE.test(value));
  // A character reference could spell the name.
  const isCandidate = isMermaid || classes.some((value) => value.includes('&'));
  if (isCandidate && !(isBlock && isWholeDiagram(html, tag))) {
    if (isMermaid) {
      onWarning(DIAGRAM_WARNING);
    }
    removed.add('class');
  }
  return removed.size > 0
    ? removeAttributes(html, start, tag, ({ name }) => removed.has(name))
    : html.slice(start, tag.end);
}

/** Expects sanitized HTML, which has no unclosed tags. */
function guardHtml(html: string, isBlock: boolean, onWarning: (warning: IncludeWarning) => void): string {
  const pieces: string[] = [];
  let index = 0;
  let open = html.indexOf('<');
  while (open !== -1) {
    const markup = scanMarkup(html, open);
    const end = markup.kind === 'text' ? open + 1 : markup.end;
    if (markup.kind === 'tag' && !markup.closing) {
      pieces.push(html.slice(index, open), guardTag(html, open, markup, isBlock, onWarning));
      index = end;
    }
    open = html.indexOf('<', end);
  }
  return pieces.join('') + html.slice(index);
}

/**
 * Wraps the rules that write raw HTML and containers, so it has to be installed after
 * them. Rendering starts when everything is parsed, so hasExpanded() is final by then.
 */
export function installIncludeGuard(md: MarkdownIt, options: {
  hasExpanded(): boolean;
  onWarning(warning: IncludeWarning): void;
}): void {
  const { hasExpanded, onWarning } = options;
  const { html_block: renderBlock, html_inline: renderInline, container__open: renderContainer } = md.renderer.rules;

  if (renderBlock) {
    md.renderer.rules.html_block = function (...args) {
      const html = renderBlock.apply(this, args);
      return hasExpanded() ? guardHtml(html, true, onWarning) : html;
    };
  }

  if (renderInline) {
    // Each tag is a token of its own, so where the element ends is not known here.
    md.renderer.rules.html_inline = function (...args) {
      const html = renderInline.apply(this, args);
      return hasExpanded() ? guardHtml(html, false, onWarning) : html;
    };
  }

  if (renderContainer) {
    md.renderer.rules.container__open = function (...args) {
      const [tokens, idx] = args;
      if (!hasExpanded() || !MERMAID_RE.test(tokens[idx].info)) {
        return renderContainer.apply(this, args);
      }
      onWarning(DIAGRAM_WARNING);
      return '<div>\n';
    };
  }
}

// Limits the raw HTML that a browser would apply to included text: elements that
// Mermaid reads as a diagram, <base>, and lazy loading. Included files are parsed
// on their own, but the document around them can still load URLs built from their
// text. Kept free of any 'vscode' import so it stays unit-testable.
import type MarkdownIt from 'markdown-it';
import { removeAttributes } from './html-sanitizer';
import type { TagMarkup } from './html-sanitizer';
import { scanMarkup } from './html-scanner';
import type { IncludeWarning } from './markdown-it-include';

const HTML_SPACES_RE = /[\t\n\f\r ]+/;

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

const CLASS_NOTE: IncludeWarning = {
  kind: 'note',
  message: 'A class written with "&" was removed, because this document includes other files.',
};

const ANIMATION_NOTE: IncludeWarning = {
  kind: 'note',
  message: 'An attributeName that could change a class was removed, because this document includes other files.',
};

const LOADING_NOTE: IncludeWarning = {
  kind: 'note',
  message: 'A loading attribute was removed, because this document includes other files.',
};

function readValues(tag: TagMarkup, attributeName: string): readonly string[] {
  return tag.attributes.filter(({ name }) => name === attributeName).map(({ value }) => value ?? '');
}

/** A character reference could spell a name that is not visible here. */
function hasReference(value: string): boolean {
  return value.includes('&');
}

function hasMermaidClass(classes: string): boolean {
  return classes.split(HTML_SPACES_RE).some((name) => name.toLowerCase() === 'mermaid');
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
  if (tag.name === 'base' && readValues(tag, 'href').length > 0) {
    onWarning(BASE_WARNING);
    removed.add('href');
  }
  // SVG animations can add the class later. The scanner lowercases the names of attributes.
  if (readValues(tag, 'attributename').some((value) => /class/i.test(value) || hasReference(value))) {
    onWarning(ANIMATION_NOTE);
    removed.add('attributename');
  }
  // Whether a lazy image is requested depends on the length of the text above it.
  if (readValues(tag, 'loading').length > 0) {
    onWarning(LOADING_NOTE);
    removed.add('loading');
  }
  const classes = readValues(tag, 'class');
  const isMermaid = classes.some(hasMermaidClass);
  if ((isMermaid || classes.some(hasReference)) && !(isBlock && isWholeDiagram(html, tag))) {
    onWarning(isMermaid ? DIAGRAM_WARNING : CLASS_NOTE);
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
      // Trimmed like the class that buildContainerRenderer() writes: trim() removes more than HTML spaces.
      if (!hasExpanded() || !hasMermaidClass(tokens[idx].info.trim())) {
        return renderContainer.apply(this, args);
      }
      onWarning(DIAGRAM_WARNING);
      return '<div>\n';
    };
  }
}

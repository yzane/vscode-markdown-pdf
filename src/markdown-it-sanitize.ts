// Installs html_block / html_inline renderer rules that sanitize raw HTML via
// utils.sanitizeRawHtml, accumulating a removal/strip report. Kept free of any
// 'vscode' import so it stays unit-testable with markdown-it under tsx.
import type MarkdownIt from 'markdown-it';
import type Token from 'markdown-it/lib/token.mjs';
import { findCommentEnd, scanMarkup } from './html-scanner';
import { sanitizeRawHtml, SanitizeMode, SanitizeReport } from './utils';

/**
 * Wraps a transform so that it skips the text of script, style and textarea
 * elements. Each inline tag is a token of its own, so the transform cannot tell
 * by itself. It has to be given the sanitized tags, in order: when the sanitizer
 * escapes such an element, an image between its tags is a real one.
 */
function skipRawText(transform: (html: string) => string): (tokens: readonly Token[], html: string) => string {
  let currentTokens: readonly Token[] | null = null;
  let openElement: string | null = null;

  return function (tokens, html) {
    if (tokens !== currentTokens) {
      currentTokens = tokens;
      openElement = null;
    }
    const tag = /^<(\/?)(script|style|textarea)(?=[\t\n\f\r />])/i.exec(html);
    const name = tag ? tag[2].toLowerCase() : null;
    if (openElement !== null) {
      openElement = tag && tag[1] === '/' && name === openElement ? null : openElement;
      return html;
    }
    if (tag && tag[1] === '') {
      openElement = name;
    }
    return transform(html);
  };
}

// True when html, read inside a comment, ends that comment and leaves no new one open.
function endsOpenComment(html: string): boolean {
  let index = findCommentEnd(html, 0);
  if (index === -1) {
    return false;
  }
  for (let open = html.indexOf('<', index); open !== -1; open = html.indexOf('<', index)) {
    const markup = scanMarkup(html, open);
    if (markup.kind === 'comment' && markup.type === 'comment' && !markup.closed) {
      return false;
    }
    index = markup.kind === 'text' ? open + 1 : markup.end;
  }
  return true;
}

export function installSanitizeRules(
  md: MarkdownIt,
  mode: SanitizeMode,
  report: SanitizeReport,
  transformBlock?: (html: string) => string,
  transformInline?: (html: string) => string,
): void {
  const transformText = transformInline && skipRawText(transformInline);

  // Blank lines split a comment into several tokens, so its state is carried over.
  let commentOpen = false;
  md.core.ruler.push('sanitize_reset', () => {
    commentOpen = false;
  });

  function collect(content: string, removeWithContent: boolean): string {
    const result = sanitizeRawHtml(content, mode, { removeWithContent, startsInComment: commentOpen });
    commentOpen = result.commentOpen;
    // Appended one by one: spreading a very long list into push() overflows the stack.
    result.report.removedElements.forEach((name) => report.removedElements.push(name));
    result.report.strippedAttributes.forEach((name) => report.strippedAttributes.push(name));
    return result.html;
  }

  // A mermaid fence is output unescaped, so its "-->" ends an open comment in the browser.
  const renderFence = md.renderer.rules.fence!;
  md.renderer.rules.fence = function (...args) {
    const html = renderFence.apply(this, args);
    commentOpen = commentOpen && !endsOpenComment(html);
    return html;
  };

  md.renderer.rules.html_block = function (tokens, idx) {
    // Block context: remove style/script/iframe with their content.
    const html = collect(tokens[idx].content, true);
    return transformBlock ? transformBlock(html) : html;
  };

  md.renderer.rules.html_inline = function (tokens, idx) {
    // Inline context: open/content/close are separate tokens, so only escape.
    const html = collect(tokens[idx].content, false);
    return transformText ? transformText(tokens, html) : html;
  };
}

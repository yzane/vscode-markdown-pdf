// Installs html_block / html_inline renderer rules that sanitize raw HTML via
// utils.sanitizeRawHtml, accumulating a removal/strip report. Kept free of any
// 'vscode' import so it stays unit-testable with markdown-it under tsx.
import type MarkdownIt from 'markdown-it';
import type Token from 'markdown-it/lib/token.mjs';
import { sanitizeRawHtml, SanitizeMode, SanitizeReport } from './utils';

/**
 * Tells whether an inline token is text of a script, style or textarea element.
 * Each inline tag is a token of its own, so the scan of a single token cannot know.
 */
function isInsideRawText(tokens: readonly Token[], idx: number): boolean {
  for (let i = idx - 1; i >= 0; i--) {
    const match = tokens[i].type === 'html_inline' && /^<(\/?)(?:script|style|textarea)(?=[\s/>])/i.exec(tokens[i].content);
    if (match) {
      return match[1] === '';
    }
  }
  return false;
}

export function installSanitizeRules(
  md: MarkdownIt,
  mode: SanitizeMode,
  report: SanitizeReport,
  transformBlock?: (html: string) => string,
  transformInline?: (html: string) => string,
): void {
  function collect(content: string, removeWithContent: boolean): string {
    const result = sanitizeRawHtml(content, mode, { removeWithContent: removeWithContent });
    report.removedElements.push(...result.report.removedElements);
    report.strippedAttributes.push(...result.report.strippedAttributes);
    return result.html;
  }

  md.renderer.rules.html_block = function (tokens, idx) {
    // Block context: remove style/script/iframe with their content.
    const html = collect(tokens[idx].content, true);
    return transformBlock ? transformBlock(html) : html;
  };

  md.renderer.rules.html_inline = function (tokens, idx) {
    // Inline context: open/content/close are separate tokens, so only escape.
    const html = collect(tokens[idx].content, false);
    // The other modes escape these elements, so an image between their tags is a real one.
    const isText = mode === 'none' && isInsideRawText(tokens, idx);
    return transformInline && !isText ? transformInline(html) : html;
  };
}

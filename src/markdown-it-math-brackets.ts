import type MarkdownIt from 'markdown-it';
import type StateInline from 'markdown-it/lib/rules_inline/state_inline.mjs';
import type StateBlock from 'markdown-it/lib/rules_block/state_block.mjs';

// "\[^label]" is how a footnote is written as text, and math cannot sensibly
// start with "^x]". The "]" of "\[^2\]" closes math.
const ESCAPED_FOOTNOTE_RE = /\\\[\^[^[\]^ \t\r\n]+(?<!\\)\]/y;

function isEscapedFootnote(src: string, pos: number): boolean {
  ESCAPED_FOOTNOTE_RE.lastIndex = pos;
  return ESCAPED_FOOTNOTE_RE.test(src);
}

/**
 * Inline rule: matches \(...\) and \[...\] on a single line.
 * - \(...\)  -> math_inline with markup '\\(' (displayMode: false)
 * - \[...\]  -> math_inline with markup '\\[' (displayMode: true)
 *
 * Registered before the built-in `escape` rule so that `\(` and `\[` are not
 * consumed as character escapes. Code spans and other delimited constructs
 * survive because this rule only fires at `\`; positions inside a backtick
 * span are reached only after the `backticks` rule has consumed the span.
 * The first unescaped close sequence wins (nested opens are not supported;
 * a user writing `\(x + \(y\) + z\)` gets `x + \(y` as the inline math).
 */
function inlineBracketMath(state: StateInline, silent: boolean): boolean {
  const src = state.src;
  const pos = state.pos;
  if (src.charCodeAt(pos) !== 0x5c /* \\ */) {
    return false;
  }
  const next = src.charCodeAt(pos + 1);
  const isParen = next === 0x28; /* ( */
  const isBracket = next === 0x5b; /* [ */
  if ((!isParen && !isBracket) || isEscapedFootnote(src, pos)) {
    return false;
  }
  const closeSeq = isParen ? '\\)' : '\\]';
  const end = src.indexOf(closeSeq, pos + 2);
  if (end < 0) {
    return false;
  }
  const content = src.slice(pos + 2, end);
  if (content.indexOf('\n') >= 0) {
    return false;
  }
  if (!silent) {
    const token = state.push('math_inline', 'math', 0);
    token.content = content;
    token.markup = isParen ? '\\(' : '\\[';
  }
  state.pos = end + 2;
  return true;
}

function lineText(state: StateBlock, line: number): string {
  return state.src.slice(state.bMarks[line] + state.tShift[line], state.eMarks[line]);
}

/** Finds the line with the closing \] inside the list item or note that holds the opening one. */
function findClosingLine(state: StateBlock, startLine: number, endLine: number): number | null {
  let afterBlank = false;
  for (let line = startLine + 1; line < endLine; line++) {
    const text = lineText(state, line);
    // A blank line followed by a smaller indent ends the list item or note.
    if (afterBlank && text !== '' && state.sCount[line] < state.blkIndent) {
      return null;
    }
    if (text.includes('\\]')) {
      return line;
    }
    afterBlank = text === '';
  }
  return null;
}

function pushMathBlock(state: StateBlock, startLine: number, nextLine: number, content: string): void {
  const token = state.push('math_block', 'math', 0);
  token.block = true;
  token.content = content;
  token.markup = '\\[';
  token.map = [startLine, nextLine];
  state.line = nextLine;
}

/**
 * Block rule: matches a block that starts with \[ and continues until \].
 * Handles both single-line (\[x\]) and multi-line forms. A single line with more
 * text after \] is left to the inline rule.
 * Emits math_block with markup '\\['.
 */
function blockBracketMath(state: StateBlock, startLine: number, endLine: number, silent: boolean): boolean {
  const openLine = lineText(state, startLine);
  if (!openLine.startsWith('\\[') || isEscapedFootnote(openLine, 0)) {
    return false;
  }
  // Same-line close: \[...\] on the opening line. Scan for \] past the \[.
  const sameLineClose = openLine.indexOf('\\]', 2);
  if (sameLineClose >= 0) {
    // A block holds only the math. With more text after it, the line is a paragraph
    // and the inline rule reads the math.
    if (openLine.slice(sameLineClose + 2).trim() !== '') {
      return false;
    }
    if (!silent) {
      pushMathBlock(state, startLine, startLine + 1, openLine.slice(2, sameLineClose).trim());
    }
    return true;
  }
  const closingLine = findClosingLine(state, startLine, endLine);
  if (closingLine === null) {
    return false;
  }
  if (!silent) {
    const lines = [openLine.slice(2)];
    for (let line = startLine + 1; line < closingLine; line++) {
      lines.push(lineText(state, line));
    }
    const last = lineText(state, closingLine);
    lines.push(last.slice(0, last.indexOf('\\]')));
    pushMathBlock(state, startLine, closingLine + 1, lines.join('\n').trim());
  }
  return true;
}

export function mathBracketsPlugin(md: MarkdownIt): void {
  md.inline.ruler.before('escape', 'math_brackets_inline', inlineBracketMath);
  md.block.ruler.before('fence', 'math_brackets_block', blockBracketMath, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  });
}

// markdown-it plugin: expands :[label](path) includes. Every file is parsed on
// its own and only its tokens are inserted, so a link, tag or code block always
// starts and ends in the same file. Kept free of any 'vscode' import and of file
// access, so it stays unit-testable.
import type MarkdownIt from 'markdown-it';
import type StateBlock from 'markdown-it/lib/rules_block/state_block.mjs';
import type StateInline from 'markdown-it/lib/rules_inline/state_inline.mjs';
import type Token from 'markdown-it/lib/token.mjs';
import { hasIncludableExtension } from './include-access';
import type { IncludeContext, IncludeReader } from './include-access';

export interface IncludeWarning {
  /** error: shown in the document. html: left as written inside an HTML block. skipped: an ordinary link. */
  readonly kind: 'error' | 'html' | 'skipped';
  readonly message: string;
  readonly resolvedPath?: string;
  readonly hint?: string;
}

export interface IncludeState {
  /** True while the block rules read an included file. */
  isInsideInclude(): boolean;
}

interface IncludeMatch {
  readonly target: string;
  /** The position after the closing parenthesis. */
  readonly end: number;
}

type MatchAt = (pos: number, max: number) => IncludeMatch | null;

// A target that starts with a URL scheme (`https:`, `mailto:`, ...) is an
// ordinary link written right after a colon, not an include. A single letter
// before the colon is a Windows drive, and a space after it means a file name
// (`notes: draft.md`). The label stops at the first `](`, so a skipped link
// cannot match on to the target of a later link. The target starts with
// `.[^.]*\.` rather than `.+?\.`: it matches the same, but does not try every
// dot of a long line when there is no closing parenthesis.
const INCLUDE_RE = /:\[(?:(?!\]\().)+\]\((?!\s*<?[a-z][a-z0-9+.-]+:\S)\s*(.[^.\n\r\u2028\u2029]*\..+?)\s*\)/iy;
const INCLUDE_START = ':[';

// An unclosed comment runs to the end of the block.
const HTML_COMMENT_RE = /<!--[\s\S]*?(?:-->|$)/g;

const HTML_BLOCK_HINT = 'Put a blank line before and after it.';

/**
 * Matches includes in one text. It remembers where the next `](` is, so that a
 * long line with many `:[` but no `](` is not searched again for each of them.
 */
function createMatcher(src: string): MatchAt {
  let searchedFrom = Infinity;
  let labelEnd = -1;

  function findLabelEnd(pos: number): number {
    if (pos < searchedFrom || pos > labelEnd) {
      const index = src.indexOf('](', pos);
      searchedFrom = pos;
      labelEnd = index === -1 ? Infinity : index;
    }
    return labelEnd;
  }

  return function (pos, max) {
    if (findLabelEnd(pos) >= max) {
      return null;
    }
    INCLUDE_RE.lastIndex = pos;
    const match = INCLUDE_RE.exec(src);
    const end = INCLUDE_RE.lastIndex;
    return match && end <= max ? { target: match[1].trim(), end } : null;
  };
}

/** Returns the includes in raw HTML, as written. */
function findIncludesInHtml(html: string): readonly string[] {
  const text = html.replace(HTML_COMMENT_RE, '');
  const matchAt = createMatcher(text);
  const found: string[] = [];
  let pos = text.indexOf(INCLUDE_START);
  while (pos !== -1) {
    const match = matchAt(pos, text.length);
    const isInclude = match !== null && hasIncludableExtension(match.target);
    if (isInclude) {
      found.push(text.slice(pos, match.end));
    }
    pos = text.indexOf(INCLUDE_START, isInclude ? match.end : pos + 1);
  }
  return found;
}

/**
 * markdown-it leaves out the <p> tags in a tight list. Its own rules never put
 * two such paragraphs next to each other, but an include does, and their texts
 * would run together.
 */
function showAdjacentParagraphs(tokens: readonly Token[]): void {
  const isHiddenParagraph = (index: number): boolean =>
    index < tokens.length && tokens[index].type === 'paragraph_open' && tokens[index].hidden;

  let start = 0;
  while (start < tokens.length) {
    let end = start;
    while (isHiddenParagraph(end)) {
      end += 3; // paragraph_open, inline, paragraph_close
    }
    if (end - start > 3) {
      tokens.slice(start, end).forEach((token) => { token.hidden = false; });
    }
    start = Math.max(end, start + 1);
  }
}

/** Installs the rules. The reader keeps the limits of one conversion, so md must not be used for another one. */
export function markdownItInclude(md: MarkdownIt, options: {
  reader: IncludeReader;
  onWarning(warning: IncludeWarning): void;
}): IncludeState {
  const { reader, onWarning } = options;
  const matchers = new WeakMap<StateBlock | StateInline, MatchAt>();
  // Inline text is parsed after all blocks, so remember which file it came from.
  const contexts = new WeakMap<Token, IncludeContext>();
  let current = reader.rootContext;

  function withContext(context: IncludeContext, parse: () => void): void {
    const previous = current;
    current = context;
    try {
      parse();
    } finally {
      current = previous;
    }
  }

  function matchAt(state: StateBlock | StateInline, pos: number, max: number): IncludeMatch | null {
    // Most calls end here, before a matcher is needed.
    if (!state.src.startsWith(INCLUDE_START, pos)) {
      return null;
    }
    const matcher = matchers.get(state) ?? createMatcher(state.src);
    matchers.set(state, matcher);
    return matcher(pos, max);
  }

  /** Returns the targets when the line holds nothing but includes. */
  function matchLine(state: StateBlock, line: number): readonly string[] | null {
    const max = state.eMarks[line];
    const targets: string[] = [];
    let pos = state.bMarks[line] + state.tShift[line];
    while (pos < max) {
      const match = matchAt(state, pos, max);
      if (!match || !hasIncludableExtension(match.target)) {
        return null;
      }
      targets.push(match.target);
      pos = state.skipSpaces(match.end);
    }
    return targets.length > 0 ? targets : null;
  }

  /** Reads a file and reports a failure. The returned error is the text to show in the document. */
  function readFile(target: string): { text: string; context: IncludeContext } | { error: string } {
    const result = reader.read(target, current);
    if (result.ok) {
      return result;
    }
    const { message, resolvedPath, hint } = result;
    onWarning({ kind: 'error', message, resolvedPath, ...(hint === undefined ? {} : { hint }) });
    return { error: 'INCLUDE ERROR: ' + message };
  }

  function createText(state: StateBlock | StateInline, content: string): Token {
    const token = new state.Token('text', '', 0);
    token.content = content;
    return token;
  }

  function pushErrorHeading(state: StateBlock, line: number, error: string): void {
    const open = state.push('heading_open', 'h1', 1);
    open.markup = '#';
    open.map = [line, line + 1];
    const inline = state.push('inline', '', 0);
    inline.content = error;
    inline.map = [line, line + 1];
    // The message quotes the document. With its children set, it is not parsed as Markdown.
    inline.children = [createText(state, error)];
    state.push('heading_close', 'h1', -1).markup = '#';
  }

  function includeBlocks(state: StateBlock, line: number, target: string): void {
    const file = readFile(target);
    if ('error' in file) {
      pushErrorHeading(state, line, file.error);
      return;
    }
    const firstToken = state.tokens.length;
    const child = new md.block.State(file.text, md, state.env, state.tokens);
    // Keeps the nesting limit of markdown-it, and the check for tight lists, working across files.
    child.level = state.level;
    withContext(file.context, () => md.block.tokenize(child, child.line, child.lineMax));
    for (const token of state.tokens.slice(firstToken)) {
      if (token.type === 'inline' && !contexts.has(token)) {
        contexts.set(token, file.context);
      }
    }
  }

  function includeInline(state: StateInline, target: string): void {
    const file = readFile(target);
    if ('error' in file) {
      state.push('strong_open', 'strong', 1);
      state.push('text', '', 0).content = file.error;
      state.push('strong_close', 'strong', -1);
      return;
    }
    const parsed: Token[] = [];
    withContext(file.context, () => md.inline.parse(file.text.replace(/\n$/, ''), md, state.env, parsed));
    // The type definitions lack linkLevel. A link inside a link is not valid HTML.
    const isInsideLink = (state as StateInline & { linkLevel: number }).linkLevel > 0;
    const tokens = isInsideLink
      ? parsed.filter(({ type }) => type !== 'link_open' && type !== 'link_close')
      : parsed;

    if (state.pending) {
      state.pushPending();
    }
    for (const token of tokens) {
      token.level += state.level;
      state.tokens.push(token);
      state.tokens_meta.push(null);
    }
  }

  md.block.ruler.before('reference', 'include', (state, startLine, _endLine, silent) => {
    // Indented this far, the line is a code block.
    if (state.sCount[startLine] - state.blkIndent >= 4) {
      return false;
    }
    const targets = matchLine(state, startLine);
    if (!targets) {
      return false;
    }
    if (!silent) {
      targets.forEach((target) => includeBlocks(state, startLine, target));
      state.line = startLine + 1;
    }
    return true;
  }, { alt: ['paragraph', 'reference', 'blockquote', 'list'] });

  md.inline.ruler.before('link', 'include', (state, silent) => {
    const match = matchAt(state, state.pos, state.posMax);
    if (!match) {
      return false;
    }
    if (!hasIncludableExtension(match.target)) {
      if (!silent) {
        onWarning({
          kind: 'skipped',
          message: `'${match.target}' is not a type of file that can be included, so it stays a link.`,
        });
      }
      return false;
    }
    if (!silent) {
      includeInline(state, match.target);
    }
    state.pos = match.end;
    return true;
  });

  // Same as the built-in rule, but with the file that each text came from.
  md.core.ruler.at('inline', (state) => {
    for (const token of state.tokens) {
      const { type, content, children } = token;
      // Only an error heading has children at this point.
      if (type === 'inline' && children && children.length === 0) {
        withContext(contexts.get(token) ?? reader.rootContext, () => md.inline.parse(content, md, state.env, children));
      }
    }
  });

  md.core.ruler.after('block', 'include_blocks', (state) => {
    showAdjacentParagraphs(state.tokens);
    for (const token of state.tokens) {
      if (token.type === 'html_block') {
        findIncludesInHtml(token.content).forEach((written) => onWarning({
          kind: 'html',
          message: `'${written}' inside an HTML block was not expanded.`,
          hint: HTML_BLOCK_HINT,
        }));
      }
    }
  });

  return { isInsideInclude: () => current !== reader.rootContext };
}

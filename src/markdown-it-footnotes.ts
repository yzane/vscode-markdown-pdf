// markdown-it plugin: footnotes. markdown-it-footnote reads the notes and writes
// the HTML. Finding the definition of a reference and numbering are done here,
// because the plugin keeps one table of labels for the whole document: two
// included files using [^1] would lose one note, and definitions written before
// the text would shift the numbers. Kept free of any 'vscode' import so it stays
// unit-testable.
import type MarkdownIt from 'markdown-it';
import type StateCore from 'markdown-it/lib/rules_core/state_core.mjs';
import type StateInline from 'markdown-it/lib/rules_inline/state_inline.mjs';
import type Token from 'markdown-it/lib/token.mjs';
import markdownItFootnote from 'markdown-it-footnote';

// The labels the plugin accepts in a definition.
const REFERENCE_RE = /\[\^([^[\]^ \t\r\n]+)\]/y;

type FileChain = readonly string[];

/** The definitions that a file and the files it includes can give, by label. */
interface Scope {
  readonly own: Map<string, string>;
  readonly included: Map<string, string>;
}

type Scopes = Map<string, Scope>;

interface ListItem {
  readonly label: string;
  count: number;
}

function scopeName(chain: FileChain, depth: number): string {
  return chain.slice(0, depth).join('\0');
}

/** Makes a definition visible to its file and to every file that includes it. */
function addDefinition(scopes: Scopes, chain: FileChain, label: string, key: string): void {
  for (let depth = 1; depth <= chain.length; depth++) {
    const name = scopeName(chain, depth);
    const scope = scopes.get(name) ?? { own: new Map(), included: new Map() };
    scopes.set(name, scope);
    const definitions = depth === chain.length ? scope.own : scope.included;
    if (!definitions.has(label)) {
      definitions.set(label, key);
    }
  }
}

/** Looks in the nearest file first, so a chapter gets its own notes. */
function findDefinition(scopes: Scopes, chain: FileChain, label: string): string | undefined {
  for (let depth = chain.length; depth > 0; depth--) {
    const scope = scopes.get(scopeName(chain, depth));
    const key = scope?.own.get(label) ?? scope?.included.get(label);
    if (key !== undefined) {
      return key;
    }
  }
  return undefined;
}

/**
 * Replaces the label of each definition with a key of its own, which is what the
 * plugin then uses to join a note with its place in the list.
 */
function readDefinitions(
  tokens: readonly Token[],
  getFileChain: (token: Token) => FileChain,
  normalize: (label: string) => string,
): Scopes {
  const scopes: Scopes = new Map();
  let count = 0;
  for (const token of tokens) {
    if (token.type === 'footnote_reference_open') {
      const key = String(++count);
      addDefinition(scopes, getFileChain(token), normalize(token.meta.label), key);
      token.meta = { label: key };
    }
  }
  return scopes;
}

/** Separates the inline tokens of the document from those of each definition. */
function groupInlines(tokens: readonly Token[]): { body: Token[]; definitions: Map<string, Token[]> } {
  const body: Token[] = [];
  const definitions = new Map<string, Token[]>();
  const parents: Token[][] = [];
  let current = body;
  for (const token of tokens) {
    if (token.type === 'footnote_reference_open') {
      parents.push(current);
      current = [];
      definitions.set(token.meta.label, current);
    } else if (token.type === 'footnote_reference_close') {
      current = parents.pop() ?? body;
    } else if (token.type === 'inline') {
      current.push(token);
    }
  }
  return { body, definitions };
}

/**
 * Numbers the references in reading order: the document first, then the notes
 * in the order of the list, which grows while they are read.
 */
function numberReferences(state: StateCore): void {
  const { body, definitions } = groupInlines(state.tokens);
  const list: ListItem[] = [];
  const ids = new Map<string, number>();

  function numberIn(inlines: readonly Token[]): void {
    // Only direct children: a reference in the text of an image is not shown.
    const references = inlines.flatMap((inline) => inline.children ?? [])
      .filter((child) => child.type === 'footnote_ref');
    for (const reference of references) {
      const { label } = reference.meta;
      const id = ids.get(label) ?? list.push({ label, count: 0 }) - 1;
      ids.set(label, id);
      reference.meta = { id, subId: list[id].count++, label };
    }
  }

  numberIn(body);
  for (let id = 0; id < list.length; id++) {
    numberIn(definitions.get(list[id].label) ?? []);
  }
  if (list.length > 0) {
    state.env.footnotes.list = list;
  }
}

/**
 * Installs footnotes. getFileChain() returns the files that lead to the one that
 * a block token came from, or without a token to the one being parsed.
 */
export function installFootnotes(md: MarkdownIt, options: {
  getFileChain(token?: Token): FileChain;
}): void {
  const { getFileChain } = options;
  // Labels ignore case, as on GitHub.
  const { normalizeReference } = md.utils;
  let scopes: Scopes = new Map();

  function readReference(state: StateInline, silent: boolean): boolean {
    REFERENCE_RE.lastIndex = state.pos;
    const match = REFERENCE_RE.exec(state.src);
    if (!match || REFERENCE_RE.lastIndex > state.posMax) {
      return false;
    }
    const end = REFERENCE_RE.lastIndex;
    const key = findDefinition(scopes, getFileChain(), normalizeReference(match[1]));
    if (key === undefined) {
      return false;
    }
    if (!silent) {
      state.push('footnote_ref', '', 0).meta = { label: key };
    }
    state.pos = end;
    return true;
  }

  md.use(markdownItFootnote);
  // ^[...] is not a GitHub syntax, and would change text such as 10^[3].
  md.inline.ruler.disable('footnote_inline');
  md.inline.ruler.at('footnote_ref', readReference);
  // The plugin would write [1:1] for the second reference to a note.
  md.renderer.rules.footnote_caption = (tokens, idx) => `[${tokens[idx].meta.id + 1}]`;

  // PlantUML reads a caption as inline text during the block rules, before
  // footnote_scope, so the table of the previous conversion must be gone by then.
  md.core.ruler.before('normalize', 'footnote_reset', () => {
    scopes = new Map();
  });
  md.core.ruler.before('inline', 'footnote_scope', (state) => {
    scopes = readDefinitions(state.tokens, getFileChain, normalizeReference);
  });
  md.core.ruler.before('footnote_tail', 'footnote_number', numberReferences);
}

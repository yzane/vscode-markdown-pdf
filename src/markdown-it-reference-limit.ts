// markdown-it plugin: raises the limit of markdown-it for reference links. Kept
// free of any 'vscode' import, so it stays unit-testable.
import type MarkdownIt from 'markdown-it';
import type StateCore from 'markdown-it/lib/rules_core/state_core.mjs';

// How many characters of URLs and titles reference links may add, on top of the
// length of the document. The 100,000 of markdown-it is too low for a long
// document, and the links past the limit silently become text. All included
// files together hold less than this, so they need no counting.
const REFERENCE_BUDGET = 20_000_000;

/** Sets the limit. Every rule that parses the inline text of a document must call this first. */
export function setReferenceBudget(state: StateCore): void {
  if (state.env.references) {
    state.env.referenceBudget = REFERENCE_BUDGET + state.src.length;
  }
}

/** Same as the built-in rule, but with the higher limit. */
export function markdownItReferenceLimit(md: MarkdownIt): void {
  md.core.ruler.at('inline', (state) => {
    setReferenceBudget(state);
    for (const { type, content, children } of state.tokens) {
      if (type === 'inline' && children) {
        md.inline.parse(content, md, state.env, children);
      }
    }
  });
}

// Installs the PlantUML block rule with two sets of markers: one for the
// document, and one for the files it includes. Kept free of any 'vscode' import
// so it stays unit-testable.
import type MarkdownIt from 'markdown-it';
import type { RuleBlock } from 'markdown-it/lib/parser_block.mjs';
import type { RenderRuleRecord } from 'markdown-it/lib/renderer.mjs';
import markdownItPlantuml from 'markdown-it-plantuml';
import type { buildPlantumlOptions } from './utils';

type PlantumlOptions = ReturnType<typeof buildPlantumlOptions>;

/** Runs the plugin against a stand-in for md, to get its rules without installing them. */
function extractRules(md: MarkdownIt, options: PlantumlOptions): { block: RuleBlock; render: RenderRuleRecord['uml_diagram'] } {
  const blockRules: RuleBlock[] = [];
  const renderRules: RenderRuleRecord = { ...md.renderer.rules };
  const standIn = {
    block: { ruler: { before: (_anchor: string, _name: string, rule: RuleBlock) => { blockRules.push(rule); } } },
    renderer: { rules: renderRules },
  };
  markdownItPlantuml(standIn as unknown as MarkdownIt, options);
  return { block: blockRules[0], render: renderRules.uml_diagram };
}

/**
 * Installs markdown-it-plantuml so that markers set in the front matter apply
 * to the document only. In an included file they could turn ordinary text, such
 * as every heading, into a diagram that is sent to the PlantUML server.
 */
export function installPlantuml(md: MarkdownIt, options: {
  document: PlantumlOptions;
  included: PlantumlOptions;
  isInsideInclude(): boolean;
  withoutIncludes<T>(run: () => T): T;
}): void {
  const document = extractRules(md, options.document);
  const included = extractRules(md, options.included);

  // Same position and options as in the plugin.
  md.block.ruler.before('fence', 'uml_diagram', (state, startLine, endLine, silent) => {
    const rule = options.isInsideInclude() ? included.block : document.block;
    // The rule reads the caption as inline text, but includes do not work in a diagram.
    return options.withoutIncludes(() => rule(state, startLine, endLine, silent));
  }, { alt: ['paragraph', 'reference', 'blockquote', 'list'] });
  md.renderer.rules.uml_diagram = document.render;
}

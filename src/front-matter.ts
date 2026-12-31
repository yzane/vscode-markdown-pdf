// Reads the YAML front matter of a Markdown file. Kept free of any 'vscode'
// import, so it stays unit-testable.
import yaml from 'js-yaml';

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Parses YAML front matter from a markdown string, tolerating a leading BOM
 * and an empty front matter block. Returns an empty data object when YAML is
 * missing, empty, or not a plain object.
 */
export function parseFrontMatter(text: string): { data: Record<string, unknown>; content: string } {
  const match = text.match(/^(?:\uFEFF)?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) {
    const emptyMatch = text.match(/^(?:\uFEFF)?---\r?\n---(?:\r?\n|$)([\s\S]*)$/);
    if (emptyMatch) {
      return { data: {}, content: emptyMatch[1] };
    }
    return { data: {}, content: text };
  }
  const yamlStr = match[1];
  const content = match[2];
  if (!yamlStr.trim()) {
    return { data: {}, content: content };
  }
  const data = yaml.load(yamlStr);
  return {
    data: isPlainRecord(data) ? data : {},
    content: content,
  };
}

/**
 * Returns the text after the front matter, or null when the file does not start
 * with one. A block that is not a YAML mapping with at least one key counts as
 * body text, so that text which only starts with a rule is not lost.
 */
export function removeFrontMatter(text: string): string | null {
  try {
    const { data, content } = parseFrontMatter(text);
    return Object.keys(data).length > 0 ? content : null;
  } catch {
    // parseFrontMatter throws for invalid YAML.
    return null;
  }
}

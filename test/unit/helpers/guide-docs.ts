import * as fs from 'node:fs';
import * as path from 'node:path';
import { Slug } from '../../../src/utils';

export const REPO_ROOT: string = path.resolve(__dirname, '..', '..', '..');
export const GUIDE_ROOT: string = path.join(REPO_ROOT, 'guide');

// A backtick fence's info string may not contain backticks (CommonMark), so
// a line like "```` ```plantuml ```` text" is inline code, not a fence opener.
const FENCE_OPEN = /^ {0,3}(?:(`{3,})(?![^\n]*`)|(~{3,}))/;

/** Returns the lines that are outside fenced code blocks (LF-normalized). */
function linesOutsideFences(markdown: string): string[] {
  const out: string[] = [];
  let fence: { char: string; len: number } | null = null;
  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    if (fence) {
      const close = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line);
      if (close && close[1][0] === fence.char && close[1].length >= fence.len) {
        fence = null;
      }
      continue;
    }
    const open = FENCE_OPEN.exec(line);
    if (open) {
      const marker = open[1] ?? open[2];
      fence = { char: marker[0], len: marker.length };
      continue;
    }
    out.push(line);
  }
  return out;
}

/** Removes fenced code blocks and inline code; normalizes line endings to LF. */
export function stripCode(markdown: string): string {
  // Inline code never spans paragraphs, so strip it per paragraph.
  return linesOutsideFences(markdown)
    .join('\n')
    .split(/\n[ \t]*\n/)
    .map((p) => p.replace(/(`+)[\s\S]*?\1/g, ''))
    .join('\n\n');
}

export function extractExplicitAnchors(markdown: string): string[] {
  const text = stripCode(markdown);
  const re = /<a\s+id="([^"]+)"\s*>\s*<\/a>/g;
  const result: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    result.push(m[1]);
  }
  return result;
}

/** Reduces heading markdown to the plain text GitHub feeds into its slugger. */
function headingPlainText(text: string): string {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\*+/g, '')
    .replace(/(^|\W)_+([^_]+?)_+(?=\W|$)/g, '$1$2');
}

/** Heading anchors in order of appearance; repeated names get -1, -2, ... like GitHub. */
export function extractHeadingAnchors(markdown: string): string[] {
  // Inline code is kept on purpose: `markdown-pdf.x` contributes to the slug.
  const seen = new Map<string, number>();
  const result: string[] = [];
  for (const line of linesOutsideFences(markdown)) {
    const h = /^ {0,3}#{1,6}[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (!h) {
      continue;
    }
    const base = Slug(headingPlainText(h[1].trim()));
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    result.push(count === 0 ? base : `${base}-${count}`);
  }
  return result;
}

export interface GuideLink {
  target: string;
  anchor: string | null;
}

export function extractLinks(markdown: string): GuideLink[] {
  const text = stripCode(markdown);
  const found: { index: number; raw: string }[] = [];
  // Every "](target)" is a link target; this also catches [![alt](img)](page) nesting.
  const mdRe = /\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;
  const imgRe = /<img\b[^>]*?\bsrc="([^"]+)"/gi;
  let m: RegExpExecArray | null;
  while ((m = mdRe.exec(text)) !== null) {
    found.push({ index: m.index, raw: m[1] });
  }
  while ((m = imgRe.exec(text)) !== null) {
    found.push({ index: m.index, raw: m[1] });
  }
  found.sort((a, b) => a.index - b.index);
  const result: GuideLink[] = [];
  for (const { raw } of found) {
    if (/^(https?:|mailto:)/i.test(raw)) {
      continue;
    }
    const hash = raw.indexOf('#');
    if (hash === -1) {
      result.push({ target: raw, anchor: null });
    } else {
      result.push({ target: raw.slice(0, hash), anchor: raw.slice(hash + 1) });
    }
  }
  return result;
}

export function listGuideFiles(lang: 'en' | 'ja'): string[] {
  const dir = path.join(GUIDE_ROOT, lang);
  if (!fs.existsSync(dir)) {
    return [];
  }
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
}

// Checks the settings that a document writes in its front matter. The document
// may come from someone else, so only values that pass a check are returned.
// Kept free of any 'vscode' import, so it stays unit-testable.
import { isPlainRecord } from './front-matter';
import type { SanitizeMode } from './html-sanitizer';

export interface FrontMatterProblem {
  /** Name of the setting with "markdown-pdf.". Can hold text from the document. */
  readonly key: string;
  readonly reason: string;
}

export interface FrontMatterSettings {
  /** Keys are setting names without "markdown-pdf.". Values are checked and normalized. */
  readonly values: ReadonlyMap<string, unknown>;
  readonly problems: readonly FrontMatterProblem[];
}

export interface FrontMatterOptions {
  readonly sanitizeMode: SanitizeMode;
  readonly highlightStyles: readonly string[];
}

type CheckResult = { readonly value: unknown } | { readonly reason: string };
type Check = (value: unknown, options: FrontMatterOptions) => CheckResult;

const ROOT = 'markdown-pdf';
const PREFIX = ROOT + '.';
const MACROS = 'math.katex.macros';
const MAX_KEY_LENGTH = 200;

const FORMATS = ['Letter', 'Legal', 'Tabloid', 'Ledger', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6'];
const ORIENTATIONS = ['portrait', 'landscape'];

const LENGTH_RE = /^(?:\d+(?:\.\d+)?|\.\d+)\s*(?:mm|cm|in|px)?$/i;
const PAGE_RANGE_RE = /^(\d{1,9})?(?:-(\d{1,9})?)?$/;
// Browsers and new URL() ignore these around or inside a URL, so the checks below would miss a scheme or a share.
const IGNORED_CHARS_RE = /^\s|\s$|\p{Cc}/u;
const NETWORK_SHARE_RE = /^[\\/]{2}/;
// Any scheme except a drive letter. The optional slash is for "/file:////host/a.css":
// utils.readFile() would turn it into the network share "//host/a.css".
const SCHEME_RE = /^[\\/]?(?![a-z]:[\\/])[a-z][a-z0-9+.-]*:/i;

const checkBoolean: Check = (value) =>
  typeof value === 'boolean' ? { value } : { reason: 'expected true or false.' };

const checkText: Check = (value) =>
  typeof value === 'string' ? { value } : { reason: 'expected text.' };

const checkMarker: Check = (value) =>
  typeof value === 'string' && value !== '' ? { value } : { reason: 'expected text that is not empty.' };

/** For settings where "" stands for the default. */
function orEmpty(check: Check): Check {
  return (value, options) => (value === '' ? { value } : check(value, options));
}

function checkNumber(isAllowed: (value: number) => boolean, reason: string): Check {
  return (value) => (typeof value === 'number' && Number.isFinite(value) && isAllowed(value) ? { value } : { reason });
}

function checkChoice(choices: readonly string[], reason: string): Check {
  return (value) => {
    const choice = typeof value === 'string'
      ? choices.find((candidate) => candidate.toLowerCase() === value.toLowerCase())
      : undefined;
    return choice === undefined ? { reason } : { value: choice };
  };
}

/** The value as text when it is text or a number. For a mapping, String() would call its toString key and throw. */
function toText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    return value;
  }
  return typeof value === 'number' && Number.isFinite(value) ? String(value) : undefined;
}

function checkLength(isAllowed: (value: number) => boolean, reason: string): Check {
  return (value) => {
    // Puppeteer does not accept a length with spaces around it.
    const text = toText(value)?.trim();
    if (text === undefined || !LENGTH_RE.test(text)) {
      return { reason };
    }
    // Too many digits give Infinity.
    const length = parseFloat(text);
    return Number.isFinite(length) && isAllowed(length) ? { value: text } : { reason };
  };
}

function isPageRange(text: string): boolean {
  const [, first, last] = PAGE_RANGE_RE.exec(text) ?? [];
  const pages = [first, last].filter((page) => page !== undefined).map(Number);
  return pages.length > 0 && pages.every((page) => page >= 1) && pages[0] <= pages[pages.length - 1];
}

const checkPageRanges: Check = (value) => {
  const text = toText(value);
  return text !== undefined && text.split(',').every((part) => isPageRange(part.trim()))
    ? { value: text }
    : { reason: 'expected page numbers such as 1-5, 8, 11-.' };
};

const checkHighlightStyle: Check = (value, { highlightStyles }) =>
  typeof value === 'string' && highlightStyles.includes(value)
    ? { value }
    : { reason: 'expected the file name of a highlight.js style, such as github.css.' };

function isWebUrl(text: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(text).protocol);
  } catch {
    return false; // Not an absolute URL.
  }
}

function isStylesheet(entry: unknown): boolean {
  if (typeof entry !== 'string' || IGNORED_CHARS_RE.test(entry)) {
    return false;
  }
  return isWebUrl(entry) || (/\.css$/i.test(entry) && !NETWORK_SHARE_RE.test(entry) && !SCHEME_RE.test(entry));
}

const checkStyles: Check = (value) =>
  Array.isArray(value) && value.every(isStylesheet)
    ? { value }
    : { reason: 'expected a list of http:// or https:// URLs, or paths that end with .css. Network shares cannot be used.' };

/** For settings that load CSS, which the "gfm" mode removes from the document. */
function whenStylesAllowed(check: Check): Check {
  return (value, options) =>
    options.sanitizeMode === 'gfm-allow-style' || options.sanitizeMode === 'none'
      ? check(value, options)
      : { reason: 'it works in front matter only when markdown-pdf.sanitize is "gfm-allow-style" or "none".' };
}

/** For settings that let a document read files. It cannot give itself that permission. */
const checkTurnedOff: Check = (value, options) =>
  value === true ? { reason: 'front matter can only turn it off.' } : checkBoolean(value, options);

/** Only checks the container. addMacros() sorts out the single macros. */
const checkMacros: Check = (value) =>
  isPlainRecord(value) ? { value } : { reason: 'expected macro names with text values.' };

const checkMargin = orEmpty(checkLength(() => true, 'expected a length such as 10mm, 1cm, 0.5in or 20px.'));
const checkDimension = orEmpty(
  checkLength((value) => value > 0, 'expected a length greater than 0, such as 210mm, 21cm, 8.5in or 800px.'),
);
const checkClipPosition = orEmpty(checkNumber((value) => value >= 0, 'expected a number that is 0 or more.'));
const checkClipSize = orEmpty(checkNumber((value) => value >= 1, 'expected a number that is 1 or more.'));

const CHECKS: ReadonlyMap<string, Check> = new Map<string, Check>([
  ['format', checkChoice(FORMATS, 'expected one of ' + FORMATS.join(', ') + '.')],
  ['orientation', checkChoice(ORIENTATIONS, 'expected ' + ORIENTATIONS.join(' or ') + '.')],
  ['width', checkDimension],
  ['height', checkDimension],
  ['margin.top', checkMargin],
  ['margin.bottom', checkMargin],
  ['margin.left', checkMargin],
  ['margin.right', checkMargin],
  ['scale', checkNumber((value) => value >= 0.1 && value <= 2, 'expected a number from 0.1 to 2.')],
  ['pageRanges', orEmpty(checkPageRanges)],
  ['printBackground', checkBoolean],
  ['displayHeaderFooter', checkBoolean],
  ['headerTemplate', checkText],
  ['footerTemplate', checkText],
  ['quality', checkNumber(
    (value) => Number.isInteger(value) && value >= 0 && value <= 100,
    'expected a whole number from 0 to 100.',
  )],
  ['clip.x', checkClipPosition],
  ['clip.y', checkClipPosition],
  ['clip.width', checkClipSize],
  ['clip.height', checkClipSize],
  ['omitBackground', checkBoolean],
  ['includeDefaultStyles', checkBoolean],
  ['highlight', checkBoolean],
  ['highlightStyle', orEmpty(checkHighlightStyle)],
  ['stylesInline', checkBoolean],
  ['breaks', checkBoolean],
  ['emoji', checkBoolean],
  ['plantumlOpenMarker', checkMarker],
  ['plantumlCloseMarker', checkMarker],
  ['math.enabled', checkBoolean],
  [MACROS, checkMacros],
  ['styles', whenStylesAllowed(checkStyles)],
  ['stylesRelativePathFile', whenStylesAllowed(checkBoolean)],
  ['markdown-it-include.enable', checkTurnedOff],
  ['embedImages', checkTurnedOff],
]);

/** Settings that a document can change, some of them only under a condition. */
export const FRONT_MATTER_SETTING_NAMES: readonly string[] = [...CHECKS.keys()];

/** Settings that a document cannot change: they concern the user's computer, files and protection. */
export const EXCLUDED_SETTING_NAMES: readonly string[] = [
  'executablePath',
  'mermaidServer',
  'sanitize',
  'markdown-it-include.additionalFolders',
  'plantumlServer',
  'outputDirectory',
  'outputDirectoryRelativePathFile',
  'type',
  'convertOnSave',
  'convertOnSaveExclude',
  'chromium.autoDownload',
  'StatusbarMessageTimeout',
];

/** The names that hold nested keys: "markdown-pdf", "markdown-pdf.margin", "markdown-pdf.math.katex" and so on. */
const GROUPS: ReadonlySet<string> = new Set(
  [...FRONT_MATTER_SETTING_NAMES, ...EXCLUDED_SETTING_NAMES].flatMap((name) => {
    const parts = (PREFIX + name).split('.');
    return parts.slice(1).map((_, i) => parts.slice(0, i + 1).join('.'));
  }),
);

function createProblem(key: string, reason: string): FrontMatterProblem {
  return { key: key.length > MAX_KEY_LENGTH ? key.slice(0, MAX_KEY_LENGTH) + '...' : key, reason };
}

/**
 * Lists the nested values by their full name, without those that are empty.
 * It only goes into GROUPS, so it ends for YAML that contains itself.
 */
function flatten(key: string, value: unknown): readonly (readonly [string, unknown])[] {
  if (value === null || value === undefined) {
    return [];
  }
  if (!GROUPS.has(key) || !isPlainRecord(value)) {
    return [[key, value]];
  }
  return Object.entries(value).flatMap(([name, child]) => flatten(key + '.' + name, child));
}

function checkSetting(key: string, value: unknown, options: FrontMatterOptions): CheckResult {
  if (GROUPS.has(key)) {
    return { reason: 'expected nested keys.' };
  }
  const name = key.slice(PREFIX.length);
  if (EXCLUDED_SETTING_NAMES.includes(name)) {
    return { reason: 'it cannot be set in front matter.' };
  }
  const check = CHECKS.get(name);
  return check ? check(value, options) : { reason: 'Markdown PDF has no such setting.' };
}

/** Adds the macros with a text value to the ones that are already there. */
function addMacros(current: unknown, added: Record<string, unknown>): Record<string, unknown> {
  const texts = Object.entries(added).filter(([, value]) => typeof value === 'string');
  return { ...(isPlainRecord(current) ? current : {}), ...Object.fromEntries(texts) };
}

/** Checks the entries and puts the good values over the base. */
function applyEntries(
  base: ReadonlyMap<string, unknown>,
  entries: readonly (readonly [string, unknown])[],
  options: FrontMatterOptions,
): FrontMatterSettings {
  const values = new Map(base);
  const problems: FrontMatterProblem[] = [];
  for (const [key, value] of entries) {
    const name = key.slice(PREFIX.length);
    const result = checkSetting(key, value, options);
    if ('reason' in result) {
      problems.push(createProblem(key, result.reason));
    } else if (name === MACROS && isPlainRecord(result.value)) {
      const macros = addMacros(values.get(name), result.value);
      if (Object.keys(macros).length > 0) {
        values.set(name, macros);
      }
      // One by one: push(...list) fails for a very long list.
      Object.values(result.value)
        .filter((macro) => typeof macro !== 'string' && macro !== null)
        .forEach(() => problems.push(createProblem(key, 'the value of each macro has to be text.')));
    } else {
      values.set(name, result.value);
    }
  }
  return { values, problems };
}

/**
 * Reads the six settings that also work without "markdown-pdf:". Other tools use
 * the same names for other things, so wrong values are not reported.
 */
function readDirectSettings(data: Record<string, unknown>, options: FrontMatterOptions): ReadonlyMap<string, unknown> {
  const math = isPlainRecord(data['math']) ? data['math'] : {};
  const katex = isPlainRecord(math['katex']) ? math['katex'] : {};
  const entries: readonly (readonly [string, unknown])[] = [
    ['breaks', data['breaks']],
    ['emoji', data['emoji']],
    ['plantumlOpenMarker', data['plantumlOpenMarker']],
    ['plantumlCloseMarker', data['plantumlCloseMarker']],
    ['math.enabled', math['enabled']],
    [MACROS, katex['macros']],
  ];
  return applyEntries(new Map(), entries.map(([name, value]) => [PREFIX + name, value] as const), options).values;
}

/**
 * Decides on the paper size as a whole. The settings prefer width and height
 * over format, so a document that chooses a size has to clear the two.
 */
function settlePaperSize(values: ReadonlyMap<string, unknown>): FrontMatterSettings {
  const filled = ['width', 'height'].filter((name) => values.get(name));
  if (filled.length === 2) {
    return { values, problems: [] };
  }
  const kept = new Map([...values].filter(([name]) => !filled.includes(name)));
  if (['format', 'width', 'height'].some((name) => kept.has(name))) {
    kept.set('width', '').set('height', '');
  }
  return { values: kept, problems: filled.map((name) => createProblem(PREFIX + name, 'set both width and height.')) };
}

/**
 * Reads the settings under "markdown-pdf:" and the six that work without it.
 * A key that cannot be used is left out and reported. Never throws.
 */
export function readFrontMatterSettings(data: Record<string, unknown>, options: FrontMatterOptions): FrontMatterSettings {
  const misplaced = Object.keys(data)
    .filter((key) => key.startsWith(PREFIX))
    .map((key) => createProblem(key, 'write it under "markdown-pdf:", without the prefix.'));
  const checked = applyEntries(readDirectSettings(data, options), flatten(ROOT, data[ROOT]), options);
  const settled = settlePaperSize(checked.values);
  return { values: settled.values, problems: [...misplaced, ...checked.problems, ...settled.problems] };
}

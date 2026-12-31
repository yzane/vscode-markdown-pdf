// Builds the texts that report problems with includes and front matter. Kept
// free of any 'vscode' import so it stays unit-testable.
import { maskHomePath } from './diagnostics';
import type { FrontMatterProblem } from './front-matter-settings';
import type { IncludeWarning } from './markdown-it-include';

const MAX_LOG_LINES = 100;
const MAX_TOAST_NAMES = 5;
const LINE_BREAKS_RE = /[\r\n\u2028\u2029]+/g;

/**
 * For values that go into a notification. A settings file that comes with a
 * folder can set them, and VS Code would turn [text](command:...) into a link
 * that runs the command.
 */
export function escapeNotificationText(text: string): string {
  return text.replace(/\]\(/g, '] (');
}

/** Lists the first names of files for a notification. */
function listNames(names: readonly string[]): string {
  const shown = names.slice(0, MAX_TOAST_NAMES).join(', ');
  return names.length > MAX_TOAST_NAMES ? shown + ', …' : shown;
}

export function buildSkippedItemsMessage(names: readonly string[]): string {
  const subject = names.length === 1
    ? '1 selected item that is not a Markdown file'
    : names.length + ' selected items that are not Markdown files';
  return escapeNotificationText('Skipped ' + subject + ' or could not be opened: ' + listNames(names));
}

export function buildStoppedExportMessage(failed: string, remaining: readonly string[]): string {
  return escapeNotificationText(
    'Export stopped because ' + failed + ' could not be exported. Not exported yet: ' + listNames(remaining),
  );
}

/** Cuts a long list and says how many lines are missing. */
function limitLogLines(lines: readonly string[], label: string): readonly string[] {
  if (lines.length <= MAX_LOG_LINES) {
    return lines;
  }
  return [...lines.slice(0, MAX_LOG_LINES), label + ': ' + (lines.length - MAX_LOG_LINES) + ' more not shown.'];
}

function toLogLine(warning: IncludeWarning, homeDir: string): string {
  const parts = [
    'Include: ' + warning.message,
    warning.resolvedPath && '(' + maskHomePath(warning.resolvedPath, homeDir) + ')',
    warning.hint,
  ];
  // Text from the document could otherwise add lines that look like log entries.
  return parts.filter(Boolean).join(' ').replace(LINE_BREAKS_RE, ' ');
}

function toLogLines(warnings: readonly IncludeWarning[], homeDir: string): readonly string[] {
  return limitLogLines([...new Set(warnings.map((warning) => toLogLine(warning, homeDir)))], 'Include');
}

/**
 * Builds the notification and the log lines for the includes of one export. The
 * notification holds no text from the document, because VS Code turns
 * [text](command:...) in a notification into a link that runs the command.
 */
export function buildIncludeReport(warnings: readonly IncludeWarning[], homeDir: string): {
  readonly toast: string | null;
  readonly warnLines: readonly string[];
  readonly infoLines: readonly string[];
} {
  const isLogOnly = ({ kind }: IncludeWarning): boolean => kind === 'skipped' || kind === 'note';
  const shown = warnings.filter((warning) => !isLogOnly(warning));
  const guardedCount = shown.filter(({ kind }) => kind === 'guarded').length;
  const failedCount = shown.length - guardedCount;
  const sentences = [
    failedCount > 0 && 'Some files could not be included (' + failedCount + ').',
    guardedCount > 0 && 'Some raw HTML was changed because this document includes other files (' + guardedCount + ').',
  ].filter(Boolean);
  return {
    toast: sentences.length > 0 ? sentences.join(' ') : null,
    warnLines: toLogLines(shown, homeDir),
    infoLines: toLogLines(warnings.filter(isLogOnly), homeDir),
  };
}

/**
 * Builds the notification and the log lines for the front matter settings that
 * were ignored. The notification holds no text from the document, as above. The
 * log names the keys, never their values.
 */
export function buildFrontMatterReport(problems: readonly FrontMatterProblem[]): {
  readonly toast: string | null;
  readonly warnLines: readonly string[];
} {
  const lines = problems.map(({ key, reason }) =>
    ("Front matter: '" + key + "' was ignored: " + reason).replace(LINE_BREAKS_RE, ' '));
  return {
    toast: problems.length > 0 ? 'Some settings in the front matter were ignored (' + problems.length + ').' : null,
    warnLines: limitLogLines(lines, 'Front matter'),
  };
}

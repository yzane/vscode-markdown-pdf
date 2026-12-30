// Builds the texts that report include problems. Kept free of any 'vscode'
// import so it stays unit-testable.
import { maskHomePath } from './diagnostics';
import type { IncludeWarning } from './markdown-it-include';

const MAX_LOG_LINES = 100;
const LINE_BREAKS_RE = /[\r\n\u2028\u2029]+/g;

/**
 * For values that go into a notification. A settings file that comes with a
 * folder can set them, and VS Code would turn [text](command:...) into a link
 * that runs the command.
 */
export function escapeNotificationText(text: string): string {
  return text.replace(/\]\(/g, '] (');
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
  const lines = [...new Set(warnings.map((warning) => toLogLine(warning, homeDir)))];
  if (lines.length <= MAX_LOG_LINES) {
    return lines;
  }
  return [...lines.slice(0, MAX_LOG_LINES), 'Include: ' + (lines.length - MAX_LOG_LINES) + ' more not shown.'];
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

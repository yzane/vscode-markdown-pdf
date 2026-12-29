/**
 * Replaces %%LOCAL-DATE%%, %%LOCAL-TIME%% and %%LOCAL-DATETIME%% placeholders
 * with the local date and time of the machine.
 */

type PlaceholderKind = 'DATE' | 'TIME';

const PLACEHOLDER = /%%LOCAL-(?:DATETIME|(DATE|TIME)(?::([^%<>]*))?)%%/g;
// A run of Latin letters is replaced only when all of it is made of tokens of
// the placeholder, so that words such as "de" and unsupported tokens such as
// "MMM" are kept.
const LATIN_WORD = /\p{Script=Latin}+/gu;
const DATE_TOKENS_ONLY = /^(?:y{4}(?!y)|m{1,2}(?!m)|d{1,2}(?!d))+$/i;
const TIME_TOKENS_ONLY = /^(?:h{1,2}(?!h)|m{1,2}(?!m)|s{1,2}(?!s))+$/i;
const SAME_LETTER_RUN = /([a-z])\1*/gi;

const DEFAULT_FORMATS: Record<PlaceholderKind, string> = {
  DATE: 'YYYY-MM-DD',
  TIME: 'hh:mm:ss',
};

/** Returns the value of each token letter. "m" is the month in a date and the minute in a time. */
function tokenValues(kind: PlaceholderKind, now: Date): Record<string, number> {
  return kind === 'DATE'
    ? { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() }
    : { h: now.getHours(), m: now.getMinutes(), s: now.getSeconds() };
}

function formatLocal(kind: PlaceholderKind, format: string, now: Date): string {
  const tokensOnly = kind === 'DATE' ? DATE_TOKENS_ONLY : TIME_TOKENS_ONLY;
  const values = tokenValues(kind, now);
  // A token of two letters is zero-padded; YYYY is already longer than that.
  const replaceToken = (token: string): string =>
    String(values[token[0].toLowerCase()]).padStart(token.length === 2 ? 2 : 1, '0');

  return format.replace(LATIN_WORD, (word) =>
    tokensOnly.test(word) ? word.replace(SAME_LETTER_RUN, replaceToken) : word
  );
}

/** Substitutes every local date and time placeholder in the text with the value of `now`. */
export function replaceLocalDateTimes(templateText: string, now: Date): string {
  return templateText.replace(PLACEHOLDER, (_match: string, kind?: PlaceholderKind, format?: string) => {
    if (!kind) {
      return formatLocal('DATE', DEFAULT_FORMATS.DATE, now) + ' ' + formatLocal('TIME', DEFAULT_FORMATS.TIME, now);
    }
    return formatLocal(kind, format?.trim() ? format : DEFAULT_FORMATS[kind], now);
  });
}

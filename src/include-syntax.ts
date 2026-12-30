// Finds :[label](path) includes in a text. This is written by hand because a
// regular expression has to try the spaces and dots of an unfinished path in
// many combinations, which takes far too long on a crafted line. The searches
// below remember their last result, so a whole text takes linear time.

export interface IncludeMatch {
  readonly target: string;
  /** The position after the closing parenthesis. */
  readonly end: number;
}

/** Returns the include that starts at pos and ends at max or before. */
export type IncludeMatcher = (pos: number, max: number) => IncludeMatch | null;

/** Returns the first position at or after pos, or Infinity. */
type Finder = (pos: number) => number;

export const INCLUDE_START = ':[';
const LABEL_END = '](';

// A target that starts with a URL scheme (`https:`, `mailto:`, ...) is an
// ordinary link written right after a colon, not an include. A single letter
// before the colon is a Windows drive, and a space after it means a file name
// (`notes: draft.md`). `//host/path` is a URL that takes the scheme of the page.
const URL_RE = /<?(?:[a-z][a-z0-9+.-]+:\S|\/\/)/iy;
const SPACES_RE = /\s*/y;
const LINE_BREAK_RE = /[\n\r\u2028\u2029]/g;

/** Remembers the last result, which also answers for every position on the way to it. */
function createFinder(search: (pos: number) => number): Finder {
  let searchedFrom = Infinity;
  let found = -1;
  return function (pos) {
    if (pos < searchedFrom || pos > found) {
      const index = search(pos);
      searchedFrom = pos;
      found = index === -1 ? Infinity : index;
    }
    return found;
  };
}

function skipSpaces(src: string, pos: number): number {
  SPACES_RE.lastIndex = pos;
  SPACES_RE.test(src);
  return SPACES_RE.lastIndex;
}

function startsWithUrl(src: string, pos: number): boolean {
  URL_RE.lastIndex = pos;
  return URL_RE.test(src);
}

/** The runs of backticks before the end of a label. */
interface LabelCode {
  readonly starts: readonly number[];
  /** Whether the label ends outside inline code when it is read from this run on. The last entry is for no run. */
  readonly endsOutside: readonly boolean[];
}

/** Returns how many backticks of a run can open inline code. A backslash makes the first one a literal. */
function countOpeningBackticks(text: string, start: number, length: number): number {
  let first = start;
  while (first > 0 && text[first - 1] === '\\') {
    first -= 1;
  }
  return length - (start - first) % 2;
}

/** Pairs the backticks as Markdown does. Labels with different ends never overlap, so all of them take linear time. */
function readLabelCode(src: string, labelEnd: number): LabelCode {
  const previousEnd = src.lastIndexOf(LABEL_END, labelEnd - 1);
  const offset = previousEnd === -1 ? 0 : previousEnd + LABEL_END.length;
  const text = src.slice(offset, labelEnd);
  const runs = [...text.matchAll(/`+/g)].map(({ index, 0: { length } }) => ({ start: index, length }));
  const endsOutside = runs.map(() => false).concat(true);
  // The nearest later run of each length. Escapes do not work inside code, so a run closes with all its backticks.
  const closers = new Map<number, number>();
  for (let i = runs.length - 1; i >= 0; i--) {
    const { start, length } = runs[i];
    const opening = countOpeningBackticks(text, start, length);
    const closer = opening === 0 ? i : closers.get(opening);
    endsOutside[i] = closer !== undefined && endsOutside[closer + 1];
    closers.set(length, i);
  }
  return { starts: runs.map(({ start }) => offset + start), endsOutside };
}

/** Returns the index of the first value at or after pos in a sorted list. */
function findFirstIndex(values: readonly number[], pos: number): number {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (values[middle] < pos) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low;
}

export function createIncludeMatcher(src: string): IncludeMatcher {
  const findLabelEnd = createFinder((pos) => src.indexOf(LABEL_END, pos));
  const findDot = createFinder((pos) => src.indexOf('.', pos));
  const findClose = createFinder((pos) => src.indexOf(')', pos));
  const findLineBreak = createFinder((pos) => {
    LINE_BREAK_RE.lastIndex = pos;
    return LINE_BREAK_RE.exec(src)?.index ?? -1;
  });
  let spacesBeforeClose = { close: -1, start: -1 };
  let lastCode: { labelEnd: number; code: LabelCode } | undefined;
  let lastTarget: { labelEnd: number; match: IncludeMatch | null } = { labelEnd: -1, match: null };

  /** Returns where the spaces before a closing parenthesis start. */
  function findSpacesBefore(close: number): number {
    if (spacesBeforeClose.close !== close) {
      let start = close;
      while (start > 0 && /\s/.test(src[start - 1])) {
        start -= 1;
      }
      spacesBeforeClose = { close, start };
    }
    return spacesBeforeClose.start;
  }

  /** Matches the rest of the path after the dot, and the closing parenthesis. */
  function matchFromDot(textStart: number, dot: number): IncludeMatch | null {
    // At least one character follows the dot, so a parenthesis right after it is part of the path.
    const minEnd = dot + 2;
    const close = findClose(minEnd);
    if (close === Infinity) {
      return null;
    }
    // The path stays on one line, but line breaks may come after it.
    const targetEnd = Math.max(findSpacesBefore(close), minEnd);
    if (targetEnd > findLineBreak(textStart)) {
      return null;
    }
    return { target: src.slice(textStart, targetEnd).trim(), end: close + 1 };
  }

  function matchTarget(start: number): IncludeMatch | null {
    const textStart = skipSpaces(src, start);
    if (startsWithUrl(src, textStart)) {
      return null;
    }
    // At least one character comes before the dot. When the first such dot does
    // not lead to a match, no later one does.
    const match = matchFromDot(textStart, findDot(textStart + 1));
    if (match) {
      return match;
    }
    // In `( .a)`, the space before the dot is that character.
    const hasSpaceBefore = textStart > start && findLineBreak(textStart - 1) !== textStart - 1;
    return hasSpaceBefore && src[textStart] === '.' ? matchFromDot(textStart, textStart) : null;
  }

  function endsInsideCode(labelStart: number, labelEnd: number): boolean {
    if (lastCode?.labelEnd !== labelEnd) {
      lastCode = { labelEnd, code: readLabelCode(src, labelEnd) };
    }
    const { starts, endsOutside } = lastCode.code;
    return !endsOutside[findFirstIndex(starts, labelStart)];
  }

  return function (pos, max) {
    const labelStart = pos + INCLUDE_START.length;
    // The label stops at the first `](`, so a skipped link cannot match on to
    // the target of a later link.
    const labelEnd = findLabelEnd(labelStart);
    if (labelEnd >= max || labelEnd === labelStart || findLineBreak(labelStart) < labelEnd) {
      return null;
    }
    // This `](` is code, so it does not end the label. A stray backtick counts as code too.
    if (endsInsideCode(labelStart, labelEnd)) {
      return null;
    }
    if (lastTarget.labelEnd !== labelEnd) {
      lastTarget = { labelEnd, match: matchTarget(labelEnd + LABEL_END.length) };
    }
    const { match } = lastTarget;
    return match && match.end <= max ? match : null;
  };
}

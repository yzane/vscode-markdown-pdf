import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import type { IncludeWarning } from '../../src/markdown-it-include';
import {
  buildFrontMatterReport,
  buildIncludeReport,
  buildSkippedItemsMessage,
  buildStoppedExportMessage,
  escapeNotificationText,
} from '../../src/notification-text';

const HOME = path.resolve('/home/someone');

function errors(count: number): IncludeWarning[] {
  return Array.from({ length: count }, (_, i) => ({ kind: 'error', message: `File '${i}.md' not found.` }));
}

function skipped(count: number): IncludeWarning[] {
  return Array.from({ length: count }, (_, i) => ({ kind: 'skipped', message: `'${i}.pdf' stays a link.` }));
}

describe('escapeNotificationText', () => {
  it('separates the two halves of every Markdown link', () => {
    assert.equal(
      escapeNotificationText('a [x](command:y) [z](https://example.invalid/)'),
      'a [x] (command:y) [z] (https://example.invalid/)',
    );
  });

  it('leaves other brackets as they are', () => {
    assert.equal(escapeNotificationText('C:\\out (1)'), 'C:\\out (1)');
  });
});

describe('buildIncludeReport', () => {
  it('reports nothing when there are no warnings', () => {
    assert.deepEqual(buildIncludeReport([], HOME), { toast: null, warnLines: [], infoLines: [] });
  });

  it('puts only the number of failed includes into the notification', () => {
    const report = buildIncludeReport([
      { kind: 'error', message: "File '[x](command:y).md' not found." },
      { kind: 'html', message: "':[x](command:y.md)' inside an HTML block was not expanded." },
      { kind: 'skipped', message: "'[x](command:y).pdf' is not a type of file." },
    ], HOME);
    assert.equal(report.toast, 'Some files could not be included (2).');
  });

  it('counts the changes to raw HTML in a sentence of their own', () => {
    const guarded: IncludeWarning = { kind: 'guarded', message: 'Removed [x](command:y).', hint: 'Use a code block.' };
    const changed = 'Some raw HTML was changed because this document includes other files (2).';
    const report = buildIncludeReport([guarded, guarded], HOME);
    assert.deepEqual(report, {
      toast: changed,
      warnLines: ['Include: Removed [x](command:y). Use a code block.'],
      infoLines: [],
    });
    assert.equal(
      buildIncludeReport([guarded, ...errors(3), guarded], HOME).toast,
      'Some files could not be included (3). ' + changed,
    );
  });

  it('writes notes to the log only', () => {
    const report = buildIncludeReport([{ kind: 'note', message: 'Removed.' }, ...skipped(1)], HOME);
    assert.deepEqual(report, {
      toast: null,
      warnLines: [],
      infoLines: ['Include: Removed.', "Include: '0.pdf' stays a link."],
    });
  });

  it('writes skipped links to the log only', () => {
    const report = buildIncludeReport([{ kind: 'skipped', message: "'a.pdf' stays a link." }], HOME);
    assert.deepEqual(report, { toast: null, warnLines: [], infoLines: ["Include: 'a.pdf' stays a link."] });
  });

  it('adds the path without the name of the home folder, and the hint', () => {
    const report = buildIncludeReport([
      { kind: 'error', message: 'Outside.', resolvedPath: path.join(HOME, 'docs', 'a.md'), hint: 'Allow it.' },
      { kind: 'html', message: 'Not expanded.', hint: 'Add blank lines.' },
    ], HOME);
    assert.deepEqual(report.warnLines, [
      `Include: Outside. (${path.join('~', 'docs', 'a.md')}) Allow it.`,
      'Include: Not expanded. Add blank lines.',
    ]);
  });

  it('keeps each warning on one line', () => {
    const report = buildIncludeReport([
      { kind: 'html', message: "':[a](\r\nInclude: b\n\u2028c\u2029d.md)' was not expanded." },
      { kind: 'error', message: 'Missing.', resolvedPath: '/a\nb.md' },
    ], HOME);
    assert.deepEqual(report.warnLines, ["Include: ':[a]( Include: b c d.md)' was not expanded.", 'Include: Missing. (/a b.md)']);
  });

  it('writes the same line once but counts every failure', () => {
    const report = buildIncludeReport([...errors(1), ...errors(1), ...skipped(1), ...skipped(1)], HOME);
    assert.equal(report.toast, 'Some files could not be included (2).');
    assert.equal(report.warnLines.length, 1);
    assert.equal(report.infoLines.length, 1);
  });

  it('limits each list to 100 lines and says how many are missing', () => {
    const report = buildIncludeReport([...errors(101), ...skipped(103)], HOME);
    assert.equal(report.toast, 'Some files could not be included (101).');
    assert.equal(report.warnLines.length, 101);
    assert.equal(report.warnLines[99], "Include: File '99.md' not found.");
    assert.equal(report.warnLines[100], 'Include: 1 more not shown.');
    assert.equal(report.infoLines.length, 101);
    assert.equal(report.infoLines[100], 'Include: 3 more not shown.');
  });

  it('does not add the extra line for exactly 100 entries', () => {
    assert.equal(buildIncludeReport(errors(100), HOME).warnLines.length, 100);
  });
});

describe('buildFrontMatterReport', () => {
  const REASON = 'Markdown PDF has no such setting.';

  it('reports nothing when there are no problems', () => {
    assert.deepEqual(buildFrontMatterReport([]), { toast: null, warnLines: [] });
  });

  it('counts the problems in the notification and explains each in the log', () => {
    const report = buildFrontMatterReport([
      { key: 'markdown-pdf.scale', reason: 'expected a number from 0.1 to 2.' },
      { key: 'markdown-pdf.executablePath', reason: 'it cannot be set in front matter.' },
    ]);
    assert.deepEqual(report, {
      toast: 'Some settings in the front matter were ignored (2).',
      warnLines: [
        "Front matter: 'markdown-pdf.scale' was ignored: expected a number from 0.1 to 2.",
        "Front matter: 'markdown-pdf.executablePath' was ignored: it cannot be set in front matter.",
      ],
    });
  });

  it('keeps each problem on one line', () => {
    const report = buildFrontMatterReport([{ key: 'markdown-pdf.a\r\nb\u2028c', reason: REASON }]);
    assert.deepEqual(report.warnLines, [`Front matter: 'markdown-pdf.a b c' was ignored: ${REASON}`]);
  });

  it('puts no text from the document into the notification', () => {
    const report = buildFrontMatterReport([{ key: 'markdown-pdf.[x](command:y)', reason: REASON }]);
    assert.equal(report.toast, 'Some settings in the front matter were ignored (1).');
  });

  it('writes a line for each problem, also when they are the same', () => {
    const problem = { key: 'markdown-pdf.math.katex.macros', reason: 'the value of each macro has to be text.' };
    assert.equal(buildFrontMatterReport([problem, problem]).warnLines.length, 2);
  });

  it('limits the log to 100 lines and says how many are missing', () => {
    const problems = Array.from({ length: 101 }, (_, i) => ({ key: `markdown-pdf.x${i}`, reason: REASON }));
    const report = buildFrontMatterReport(problems);
    assert.equal(report.toast, 'Some settings in the front matter were ignored (101).');
    assert.equal(report.warnLines.length, 101);
    assert.equal(report.warnLines[99], `Front matter: 'markdown-pdf.x99' was ignored: ${REASON}`);
    assert.equal(report.warnLines[100], 'Front matter: 1 more not shown.');
    assert.equal(buildFrontMatterReport(problems.slice(1)).warnLines.length, 100);
  });
});

const LETTERS = ['a.md', 'b.md', 'c.md', 'd.md', 'e.md', 'f.md'];

describe('buildSkippedItemsMessage', () => {
  it('names a single item', () => {
    assert.equal(
      buildSkippedItemsMessage(['note.txt']),
      'Skipped 1 selected item that is not a Markdown file or could not be opened: note.txt',
    );
  });

  it('names several items', () => {
    assert.equal(
      buildSkippedItemsMessage(['note.txt', 'images']),
      'Skipped 2 selected items that are not Markdown files or could not be opened: note.txt, images',
    );
  });

  it('names at most five items', () => {
    assert.equal(
      buildSkippedItemsMessage(LETTERS),
      'Skipped 6 selected items that are not Markdown files or could not be opened: a.md, b.md, c.md, d.md, e.md, …',
    );
    assert.ok(buildSkippedItemsMessage(LETTERS.slice(0, 5)).endsWith('d.md, e.md'));
  });

  it('does not let a name become a link', () => {
    assert.ok(!buildSkippedItemsMessage(['[x](command:foo)']).includes(']('));
  });
});

describe('buildStoppedExportMessage', () => {
  it('names the failed file and the remaining one', () => {
    assert.equal(
      buildStoppedExportMessage('bad.md', ['c.md']),
      'Export stopped because bad.md could not be exported. Not exported yet: c.md',
    );
  });

  it('names at most five remaining files', () => {
    assert.equal(
      buildStoppedExportMessage('bad.md', LETTERS),
      'Export stopped because bad.md could not be exported. Not exported yet: a.md, b.md, c.md, d.md, e.md, …',
    );
  });

  it('does not let a name become a link', () => {
    assert.ok(!buildStoppedExportMessage('[x](command:foo)', ['[y](command:bar)']).includes(']('));
  });
});

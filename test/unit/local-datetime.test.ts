import { describe, it, before, after } from 'node:test';
import assert from 'assert';
import { replaceLocalDateTimes } from '../../src/local-datetime';

// 2026-01-05 01:05:07 in Japan, still 2026-01-04 in UTC
const NOW = new Date('2026-01-04T16:05:07Z');

function assertReplaced(cases: ReadonlyArray<readonly [string, string]>): void {
  for (const [input, expected] of cases) {
    assert.strictEqual(replaceLocalDateTimes(input, NOW), expected, 'input: ' + input);
  }
}

function assertUnchanged(inputs: readonly string[]): void {
  assertReplaced(inputs.map((input) => [input, input] as const));
}

describe('replaceLocalDateTimes', function () {
  let originalTz: string;

  before(function () {
    // Deleting TZ does not bring the system time zone back, so remember its name.
    originalTz = process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    process.env.TZ = 'Asia/Tokyo';
  });

  after(function () {
    process.env.TZ = originalTz;
  });

  it('should use the default format when no format is given', function () {
    assertReplaced([
      ['%%LOCAL-DATE%%', '2026-01-05'],
      ['%%LOCAL-DATE:%%', '2026-01-05'],
      ['%%LOCAL-DATE: %%', '2026-01-05'],
      ['%%LOCAL-TIME%%', '01:05:07'],
      ['%%LOCAL-TIME:%%', '01:05:07'],
      ['%%LOCAL-TIME: %%', '01:05:07'],
      ['%%LOCAL-DATETIME%%', '2026-01-05 01:05:07'],
    ]);
  });

  it('should apply a date format', function () {
    assertReplaced([
      ['%%LOCAL-DATE:DD/MM/YYYY%%', '05/01/2026'],
      ['%%LOCAL-DATE:dd/mm/yyyy%%', '05/01/2026'],
      ['%%LOCAL-DATE:D.M.YYYY%%', '5.1.2026'],
      ['%%LOCAL-DATE:YYYY年M月D日%%', '2026年1月5日'],
      ['%%LOCAL-DATE:YYYYMMDD%%', '20260105'],
    ]);
  });

  it('should keep words and unsupported tokens in a date format', function () {
    assertReplaced([
      ['%%LOCAL-DATE:D de M de YYYY%%', '5 de 1 de 2026'],
      ['%%LOCAL-DATE:D décembre%%', '5 décembre'],
      ['%%LOCAL-DATE:D&nbsp;M%%', '5&nbsp;1'],
      ['%%LOCAL-DATE:D MMM YY%%', '5 MMM YY'],
      ['%%LOCAL-DATE:YYYYY%%', 'YYYYY'],
      ['%%LOCAL-DATE:DD/MM/YYYY hh:mm%%', '05/01/2026 hh:01'],
    ]);
  });

  it('should apply a time format', function () {
    assertReplaced([
      ['%%LOCAL-TIME:hh:mm%%', '01:05'],
      ['%%LOCAL-TIME:HH:MM%%', '01:05'],
      ['%%LOCAL-TIME:h:m:s%%', '1:5:7'],
      ['%%LOCAL-TIME:h時m分%%', '1時5分'],
      ['%%LOCAL-TIME:hhmmss%%', '010507'],
      ['%%LOCAL-TIME:hh:mm Uhr%%', '01:05 Uhr'],
      ['%%LOCAL-TIME:hh h mm%%', '01 1 05'],
      ['%%LOCAL-TIME:hhmmssJST%%', 'hhmmssJST'],
      ['%%LOCAL-TIME:hh%%h%%LOCAL-TIME:mm%%', '01h05'],
    ]);
  });

  it('should replace every placeholder in a template', function () {
    assertReplaced([
      ['%%LOCAL-DATE:DD/MM/YYYY%% %%LOCAL-TIME:hh:mm%%', '05/01/2026 01:05'],
      ['<i>%%LOCAL-DATE%%</i> %%LOCAL-DATE:D%%/%%LOCAL-DATE:M%%', '<i>2026-01-05</i> 5/1'],
      ['<b>%%LOCAL-DATE:DD</b> <i>%%LOCAL-DATE%%</i>', '<b>%%LOCAL-DATE:DD</b> <i>2026-01-05</i>'],
    ]);
  });

  it('should leave text that is not a placeholder unchanged', function () {
    assertUnchanged([
      '%%LOCAL-DATETIME:DD/MM/YYYY hh:mm%%',
      '%%LOCAL-DATE:<span style="width:10mm">DD</span>%%',
      '%%LOCAL-DATE:50%-YYYY%%',
      '%%local-date%%',
      '%%LOCAL-DATE',
      '',
    ]);
  });

  it('should follow the time zone of the machine', function () {
    process.env.TZ = 'America/Los_Angeles';
    try {
      assertReplaced([['%%LOCAL-DATETIME%%', '2026-01-04 08:05:07']]);
    } finally {
      process.env.TZ = 'Asia/Tokyo';
    }
  });
});

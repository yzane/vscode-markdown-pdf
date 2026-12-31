import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseFrontMatter } from '../../src/front-matter';
import {
  EXCLUDED_SETTING_NAMES,
  FRONT_MATTER_SETTING_NAMES,
  readFrontMatterSettings,
  type FrontMatterOptions,
  type FrontMatterSettings,
} from '../../src/front-matter-settings';
import type { SanitizeMode } from '../../src/html-sanitizer';

const PROPERTIES: Record<string, { type: unknown; enum?: string[] }> =
  require('../../package.json').contributes.configuration.properties;

const DEFAULT_OPTIONS: FrontMatterOptions = {
  sanitizeMode: 'gfm',
  highlightStyles: PROPERTIES['markdown-pdf.highlightStyle'].enum ?? [],
};

const BOOLEAN = 'expected true or false.';
const TEXT = 'expected text.';
const MARKER = 'expected text that is not empty.';
const MARGIN = 'expected a length such as 10mm, 1cm, 0.5in or 20px.';
const DIMENSION = 'expected a length greater than 0, such as 210mm, 21cm, 8.5in or 800px.';
const PAIR = 'set both width and height.';
const FORMAT = 'expected one of Letter, Legal, Tabloid, Ledger, A0, A1, A2, A3, A4, A5, A6.';
const ORIENTATION = 'expected portrait or landscape.';
const HIGHLIGHT_STYLE = 'expected the file name of a highlight.js style, such as github.css.';
const SCALE = 'expected a number from 0.1 to 2.';
const QUALITY = 'expected a whole number from 0 to 100.';
const CLIP_POSITION = 'expected a number that is 0 or more.';
const CLIP_SIZE = 'expected a number that is 1 or more.';
const PAGE_RANGES = 'expected page numbers such as 1-5, 8, 11-.';
const STYLES = 'expected a list of http:// or https:// URLs, or paths that end with .css. Network shares cannot be used.';
const MACROS = 'expected macro names with text values.';
const MACRO = 'the value of each macro has to be text.';
const STYLES_CONDITION = 'it works in front matter only when markdown-pdf.sanitize is "gfm-allow-style" or "none".';
const OFF_ONLY = 'front matter can only turn it off.';
const EXCLUDED = 'it cannot be set in front matter.';
const UNKNOWN = 'Markdown PDF has no such setting.';
const NOT_NESTED = 'expected nested keys.';
const DIRECT = 'write it under "markdown-pdf:", without the prefix.';

/** Reads the settings of a document with this front matter. */
function read(yaml: string, options: Partial<FrontMatterOptions> = {}): FrontMatterSettings {
  return readFrontMatterSettings(parseFrontMatter(`---\n${yaml}\n---\nbody\n`).data, { ...DEFAULT_OPTIONS, ...options });
}

/** Puts the lines under the "markdown-pdf" key. */
function under(yaml: string): string {
  return 'markdown-pdf:\n' + yaml.replace(/^/gm, '  ');
}

function assertSettings(actual: FrontMatterSettings, values: Record<string, unknown>, problems: readonly (readonly [string, string])[] = []): void {
  assert.deepEqual(Object.fromEntries(actual.values), values);
  assert.deepEqual(actual.problems, problems.map(([key, reason]) => ({ key, reason })));
}

describe('names of the settings', () => {
  it('sorts every setting of package.json into one of the two lists', () => {
    const names = [...FRONT_MATTER_SETTING_NAMES, ...EXCLUDED_SETTING_NAMES];
    assert.equal(FRONT_MATTER_SETTING_NAMES.length, 34);
    assert.equal(EXCLUDED_SETTING_NAMES.length, 12);
    assert.equal(new Set(names).size, names.length);
    assert.deepEqual(names.map((name) => 'markdown-pdf.' + name).sort(), Object.keys(PROPERTIES).sort());
  });

  for (const name of ['format', 'orientation']) {
    it(`accepts the choices of package.json for ${name}`, () => {
      const choices = PROPERTIES['markdown-pdf.' + name].enum ?? [];
      assert.ok(choices.length > 0);
      for (const choice of choices) {
        assert.equal(read(under(`${name}: ${choice}`)).values.get(name), choice);
      }
      const { reason } = read(under(`${name}: x`)).problems[0];
      const listed = reason.replace(/^expected (?:one of )?|\.$/g, '').split(/, | or /);
      assert.deepEqual(listed, choices);
    });
  }
});

describe('accepted values', () => {
  const CASES: readonly (readonly [string, Record<string, unknown>])[] = [
    ['orientation: Landscape', { orientation: 'landscape' }],
    ['format: a5', { format: 'A5', width: '', height: '' }],
    ['margin: {top: 2cm, left: 0}', { 'margin.top': '2cm', 'margin.left': '0' }],
    ['margin.top: 2cm', { 'margin.top': '2cm' }],
    ['margin.top: 1cm\nmargin: {top: 3cm}', { 'margin.top': '3cm' }],
    ['margin: {top: 3cm}\nmargin.top: 1cm', { 'margin.top': '1cm' }],
    ['margin.top: "10cm "', { 'margin.top': '10cm' }],
    ['margin.top: 5', { 'margin.top': '5' }],
    ['margin.top: ""', { 'margin.top': '' }],
    ['margin.top: 10 MM', { 'margin.top': '10 MM' }],
    ['width: .5in\nheight: .5in', { width: '.5in', height: '.5in' }],
    ['pageRanges: 3', { pageRanges: '3' }],
    ['pageRanges: "1-5, 8, 11-"', { pageRanges: '1-5, 8, 11-' }],
    ['pageRanges: -2', { pageRanges: '-2' }],
    ['pageRanges: 4-4', { pageRanges: '4-4' }],
    ['pageRanges: ""', { pageRanges: '' }],
    ['scale: 0.1', { scale: 0.1 }],
    ['scale: 2', { scale: 2 }],
    ['quality: 0', { quality: 0 }],
    ['quality: 100', { quality: 100 }],
    ['clip: {x: 0, width: 1}', { 'clip.x': 0, 'clip.width': 1 }],
    ['clip: {y: 1.5, height: 20}', { 'clip.y': 1.5, 'clip.height': 20 }],
    ['clip.x: ""\nclip.height: ""', { 'clip.x': '', 'clip.height': '' }],
    ['headerTemplate: ""', { headerTemplate: '' }],
    ['footerTemplate: ""', { footerTemplate: '' }],
    ['highlightStyle: ""', { highlightStyle: '' }],
    ['highlightStyle: base16/3024.css', { highlightStyle: 'base16/3024.css' }],
    ['plantumlOpenMarker: "#"\nplantumlCloseMarker: "%%"', { plantumlOpenMarker: '#', plantumlCloseMarker: '%%' }],
    ['math: {enabled: false, katex: {macros: {"\\\\R": "r"}}}', { 'math.enabled': false, 'math.katex.macros': { '\\R': 'r' } }],
    ['math.katex: {macros: {a: b}}', { 'math.katex.macros': { a: 'b' } }],
  ];

  for (const [yaml, values] of CASES) {
    it(JSON.stringify(yaml), () => assertSettings(read(under(yaml)), values));
  }

  const BOOLEANS = [
    'stylesInline', 'includeDefaultStyles', 'highlight', 'breaks', 'emoji',
    'displayHeaderFooter', 'printBackground', 'omitBackground', 'math.enabled',
  ];
  for (const name of BOOLEANS) {
    it(`${name}: true and false`, () => {
      assertSettings(read(under(`${name}: true`)), { [name]: true });
      assertSettings(read(under(`${name}: false`)), { [name]: false });
    });
  }

  it('keeps the HTML of the templates as written', () => {
    assertSettings(
      read(under('headerTemplate: "<script>1</script>"\nfooterTemplate: >-\n  <div style="font-size: 9px">\n  %%ISO-DATE%%</div>')),
      { headerTemplate: '<script>1</script>', footerTemplate: '<div style="font-size: 9px"> %%ISO-DATE%%</div>' },
    );
  });
});

describe('rejected values', () => {
  const CASES: readonly (readonly [string, string, string])[] = [
    ['format: html', 'format', FORMAT],
    ['format: ""', 'format', FORMAT],
    ['format: 5', 'format', FORMAT],
    ['orientation: ""', 'orientation', ORIENTATION],
    ['scale: 3', 'scale', SCALE],
    ['scale: 0.09', 'scale', SCALE],
    ['scale: "1"', 'scale', SCALE],
    ['scale: ""', 'scale', SCALE],
    ['scale: .nan', 'scale', SCALE],
    ['clip.x: .inf', 'clip.x', CLIP_POSITION],
    ['clip.x: -1', 'clip.x', CLIP_POSITION],
    ['clip.y: "1"', 'clip.y', CLIP_POSITION],
    ['clip.width: 0', 'clip.width', CLIP_SIZE],
    ['clip.height: 0.5', 'clip.height', CLIP_SIZE],
    ['width: 0', 'width', DIMENSION],
    ['height: 0cm', 'height', DIMENSION],
    ['quality: 1.5', 'quality', QUALITY],
    ['quality: 101', 'quality', QUALITY],
    ['quality: -1', 'quality', QUALITY],
    ['margin.top: -1cm', 'margin.top', MARGIN],
    ['margin.top: 1em', 'margin.top', MARGIN],
    ['margin.top: [1cm]', 'margin.top', MARGIN],
    ['margin.top: .inf', 'margin.top', MARGIN],
    [`margin.top: ${'9'.repeat(400)}mm`, 'margin.top', MARGIN],
    [`width: ${'9'.repeat(400)}mm`, 'width', DIMENSION],
    ['margin: 2cm', 'margin', NOT_NESTED],
    ['math: true', 'math', NOT_NESTED],
    ['math: {katex: [a]}', 'math.katex', NOT_NESTED],
    ['pageRanges: 5-1', 'pageRanges', PAGE_RANGES],
    ['pageRanges: 0', 'pageRanges', PAGE_RANGES],
    ['pageRanges: 0-3', 'pageRanges', PAGE_RANGES],
    ['pageRanges: x', 'pageRanges', PAGE_RANGES],
    ['pageRanges: "-"', 'pageRanges', PAGE_RANGES],
    ['pageRanges: 1.5', 'pageRanges', PAGE_RANGES],
    ['pageRanges: "1,,2"', 'pageRanges', PAGE_RANGES],
    ['pageRanges: [3]', 'pageRanges', PAGE_RANGES],
    ['pageRanges: {toString: x}', 'pageRanges', PAGE_RANGES],
    ['pageRanges: "1234567890"', 'pageRanges', PAGE_RANGES],
    ['pageRanges: "99999999999999999999"', 'pageRanges', PAGE_RANGES],
    ['pageRanges: 2026-01-02', 'pageRanges', PAGE_RANGES],
    ['breaks: yes', 'breaks', BOOLEAN],
    ['printBackground: "true"', 'printBackground', BOOLEAN],
    ['embedImages: 0', 'embedImages', BOOLEAN],
    ['headerTemplate: 5', 'headerTemplate', TEXT],
    ['plantumlOpenMarker: ""', 'plantumlOpenMarker', MARKER],
    ['plantumlCloseMarker: 5', 'plantumlCloseMarker', MARKER],
    ['highlightStyle: GitHub.css', 'highlightStyle', HIGHLIGHT_STYLE],
    ['highlightStyle: ../../x.css', 'highlightStyle', HIGHLIGHT_STYLE],
    ['highlightStyle: base16/../github.css', 'highlightStyle', HIGHLIGHT_STYLE],
    ['highlightStyle: github-gist.css', 'highlightStyle', HIGHLIGHT_STYLE],
    ['math.katex.macros: x', 'math.katex.macros', MACROS],
    ['math.katex.macros: [a]', 'math.katex.macros', MACROS],
    ['margn: 1', 'margn', UNKNOWN],
    ['debug: true', 'debug', UNKNOWN],
    ['margin: {middle: 1cm}', 'margin.middle', UNKNOWN],
    ['constructor: 1', 'constructor', UNKNOWN],
    ['format.x: 1', 'format.x', UNKNOWN],
  ];

  for (const [yaml, name, reason] of CASES) {
    it(yaml, () => assertSettings(read(under(yaml)), {}, [['markdown-pdf.' + name, reason]]));
  }

  for (const name of EXCLUDED_SETTING_NAMES) {
    it(`${name} cannot be set`, () => {
      assertSettings(read(under(`${name}: true`)), {}, [['markdown-pdf.' + name, EXCLUDED]]);
    });
  }

  it('finds excluded settings that are written as nested keys', () => {
    assertSettings(
      read(under('chromium: {autoDownload: false}\nmarkdown-it-include: {additionalFolders: [/]}'), { sanitizeMode: 'none' }),
      {},
      [['markdown-pdf.chromium.autoDownload', EXCLUDED], ['markdown-pdf.markdown-it-include.additionalFolders', EXCLUDED]],
    );
  });

  it('keeps the other settings and reports the problems in the order of the document', () => {
    assertSettings(read(under('scale: 3\nquality: 50\nmargin: {top: x, left: 1cm}')), { quality: 50, 'margin.left': '1cm' }, [
      ['markdown-pdf.scale', SCALE],
      ['markdown-pdf.margin.top', MARGIN],
    ]);
  });

  it('shortens long unknown keys', () => {
    const [{ key }] = read(under('x'.repeat(300) + ': 1')).problems;
    assert.equal(key, ('markdown-pdf.' + 'x'.repeat(300)).slice(0, 200) + '...');
  });
});

describe('the markdown-pdf key itself', () => {
  for (const yaml of ['markdown-pdf: A5', 'markdown-pdf: [a]']) {
    it(`reports ${yaml}`, () => assertSettings(read(yaml), {}, [['markdown-pdf', NOT_NESTED]]));
  }

  for (const yaml of ['title: a', 'markdown-pdf:', 'markdown-pdf:\n  # format: A5', under('margin:'), under('scale: null\ntype:')]) {
    it(`has nothing to report for ${JSON.stringify(yaml)}`, () => assertSettings(read(yaml), {}));
  }

  it('reports full setting names at the top level, also those of the direct keys', () => {
    assertSettings(read('markdown-pdf.format: A5\nmarkdown-pdf.breaks: true'), {}, [
      ['markdown-pdf.format', DIRECT],
      ['markdown-pdf.breaks', DIRECT],
    ]);
  });
});

describe('paper size', () => {
  const WIDTH_PAIR = ['markdown-pdf.width', PAIR] as const;
  const CASES: readonly (readonly [string, Record<string, unknown>, readonly (readonly [string, string])[]])[] = [
    ['format: A5', { format: 'A5', width: '', height: '' }, []],
    ['width: 10cm\nheight: 20cm\nformat: A5', { format: 'A5', width: '10cm', height: '20cm' }, []],
    ['width: 10cm', {}, [WIDTH_PAIR]],
    ['height: 10cm', {}, [['markdown-pdf.height', PAIR]]],
    ['width: 10cm\nformat: A5', { format: 'A5', width: '', height: '' }, [WIDTH_PAIR]],
    ['width: ""', { width: '', height: '' }, []],
    ['width: 10cm\nheight: ""', { width: '', height: '' }, [WIDTH_PAIR]],
    ['width: 0\nheight: 0cm', {}, [['markdown-pdf.width', DIMENSION], ['markdown-pdf.height', DIMENSION]]],
    ['margin.top: 1cm', { 'margin.top': '1cm' }, []],
  ];

  for (const [yaml, values, problems] of CASES) {
    it(JSON.stringify(yaml), () => assertSettings(read(under(yaml)), values, problems));
  }
});

describe('keys written directly', () => {
  it('reads the six keys', () => {
    assertSettings(
      read('breaks: true\nemoji: false\nplantumlOpenMarker: "@a"\nplantumlCloseMarker: "@b"\nmath: {enabled: false, katex: {macros: {"\\\\R": "r"}}}'),
      {
        breaks: true,
        emoji: false,
        plantumlOpenMarker: '@a',
        plantumlCloseMarker: '@b',
        'math.enabled': false,
        'math.katex.macros': { '\\R': 'r' },
      },
    );
  });

  const IGNORED = [
    'emoji: 🐱', 'type: tech', 'format: html', 'width: 800', 'breaks: null', 'plantumlOpenMarker: ""',
    'math: x', 'math: {enabled: "true", katex: 5}', 'math: {katex: {macros: {a: 5}}}', 'math.enabled: false',
  ];
  for (const yaml of IGNORED) {
    it(`ignores ${yaml} without a report`, () => assertSettings(read(yaml), {}));
  }

  it('gives way to the same key under markdown-pdf', () => {
    assertSettings(read('breaks: true\n' + under('breaks: false')), { breaks: false });
  });

  it('is used when the key under markdown-pdf has no value or a wrong one', () => {
    assertSettings(read('breaks: true\nmarkdown-pdf: {breaks: null}'), { breaks: true });
    assertSettings(read('breaks: true\nmarkdown-pdf: {breaks: x}'), { breaks: true }, [['markdown-pdf.breaks', BOOLEAN]]);
  });

  it('adds up the macros and prefers those under markdown-pdf', () => {
    assertSettings(
      read('math: {katex: {macros: {a: direct, b: direct, c: 5}}}\n' + under('math: {katex: {macros: {b: nested, d: nested, e: 5, f: }}}')),
      { 'math.katex.macros': { a: 'direct', b: 'nested', d: 'nested' } },
      [['markdown-pdf.math.katex.macros', MACRO]],
    );
  });

  it('gives the macros as a plain object', () => {
    const macros = read('math: {katex: {macros: {__proto__: a}}}').values.get('math.katex.macros');
    assert.equal(Object.getPrototypeOf(macros), Object.prototype);
    assert.deepEqual(Object.entries(macros as object), [['__proto__', 'a']]);
  });
});

describe('settings with a condition', () => {
  const RELAXED: readonly SanitizeMode[] = ['gfm-allow-style', 'none'];

  for (const sanitizeMode of ['gfm', 'unknown' as SanitizeMode]) {
    it(`does not take stylesheets from the document when sanitize is ${sanitizeMode}`, () => {
      assertSettings(read(under('styles: [a.css]\nstylesRelativePathFile: true'), { sanitizeMode: sanitizeMode as SanitizeMode }), {}, [
        ['markdown-pdf.styles', STYLES_CONDITION],
        ['markdown-pdf.stylesRelativePathFile', STYLES_CONDITION],
      ]);
    });
  }

  for (const sanitizeMode of RELAXED) {
    it(`takes stylesheets when sanitize is ${sanitizeMode}`, () => {
      assertSettings(
        read(under('styles: [a.css]\nstylesRelativePathFile: true'), { sanitizeMode }),
        { styles: ['a.css'], stylesRelativePathFile: true },
      );
    });
  }

  const ACCEPTED: readonly (readonly string[])[] = [
    ['https://x/y'], ['http://x/y'], ['css/a.CSS', 'C:\\a.css', 'C:/a.css', '~/a.css', '/a.css', '/C:/a.css'], [],
  ];
  for (const styles of ACCEPTED) {
    it(`accepts the styles ${JSON.stringify(styles)}`, () => {
      assertSettings(read(under('styles: ' + JSON.stringify(styles)), { sanitizeMode: 'none' }), { styles });
    });
  }

  const REJECTED: readonly unknown[] = [
    ['a.txt'], ['a.css', 5], 'a.css', ['\\\\h\\s\\a.css'], ['//h/a.css'], ['/\\h/a.css'], ['file:///a.css'],
    ['data:text/css,a.css'], ['http://'], ['C:a.css'],
    // utils.readFile() removes "file:///" and then "file://", which would leave //h/s/a.css.
    ['/file:////h/s/a.css'],
    // new URL() skips these characters, so the checks and the browser would see different text.
    [' data:text/css,a.css'], ['da\nta:text/css,a.css'], ['/\t/h/a.css'], [' https://x/y'], ['https://x/y '], ['https://x/\ty'], [' a.css'],
  ];
  for (const styles of REJECTED) {
    it(`rejects the styles ${JSON.stringify(styles)}`, () => {
      assertSettings(read(under('styles: ' + JSON.stringify(styles)), { sanitizeMode: 'none' }), {}, [['markdown-pdf.styles', STYLES]]);
    });
  }

  for (const name of ['markdown-it-include.enable', 'embedImages']) {
    it(`only turns ${name} off`, () => {
      assertSettings(read(under(`${name}: false`)), { [name]: false });
      assertSettings(read(under(`${name}: true`)), {}, [['markdown-pdf.' + name, OFF_ONLY]]);
    });
  }
});

describe('unusual documents', () => {
  it('reads CRLF line breaks', () => {
    const { data } = parseFrontMatter('---\r\nmarkdown-pdf:\r\n  margin:\r\n    top: 2cm\r\n---\r\nbody');
    assertSettings(readFrontMatterSettings(data, DEFAULT_OPTIONS), { 'margin.top': '2cm' });
  });

  it('does not read settings from a prototype', () => {
    assertSettings(read('__proto__: {breaks: true}'), {});
    assertSettings(read(under('__proto__: {breaks: true}')), {}, [['markdown-pdf.__proto__', UNKNOWN]]);
  });

  it('ends for YAML that contains itself', () => {
    assertSettings(read('markdown-pdf: &a {margin: *a}'), {}, [['markdown-pdf.margin.margin', UNKNOWN]]);
    assertSettings(read('markdown-pdf: &a {"": *a}'), {}, [['markdown-pdf.', UNKNOWN]]);
  });

  it('does not expand aliases that repeat each other', () => {
    const levels = Array.from({ length: 30 }, (_, i) => `l${i + 1}: &l${i + 1} {a: *l${i}, b: *l${i}}`);
    const uses = under('margin: *l30\nunknown: *l30\nstyles: *l30\nmath: {katex: {macros: *l30}}');
    const start = performance.now();
    const { values, problems } = read(['l0: &l0 {a: x}', ...levels, uses].join('\n'), { sanitizeMode: 'none' });
    assert.ok(performance.now() - start < 1000);
    assert.equal(values.size, 0);
    assert.deepEqual(problems.map(({ reason }) => reason), [UNKNOWN, UNKNOWN, UNKNOWN, STYLES, MACRO, MACRO]);
  });

  it('reads any number of wrong macros', () => {
    const macros = Object.fromEntries(Array.from({ length: 300_000 }, (_, i) => ['m' + i, i]));
    const { problems } = readFrontMatterSettings({ 'markdown-pdf': { 'math.katex.macros': macros } }, DEFAULT_OPTIONS);
    assert.equal(problems.length, 300_000);
  });

  it('does not change the data', () => {
    const { data } = parseFrontMatter(
      '---\nbreaks: true\nmath: {katex: {macros: {a: b, c: 5}}}\n' +
      under('format: a5\nwidth: 10cm\nstyles: [a.css]\nmath: {katex: {macros: {a: d}}}') + '\n---\n',
    );
    const before = structuredClone(data);
    readFrontMatterSettings(data, { ...DEFAULT_OPTIONS, sanitizeMode: 'none' });
    assert.deepEqual(data, before);
  });
});

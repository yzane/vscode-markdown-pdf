import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import MarkdownIt from 'markdown-it';
import markdownItContainer from 'markdown-it-container';
import type { IncludeReader } from '../../src/include-access';
import { markdownItCheckbox } from '../../src/markdown-it-checkbox';
import { installFootnotes } from '../../src/markdown-it-footnotes';
import { markdownItInclude } from '../../src/markdown-it-include';
import { mathBracketsPlugin } from '../../src/markdown-it-math-brackets';
import { markdownItNamedHeaders } from '../../src/markdown-it-named-headers';
import { installPlantuml } from '../../src/markdown-it-plantuml-markers';
import { installSanitizeRules } from '../../src/markdown-it-sanitize';
import type { SanitizeMode } from '../../src/utils';

interface RenderOptions {
  files?: Record<string, string>;
  sanitize?: SanitizeMode;
  include?: boolean;
  plantuml?: boolean;
  mathBrackets?: boolean;
}

function fakeReader(files: Record<string, string>): IncludeReader {
  const texts = new Map(Object.entries(files));
  return {
    rootContext: { dir: '', chain: ['main.md'] },
    read(target, context) {
      const text = texts.get(target);
      if (text === undefined) {
        return { ok: false, message: `File '${target}' not found.`, resolvedPath: target };
      }
      return { ok: true, text, context: { dir: '', chain: [...context.chain, target] } };
    },
  };
}

function createMd(options: RenderOptions = {}): MarkdownIt {
  const md = new MarkdownIt({ html: true });
  installSanitizeRules(md, options.sanitize ?? 'gfm', { removedElements: [], strippedAttributes: [] });
  md.use(markdownItCheckbox);
  md.use(markdownItNamedHeaders);
  md.use(markdownItContainer, '', { validate: () => true });
  if (options.mathBrackets) {
    md.use(mathBracketsPlugin);
  }
  if (options.include === false) {
    installFootnotes(md, { getFileChain: () => ['main.md'] });
    return md;
  }
  const include = markdownItInclude(md, { reader: fakeReader(options.files ?? {}), onWarning: () => {} });
  installFootnotes(md, { getFileChain: include.getFileChain });
  if (options.plantuml) {
    const markers = { openMarker: '@startuml', closeMarker: '@enduml', server: 'https://example.invalid/plantuml' };
    installPlantuml(md, {
      document: markers,
      included: markers,
      isInsideInclude: include.isInsideInclude,
      withoutIncludes: include.withoutIncludes,
    });
  }
  return md;
}

function render(source: string, options: RenderOptions = {}): string {
  return createMd(options).render(source);
}

/** The numbers of the references, in the order they appear. The back links are not counted. */
function refs(html: string): number[] {
  return [...html.matchAll(/<sup class="footnote-ref"><a href="#fn(\d+)"/g)].map((match) => Number(match[1]));
}

/** The text of each note, without the back links. */
function notes(html: string): string[] {
  return [...html.matchAll(/<li id="fn\d+" class="footnote-item">([\s\S]*?)<\/li>/g)].map(([, body]) =>
    body
      .replace(/ ?<a [^>]*class="footnote-backref">[^<]*<\/a>/g, '')
      .replace(/<[^>]*>/g, '')
      .trim());
}

describe('footnotes', () => {
  it('renders numbered references and the list of notes', () => {
    const html = render('A[^1] B[^note] A[^1]\n\n[^1]: First.\n\n[^note]: One\n\n    Two\n');
    assert.equal(html, [
      '<p>A<sup class="footnote-ref"><a href="#fn1" id="fnref1">[1]</a></sup> B<sup class="footnote-ref"><a href="#fn2" id="fnref2">[2]</a></sup> A<sup class="footnote-ref"><a href="#fn1" id="fnref1:1">[1]</a></sup></p>',
      '<hr class="footnotes-sep">',
      '<section class="footnotes">',
      '<ol class="footnotes-list">',
      '<li id="fn1" class="footnote-item"><p>First. <a href="#fnref1" class="footnote-backref">\u21a9\uFE0E</a> <a href="#fnref1:1" class="footnote-backref">\u21a9\uFE0E</a></p>',
      '</li>',
      '<li id="fn2" class="footnote-item"><p>One</p>',
      '<p>Two <a href="#fnref2" class="footnote-backref">\u21a9\uFE0E</a></p>',
      '</li>',
      '</ol>',
      '</section>',
      '',
    ].join('\n'));
  });

  it('leaves a reference without a definition as written', () => {
    assert.equal(render('A[^zz]'), '<p>A[^zz]</p>\n');
  });

  it('leaves out a definition that nothing refers to', () => {
    assert.equal(render('A\n\n[^q]: never'), '<p>A</p>\n');
  });

  it('does not take names of Object.prototype for definitions', () => {
    const html = render('A[^constructor] B[^toString]\n\n[^toString]: t');
    assert.deepEqual(refs(html), [1]);
    assert.deepEqual(notes(html), ['t']);
    assert.ok(html.includes('[^constructor]'), html);
  });

  it('does not accept a label with a space', () => {
    const html = render('A[^x y] B[^1]\n\n[^1]: one');
    assert.ok(html.includes('[^x y]'), html);
    assert.deepEqual(refs(html), [1]);
  });

  it('leaves escaped references and code as written', () => {
    const html = render('\\[^1] `[^1]` A[^1]\n\n[^1]: one');
    assert.deepEqual(refs(html), [1]);
    assert.ok(html.includes('[^1] <code>[^1]</code>'), html);
  });

  const CASES: Record<string, [string, number[], string[]]> = {
    'references next to each other': ['A[^1][^2]\n\n[^1]: one\n[^2]: two', [1, 2], ['one', 'two']],
    'a definition written twice': ['A[^1]\n\n[^1]: one\n\n[^1]: two', [1], ['one']],
    'a note that refers to a note': ['A[^1]\n\n[^1]: see[^2]\n\n[^2]: two', [1, 2], ['see[2]', 'two']],
    'definitions before the text': [
      '[^a]: see[^b]\n\nText[^c] and[^a].\n\n[^b]: B\n\n[^c]: C', [1, 2, 3], ['C', 'see[3]', 'B'],
    ],
    'references inside definitions that are not used': [
      'A[^1]\n\n[^1]: one\n\n[^1]: dup[^2]\n\n[^q]: see[^2]\n\n[^2]: two', [1], ['one'],
    ],
    'a reference in the text of an image': ['![a[^1]](x.png) B[^2]\n\n[^1]: one\n\n[^2]: two', [1], ['two']],
  };

  for (const [name, [source, expectedRefs, expectedNotes]] of Object.entries(CASES)) {
    it(`numbers ${name}`, () => {
      const html = render(source);
      assert.deepEqual(refs(html), expectedRefs, html);
      assert.deepEqual(notes(html), expectedNotes, html);
    });
  }

  it('gives one note to labels that differ only in case', () => {
    const html = render('A[^Note] B[^NOTE]\n\n[^note]: n\n\n[^Note]: second');
    assert.deepEqual(refs(html), [1, 1], html);
    assert.deepEqual(notes(html), ['n'], html);
  });

  it('prints a reference without a definition in the case it was written', () => {
    assert.equal(render('A[^Zz]\n\n[^a]: a'), '<p>A[^Zz]</p>\n');
  });

  for (const mathBrackets of [false, true]) {
    it(`prints an escaped definition line as text, math brackets ${mathBrackets ? 'on' : 'off'}`, () => {
      const html = render('\\[^abc]: any other letter\n\nA[^abc]\n\n\\[\nx\n\\]', { mathBrackets });
      assert.ok(html.startsWith('<p>[^abc]: any other letter</p>\n<p>A[^abc]</p>\n'), html);
      assert.ok(!html.includes('class="footnotes"'), html);
    });
  }

  it('keeps the text after display math at the start of a note', () => {
    const html = render('A[^1]\n\n[^1]: \\[x\\] where x is the value.', { mathBrackets: true });
    assert.ok(notes(html)[0]?.includes('where x is the value.'), html);
  });

  it('reads a reference in a task item', () => {
    const html = render('- [ ] task[^1]\n\n[^1]: one');
    assert.ok(html.includes('type="checkbox"'), html);
    assert.deepEqual(refs(html), [1]);
    assert.deepEqual(notes(html), ['one']);
  });

  it('does not read ^[...] as a footnote', () => {
    assert.equal(render('10^[3]\n\n[^1]: one'), '<p>10^[3]</p>\n');
  });

  it('keeps the reference out of the heading ID', () => {
    const html = render('# Title[^1]\n\n[^1]: one');
    assert.ok(html.includes('<h1 id="title">'), html);
    assert.deepEqual(refs(html), [1]);
  });

  it('reads a definition inside a note', () => {
    const html = render('A[^1] B[^2]\n\n[^1]: one\n\n    [^2]: two\n\n    after');
    const [first, second] = notes(html);
    assert.deepEqual(refs(html), [1, 2]);
    assert.ok(first.includes('one') && first.includes('after') && !first.includes('two'), first);
    assert.equal(second, 'two');
  });

  it('keeps a reference in a diagram caption as text', () => {
    const html = render('@startuml [^1]\nA -> B\n@enduml\n\nC[^1]\n\n[^1]: one', { plantuml: true });
    assert.deepEqual(refs(html), [1]);
    assert.ok(html.includes('alt="[^1]"'), html);
  });

  it('keeps a diagram caption as text when md is used again', () => {
    const md = createMd({ plantuml: true });
    const source = '@startuml [^1]\nA -> B\n@enduml\n\n[^1]: one';
    for (const html of [md.render(source), md.render(source)]) {
      assert.ok(html.includes('alt="[^1]"'), html);
    }
  });

  it('gives the same result when md is used again', () => {
    const md = createMd();
    const source = 'A[^1]\n\n[^1]: one';
    const first = md.render(source);
    assert.equal(md.render(source), first);
    assert.deepEqual(refs(first), [1]);
  });
});

describe('footnotes and sanitize', () => {
  const SOURCE = 'A[^1]\n\n[^1]: <b onclick="x()">k</b> <script>y()</script>';

  it('cleans raw HTML in a note', () => {
    const html = render(SOURCE, { sanitize: 'gfm' });
    assert.ok(!html.includes('onclick') && !html.includes('<script'), html);
    assert.ok(html.includes('<b>k</b>'), html);
  });

  it('leaves no onerror behind an unclosed comment in an earlier note', () => {
    const html = render('A[^1] B[^2]\n\n[^1]: <!--\n\n[^2]: <img src="x" onerror="y()">', { sanitize: 'gfm' });
    assert.ok(!html.includes('onerror'), html);
  });

  it('keeps raw HTML in a note when sanitize is none', () => {
    const html = render(SOURCE, { sanitize: 'none' });
    assert.ok(html.includes('<b onclick="x()">k</b> <script>y()</script>'), html);
  });
});

describe('footnotes in included files', () => {
  const CASES: Record<string, [string, Record<string, string>, number[], string[]]> = {
    'the same label in two files': [
      ':[x](a.md)\n\n:[x](b.md)',
      { 'a.md': 'A[^1]\n\n[^1]: na', 'b.md': 'B[^1]\n\n[^1]: nb' },
      [1, 2], ['na', 'nb'],
    ],
    'the same label in the document and in a chapter': [
      'M[^1]\n\n:[x](a.md)\n\n[^1]: main',
      { 'a.md': 'A[^1]\n\n[^1]: na' },
      [1, 2], ['main', 'na'],
    ],
    'a file that only has notes': [
      'M[^n]\n\n:[x](a.md)\n\n:[x](notes.md)',
      { 'a.md': 'A[^n]', 'notes.md': '[^n]: shared' },
      [1, 1], ['shared'],
    ],
    'a file of notes for each chapter': [
      ':[x](a.md)\n\n:[x](b.md)',
      {
        'a.md': 'A[^1]\n\n:[x](na.md)',
        'b.md': 'B[^1]\n\n:[x](nb.md)',
        'na.md': '[^1]: na',
        'nb.md': '[^1]: nb',
      },
      [1, 2], ['na', 'nb'],
    ],
    'a definition in the document, three levels up': [
      ':[x](a.md)\n\n[^1]: main',
      { 'a.md': ':[x](b.md)', 'b.md': 'B[^1]' },
      [1], ['main'],
    ],
    'the definition of the file itself before an included one': [
      ':[x](a.md)\n\nM[^1]\n\n[^1]: main',
      { 'a.md': '[^1]: na' },
      [1], ['main'],
    ],
    'the same file twice': [
      ':[x](a.md)\n\n:[x](a.md)',
      { 'a.md': 'A[^1]\n\n[^1]: na' },
      [1, 1], ['na'],
    ],
    'a file included by two files': [
      ':[x](a.md)\n\n:[x](b.md)',
      { 'a.md': ':[x](c.md)', 'b.md': ':[x](c.md)', 'c.md': 'C[^1]\n\n[^1]: nc' },
      [1, 2], ['nc', 'nc'],
    ],
    'a definition that was forgotten': [
      ':[x](a.md)\n\n:[x](b.md)',
      { 'a.md': 'A[^1]\n\n[^1]: na', 'b.md': 'B[^1]' },
      [1, 1], ['na'],
    ],
    'an include in the middle of a sentence': [
      'M :[x](a.md)\n\n[^1]: main',
      { 'a.md': 'A[^1]' },
      [1], ['main'],
    ],
    'an include inside a note': [
      'M[^1]\n\n[^1]: :[x](a.md)',
      { 'a.md': 'inside' },
      [1], ['inside'],
    ],
  };

  for (const [name, [source, files, expectedRefs, expectedNotes]] of Object.entries(CASES)) {
    it(name, () => {
      const html = render(source, { files });
      assert.deepEqual(refs(html), expectedRefs, html);
      assert.deepEqual(notes(html), expectedNotes, html);
    });
  }

  const WRAPPERS: Record<string, string> = {
    'a list item': '- :[x](a.md)',
    'a quote': '> :[x](a.md)',
    'a container': '::: box\n:[x](a.md)\n:::',
  };

  for (const [name, include] of Object.entries(WRAPPERS)) {
    it(`keeps the labels of an include in ${name} apart`, () => {
      const html = render(`M[^1]\n\n${include}\n\n[^1]: main`, { files: { 'a.md': 'A[^1]\n\n[^1]: na' } });
      assert.deepEqual(refs(html), [1, 2], html);
      assert.deepEqual(notes(html), ['main', 'na'], html);
    });
  }

  it('keeps paragraphs apart when a definition between them is moved away', () => {
    const html = render('- before[^x]\n  [^x]: a note\n  :[file](a.md)\n- next', {
      files: { 'a.md': 'Included body' },
    });
    assert.match(html, /<p>before<sup[\s\S]*?<\/sup><\/p>\n<p>Included body<\/p>/);
  });

  it('works when include is off', () => {
    const html = render('M[^1]\n\n[^1]: main', { include: false });
    assert.deepEqual(refs(html), [1]);
    assert.deepEqual(notes(html), ['main']);
  });
});

describe('footnote speed', () => {
  const LIMIT_MS = 3000;
  const INPUTS: Record<string, string> = {
    'many openings': '[^1]: a\n\n' + '[^'.repeat(40000),
    'many openings with a label': '[^1]: a\n\n' + '[^a'.repeat(40000),
    'a very long label': '[^1]: a\n\n[^' + 'a'.repeat(200000),
  };

  for (const [name, source] of Object.entries(INPUTS)) {
    it(`converts ${name} quickly`, () => {
      const started = Date.now();
      render(source);
      assert.ok(Date.now() - started < LIMIT_MS, `${Date.now() - started} ms`);
    });
  }
});

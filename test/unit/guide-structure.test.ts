import { describe, it } from 'node:test';
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import {
  GUIDE_ROOT,
  REPO_ROOT,
  extractExplicitAnchors,
  extractHeadingAnchors,
  extractLinks,
  listGuideFiles,
} from './helpers/guide-docs';

const TOPIC_FILES = ['chromium.md', 'features.md', 'headers-footers.md', 'migration.md',
  'options.md', 'styling.md', 'troubleshooting.md', 'usage.md'];
const LANGS = ['en', 'ja'] as const;

function read(file: string): string {
  return fs.readFileSync(file, 'utf-8');
}

function allMarkdownUnderGuide(): string[] {
  const out: string[] = [path.join(GUIDE_ROOT, 'README.md')];
  for (const lang of LANGS) {
    for (const f of listGuideFiles(lang)) {
      out.push(path.join(GUIDE_ROOT, lang, f));
    }
  }
  return out;
}

describe('guide structure', function () {
  it('has the same files in en and ja', function () {
    assert.deepStrictEqual(listGuideFiles('en'), ['README.md', ...TOPIC_FILES].sort());
    assert.deepStrictEqual(listGuideFiles('ja'), listGuideFiles('en'));
  });

  it('has the same explicit anchors in en and ja for every file', function () {
    for (const f of listGuideFiles('en')) {
      const sets = LANGS.map((lang) => extractExplicitAnchors(read(path.join(GUIDE_ROOT, lang, f))));
      sets.forEach((anchors, i) => {
        const dup = anchors.filter((a, j) => anchors.indexOf(a) !== j);
        assert.deepStrictEqual(dup, [], `${LANGS[i]}/${f}: duplicate anchors ${dup.join(', ')}`);
      });
      assert.deepStrictEqual([...sets[0]].sort(), [...sets[1]].sort(), `${f}: en and ja anchors differ`);
    }
  });

  it('resolves every relative link and image in guide/ and both READMEs', function () {
    const files = [
      ...allMarkdownUnderGuide(),
      path.join(REPO_ROOT, 'README.md'),
      path.join(REPO_ROOT, 'README.ja.md'),
    ];
    const problems: string[] = [];
    for (const file of files) {
      const rel = path.relative(REPO_ROOT, file);
      for (const { target, anchor } of extractLinks(read(file))) {
        let resolved = file;
        if (target !== '') {
          let decoded = target;
          try {
            decoded = decodeURIComponent(target);
          } catch {
            // keep the raw target when it is not valid percent-encoding
          }
          resolved = path.resolve(path.dirname(file), decoded);
          if (!fs.existsSync(resolved)) {
            problems.push(`${rel}: missing target ${target}`);
            continue;
          }
        }
        if (anchor !== null && anchor !== '' && resolved.endsWith('.md') && fs.statSync(resolved).isFile()) {
          const md = read(resolved);
          const known = new Set([...extractExplicitAnchors(md), ...extractHeadingAnchors(md)]);
          let a = anchor;
          try {
            a = decodeURIComponent(anchor);
          } catch {
            // keep the raw anchor
          }
          if (!known.has(a) && !known.has(anchor)) {
            problems.push(`${rel}: missing anchor #${anchor} in ${target || path.basename(file)}`);
          }
        }
      }
    }
    assert.deepStrictEqual(problems, []);
  });

  it('keeps every published anchor in both languages', function () {
    const lines = read(path.join(__dirname, '..', 'fixtures', 'guide-published-anchors.txt'))
      .split(/\r?\n/).map((l) => l.trim()).filter((l) => l !== '');
    const problems: string[] = [];
    for (const line of lines) {
      const [file, anchor] = line.split('#');
      for (const lang of LANGS) {
        const p = path.join(GUIDE_ROOT, lang, file);
        if (!fs.existsSync(p)) {
          problems.push(`${lang}/${file}: file missing (${line})`);
          continue;
        }
        // Published anchors must be explicit: heading slugs change with the heading text and the language.
        const known = new Set(extractExplicitAnchors(read(p)));
        if (!known.has(anchor)) {
          problems.push(`${lang}/${file}: published anchor #${anchor} is not an explicit <a id>`);
        }
      }
    }
    assert.deepStrictEqual(problems, []);
  });

  it('gives every configuration key its own heading in options.md (en and ja)', function () {
    const keys = Object.keys(require('../../package.json').contributes.configuration.properties);
    for (const lang of LANGS) {
      const headings = new Set(extractHeadingAnchors(read(path.join(GUIDE_ROOT, lang, 'options.md'))));
      // Slug the key the same way as its "#### `key`" heading, so a key that is only a prefix of another key does not count.
      const missing = keys.filter((k) => !headings.has(extractHeadingAnchors('#### `' + k + '`')[0]));
      assert.deepStrictEqual(missing, [], lang + ' options.md has no heading for these keys');
    }
  });

  it('uses the closed form of the page-break div everywhere', function () {
    const selfClosing = /<div class="page"\s*\/>/g;
    for (const file of ['README.md', 'README.ja.md']) {
      assert.ok(!selfClosing.test(read(path.join(REPO_ROOT, file))), `${file}: self-closing page break`);
      selfClosing.lastIndex = 0;
    }
    // The only allowed mention is the sentence in styling.md that explains why the form is discouraged.
    const allowed: Record<string, number> = { 'en/styling.md': 1, 'ja/styling.md': 1 };
    const problems: string[] = [];
    for (const file of allMarkdownUnderGuide()) {
      const rel = path.relative(GUIDE_ROOT, file).split(path.sep).join('/');
      const count = (read(file).match(selfClosing) || []).length;
      const expected = allowed[rel] ?? 0;
      if (count !== expected) {
        problems.push(`${rel}: ${count} self-closing page breaks (expected ${expected})`);
      }
    }
    assert.deepStrictEqual(problems, []);
  });

  it('does not tell users to hide the header with an empty template', function () {
    const empty = /"markdown-pdf\.(headerTemplate|footerTemplate)"\s*:\s*""/;
    const offenders = allMarkdownUnderGuide()
      .filter((file) => empty.test(read(file)))
      .map((file) => path.relative(GUIDE_ROOT, file));
    assert.deepStrictEqual(offenders, []);
  });

  it('links each page to its counterpart in the other language', function () {
    const problems: string[] = [];
    for (const f of listGuideFiles('en')) {
      for (const [from, to] of [['en', 'ja'], ['ja', 'en']]) {
        const targets = extractLinks(read(path.join(GUIDE_ROOT, from, f))).map((l) => l.target);
        if (!targets.includes(`../${to}/${f}`)) {
          problems.push(`${from}/${f}: no link to ../${to}/${f}`);
        }
      }
    }
    assert.deepStrictEqual(problems, []);
  });
});

describe('README', function () {
  const cases = [
    ['README.md', 'readme-legacy-anchors.en.txt'],
    ['README.ja.md', 'readme-legacy-anchors.ja.txt'],
  ] as const;
  for (const [file, fixture] of cases) {
    it(file + ' keeps every anchor the pre-restructure README had', function () {
      const text = read(path.join(REPO_ROOT, file));
      const legacy = read(path.join(__dirname, '..', 'fixtures', fixture))
        .split(/\r?\n/).map((l) => l.trim()).filter((l) => l !== '');
      const known = new Set([...extractHeadingAnchors(text), ...extractExplicitAnchors(text)]);
      assert.deepStrictEqual(legacy.filter((a) => !known.has(a)), []);
    });

    it(file + ' has no page-break divider and stays an overview', function () {
      const text = read(path.join(REPO_ROOT, file));
      assert.ok(!/<div class="page"\s*\/>/.test(text), 'page-break divider found');
      assert.ok(!/^#### `markdown-pdf\./m.test(text), 'option reference belongs in guide/');
    });

    it(file + ' does not duplicate an anchor', function () {
      const text = read(path.join(REPO_ROOT, file));
      const all = [...extractHeadingAnchors(text), ...extractExplicitAnchors(text)];
      const dup = all.filter((a, i) => all.indexOf(a) !== i);
      assert.deepStrictEqual(dup, []);
    });
  }
});

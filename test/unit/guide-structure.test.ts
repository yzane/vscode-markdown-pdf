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
        const md = read(p);
        const known = new Set([...extractExplicitAnchors(md), ...extractHeadingAnchors(md)]);
        if (!known.has(anchor)) {
          problems.push(`${lang}/${file}: published anchor #${anchor} missing`);
        }
      }
    }
    assert.deepStrictEqual(problems, []);
  });

  it('documents every configuration key in options.md (en and ja)', function () {
    const keys = Object.keys(require('../../package.json').contributes.configuration.properties);
    for (const lang of ['en', 'ja'] as const) {
      const text = fs.readFileSync(path.join(GUIDE_ROOT, lang, 'options.md'), 'utf-8');
      const missing = keys.filter((k) => !text.includes(k));
      assert.deepStrictEqual(missing, [], lang + ' options.md is missing keys');
    }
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

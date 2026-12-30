import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import hljs from 'highlight.js';
import MarkdownIt from 'markdown-it';
import markdownItContainer from 'markdown-it-container';
import { createIncludeReader } from '../../src/include-access';
import { markdownItInclude } from '../../src/markdown-it-include';
import type { IncludeWarning } from '../../src/markdown-it-include';
import { installIncludeGuard } from '../../src/markdown-it-include-guard';
import { installSanitizeRules } from '../../src/markdown-it-sanitize';
import { buildContainerRenderer, buildHighlightCallback } from '../../src/utils';

const FILES: Record<string, string> = {
  'sec.md': 'fake-secret\n',
  'inline-diagram.md': 'A <span class="mermaid">x</span> b\n',
  'block-diagram.md': '<div class="mermaid">\n\nA\n\n</div>\n',
  'kept-diagram.md': '<div class="mermaid">\nA --> B\n</div>\n',
  'container-diagram.md': '::: mermaid\nA\n:::\n',
  'base.md': '<base href="https://example.invalid/leak/">\n',
  'lazy.md': '<img src="a.png" loading="lazy">\n',
  'token.md': '![x][token]\n\n[token]: fake-secret\n',
};

const INCLUDE = '\n\n:[a](sec.md)\n';

const DIAGRAM_WARNING: IncludeWarning = {
  kind: 'guarded',
  message: 'A Mermaid diagram written as raw HTML was not drawn, because this document includes other files.',
  hint: 'Write it as a mermaid code block.',
};
const BASE_WARNING: IncludeWarning = {
  kind: 'guarded',
  message: 'The href of a <base> element was removed, because this document includes other files.',
  hint: 'Write full URLs instead.',
};

const CLASS_NOTE: IncludeWarning = {
  kind: 'note',
  message: 'A class written with "&" was removed, because this document includes other files.',
};
const ANIMATION_NOTE: IncludeWarning = {
  kind: 'note',
  message: 'An attributeName that could change a class was removed, because this document includes other files.',
};
const LOADING_NOTE: IncludeWarning = {
  kind: 'note',
  message: 'A loading attribute was removed, because this document includes other files.',
};

let dir: string;

before(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-guard-'));
  for (const [name, content] of Object.entries(FILES)) {
    fs.writeFileSync(path.join(dir, name), content);
  }
});

after(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

/** Renders a document in the test folder. Without the guard, shows what the output was before. */
function render(source: string, useGuard = true): { html: string; guarded: readonly IncludeWarning[] } {
  const md = new MarkdownIt({ html: true, highlight: buildHighlightCallback(hljs, (text) => text) });
  installSanitizeRules(md, 'gfm', { removedElements: [], strippedAttributes: [] });
  md.use(markdownItContainer, '', buildContainerRenderer());
  const warnings: IncludeWarning[] = [];
  const onWarning = (warning: IncludeWarning): void => { warnings.push(warning); };
  const include = markdownItInclude(md, {
    reader: createIncludeReader({ documentPath: path.join(dir, 'main.md'), roots: [dir] }),
    onWarning,
  });
  if (useGuard) {
    installIncludeGuard(md, { hasExpanded: () => include.hasExpanded(), onWarning });
  }
  return { html: md.render(source), guarded: warnings.filter(({ kind }) => kind === 'guarded' || kind === 'note') };
}

function assertUnchanged(source: string): void {
  const { html, guarded } = render(source);
  assert.equal(html, render(source, false).html);
  assert.deepEqual(guarded, []);
}

describe('installIncludeGuard', () => {
  describe('diagrams that are not drawn', () => {
    const cases: Record<string, string> = {
      'an element inside a sentence': 'x <span class="mermaid">A :[a](sec.md) B</span> y',
      'an element inside a sentence with no include in it': 'x <span class="mermaid">A</span> y' + INCLUDE,
      'an include after a blank line': '<div class="mermaid">\n\n:[a](sec.md)\n\n</div>',
      'another element inside': '<div class="mermaid">\nA <div>x</div>\n</div>' + INCLUDE,
      'a comment inside': '<div class="mermaid">\nA <!-- x -->\n</div>' + INCLUDE,
      'a <br> with an attribute inside': '<div class="mermaid">\nA<br id="x">B\n</div>' + INCLUDE,
      'a closing tag of <br> inside': '<div class="mermaid">\nA</br>B\n</div>' + INCLUDE,
      'no closing tag': '<div class="mermaid">\nA' + INCLUDE,
      'the closing tag of another element': '<div class="mermaid">\nA</p>\n</div>' + INCLUDE,
      'a closing tag in an attribute value': '<div class="mermaid">\nA <i title="</div>">x</i>' + INCLUDE,
      'a closing tag in a comment': '<div class="mermaid">\nA <!-- </div> -->' + INCLUDE,
      'an uppercase class': '<DIV CLASS="MERMAID">\n\nA\n\n</DIV>' + INCLUDE,
      'a class without quotes': '<div class=mermaid>\n\nA\n\n</div>' + INCLUDE,
      'a class after a line break': '<div\nclass="mermaid">\n\nA\n\n</div>' + INCLUDE,
      'a class value with a line break': '<div class="note\nmermaid">\n\nA\n\n</div>' + INCLUDE,
      'two class attributes': '<div class="note" class="mermaid">\n\nA\n\n</div>' + INCLUDE,
      'an element inside a sentence of an included file': ':[a](inline-diagram.md)',
      'an element of an included file': ':[a](block-diagram.md)',
      'a container': '::: mermaid\n:[a](sec.md)\n:::',
      'a container with more words': '::: note\tMermaid\nA\n:::' + INCLUDE,
      'one of several classes': '<div class="a\tMermaid b">\n\nA\n\n</div>' + INCLUDE,
      'a container of an included file': ':[a](container-diagram.md)',
      // Browsers do not end these at the closing tag, whatever is between the tags.
      'the body element': '<body class="mermaid">A</body>' + INCLUDE,
      'the html element': '<html class="mermaid">A</html>' + INCLUDE,
      'an element of MathML': '<math><mi class="mermaid">A</mi></math>' + INCLUDE,
      'an element of SVG': '<div><svg><desc class="mermaid">A</desc></svg></div>' + INCLUDE,
    };
    for (const [name, source] of Object.entries(cases)) {
      it(name, () => {
        const { html, guarded } = render(source);
        assert.match(render(source, false).html, /<[a-z][^>]*\sclass\s*=/i);
        assert.doesNotMatch(html, /<[a-z][^>]*\sclass\s*=/i);
        assert.deepEqual(guarded, [DIAGRAM_WARNING]);
      });
    }

    it('only logs the removal of a class written with character references', () => {
      for (const source of ['x <b class="merm&#97;id">A</b>', '<div class="&#109;ermaid">\n\nA\n\n</div>']) {
        const { html, guarded } = render(source + INCLUDE);
        assert.doesNotMatch(html, /class/);
        assert.deepEqual(guarded, [CLASS_NOTE]);
      }
    });

    it('keeps the rest of the tag and does not join its attributes', () => {
      const { html } = render('<div id="a"class="mermaid"title="b">\n\nA\n\n</div>' + INCLUDE);
      assert.match(html, /^<div id="a" title="b">\n<p>A<\/p>\n<\/div>/);
    });

    it('compares the name of a container the way it is written', () => {
      // trim() removes these, but they do not separate class names in HTML.
      for (const space of ['\u00a0', '\u3000', '\ufeff', '\u2028', '\v']) {
        for (const name of [space + 'mermaid', 'mermaid' + space, ' ' + space + ' Mermaid' + space]) {
          const source = '::: ' + name + '\nA\n:::' + INCLUDE;
          assert.match(render(source, false).html, /^<div class="mermaid">/i);
          const { html, guarded } = render(source);
          assert.match(html, /^<div>\n<p>A<\/p>/, JSON.stringify(name));
          assert.deepEqual(guarded, [DIAGRAM_WARNING]);
        }
        assertUnchanged('::: note' + space + 'mermaid\nA\n:::' + INCLUDE);
        assertUnchanged('<div class="' + space + 'mermaid">\n\nA\n\n</div>' + INCLUDE);
      }
    });

    it('writes a container without a class', () => {
      assert.match(render('::: mermaid\nA\n:::' + INCLUDE).html, /^<div>\n<p>A<\/p>\n<\/div>\n/);
    });

    it('reports each diagram', () => {
      const source = '<div class="mermaid">\n<p class="mermaid">\n</div>\n\n::: mermaid\n:::' + INCLUDE;
      assert.deepEqual(render(source).guarded, [DIAGRAM_WARNING, DIAGRAM_WARNING, DIAGRAM_WARNING]);
    });
  });

  describe('elements that stay as they are', () => {
    const cases: Record<string, string> = {
      'a mermaid code block': '```mermaid\nflowchart LR\nA --> B\n```',
      'an element without blank lines': '<div class="mermaid">\nflowchart LR\nA --> B\n</div>',
      'a pre element': '<pre class="mermaid">\nflowchart LR\nA --> B\n</pre>',
      'line breaks': '<div class="mermaid">\nA[x<br>y<br/>z<BR />] --> B\n</div>',
      'text that looks like markup': '<div class="mermaid">\nclassDiagram\nA <|-- B\nA <-- C\n1 < 2 & 3\n</div>',
      'a diagram next to other elements': '<div>\n<div class="mermaid">A</div>\n<b>x</b></div>',
      'other classes': '<div class="note">\n\nA <b class="note">x</b>\n\n</div>\n\n::: note & tip\nA\n:::',
      'classes that contain the word': '<div class="mermaid-wrapper">\n\nA <b class="about-mermaid">x</b>\n\n</div>'
        + '\n\n::: mermaid-note\nA\n:::',
      'an animation of another attribute': '<svg><rect><animate attributeName="width" to="9"/></rect></svg>',
      'text about Mermaid': 'mermaid `<div class="mermaid">` &lt;div class="mermaid"&gt; <b title="mermaid">x</b>',
      'a comment': '<!-- <div class="mermaid"> <base href="x"> -->\n\nA <!-- <b class="mermaid"> --> b',
      'a base element without href': '<base target="_blank">',
    };
    for (const [name, source] of Object.entries(cases)) {
      it(name, () => assertUnchanged(source + INCLUDE));
    }

    it('a whole element in an included file', () => assertUnchanged(':[a](kept-diagram.md)'));
  });

  describe('animations of a class', () => {
    const cases: Record<string, string> = {
      'a block': '<div><svg><set attributeName="class" to="mermaid"/></svg></div>' + INCLUDE,
      'inside a sentence': 'x <svg><set attributeName="class" to="mermaid"/></svg> :[a](sec.md)',
      'another name for the class': '<div><svg><set attributeName="CLASSNAME" to="mermaid"/></svg></div>' + INCLUDE,
      'a character reference': '<div><svg><set attributeName="cl&#97;ss" to="mermaid"/></svg></div>' + INCLUDE,
      'two attributes': '<div><svg><set attributeName="x" attributeName=class to="mermaid"/></svg></div>' + INCLUDE,
      'an element of any name': 'x <b attributename="class" to="mermaid"/> y' + INCLUDE,
    };
    for (const [name, source] of Object.entries(cases)) {
      it('removes the attributeName: ' + name, () => {
        const { html, guarded } = render(source);
        assert.doesNotMatch(html, /attributename/i);
        assert.match(html, /<(?:set|b) to="mermaid"\/>/);
        assert.deepEqual(guarded, [ANIMATION_NOTE]);
      });
    }
  });

  describe('base elements', () => {
    const cases: Record<string, string> = {
      'a block': '<base href="https://example.invalid/leak/">' + INCLUDE,
      'inside a sentence': 'x <base href="https://example.invalid/leak/"> :[a](sec.md)',
      'an included file': ':[a](base.md)',
      'uppercase': '<BASE HREF="https://example.invalid/leak/">' + INCLUDE,
      'two href attributes': '<base href="https://example.invalid/leak/" href="https://example.invalid/2/">' + INCLUDE,
      'no quotes': '<base href=https://example.invalid/leak/>' + INCLUDE,
      'a shared link definition': '<base href="https://example.invalid/leak/">\n\n:[a](token.md)',
    };
    for (const [name, source] of Object.entries(cases)) {
      it('removes the href: ' + name, () => {
        const { html, guarded } = render(source);
        assert.match(html, /<base\s*>/i);
        assert.doesNotMatch(html, /example\.invalid/);
        assert.deepEqual(guarded, [BASE_WARNING]);
      });
    }

    it('keeps the other attributes', () => {
      const { html } = render('<base href="https://example.invalid/leak/" class="note" target="_blank">' + INCLUDE);
      assert.match(html, /^<base class="note" target="_blank">/);
    });
  });

  describe('loading attributes', () => {
    const cases: Record<string, string> = {
      'a block': '<div><img src="a.png" loading="lazy"></div>' + INCLUDE,
      'inside a sentence': 'x <img src="a.png" loading="lazy"> :[a](sec.md)',
      'uppercase': '<DIV><IMG src="a.png" LOADING="LAZY"></DIV>' + INCLUDE,
      'no quotes': '<div><img src="a.png" loading=lazy></div>' + INCLUDE,
      'an included file': ':[a](lazy.md)',
    };
    for (const [name, source] of Object.entries(cases)) {
      it('are removed: ' + name, () => {
        const { html, guarded } = render(source);
        assert.match(html, /<img src="a\.png">/i);
        assert.doesNotMatch(html, /loading/i);
        assert.deepEqual(guarded, [LOADING_NOTE]);
      });
    }
  });

  describe('documents without included text', () => {
    const source = [
      'x <img src="a.png" loading="lazy">',
      '<div><img src="a.png" loading="lazy"></div>',
      'x <span class="mermaid">A</span> <b class="a&amp;b">y</b>',
      '<div class="mermaid">\n\nA\n\n</div>',
      '::: mermaid\nA\n:::',
      '<base href="https://example.invalid/leak/">',
      '<div><svg><set attributeName="class" to="mermaid"/></svg></div>',
    ].join('\n\n');

    it('do not change when there is no include', () => assertUnchanged(source));

    it('do not change when every include failed', () => {
      assertUnchanged(source + '\n\n:[a](missing.md)\n\nx :[a](missing.md) and :[a](data.csv)');
    });
  });
});

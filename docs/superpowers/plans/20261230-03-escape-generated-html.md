# Mermaid の図とコンテナの名前のエスケープ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mermaid のコードブロックの中身と `:::` のコンテナの名前をエスケープして出力し、サニタイズのすり抜けと、`<…>` を含む図が描けない不具合を直す。

**Architecture:** 直すのは `src/utils.ts` の2つの関数だけ。エスケープによって不要になる、コメントの状態を戻す処理を `src/markdown-it-sanitize.ts` から削除する。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、`@vscode/test-cli`、markdown-it 14。依存パッケージは追加しない。

**Spec:** [20261230-03-escape-generated-html-design.md](../specs/20261230-03-escape-generated-html-design.md)

## Global Constraints

- **ブランチ:** `bugfix/escape-generated-html`。作業場所は `.worktrees/bugfix-escape-generated-html`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- Mermaid の中身は、`</br>`(`br` と `>` の間に空白や `/` があるものを含む)を `<br>` に置き換えてから、`<` を `&lt;`、`>` を `&gt;` にする。`&` と引用符は変えない。
- コンテナの名前は既存の `escapeHtmlAttribute()` を通す。
- どちらもサニタイズのモードに関係なく行う。`buildHighlightCallback()` と `buildContainerRenderer()` の引数は変えない。
- 既存のテストは、このプランに挙げたもの以外は変更しない。
- コードのコメントは英語。コミットメッセージに、すり抜ける入力の具体例を書かない。

## Review Focus

- **回避策の `&lt;&lt;interface&gt;&gt;` を書いた図**(#176 と #414 で案内されている): 今と同じに描ける(Task 1)。
- **`A & B --> C` のような `&` の演算子**: `&` のまま出力される(Task 1)。
- **`</br>` と書いたシーケンス図**(よくある書き間違い): 今と同じに改行になる(Task 1)。
- **HTML ブロックの中でコメントアウトした図**: 生 HTML の `-->` までが隠れ、その後の内容は表示される(Task 1)。
- **日本語や複数の単語の名前のコンテナ**(`::: 注意 重要`): `class="注意 重要"` のまま変わらない(Task 2)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/utils.ts` | `escapeMermaidSource()`(新規)、`buildHighlightCallback()` の mermaid の分岐、`buildContainerRenderer()` の `render()` |
| `src/markdown-it-sanitize.ts` | `endsOpenComment()`、`fence` の規則の上書き、使わなくなる import を削除 |
| `test/unit/utils.test.ts`、`test/unit/markdown-it-sanitize.test.ts` | 単体テスト |
| `test/integration/fixtures/{mermaid,container}.md`、`test/integration/expected/{mermaid,container}.html` | 結合テスト |
| `CHANGELOG.md`、`guide/{en,ja}/troubleshooting.md`、`docs/issue-triage-wave1.md`、前の設計書 | 文書 |

---

### Task 1: Mermaid の中身のエスケープ

**Files:** Modify `src/utils.ts`、`src/markdown-it-sanitize.ts`、Test `test/unit/utils.test.ts`、`test/unit/markdown-it-sanitize.test.ts`、`test/integration/fixtures/mermaid.md`、`test/integration/expected/mermaid.html`

**Interfaces — Produces:** `escapeMermaidSource(source: string): string`(`src/utils.ts`、export しない。`buildHighlightCallback()` を通してテストする)

- [x] **Step 1: 失敗するテストを書く**

`test/unit/utils.test.ts` の `describe('buildHighlightCallback')` に追加する。

```ts
it('should escape only angle brackets in a mermaid diagram', function () {
  const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
  const source = 'graph TD\nA["<b>x</b>"] & B --> C["\'1 &lt; 2\'"]\n';
  assert.strictEqual(
    highlight(source, 'mermaid'),
    '<div class="mermaid">graph TD\nA["&lt;b&gt;x&lt;/b&gt;"] & B --&gt; C["\'1 &lt; 2\'"]\n</div>'
  );
});

it('should keep </br> in a mermaid diagram as a line break', function () {
  const highlight = utils.buildHighlightCallback(hljs, escapeHtml);
  assert.strictEqual(
    highlight('A->>B: a</br>b</BR >c</br/>d<br/>e</brx>f', 'mermaid'),
    '<div class="mermaid">A-&gt;&gt;B: a&lt;br&gt;b&lt;br&gt;c&lt;br&gt;d&lt;br/&gt;e&lt;/brx&gt;f</div>'
  );
});
```

`test/unit/markdown-it-sanitize.test.ts` の `describe('installSanitizeRules: comment ends outside raw HTML')` では、mermaid の既存の3件を次の2件に置き換え、`['a highlighted fence', …]` の表に `['a mermaid fence', '```mermaid\nA --> B\n```']` を加える。

```ts
it('keeps a commented-out mermaid fence hidden up to the closing "-->"', function () {
  const source = '<div>\n<!-- old\n\n```mermaid\nA --> B\n```\n\n<p>Hidden</p>\n\n</div> -->\n\n' + later;
  const html = renderHighlighted(source);
  assert.ok(html.includes('A --&gt; B'), html);
  assert.ok(!html.includes('<p>Hidden</p>'), html);
  assert.ok(html.includes('</code></pre>\n-->\n<p>After</p>'), html);
  assertLaterHtmlKept(html);
});

it('escapes a mermaid fence in none mode as well', function () {
  const source = '```mermaid\nA --> B<br/>\n```\n';
  assert.ok(renderHighlighted(source, 'none').includes('<div class="mermaid">A --&gt; B&lt;br/&gt;\n</div>'));
});
```

`commented()` は使われなくなるため削除する。

- [x] **Step 2: 失敗を確認する**

Run: `npx tsx --test test/unit/utils.test.ts test/unit/markdown-it-sanitize.test.ts`
Expected: 上で加えた5件(表の1件を含む)だけが失敗する。

- [x] **Step 3: 実装する**

`escapeMermaidSource()` を作り、mermaid の分岐で使う。`</br>` の置き換えは `/<\/br[\t\n\f\r \/]*>/gi` とする(`\s` はブラウザの空白と違うため使わない)。`&` を変えない理由(Mermaid が文字参照を1段戻すため、文字参照を書いた図が変わってしまう)と、`</br>` を置き換える理由(ブラウザは `<br>` として読むが、Mermaid は読まない)を、英語のコメントで書く。`buildHighlightCallback()` の JSDoc も合わせる。

`markdown-it-sanitize.ts` から `endsOpenComment()`、`renderFence` と `fence` の規則の上書き(その上のコメントも)、使わなくなった `findCommentEnd` と `scanMarkup` の import を削除する。不要になったコードの削除なので、テストの結果は変わらない。Step 5 の `git grep` で確かめる。

- [x] **Step 4: 結合テストを更新する**

`test/integration/fixtures/mermaid.md` の末尾に、`<<interface>>` を持つクラス図を加える。

````markdown

```mermaid
classDiagram
    class Shape {
        <<interface>>
        draw()
    }
```
````

`test/integration/expected/mermaid.html` の `<h1>` の後ろを次のようにする(改行は LF)。

```html
<pre><code class="language-mermaid"><div class="mermaid">graph TD
    A[Start] --&gt; B[End]
</div></code></pre>
<pre><code class="language-mermaid"><div class="mermaid">classDiagram
    class Shape {
        &lt;&lt;interface&gt;&gt;
        draw()
    }
</div></code></pre>
```

- [x] **Step 5: 成功を確認する**

Run: `npm run test:unit`、`npm run check`、`npm run test:integration`
Expected: すべて成功。`git grep -nE "endsOpenComment|findCommentEnd|scanMarkup|renderFence" -- src/markdown-it-sanitize.ts` は何も出さない。

- [x] **Step 6: コミットする**(`fix: escape the text of Mermaid diagrams in the output`)

---

### Task 2: コンテナの名前のエスケープ

**Files:** Modify `src/utils.ts`(`buildContainerRenderer()`)、Test `test/unit/utils.test.ts`、`test/integration/fixtures/container.md`、`test/integration/expected/container.html`

- [x] **Step 1: 失敗するテストを書く**

`test/unit/utils.test.ts` の `describe('buildContainerRenderer')` の `describe('render')` に追加する。

```ts
it('should escape the class name', function () {
  const tokens = [{ info: ' a&b "c" <d> \'e\' ' }];
  assert.strictEqual(renderer.render(tokens, 0), '<div class="a&amp;b &quot;c&quot; &lt;d&gt; &#39;e&#39;">\n');
});

it('should keep a non-ASCII class name as it is', function () {
  const tokens = [{ info: ' 注意 重要' }];
  assert.strictEqual(renderer.render(tokens, 0), '<div class="注意 重要">\n');
});
```

- [x] **Step 2: 失敗を確認する**

Run: `npx tsx --test test/unit/utils.test.ts`
Expected: `should escape the class name` だけが失敗する。

- [x] **Step 3: 実装する**(`render()` で `escapeHtmlAttribute(tokens[idx].info.trim())` を使う)

- [x] **Step 4: 結合テストを更新する**

`container.md` の末尾に `::: note "quoted" <name>` / `Escaped name.` / `:::` を加え、`expected/container.html` の `note` のブロックの後ろに次を加える(改行は LF)。

```html
<div class="note &quot;quoted&quot; &lt;name&gt;">
<p>Escaped name.</p>
</div>
```

- [x] **Step 5: 成功を確認する**

Run: `npm run test:unit`、`npm run check`、`npm run test:integration`
Expected: すべて成功。

- [x] **Step 6: コミットする**(`fix: escape the names of ::: containers in the output`)

---

### Task 3: 文書と返信案

**Files:** Modify `CHANGELOG.md`、`guide/en/troubleshooting.md`、`guide/ja/troubleshooting.md`、`docs/issue-triage-wave1.md`、`docs/superpowers/specs/20261230-01-html-tag-scan-design.md`

- [x] **Step 1: `CHANGELOG.md`** の未リリースの節の `### Fixes` の末尾に加える。

```markdown
* Fix: Mermaid diagrams that contain text in angle brackets, such as `<<interface>>` in a class diagram or `Map<String, Object>` in a sequence diagram, failed with a syntax error or were drawn incorrectly [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414)
* Security: the text of Mermaid diagrams and the names of `:::` containers are now escaped in the output, in every `markdown-pdf.sanitize` mode. HTML written in these places was previously not covered by `markdown-pdf.sanitize`. An arrow (`-->`) in a diagram also no longer ends an HTML comment that was opened inside an HTML block before it
```

- [x] **Step 2: ガイド**の「サニタイズの適用範囲」/「Sanitization scope」の、拡張が生成する HTML の行を書き換える(英日同じコミット)。

```markdown
- HTML emitted by the extension itself (mermaid, highlight.js, emoji, PlantUML). Text taken from the document, such as the source of a Mermaid diagram or the name after `:::`, is escaped so that the browser does not read it as HTML. Mermaid handles HTML in diagram labels by its own rules
- 拡張自身が生成する HTML（mermaid、highlight.js、emoji、PlantUML の出力）。Mermaid の図のソースや `:::` の後ろの名前など、本文から取り込む文字はエスケープされ、ブラウザが HTML として読むことはありません。図のラベルの中の HTML は、Mermaid が独自の規則で処理します
```

- [x] **Step 3: 前の設計書**の判断 2 の mermaid の記述と「別に扱う課題」の最初の2項目に、本設計で対応したことと、リンクを書き足す。
- [x] **Step 4: `docs/issue-triage-wave1.md`** を直す。
  - E 節の重複統合マップの「`<<>>` アノテーション」、「(b) 適用後に再検証」の #176・#195・#315、「独立課題」の #397・#414 を、原因が `<` のエスケープの不足だったことと、本設計で対応したことに書き換える。#320 は「別の原因で未対応」として残す。
  - 「対応進捗」の最後に「リリース後の返信(5件)」の節を作り、#176、#195、#315、#397、#414 を未チェックで並べる。「対応不要(E・18件)」の一覧からはこの5件を移したと分かるようにする。
  - 返信案(英語、コードブロック、和訳つき)を加える。原因、直った版(既存の雛形と同じ `v{VERSION}`)、`&lt;` の回避策は不要になるが残してもよいことを書く。#397 には mermaid 10.2 以降が必要なことも書く。
  - 付録の依頼内容の要約は変えない。ただし #195 の `classDiagram` は、issue の内容に合わせて状態遷移図に直す。
- [x] **Step 5:** `npm run test:unit`(ガイドの検査を含む)が成功することを確認し、コミットする(`docs: describe the escaping of diagrams and container names`)。

---

### Task 4: 全体の確認

確認用のスクリプトと入力は、git の管理外の `.superpowers/sdd/20261230-03-escape-generated-html/verify/` に置いた。`build.cjs` が `src/extension.ts` の変換処理を VS Code なしで動く形にまとめ、ほかのスクリプトがそれを使って Chrome(`puppeteer-core`)で調べる。比較元は `develop` の `7f8a553`(`git archive` で別のフォルダに取り出してまとめる)。どの確認でも、変換とページの読み込みが成功していることと、比較元のコードでは問題を検出できることを、合格の前提にする。結果は spec の「試作による確認」の後ろに記録する。

- [x] **Step 1:** `repro.cjs` で、spec の「原因の確認」の各入力(3モード、HTML 用と PDF 用)が実行されないことを確認する。
- [x] **Step 2:** `diagrams.cjs` を実装したコードの出力を使うように直し、31 種類の図を mermaid 8.14.0、9.4.3、10.9.3、11.17.2 で描いて、比較元で正しく描ける図が変わらないことを確認する。
- [x] **Step 3:** `fuzz.cjs` で、`gfm` と `gfm-allow-style` のそれぞれ 50,000 件(試作の件数とは別)のすり抜けが0件であることを確認する。
- [x] **Step 4:** `issues.cjs` で issue の図を描き、次のとおりになることを確認する。11.17.2 では、拡張と同じ方法で PDF と PNG にも書き出し、目で見る。

  | 図 | 9.4.3 | 10.9.3 | 11.17.2 |
  | --- | --- | --- | --- |
  | #176、#315、#414 | 描ける | 描ける | 描ける |
  | #195 | 描けて、余分な空の状態がない | 同左 | 同左 |
  | #397 | 構文エラーのまま | 描ける | 描ける |

- [x] **Step 5:** superpowers:verification-before-completion に従って全テストを実行し、結果を spec に記録する。
- [x] **Step 6:** `develop` との差分全体を Fable 5.2 と Codex(GPT-6.2 Sol)でレビューする。修正は `AGENTS.md` の Review のとおりに再レビューする。
- [ ] **Step 7:** `develop` へのマージの承認を求める。

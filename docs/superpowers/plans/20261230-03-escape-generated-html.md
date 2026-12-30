# Mermaid の図とコンテナの名前のエスケープ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mermaid のコードブロックの中身と `:::` のコンテナの名前をエスケープして出力し、サニタイズのすり抜けと、`<…>` を含む図が描けない不具合を直す。

**Architecture:** 直すのは `src/utils.ts` の2つの関数だけ。エスケープによって不要になる、コメントの状態を戻す処理を `src/markdown-it-sanitize.ts` から削除する。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、`@vscode/test-cli`、markdown-it 14。依存パッケージは追加しない。

**Spec:** [20261230-03-escape-generated-html-design.md](../specs/20261230-03-escape-generated-html-design.md)

## Global Constraints

- **ブランチ:** `bugfix/escape-generated-html`。作業場所は `.worktrees/bugfix-escape-generated-html`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- Mermaid の中身は、`</br>` を `<br>` に置き換えてから、`<` を `&lt;`、`>` を `&gt;` にする。`&` と引用符は変えない。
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

- [ ] **Step 1: 失敗するテストを書く**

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
    highlight('A->>B: a</br>b</BR >c<br/>d', 'mermaid'),
    '<div class="mermaid">A-&gt;&gt;B: a&lt;br&gt;b&lt;br&gt;c&lt;br/&gt;d</div>'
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
  assertLaterHtmlKept(html);
});

it('escapes a mermaid fence in none mode as well', function () {
  const source = '```mermaid\nA --> B<br/>\n```\n';
  assert.ok(renderHighlighted(source, 'none').includes('<div class="mermaid">A --&gt; B&lt;br/&gt;\n</div>'));
});
```

`commented()` は使われなくなるため削除する。

- [ ] **Step 2: 失敗を確認する**

Run: `npx tsx --test test/unit/utils.test.ts test/unit/markdown-it-sanitize.test.ts`
Expected: 上で加えた5件(表の1件を含む)だけが失敗する。

- [ ] **Step 3: 実装する**

`escapeMermaidSource()` を作り、mermaid の分岐で使う。`&` を変えない理由(Mermaid が文字参照を1段戻すため、文字参照を書いた図が変わってしまう)と、`</br>` を置き換える理由(ブラウザは `<br>` として読むが、Mermaid は読まない)を、英語のコメントで書く。`buildHighlightCallback()` の JSDoc も合わせる。

`markdown-it-sanitize.ts` から `endsOpenComment()`、`renderFence` と `fence` の規則の上書き(その上のコメントも)、使わなくなった `findCommentEnd` と `scanMarkup` の import を削除する。

- [ ] **Step 4: 結合テストを更新する**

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

`test/integration/expected/mermaid.html` は、既存の図の `-->` を `--&gt;` にし、加えた図を `&lt;&lt;interface&gt;&gt;` の形で書く。

- [ ] **Step 5: 成功を確認する**

Run: `npm run test:unit`、`npm run check`、`npm run test:integration`
Expected: すべて成功。`git grep -nE "endsOpenComment|findCommentEnd|scanMarkup|renderFence" -- src/markdown-it-sanitize.ts` は何も出さない。

- [ ] **Step 6: コミットする**(`fix: escape the text of Mermaid diagrams in the output`)

---

### Task 2: コンテナの名前のエスケープ

**Files:** Modify `src/utils.ts`(`buildContainerRenderer()`)、Test `test/unit/utils.test.ts`、`test/integration/fixtures/container.md`、`test/integration/expected/container.html`

- [ ] **Step 1: 失敗するテストを書く**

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

- [ ] **Step 2: 失敗を確認する**

Run: `npx tsx --test test/unit/utils.test.ts`
Expected: `should escape the class name` だけが失敗する。

- [ ] **Step 3: 実装する**(`render()` で `escapeHtmlAttribute(tokens[idx].info.trim())` を使う)

- [ ] **Step 4: 結合テストを更新する**

`container.md` の末尾に `::: note "quoted" <name>` / `Escaped name.` / `:::` を加え、`expected/container.html` に `<div class="note &quot;quoted&quot; &lt;name&gt;">` のブロックを加える。

- [ ] **Step 5: 成功を確認する**

Run: `npm run test:unit`、`npm run check`、`npm run test:integration`
Expected: すべて成功。

- [ ] **Step 6: コミットする**(`fix: escape the names of ::: containers in the output`)

---

### Task 3: 文書と返信案

**Files:** Modify `CHANGELOG.md`、`guide/en/troubleshooting.md`、`guide/ja/troubleshooting.md`、`docs/issue-triage-wave1.md`、`docs/superpowers/specs/20261230-01-html-tag-scan-design.md`

- [ ] **Step 1: `CHANGELOG.md`** の未リリースの節の `### Fixes` の末尾に加える。

```markdown
* Fix: Mermaid diagrams that contain text in angle brackets, such as `<<interface>>` in a class diagram or `Map<String, Object>` in a sequence diagram, failed with a syntax error or were drawn incorrectly [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414)
* Security: the text of Mermaid diagrams and the names of `:::` containers are now escaped in the output. Previously, HTML written there was not covered by `markdown-pdf.sanitize`. As a result, an arrow (`-->`) in a diagram no longer ends an HTML comment that was opened inside an HTML block before it
```

- [ ] **Step 2: ガイド**の「サニタイズの適用範囲」/「Sanitization scope」の、拡張が生成する HTML の行を書き換える(英日同じコミット)。

```markdown
- HTML emitted by the extension itself (mermaid, highlight.js, emoji, PlantUML). Text taken from the document, such as the source of a Mermaid diagram or the name after `:::`, is escaped
- 拡張自身が生成する HTML（mermaid、highlight.js、emoji、PlantUML の出力）。Mermaid の図のソースや `:::` の後ろの名前など、本文から取り込む文字はエスケープされます
```

- [ ] **Step 3: 前の設計書**の判断 2 の mermaid の記述と「別に扱う課題」の最初の2項目に、本設計で対応したことと、リンクを書き足す。
- [ ] **Step 4: `docs/issue-triage-wave1.md`** の E 節の `<<>>` アノテーションと #397、#414 の記述に、原因(`<` のエスケープの不足)と対応済みであることを書き足す。「対応進捗」に「リリース後の返信」の節を作り、#176、#195、#315、#397、#414 の5件を未チェックで並べ、返信案(英語、コードブロック、和訳つき)を加える。返信案は、原因、直った版(`vX.Y.Z`)、`&lt;` の回避策が不要になり、残してもよいことを書く。#397 には mermaid 10 以降が必要なことも書く。
- [ ] **Step 5:** `npm run test:unit`(ガイドの検査を含む)が成功することを確認し、コミットする(`docs: describe the escaping of diagrams and container names`)。

---

### Task 4: 全体の確認

- [ ] **Step 1:** 実装したコードを spec の「原因の確認」の各入力で変換し、Chrome で何も実行されないことを確認する(3モード、HTML 用と PDF 用)。
- [ ] **Step 2:** 31 種類の図を mermaid 8.14.0、9.4.3、10.9.3、11.17.2 で描き、現在正しく描ける図が変わらないことを確認する。
- [ ] **Step 3:** ランダムな Markdown の突き合わせを、`gfm` と `gfm-allow-style` のそれぞれで 50,000 件以上行い、すり抜けが0件であることを確認する。同じ方法で `develop` のコードのすり抜けを検出できることも確かめる。
- [ ] **Step 4:** #176、#195、#315、#397、#414 の図と、`include` で読み込んだ図とコンテナを含む文書を、拡張の変換処理で HTML、PDF、PNG に書き出し、目で確認する。
- [ ] **Step 5:** superpowers:verification-before-completion に従って全テストを実行し、結果を spec に記録する。
- [ ] **Step 6:** `develop` との差分全体を Fable 5.2 と Codex(GPT-6.2 Sol)でレビューする。修正は `AGENTS.md` の Review のとおりに再レビューする。
- [ ] **Step 7:** `develop` へのマージの承認を求める。

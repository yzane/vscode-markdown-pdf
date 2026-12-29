# 生 HTML のタグの区切り方 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 生 HTML のタグ・コメント・属性の区切り方をブラウザに合わせ、`1 < 2` の後ろの画像が消える不具合と、サニタイズのすり抜けを直す。

**Architecture:** 区切りの判定を `src/html-scanner.ts` の `scanMarkup()` にまとめ、書き換えはしない。サニタイズは `src/html-sanitizer.ts` に移して作り直し、`utils.ts` から再エクスポートする。`transformHtmlBlock()` も同じ走査を使う。トークンをまたぐコメントの状態は `installSanitizeRules()` が持つ。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、`@vscode/test-cli`、markdown-it 14。依存パッケージは追加しない。

**Spec:** [20261230-01-html-tag-scan-design.md](../specs/20261230-01-html-tag-scan-design.md)。各タスクの担当者は、該当する「判断」を必ず読む。

## Global Constraints

- **ブランチ:** `bugfix/html-tag-scan`。作業場所は `.worktrees/bugfix-html-tag-scan`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。
- **既存のテストは変更しない。** 追加だけを行う。`utils.sanitizeRawHtml`、`utils.getDisallowedTags`、`SanitizeMode`、`SanitizeReport`、`SanitizeOptions` は `utils.ts` から引き続き参照できること。
- コードのコメントは英語。関数は 50 行未満。引数の値を書き換えない。
- 空白は `\t` `\n` `\f` `\r` とスペースだけ。`\s` を区切りの判定に使わない。
- `transformHtmlBlock()` は `none` でも動く。エスケープ、補完、コメントの削除をしない。
- コミットメッセージに、すり抜ける入力の具体例を書かない。

## Review Focus

- **改行を含む長いタグ**(`<img\n  src="a.png"\n  width="10">`): 改行も含めて元のまま残る(Task 3)。
- **1 MB の data URI を持つ `img`**: 走査が 1 秒以内に終わり、出力が変わらない(Task 3)。
- **属性値の中の `<` と `>`**(`<img alt="a < b > c" src="a.png">`): 1つのタグとして扱う(Task 1、Task 2)。
- **`Map<String, List<int>>` のような、英字が続く `<`**: ブラウザと同じくタグとみなし、書いたとおりに出力する(現在は `,` の後の空白が消える)(Task 3)。
- **コメントアウトした複数段落**(`<div>\n<!--\n\n<p>x</p>\n\n<p>y</p>\n-->\n</div>`): 中身が表示されず、後ろの内容は表示される(Task 4)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/html-scanner.ts`(新規) | `scanMarkup()`、`findClosingTag()`、`findCommentEnd()` |
| `src/html-sanitizer.ts`(新規) | `sanitizeRawHtml()` と関連する型(`utils.ts` から移す) |
| `src/utils.ts` | 再エクスポート、`transformHtmlBlock()` と `rewriteAttributes()` を走査に置き換え、`findHtmlTagEnd()` などを削除 |
| `src/markdown-it-sanitize.ts` | コメントの状態の受け渡し |
| `test/unit/html-scanner.test.ts`、`test/unit/sanitize-tag-scan.test.ts`(新規) | 単体テスト |
| `test/unit/embed-images-transform.test.ts`、`utils.test.ts`、`markdown-it-sanitize.test.ts`、`test/integration/extension.test.ts` | テストの追加 |
| `CHANGELOG.md`、`guide/{en,ja}/troubleshooting.md`、`docs/superpowers/specs/20260713-03-embed-images-design.md` | 文書 |

---

### Task 1: `src/html-scanner.ts`

**Files:** Create `src/html-scanner.ts`、Test `test/unit/html-scanner.test.ts`

**Interfaces — Produces:**

```ts
export interface ScannedAttribute {
  name: string;         // ASCII-lowercased
  value: string | null; // raw text without quotes; null when there is no "="
  wsStart: number;      // start of the whitespace before the name
  start: number;        // start of the name
  nameEnd: number;
  quote: '"' | "'" | null;
  valueStart: number;   // without the opening quote; equals nameEnd when value is null
  valueEnd: number;
  end: number;          // after the closing quote
}
export type Markup =
  | { kind: 'text' }
  | { kind: 'comment'; type: 'comment' | 'cdata' | 'bogus'; end: number; closed: boolean }
  | { kind: 'tag'; name: string; closing: boolean; attributes: ScannedAttribute[]; end: number; closed: boolean };

/** Classifies what starts at html[index], which must be "<". All positions are absolute. */
export function scanMarkup(html: string, index: number): Markup;
/** Finds the next closing tag of name at or after from; null when there is none, or it is not closed. */
export function findClosingTag(html: string, name: string, from: number): { start: number; end: number } | null;
/** Finds the end of a "<!--" comment that is already open at from; -1 when there is none. */
export function findCommentEnd(html: string, from: number): number;
```

閉じていないものの `end` は `html.length`。`findClosingTag()` は `</name` の直後が空白、`/`、`>` のものだけを閉じタグとする(大文字小文字は区別しない)。

- [ ] **Step 1(RED — 種類と終わり):** 表形式のテスト。`<` を先頭に置き、`rest` は残る文字列。

  | 入力 | 期待 |
  | --- | --- |
  | `< 2`、`<3`、`<<b>`、`<`、`<=` | `text` |
  | `<!-- a -->x`、`<!-- a --!>x`、`<!-->x`、`<!--->x`、`<!---->x`、`<!----!>x` | `comment`、閉じている、残り `x` |
  | `<!---!>x`、`<!-- a` | `comment`、閉じていない |
  | `<!x ' >x`、`<!DOCTYPE a ">">` の残り `">`、`<? ' >x`、`</ ' >x`、`</>x`、`</3>x` | `bogus`、最初の `>` で閉じる |
  | `<![CDATA[ a > b ]]>` | `cdata`、残り ` b ]]>` |
  | `</`、`<!`、`<?` | `bogus`、閉じていない |
  | `<p '>x`、`<p a=b'>x`、`<p =">x`、`<p a= >x` | `tag`、閉じている、残り `x` |
  | `<p a="x>y">z`、`<p a = '>'>z` | `tag`、残り `z` |
  | `<p a="x>`、`<p`、`<p a` | `tag`、閉じていない |

- [ ] **Step 2(RED — 名前と属性):** 名前と値の組を `deepEqual` で比べる。
  - `<IMG SRC="a.png"/>` → `img`、`[['src','a.png']]`。`</DIV x>` → `div`、`closing: true`。
  - `<video controls src=a.mp4>` → `[['controls',null],['src','a.mp4']]`。
  - `<p ='a onclick=x '>` → `[["='a",null],['onclick','x'],["'",null]]`。
  - `<a href=x/onclick=y>` → `[['href','x/onclick=y']]`。`<p/a/b>` → `[['a',null],['b',null]]`。
  - `<p a=\u00a0"x b=1>` → `[['a','\u00a0"x'],['b','1']]`。`<p a="1"b=2>` → 2つの属性。
  - `<img alt="a < b > c" src="a.png">` → 2つの属性。
  - `<\u212A>`(ケルビン記号)は `text`。`<a\u212A>` の名前は `a\u212A` のまま。
  - 各属性で `html.slice(valueStart, valueEnd) === value`(値がある場合)、名前は `html.slice(start, nameEnd)` の ASCII の英字だけを小文字にしたもの。`<p data-\u212A=1>` の名前は `data-\u212A` のまま。
- [ ] **Step 3(RED — `findClosingTag`):** `</script>`、`</SCRIPT x>`、`</script/>` を見つける。`</scripts>`、`</script`(閉じていない)では `null`。
- [ ] **Step 4:** 失敗を確認する: `npx tsx --test test/unit/html-scanner.test.ts`
- [ ] **Step 5(GREEN):** spec の判断 1 のとおりに実装する。1文字ずつ進め、部分文字列を作って正規表現にかけない。
- [ ] **Step 6:** テストとカバレッジ、型を確認する。

  ```bash
  npx tsx --test --experimental-test-coverage --test-coverage-include=src/html-scanner.ts --test-coverage-lines=80 --test-coverage-branches=80 test/unit/html-scanner.test.ts
  npm run check
  npm run test:unit
  ```

- [ ] **Step 7:** コミット: `feat: add an HTML scanner that follows the browser's tag rules`

### Task 2: 画像の変換を置き換える(判断 7、8)

**Files:** Modify `src/utils.ts`(`transformHtmlBlock()` から `rewriteAttributes()` まで)、Test `test/unit/utils.test.ts`、`test/unit/embed-images-transform.test.ts`

**Interfaces — Consumes:** Task 1 の `scanMarkup()`、`findClosingTag()`。**Produces:** `transformHtmlBlock()` の引数と戻り値は変えない。

- [ ] **Step 1(RED — 埋め込みなし):** `utils.test.ts` の `transformHtmlBlock` に追加する。`uri` は `fileUri(path.resolve('/doc', 'a.png'))`。
  - `<p>1 < 2 <img src="a.png"></p>` → `<p>1 < 2 <img src="${uri}"></p>`。`1 < 2, isn't it`、`<3`、`x << y`、`<!-->`、`<!-- a --!>`、`<p '>`、`<p a=b'>` の後ろでも `src` が変換される。
  - `<img src='http://x/" title="y'>` → `<img src="http://x/&quot; title=&quot;y">`。
  - `<img src="%3C/noscript%3E%22x.png">` → 出力の `src` の値に `<` と、囲みの途中の `"` がない(`convertImgPath()` は `"` を取り除く)。
  - 閉じていないタグは変えない: `<p title="oops>\n<img src=a.png>` は入力のまま。
  - `<script>"<img src=x.png>"</script x><img src="a.png">` は、後ろの `img` だけが変換される。
- [ ] **Step 2(RED — 埋め込みあり):** `embed-images-transform.test.ts` に、`<!-->`、`<p '>` の後ろの画像が埋め込まれることを追加する。
- [ ] **Step 3:** 失敗を確認する: `npx tsx --test test/unit/utils.test.ts test/unit/embed-images-transform.test.ts`
- [ ] **Step 4(GREEN):** `transformHtmlBlock()` と `rewriteAttributes()` を `scanMarkup()` に置き換える。`rewriteAttributes()` は、書き換えた値の `"` を `&quot;`、`<` を `&lt;` にする。`=` の前後の空白は残す(既存のテストで固定されている)。書き換えない属性は元の文字列のまま。自己閉じの正規化は今の条件(タグが `/>` で終わる)のままにする。`embedder` の有無による `<` の分岐と、使わなくなった `isRealImgTag()`、`isOpeningTag()`、`findRawTextElementEnd()`、`escapeRegExp()` を削除する。`findHtmlTagEnd()` と `getTagName()` はサニタイズが使うので残し、Task 3 で削除する。
- [ ] **Step 5:** `npm run test:unit` と `npm run check`。
- [ ] **Step 6:** コミット: `fix: find images after a "<" in raw HTML text`

### Task 3: サニタイズを作り直す(判断 2〜6、8 のトークン1つ分)

**Files:** Create `src/html-sanitizer.ts`、Modify `src/utils.ts`、Test `test/unit/sanitize-tag-scan.test.ts`(新規)

**Interfaces — Consumes:** Task 1。**Produces:**

```ts
export interface SanitizeOptions {
  removeWithContent?: boolean;
  startsInComment?: boolean; // a comment is still open from an earlier token
}
export function sanitizeRawHtml(html: string, mode: SanitizeMode, options?: SanitizeOptions):
  { html: string; report: SanitizeReport; commentOpen: boolean };
```

`startsInComment` と `commentOpen` はこのタスクで型と動作の両方を実装し、Task 4 で markdown-it につなぐ。`mode` が `none` のとき `commentOpen` は `false`。

- [ ] **Step 1(RED — すり抜け):** ブロック(`removeWithContent: true`)で、次の前置きのそれぞれに `<script>x</script>` と `<img src="a.png" onerror="x">` を続け、出力に `<script` と `onerror` が残らず、`<img src="a.png">` が残ることを確認する: `1 < 2 `、`1 < 2, isn't it `、`<3 `、`x << y `、`<!x ' >`、`<? ' >`、`</ ' >`、`<!-->`、`<!-- a --!>`、`<p '>`、`<p a=b'>`、`<p =">`。
- [ ] **Step 2(RED — 入力と出力の表):** `gfm`。「文」は `removeWithContent` なし、ほかはブロック。

  | 入力 | 出力 |
  | --- | --- |
  | `<video controls src="a.mp4">` | 同じ |
  | `<input disabled value=x>` | 同じ |
  | `<img\n  src="a.png"\n  width="10">` | 同じ |
  | `Map<String, List<int>>` | 同じ |
  | `<p ='a onclick=x '>` | `<p '>` |
  | `<p title="oops>\n<img src=a.png>` | `&lt;p title="oops>\n<img src=a.png>` |
  | `<div>\n<!-- note\n` | 同じ(`commentOpen: true`) |
  | `a <!x` | `a <!x>` |
  | 文: `<iframe <img src=x onerror=1>` | `&lt;iframe &lt;img src=x onerror=1>` |
  | `<textarea <img src=x onerror=1>>` | `&lt;textarea &lt;img src=x onerror=1>>` |
  | `<<script>x</script>img src=x onerror=1>` | `&lt;img src=x onerror=1>` |
  | `<</script>img src=x onerror=1>` | `&lt;img src=x onerror=1>` |
  | `<<!-- </noscript> -->img src=x onerror=1>` | `&lt;img src=x onerror=1>` |
  | `<a href=java onclick="1"script:x>` | `<a href=java script:x>` |
  | `<a href onclick=1 =javascript:x>` | `<a href>` |
  | `<img src="a" onerror="x"/>` | `<img src="a" />` |
  | `<script>a</script x>b` | `b` |
  | `<svg><text><![CDATA[1 > 0 & <b>]]></text></svg>` | `<svg><text>1 &gt; 0 &amp; &lt;b&gt;</text></svg>` |
  | `<svg><text><![CDATA[1 > 0]]></text></svg>` | 同じ |
  | `<![CDATA[ x ]]>` | 同じ |
  | `<![CDATA[ x > y` | `&lt;![CDATA[ x > y` |
  | `<noscript><p title="</noscript><script>x</script>">` | `script` 要素が残らない(下の注) |
  | `<p title="</NOSCRIPT><b>">x</p>` | `<p title="&lt;/NOSCRIPT>&lt;b>">x</p>` |
  | `<!-- </noscript> -->a` | `a` |
  | `a <` | `a &lt;` |

  注: `noscript` の中身は `<p title="` までで切り出されるので、`&lt;p title="` になり、続く `</noscript>` の後ろの `script` は取り除かれる。出力は `<noscript>&lt;p title="</noscript>">`。

- [ ] **Step 3(RED — `gfm-allow-style`):**
  - `<style>@media (width < 600px){a{color:red}}</style>`、`<style><!-- a{} --></style>`、`<style>/*<![CDATA[*/ a>b{color:red} /*]]>*/</style>` は同じ。
  - `<style>p::before{content:"<!--";}</style><p>after</p>` → `<style>p::before{content:"&lt;!--";}</style><p>after</p>`。
  - `<!-- <style>a{}</style> -->` → 空文字。`<div data-x="</style>">ok</div>` → `<div data-x="&lt;/style>">ok</div>`。
  - `<svg><style><img src=x onerror=1></style></svg>` に `onerror` が残らない。
- [ ] **Step 4(RED — コメントの状態):**
  - `<div>\n<!-- a\n` → `html` は入力と同じ、`commentOpen: true`。`<div><!-- </noscript> a` → `<div><!--`、`commentOpen: true`。
  - `startsInComment: true` で `<p title="x">y` → `html: ''`、`commentOpen: true`。`<p>x</p>\n-->\n<script>x</script><p>z</p>`(`removeWithContent: true` も指定)→ `-->\n<p>z</p>`、`commentOpen: false`。
  - `none` では入力のまま。
- [ ] **Step 5(RED — 処理時間と通知):**
  - それぞれ約 200 KB の `<a ` の繰り返し、`<a b="` の繰り返し + `>`、`<!--`、`<iframe ` + `>`、`<a </noscript ` + `>`、`<script>`、`<script>` + 末尾に `</script `、`<noscript>` が 20 秒以内に終わる(実測は 1.8 秒以下、カバレッジの計測中は約 4 秒。遅い環境に余裕を持たせる)。
  - `<a </noscript ` を 101 回繰り返した後に `<img src=x onerror=1>` を続けると、`<` が1つも残らない(やり直しの上限)。
  - 1 MB の `data:` を持つ `img` が 1 秒以内に終わり、出力が変わらない。
  - 判断 2〜6 の書き換えと、名前が `=` で始まる属性の削除は `report` に入らない。要素の除去と `on*` / `javascript:` の除去は今と同じく入る。
- [ ] **Step 6:** 失敗を確認する: `npx tsx --test test/unit/sanitize-tag-scan.test.ts`
- [ ] **Step 7(GREEN):** `utils.ts` のサニタイズの型と関数(`SanitizeMode` から `sanitizeRawHtml()` まで)を `html-sanitizer.ts` に移し、作り直す。
  - コメント、タグ、属性の処理を別の関数に分け、結果は文字列と次の位置で返す。
  - `noscript` / `style` の中身は、同じ関数を「中身の走査」の指定で呼び直して処理する。
  - やり直しの上限は定数 `MAX_LITERAL_RESCANS = 100`。
  - `utils.ts` は `html-sanitizer.ts` を再エクスポートし、不要になった `findHtmlTagEnd()` と `getTagName()` を削除する。
- [ ] **Step 8:** `npm run test:unit`、`npm run check`。Task 1 と同じ方法で `src/html-sanitizer.ts` のカバレッジが 80% 以上であることを確認する(テストは `sanitize-tag-scan.test.ts` と `utils.test.ts`)。
- [ ] **Step 9:** コミット: `fix: sanitize raw HTML with the browser's tag rules`

### Task 4: トークンをまたぐコメント(判断 2)

**Files:** Modify `src/markdown-it-sanitize.ts`、Test `test/unit/markdown-it-sanitize.test.ts`

**Interfaces — Consumes:** Task 3 の `startsInComment`、`commentOpen`。**Produces:** `installSanitizeRules()` の引数は変えない。

- [ ] **Step 1(RED):** `render()`(markdown-it を通す)で確認する。
  - `<div>\n<!-- note\n\n<p>Text</p>\n-->\n<p>After</p>\n</div>\n` → `<div>\n<!-- note\n-->\n<p>After</p>\n</div>\n`。
  - `<div>\n<!--\n\n<p>x</p>\n\n<p>y</p>\n-->\n</div>\n` → `x` と `y` がなく、`-->` が1つ。
  - 閉じる文字列が生 HTML にないとき: `<div>\n<!-- note\n\nPrivate note\n-->\n\n<p>After</p>\n` → コメントは開いたままで、`<!-- note` と `Private note` の間に `-->` が出力されない。
  - `x <? > <!-- ?> y`(文中のトークンの中で `<!--` が開く)の次の段落に `<b title="--><script>x</script>">` があるとき、`<script` が残らない。
  - コメントの途中の文中のタグ: `<div>\n<!-- a\n\ntext <b title="--><script>x</script>">t</b>\n` に `<script` が残らない。
  - 前のブロックで開いた `noscript`(`gfm-allow-style` では `style` も): `<div><noscript>\n\n<p title="</noscript><script>x</script>">\n` に、`&lt;` になっていない `</noscript><script` が残らない。
  - `</` で終わるブロックの次に `<p title="><img src=x onerror=1>">` があるとき、2つ目のブロックは変わらない。
  - `none` では、上の1つ目の入力がそのまま出力される。
  - `transformBlock` に実際の `transformHtmlBlock()` を渡し、`<div><noscript>\n\n<img src="%3C/noscript%3E%3Cimg src=x onerror=1%3E">\n` に、`&lt;` になっていない `</noscript` と `<img src=x` が残らない。
  - 同じ `md` で、コメントを閉じない文書に続けて `<p>x</p>` を変換しても、2回目の結果に影響しない。
- [ ] **Step 2:** 失敗を確認する: `npx tsx --test test/unit/markdown-it-sanitize.test.ts`
- [ ] **Step 3(GREEN):** `collect()` に「コメントが開いているか」の状態を持たせ、`html_block` と `html_inline` の両方で受け渡す。`md.core.ruler` に規則を1つ加え、変換を始めるたびに状態を初期化する。
- [ ] **Step 4:** `npm run test:unit`、`npm run check`。
- [ ] **Step 5:** コミット: `fix: track comments that span raw HTML blocks`

### Task 5: 結合テストと文書

**Files:** Modify `test/integration/extension.test.ts`、`CHANGELOG.md`、`guide/en/troubleshooting.md`、`guide/ja/troubleshooting.md`、`docs/superpowers/specs/20260713-03-embed-images-design.md`

- [ ] **Step 1:** 結合テストを追加する。既存の `_embed-images` のテストと同じく一時的な文書を `fixtures` に作り、`finally` で消す。内容は `<div>\n1 < 2\n<img alt="lt" src="…">\n</div>`(画像は実在するファイル)と `<video controls src="a.mp4"></video>`。HTML に書き出し、両方のタグが書いたとおり残ることを確認する。`embedImages` をオンにすると、画像が data URI になることも確認する。
- [ ] **Step 2:** `CHANGELOG.md` の未リリースの節の `### Fixes` に追加する。

  ```markdown
  * Fix: images and other tags disappeared from the output when they followed a `<` used as text in raw HTML (e.g. `1 < 2`)
  * Fix: raw HTML tags that have an attribute without a value were broken (e.g. `<video controls src="a.mp4">`)
  * Security: raw HTML sanitization now finds tags, attributes and comments by the same rules as browsers. Malformed HTML could previously keep disallowed elements and attributes in the output. A tag that is never closed is now shown as text
  ```

- [ ] **Step 3:** ガイドの「Tips for raw HTML」/「生 HTML を書くときの注意」の「Tag names in text.」/「文中のタグ名」の次に追加する。

  ```markdown
  **Unclosed tags.** A tag that is never closed, for example because the closing quotation mark is missing as in `<p title="note>`, can appear as text in the output unless `markdown-pdf.sanitize` is `"none"`.
  ```

  ```markdown
  **閉じていないタグ**: `<p title="note>` のように引用符を閉じ忘れるなどして閉じていないタグは、出力に文字として表示されることがあります(`markdown-pdf.sanitize` が `"none"` の場合を除く)。
  ```

- [ ] **Step 4:** `embedImages` の設計書の「別に扱う課題」の該当する項目に「[20261230-01](20261230-01-html-tag-scan-design.md) で対応」と書き添える。
- [ ] **Step 5:** `npm run check`、`npm run test:unit`、`npm run test:integration`(ビルドを含む)。
- [ ] **Step 6:** コミット: `docs: describe the raw HTML scanning fixes`

### Task 6: 確認とレビュー

- [ ] **Step 1:** 実装したコードを Chrome と突き合わせる(スクリプトは scratchpad に置き、コミットしない)。2〜5 ブロックの Markdown を `installSanitizeRules()` と実際の `transformHtmlBlock()` で変換し、断片に `%3C`、`%3E`、`%22` を含める。`gfm` / `gfm-allow-style` でそれぞれ 40,000 件以上、すり抜けが0件であること。入力は重複を除き、半分は「開いたままの `noscript` / `style` / コメント + 属性値」を組み合わせたものにする。`/` と `noscript` / `style` の間に取り除かれる属性を置いた断片も含める。先に、判断 7 の `<` の置き換えを外した版で抜け道を検出できることを確かめる(検出できなければ、入力の作り方を直す)。見つかった場合は、入力を単体テストに加えて直す。
- [ ] **Step 2:** 作業フォルダの Markdown の生 HTML で、`develop` と出力が一致すること(差があれば spec の「出力が変わる場合」に含まれること)。
- [ ] **Step 3:** `1 < 2` の後ろに画像がある文書を PDF、PNG、JPEG に書き出し、画像が表示されることを目で確認する。
- [ ] **Step 4:** superpowers:verification-before-completion に従って全テストを実行し、結果を記録する。
- [ ] **Step 5:** `develop` との差分全体を Fable 5.2 と Codex(GPT-6.2 Sol)でレビューする。修正は `AGENTS.md` の Review のとおりに再レビューする。
- [ ] **Step 6:** `develop` へのマージの承認を求める。プッシュは別に確認し、未修正の 2.2.0 の抜け道を公開することになる点を伝える。

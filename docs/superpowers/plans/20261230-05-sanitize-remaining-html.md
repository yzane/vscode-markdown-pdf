# サニタイズの対象を、実際に動く書き方に合わせる Implementation Plan

> **公開についての注意:** 修正版をリリースする前に origin へプッシュしない([設計書](../specs/20261230-05-sanitize-remaining-html-design.md)の冒頭を参照)。

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `gfm` と `gfm-allow-style` で、本文の生 HTML からスクリプトが動く書き方と、別のページに置き換わる書き方をなくす。

**Architecture:** 属性を取り除くかどうかの判定を、新しい `src/dangerous-attributes.ts` に移して広げる。要素の除去は、`src/html-sanitizer.ts` の `sanitizeTag()` に「タグだけを取り除く」扱いを足す。走査(`html-scanner.ts`)は変えない。

**Tech Stack:** TypeScript strict、`entities` 4.5(既存の依存)、`node:test` + `tsx --test`、`@vscode/test-cli`。依存パッケージは追加しない。

**Spec:** [20261230-05-sanitize-remaining-html-design.md](../specs/20261230-05-sanitize-remaining-html-design.md)

## Global Constraints

- **ブランチ:** `bugfix/sanitize-remaining-html`。作業場所は `.worktrees/bugfix-sanitize-remaining-html`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- タグだけを取り除く要素: `gfm` は `object`、`embed`、`link`。`gfm-allow-style` は `object`、`embed`。`none` はなし。
- 残す `http-equiv`: `content-type`、`content-language`、`x-ua-compatible`(大文字小文字は区別しない。文字参照は解釈しない)。
- 記録する名前: `http-equiv`、`<属性名>(javascript:)`、`<属性名>(external)`(属性名は小文字)と、固定の文字列 `attributeName(href)`。
- `getDisallowedTags()`、`html-scanner.ts`、通知とログの形式は変えない。
- 既存のテストは変更しない。コードのコメントは英語。コミットメッセージ、CHANGELOG、ガイドに、すり抜ける入力の具体例を書かない。
- 結合テストは `TEMP` と `TMP` に専用のフォルダを指定して実行する。

## Review Focus

- **`<meta charset="utf-8">` で始まる文書**(HTML から変換したもの): 出力が変わらず、通知も出ない(Task 1)。
- **`<use href="#icon">`**(文書の中で定義した図形): 変わらない(Task 1)。
- **`title="javascript: the good parts"`**: 変わらない(Task 1)。
- **空行を挟んで、`<object>` と `</object>` の間に Markdown を書いた文書**: 間の Markdown が変換されて残る(Task 2)。
- **`<embed>` と `</embed>` を対で書いた文書**: 後ろの内容が消えない(Task 2)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/dangerous-attributes.ts`(新規) | `describeDanger()` |
| `src/html-sanitizer.ts` | `describeDanger()` を移す。タグだけを取り除く扱い |
| `test/unit/dangerous-attributes.test.ts`、`test/unit/sanitize-removed-tags.test.ts`(新規)、`test/unit/markdown-it-sanitize.test.ts`、`test/integration/extension.test.ts` | テスト |
| `CHANGELOG.md`、`package.json`、`guide/{en,ja}/{troubleshooting,options}.md`、[20261230-01 の設計書](../specs/20261230-01-html-tag-scan-design.md) | 文書 |

---

### Task 1: 属性の判定

**Files:** Create `src/dangerous-attributes.ts`、`test/unit/dangerous-attributes.test.ts`、Modify `src/html-sanitizer.ts`

**Interfaces — Produces:** `describeDanger(tagName: string, attributeName: string, rawValue: string | null): string | null` — 名前は小文字。`rawValue` は書かれたままの値で、`=` がなければ `null`。取り除くときは記録する名前、残すときは `null` を返す。

- [x] **Step 1: 失敗するテストを書く**

入力と期待値の表にして、`describeDanger()` を直接呼ぶ。

| 要素 | 属性 | 値 | 期待値 |
| --- | --- | --- | --- |
| `a` | `onclick` | `x` / `null` | `onclick` |
| `a` | `one` | `x` | `null` |
| `a` | `href` | `javascript:x`、`JavaScript:x`、`java&#10;script:x`、`java&NewLine;script:x`、`java&Tab;script:x`、`java` + LF + `script:x`、`&#106;avascript:x`、`&#x6A;avascript:x`、`&#0000106avascript:x`、`javascript&colon;x`、`&#1; javascript:x`、`&nbsp;javascript:x` | `href(javascript:)` |
| `img` / `a` / `form` / `button` | `src` / `xlink:href` / `action` / `formaction` | `javascript:x` | `<属性名>(javascript:)` |
| `a` | `href` | `https://example.com/`、`#a`、`a.md`、`java script:x`、`%6Aavascript:x`、`x?javascript:x`、`&amp;#106;avascript:x`、空文字、`null` | `null` |
| `a` | `title` | `javascript: the good parts` | `null` |
| `meta` | `http-equiv` | `refresh`、`&#114;efresh`、`Cache-Control`、空文字、`null` | `http-equiv` |
| `meta` | `http-equiv` | `Content-Type`、`content-language`、`X-UA-Compatible` | `null` |
| `meta` | `charset` / `name` / `content` | `utf-8` / `viewport` / `0;url=a` | `null` |
| `p` | `http-equiv` | `refresh` | `null` |
| `use` | `href` / `xlink:href` | `a.svg#b`、`https://example.com/a.svg#b`、`&#9;a.svg#b`、` #b`、`&#9;#b`、`&nbsp;#b`、`&#x3000;#b`、空文字、`null` | `<属性名>(external)` |
| `use` | `href` | `javascript:x` | `href(javascript:)` |
| `use` | `href` / `xlink:href` | `#b`、`&#35;b` | `null` |
| `image` | `href` | `a.png` | `null` |
| `set` / `animate` / `p` | `attributename` | `href`、`&#104;ref`、` HREF `、`xlink:href`、`a:href` | `attributeName(href)` |
| `animate` | `attributename` | `x`、`fill`、`hreflang`、`null` | `null` |

`sanitizeRawHtml()` を通したテストも加える(`gfm`)。

- `<meta http-equiv="content-type" http-equiv="refresh" content="1">` → `<meta http-equiv="content-type" content="1">`
- `<meta charset="utf-8">` → 変わらず、記録も空
- `<set attributeName="href" to="x"/>` → `<set to="x"/>`、`strippedAttributes` は `['attributeName(href)']`
- 同じ入力を `none` で渡すと変わらない

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/dangerous-attributes.test.ts` → モジュールが見つからず FAIL
- [x] **Step 3: 実装する**

`html-sanitizer.ts` の `describeDanger()` を新しいファイルに移して広げ、呼び出しに `tag.name` を渡す。URL の値は、まず `decodeHTMLAttribute()` で戻す。`javascript:` は、そこから `[\t\n\r]` をすべて除き、先頭の `[\0-\x20\s]+` を除いた文字列で判定する。`use` の `#` は、戻しただけの文字列の先頭で判定する。`javascript:` を先に調べる。`null` は空文字と同じに扱う。`on*` の条件 `/^on[a-z]{3}/` は変えない。

- [x] **Step 4: 確認する** — `npm run test:unit`、`npm run check` → すべて成功。`npx tsx --test --experimental-test-coverage test/unit/dangerous-attributes.test.ts` → `src/dangerous-attributes.ts` の行・分岐が 80% 以上
- [x] **Step 5: コミットする** — `fix: judge attribute values in raw HTML the way browsers read them`

### Task 2: タグだけを取り除く要素

**Files:** Modify `src/html-sanitizer.ts`、`test/unit/markdown-it-sanitize.test.ts`、`test/integration/extension.test.ts`、Create `test/unit/sanitize-removed-tags.test.ts`

**Interfaces — Consumes:** Task 1 の `describeDanger()`(中身のサニタイズを通して使う)

- [x] **Step 1: 失敗するテストを書く**

`sanitize-removed-tags.test.ts`(`sanitizeRawHtml()`。断りがなければ `gfm` で、`removeWithContent` が `true` と `false` の両方):

| 入力 | 出力 | `removedElements` |
| --- | --- | --- |
| `a<object data="x.svg" onclick="y"><img src="x.png"></object>b` | `a<img src="x.png">b` | `['object']`(`strippedAttributes` は空) |
| `<OBJECT data=x><p onclick="y">t</p></OBJECT>` | `<p>t</p>` | `['object']`(`strippedAttributes` は `['onclick']`) |
| `a<embed src="x">b</embed>c<embed src="y"/>` | `abc` | `['embed', 'embed']` |
| `<link rel="stylesheet" href="x">` | 空文字 | `['link']` |
| `<<object>img src=x onerror=y>` | `&lt;img src=x onerror=y>` | `['object']` |
| `<objects>a</objects>` | 変わらない | `[]` |
| `<noscript><object data="x">a</object></noscript>` | `<noscript>a</noscript>` | `['object']` |

- `gfm-allow-style`: `link` は変わらない。`object` と `embed` は `gfm` と同じ。`<style>a{content:"<embed>"}</style>` → `<style>a{content:""}</style>`
- `none`: どれも変わらない。

`markdown-it-sanitize.test.ts`(既存の `render()` を使う):

- ブロックの `<object data="x">`、空行、`**a**`、空行、`</object>` → `<strong>a</strong>` が残り、`object` の文字がない。
- 文中の `a <object data="x">b</object> c` → `<p>a b c</p>\n`
- 文中の `a <embed src="x"> b` → `<p>a  b</p>\n`

`extension.test.ts`: `object`(中に `<img src="fallback.png">`)、`link`、`meta http-equiv="refresh"` を含む一時的な文書を、`sanitize` を `gfm`、`embedImages` を `false` にして HTML に書き出す(設定は既存のテストと同じく、終わったら元の値に戻す)。`body` に `<object`、`<link`、`refresh` がなく、`<img src="fallback.png">` があることを確かめる。

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/sanitize-removed-tags.test.ts test/unit/markdown-it-sanitize.test.ts` → 追加した分が FAIL
- [x] **Step 3: 実装する**

`Rules` に、タグだけを取り除く要素名の集合を足し(`getDisallowedTags()` に加えると、9 件であることを確かめる既存のテストが失敗する)、`buildRules()` でモードから作る。`sanitizeTag()` の先頭で調べ、`{ output: '', next: tag.end, dropped: true }` を返す。開始タグなら `report.removedElements` に名前を入れる。`SanitizeReport.removedElements` のコメント(`removed with their content`)を、`object` の中身は残ることに合わせて直す。`SanitizeMode` と `sanitizeRawHtml()` のコメントも、増えた対象に合わせる。

- [x] **Step 4: 確認する** — `npm run test:unit`、`npm run check`、`npm run build`、`npm run test:integration` → すべて成功
- [x] **Step 5: コミットする** — `fix: remove object, embed and link tags from raw HTML`

### Task 3: 文書

**Files:** Modify `CHANGELOG.md`、`package.json`、`guide/en/troubleshooting.md`、`guide/ja/troubleshooting.md`、`guide/en/options.md`、`guide/ja/options.md`、`docs/superpowers/specs/20261230-01-html-tag-scan-design.md`、spec と plan の進捗

- [x] **Step 1: `CHANGELOG.md`** の未リリースの節の先頭に `### Breaking Changes` を作り、次を書く。

```markdown
* Sanitization now also covers `<object>`, `<embed>` and `<link>`: with `markdown-pdf.sanitize` set to `"gfm"` (default) or `"gfm-allow-style"`, `<object>` and `<embed>` tags in the Markdown body are removed. `"gfm"` also removes `<link>`; `"gfm-allow-style"` keeps it. The content between `<object>` and `</object>`, such as a fallback image, is kept; without it, nothing is shown. To show an SVG file, use `<img>` or a Markdown image; to load a stylesheet, use `markdown-pdf.styles`
```

  `### Fixes` に次を書く。

```markdown
* Security: raw HTML sanitization now reads attribute values the way browsers do, and covers more attributes that can hold a script URL. It also removes `http-equiv` from `<meta>` (except `content-type`, `content-language` and `x-ua-compatible`), SVG `<use>` references other than `#id`, and SVG animations of `href`
```

- [x] **Step 2: ガイドの `troubleshooting.md`(英日を同じコミットで)**

  - モードの表の `"gfm-allow-style"`: 「`<style>` と `<link>` を残す」に変える。
  - 「`"gfm"` で除去される対象」: 段落「タグだけを取り除く要素」を加える。`<object>`、`<embed>`、`<link>` のタグを取り除き、`<object>` の中の代わりの内容は残すこと、SVG の表示には `<img>` か Markdown の画像を、CSS の読み込みには `markdown-pdf.styles` を使うことを書く。すぐ上の「ほかの場合はエスケープする」という段落は、GFM の禁止タグだけの説明であることを明記する。
  - 属性の一覧: `href` / `src` の行に `xlink:href`、`action`、`formaction` を加える。`<meta>` の `http-equiv`(3つの例外つき)、`<use>` の `#id` 以外の参照、`href` を変える SVG のアニメーションの行を加える。
  - 「文章の中のタグ名」のヒント: `<embed>` などのタグ名をそのまま書くと、文字が消えて通知も出ることを加える。
  - `<object>` などの扱いが変わった版の番号は書かない(リリースの準備で決まるため)。

- [x] **Step 3: `options.md`(英日)と `package.json`**: `gfm` の説明は、GFM の禁止タグに加えて `<object>`、`<embed>`、`<link>` を取り除くことを書く。`gfm-allow-style` の説明の `<style>` を「`<style>` と `<link>`」に変える。`package.json` は `'gfm-allow-style' keeps <style> and <link> for PDF layout customization` とする。
- [x] **Step 4: 前の設計書**の「別に扱う課題」のうち、`javascript:` の書き方の項目と、対象外の属性・要素の項目の末尾に「→ [20261230-05](20261230-05-sanitize-remaining-html-design.md) で対応」を付ける。
- [x] **Step 5: 確認してコミットする** — `npm run test:unit` → 成功(ガイドのリンクと構成のテストを含む)。`docs: describe the wider raw HTML sanitization`

## 最後の確認

- [ ] 実装したコードで、設計書の「試作による確認」をもう一度行い、結果を設計書に書く。スクリプトは設計のときに使ったものを使う(リポジトリには入れない)。
  - 個別の書き方: 97 種類を `gfm` と `gfm-allow-style` で HTML にし、Chrome と Firefox で開いてクリックする → 実行 0。36 種類は Chrome で PDF にも書き出す → 実行、移動、`javascript:` のリンクが 0。
  - ランダムな文書: 2つのモードで 15,000 件ずつ、シードを変えて2回 → 0 件。
  - 普通の文書: リポジトリの作業フォルダにあるすべての `.md`(`node_modules` を含み、`.git`、`.worktrees`、`.vscode-test` を除く)を3つのモードで変換し、`develop` と比べる → HTML と記録の差が 0。
  - 外部の CSS: `<link rel="stylesheet">` を含む文書を HTML と PDF にする → `gfm` では読み込まれず、`gfm-allow-style` では読み込まれる。
- [ ] `git diff develop --stat` に、上の表にないファイルがない。

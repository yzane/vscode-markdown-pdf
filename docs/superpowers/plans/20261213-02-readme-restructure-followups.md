# README 再構成の積み残し4件 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** README 再構成で残した4件(`styles` の `@` バグ、プレビュー画像の自動切り抜き、sample の作り直し、`styles` の説明文)を `develop` へのマージ前に片付ける。

**Architecture:** 製品コードの変更は、`fixHref()` の重複分岐の削除と、`buildStyleTags()` での `href` の属性エスケープ。画像の切り抜きは生成スクリプト側の純粋な関数として足し、sample は元ファイルを `guide/en/features.md` に変える。

**Tech Stack:** TypeScript、node:test(単体)、@vscode/test-cli + mocha(結合・生成)、pngjs(開発用の依存として追加)

**Spec:** `docs/superpowers/specs/20261213-02-readme-restructure-followups-design.md`

## Global Constraints

- 作業ブランチ: Task 1 は `bugfix/style-url-at-sign`、Task 2〜4 は `feature/guide-previews-and-sample`(どちらも `.worktrees/` 配下の worktree。`feature/readme-restructure` は 2026-12-13 に `develop` へマージ済み)。ブランチの切り替え・マージ・プッシュ・stash・reset をしない。
- コミットメッセージは conventional commits(`fix:` / `docs:` / `chore:` / `test:`)。`Co-Authored-By` などの帰属行を付けない。
- コードのコメントは英語。
- `guide/en/` と `guide/ja/` は同じコミットで直す。公開済みアンカー(`test/fixtures/guide-published-anchors.txt`)とファイル名を変えない。
- `node_modules` はリポジトリ直下へのジャンクション。`npm install` は依存の追加(`pngjs`、`@types/pngjs`)だけに使い、ほかのパッケージの版を動かさない。`package-lock.json` の差分が追加分だけであることを確かめる。
- 生成で出来た一時ファイル(`.tmp-readme-previews/`、`guide/en/features.{pdf,html,png,jpeg}`)をコミットに残さない。

## Review Focus

- `@` 以外の文字(`?`、`=`、`#`、`%20`、`+`、利用者が書いた `%40`)を含む https の URL も書いたとおりに `href` に入ること → Task 1 の結合テスト。
- `"` や `&` を含む URL で `<link>` が壊れないこと → Task 1 の単体テスト(`escapeHtmlAttribute`、`buildStyleTags`)と結合テスト。
- `markdown.styles` 側の経路でも同じ結果になること → Task 1 の結合テスト。
- ローカルパスの解決(`~`、絶対パス、相対パス)が変わっていないこと → 既存の `resolveHref` 単体テストと HTML スナップショットが通ること(Task 1)。
- 全面が背景色の PNG、背景と違う画素が端に接している PNG で切り抜きが壊れないこと → Task 2 の単体テスト。
- 透明な背景の PNG(アルファ 0)を背景として扱えること → Task 2 の単体テスト。
- sample の元を変えたあと、`guide/en/` に変換結果が残らないこと → Task 3 の後始末と `git status` の確認。

---

### Task 1: `styles` の URL の `@` が壊れるバグを直す

> 2026-12-13、Codex(gpt-6.2-sol)のレビューを受けて改訂。`href` の属性エスケープ、結合テストの待機と設定の復元、テストする URL の追加、`test/README` の修正を加えた。

**Files:**
- Modify: `src/extension.ts`(`fixHref()`)
- Modify: `src/utils.ts`(`escapeHtmlAttribute()` を追加、`buildStyleTags()`)
- Modify: `test/unit/utils.test.ts`
- Modify: `test/integration/extension.test.ts`
- Modify: `CHANGELOG.md`
- Modify: `test/README.md`、`test/README.ja.md`

**Interfaces:**
- Produces: `export function escapeHtmlAttribute(value: string): string`(`&` → `&amp;`、`"` → `&quot;`、`'` → `&#39;`、`<` → `&lt;`、`>` → `&gt;`。`&` を最初に置き換える。VS Code の `escapeAttribute` が置き換える3文字に `<` `>` を足したもの)

- [ ] **Step 1: 結合テストを書く(失敗するはず)**

`test/integration/extension.test.ts` に suite `Styles URL Tests` を足す。fixture は `checkbox.md` を使う。

```ts
const STYLE_URLS = [
  'https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css',
  'https://example.com/style.css?v=1.0',
  'https://example.com/a%20b+c.css#frag',
  'https://example.com/pkg%402/style.css',      // user-written %40 must stay as written
  'https://example.com/style.css?a=1&b=2',
  'https://example.com/a"b.css',
  "https://example.com/it's.css",
  ' https://example.com/padded.css ',          // surrounding spaces are written as set
];
const MARKDOWN_STYLE_URL = 'https://example.com/markdown@1/style.css';
```

手順:
- 設定は `markdown-pdf.styles` = `STYLE_URLS`、`markdown.styles` = `[MARKDOWN_STYLE_URL]`(`ConfigurationTarget.Global`)。変更前の値は、2つとも `config.inspect('styles')?.globalValue` で `try` の前に取っておく。実効値(`get`)を書き戻さない。
- 2つの設定の更新は、どちらも `try` の中で `await` する(2つ目の更新が失敗しても1つ目が残らないようにするため)。`finally` では、2つの復元をそれぞれ別の `try` / `catch` で囲み、片方が失敗してももう片方を必ず試す。復元の失敗は握りつぶさず、両方を試した後で投げ直す。両方の復元の完了を待ってからテストを終える。
- 変換の前に、前回の出力 `checkbox.html` が残っていれば消す(消せなければテストを失敗させる)。`executeMarkdownPdfCommand('checkbox.md', 'extension.markdown-pdf.html')` の後、既存の `waitForFile()` で出力を待つ。
- HTML の書き込みは非同期で(`exportHtml()` は `fs.writeFile` のコールバック式)、コマンドは完了を待たない。ファイルが出来た直後は中身が空や途中のことがあるので、読んだ内容が `</html>` を含むまで、500ms おきに最大 30 秒読み直す。
- 出力の削除は、検査が失敗しても走るように `finally` に置く。
- 検査: 出力 HTML から `<link rel="stylesheet" href="…" type="text/css">` を全部取り出し、`href` の値の `&quot;` `&#39;` `&lt;` `&gt;` `&amp;` を元に戻した配列を作る(`&amp;` を最後に戻す)。その配列が `STYLE_URLS` の各値と `MARKDOWN_STYLE_URL` を含むことを `assert.ok(hrefs.includes(url), url)` で確かめる。HTML 全体に対する `%40` の有無の検査はしない(利用者が書いた `%40` があるため)。
- エスケープの検査: 読み戻す前の HTML が `href="https://example.com/style.css?a=1&amp;b=2"` を含むこと(読み戻した後の比較だけでは、`&` がエスケープされていなくても通ってしまうため)。

HTML 変換はネットワークに出ない(`<link>` を書くだけ)。

- [ ] **Step 2: 失敗を確かめる**

Run: `npm run test:integration`
Expected: `Styles URL Tests` が失敗する(`@` が `%40`、`?v=1.0` が `?v%3D1.0` になっている)。ほかは通る。

- [ ] **Step 3: 単体テストを足す**

`test/unit/utils.test.ts`:

```ts
// resolveHref keeps URLs as written (passes before the fix; pins the contract)
assert.strictEqual(
  utils.resolveHref('https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css', '/home/user/doc.md', false, '/workspace'),
  'https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css'
);

// escapeHtmlAttribute
assert.strictEqual(utils.escapeHtmlAttribute('a&b"c<d>e'), 'a&amp;b&quot;c&lt;d&gt;e');
assert.strictEqual(utils.escapeHtmlAttribute("it's"), 'it&#39;s');
assert.strictEqual(utils.escapeHtmlAttribute('&amp;'), '&amp;amp;');
assert.strictEqual(utils.escapeHtmlAttribute('https://example.com/x@2.css'), 'https://example.com/x@2.css');

// buildStyleTags escapes href values (both markdown.styles and markdown-pdf.styles)
// with resolveHrefFn = (href) => href, includeDefaultStyles true, highlight false:
//   markdownStyles ['https://example.com/m.css?a=1&b=2'], markdownPdfStyles ['https://example.com/a"b.css']
assert.ok(style.includes('<link rel="stylesheet" href="https://example.com/m.css?a=1&amp;b=2" type="text/css">'));
assert.ok(style.includes('<link rel="stylesheet" href="https://example.com/a&quot;b.css" type="text/css">'));
```

`buildStyleTags` の既存テストの呼び出し方(`baseDir` など)に合わせる。

Run: `npm run test:unit` → `escapeHtmlAttribute` と `buildStyleTags` の新しいテストが失敗する。

- [ ] **Step 4: 実装する**

- `src/utils.ts`: `escapeHtmlAttribute()` を追加し、`buildStyleTags()` の2か所の `<link>` で `href` の値に使う。
- `src/extension.ts` の `fixHref()` から、`vscode.Uri.parse(href)` で http / https を判定して `hrefUri.toString()` を返す分岐とそのコメントを削除する。http / https / data の素通しは `utils.resolveHref()` が行う。関数のシグネチャと、それ以外の処理は変えない。
- `fixHref()` の前のコメントを次の内容に書き換える(コミットの URL は今のコメントにあるものをそのまま使う)。

```ts
/*
 * Resolves a stylesheet href from the settings via utils.resolveHref().
 * URLs (http/https/data) are kept as written. Local paths become file://
 * URLs: absolute paths and paths starting with ~ point to that location,
 * relative paths are resolved against the workspace folder or the Markdown
 * file.
 *
 * Originally based on fixHref() in VS Code's Markdown preview:
 * https://github.com/Microsoft/vscode/blob/0c47c04e85bc604288a288422f0a7db69302a323/extensions/markdown-language-features/src/features/previewContentProvider.ts#L95
 * VS Code itself now returns http:, https: and file: values unchanged and
 * escapes the attribute value.
 */
```

- [ ] **Step 5: 通ることを確かめる**

Run: `npm run test:unit` → 全件通過
Run: `npm run test:integration` → 全件通過(既存の HTML スナップショットに差分が出ないこと)

- [ ] **Step 6: CHANGELOG**

`CHANGELOG.md` の `## X.Y.Z (YYYY/MM/DD)` の欄、`### Changes` の後に:

```markdown
### Fixes

* Fix: stylesheets set by URL in `markdown-pdf.styles` were not applied when the URL contained `@` (e.g. a versioned CDN URL such as `water.css@2`)
```

- [ ] **Step 7: コミット**

```bash
git add src/extension.ts src/utils.ts test/unit/utils.test.ts test/integration/extension.test.ts CHANGELOG.md
git commit -m "fix: keep style URLs unchanged so that URLs containing @ work"
```

- [ ] **Step 8: `test/README` を今の生成物に合わせる**

`test/README.md` と `test/README.ja.md` の、`npm run sample` / `npm run update-readme-previews` を説明している箇所(それぞれ 13〜14 行目、30〜31 行目、57〜60 行目のあたり)を直す。

- sample: 元は `guide/en/features.md`、出力は `sample/features.{pdf,html,png,jpeg}`、リンク元はガイドの「Sample files」。
- プレビュー画像: 元はガイド(`guide/en/features.md`)の各機能の例、出力は `guide/images/`。余白は自動で切り落とされる。
- 直後のビルドの説明(62 行目のあたり)にある `pretest:*` / `presample` を、実際の npm script 名(`presample` / `preupdate-readme-previews`)に直す。

```bash
git add test/README.md test/README.ja.md
git commit -m "docs: update test README for the guide-based sample and preview images"
```

---

### Task 2: プレビュー画像を自動で切り抜く

**Files:**
- Create: `test/sample/trim-png.ts`
- Create: `test/unit/trim-png.test.ts`
- Modify: `test/sample/update-readme-previews.ts`
- Modify: `package.json`、`package-lock.json`(`pngjs`、`@types/pngjs` を devDependencies に)
- Modify: `guide/images/{PlantUML,mermaid,checkbox,container,math}.png`(作り直し)

**Interfaces:**
- Produces: `export function trimPngWhitespace(png: Buffer, margin = 8): Buffer`
  - 背景色 = 左上の画素(RGBA)。背景と違う画素を全部含む最小の矩形を求め、四方に `margin` px 足して(画像の端で止める)切り出した PNG を返す。
  - 背景と違う画素が1つも無ければ、入力をそのまま返す。

- [ ] **Step 1: 依存を足す**

Run: `npm install --save-dev pngjs @types/pngjs`
確認: `git diff --stat` が `package.json` と `package-lock.json` だけで、lock の差分が追加した2つ(とその依存)だけであること。

- [ ] **Step 2: 単体テストを書く(失敗するはず)**

`test/unit/trim-png.test.ts`。テスト内で `PNG`(pngjs)を使って画像を作る。

| ケース | 入力 | 期待 |
|---|---|---|
| 中央に内容 | 100x80 白、(40,30)-(59,49) が黒、margin 8 | 36x36、(8,8) が黒、(0,0) が白 |
| margin 0 | 同上 | 20x20 |
| 端に接する | 100x80 白、(0,0) は白、(1,0)-(20,10) が黒、margin 8 | 幅 29(x=0..28)、高さ 19(y=0..18) |
| 全面背景 | 50x50 白 | 入力と同じバッファ(`strictEqual`) |
| 透明な背景 | 50x50 アルファ 0、(10,10)-(19,19) が不透明の黒、margin 2 | 14x14 |

- [ ] **Step 3: 失敗を確かめる**

Run: `npx tsx --test test/unit/trim-png.test.ts`
Expected: モジュールが無いので FAIL

- [ ] **Step 4: `trimPngWhitespace` を実装する**

`PNG.sync.read` / `PNG.sync.write` を使う。入力のバッファや画素配列を書き換えず、新しい `PNG` に写す。

- [ ] **Step 5: 生成スクリプトに組み込む**

`test/sample/update-readme-previews.ts`:
- `fs.copyFileSync(generatedPng, finalPng)` を `fs.writeFileSync(finalPng, trimPngWhitespace(fs.readFileSync(generatedPng)))` に変える。
- suite 名を `Update Guide Preview Images`、test 名を `export guide preview snippets to guide/images/` に変える。

- [ ] **Step 6: 画像を作り直して確かめる**

Run: `npm run update-readme-previews`(無人で 1 分以内に終わる)
確認:
- 5枚の幅と高さを出し、どれもページ全体(800x600 など)ではないこと。`container.png` は色付きの帯が横いっぱいなので幅が広くてよい。
- 5枚を画像として開き、内容が欠けていないこと、図が崩れていないことを目で確かめる(Read ツールで開ける)。
- `git status` に `.tmp-readme-previews/` が残っていないこと。

- [ ] **Step 7: 通ることを確かめる**

Run: `npm run test:unit` → 全件通過

- [ ] **Step 8: コミット**

```bash
git add test/sample/trim-png.ts test/unit/trim-png.test.ts test/sample/update-readme-previews.ts package.json package-lock.json guide/images/PlantUML.png guide/images/mermaid.png guide/images/checkbox.png guide/images/container.png guide/images/math.png
git commit -m "chore: trim guide preview images automatically and regenerate them"
```

---

### Task 3: sample を `guide/en/features.md` から作り直す

**Files:**
- Modify: `test/sample/generate-sample.ts`
- Delete: `sample/README.{pdf,html,png,jpeg}`
- Create: `sample/features.{pdf,html,png,jpeg}`
- Modify: `guide/en/features.md`、`guide/ja/features.md`(Sample files の節)
- Modify: `docs/release-process.md`(必要なら)

Task 2 の後に行う(作り直した画像が sample に入るため)。

- [ ] **Step 1: 生成スクリプトを直す**

`generate-sample.ts`:
- 元ファイル: `guide/en/features.md`(定数名 `SAMPLE_SOURCE_MD`)。
- 変換結果は元ファイルの隣(`guide/en/features.<fmt>`)に出来る。`sample/features.<fmt>` にコピーし、`guide/en/` 側を消す。途中で失敗しても `guide/en/features.{pdf,html,png,jpeg}` が残らないよう `finally` で消す。
- test 名を `convert guide/en/features.md to all formats and copy to sample/` に変える。

- [ ] **Step 2: 作り直す**

```bash
git rm sample/README.pdf sample/README.html sample/README.png sample/README.jpeg
npm run sample
```

確認:
- `sample/features.{pdf,html,png,jpeg}` が出来て、空でないこと。
- `sample/features.png` を開き、チェックボックス・PlantUML・Mermaid・数式の画像が表示されていること(画像の相対パスが切れていないこと)。
- `git status` に `guide/en/features.pdf` などが残っていないこと。

- [ ] **Step 3: ガイドの説明を直す**

`guide/en/features.md` の `## Sample files`:

```markdown
This page converted to each output format:

- [pdf](../../sample/features.pdf)
- [html](../../sample/features.html)
- [png](../../sample/features.png)
- [jpeg](../../sample/features.jpeg)
```

`guide/ja/features.md` の同じ節は、見出しとアンカーを変えずに、説明を「このページの英語版を各形式に変換したものです。」、リンク先を同じ4つにする。

- [ ] **Step 4: リリース手順を確かめる**

`docs/release-process.md` の sample の手順(`npm run sample` を実行して `sample/*` をコミット)はファイル名を書いていないので、そのままでよい。`README` から作ると書いた箇所が他にあれば `guide/en/features.md` に直す。`AGENTS.md`、`.vscodeignore`(`sample/**`)は変更不要。

- [ ] **Step 5: 通ることを確かめる**

Run: `npm run test:unit` → 全件通過(ガイドのリンク切れ検査を含む)

- [ ] **Step 6: コミット**

```bash
git add test/sample/generate-sample.ts sample guide/en/features.md guide/ja/features.md docs/release-process.md
git commit -m "docs(sample): generate the sample from the features guide page"
```

---

### Task 4: `styles` の説明の書き出しを直す

**Files:**
- Modify: `guide/en/options.md`

- [ ] **Step 1: 1行目を直す**

`` #### `markdown-pdf.styles` `` の直下:

- 変更前: `  - A list of local paths to the stylesheets to use from the markdown-pdf`
- 変更後: `  - A list of stylesheets to use from the markdown-pdf, given as local paths or URLs`

日本語版(「スタイルシートのパスを指定します」)は変えない。

- [ ] **Step 2: 確かめてコミット**

Run: `npm run test:unit` → 全件通過

```bash
git add guide/en/options.md
git commit -m "docs: say that markdown-pdf.styles accepts URLs as well as local paths"
```

---

### Task 5: 全体の確認

- [ ] `npm run test:unit` 全件通過
- [ ] `npm run test:integration` 全件通過
- [ ] `git status` がきれい(一時ファイルが無い)
- [ ] `20261213-01` の plan の「検証記録」に、`@` のバグを直したこと(別途 issue 化を検討、と書いた箇所)を1行追記してコミット(`docs:`)

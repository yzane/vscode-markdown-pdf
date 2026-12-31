# `/` で始まる画像パスを、ワークスペースのフォルダから探す Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/` で始まる画像を、VS Code のプレビューと同じくワークスペースのフォルダから探し、すべての出力形式で表示する。

**Architecture:** `vscode` に依存しない `src/workspace-images.ts` が、`/img/a.png` を文書からの相対パスに直す。`src/utils.ts` の HTML の走査を使って `<img src>` にも適用する。`src/extension.ts` は、既存の画像の処理の前にこれを通すだけで、既存の変換と埋め込みは変えない。

**Tech Stack:** TypeScript strict、Node の `fs` と `path`、markdown-it、`node:test` + `tsx --test`、`@vscode/test-cli`。依存パッケージは追加しない。

**Spec:** [20261231-04-workspace-root-images-design.md](../specs/20261231-04-workspace-root-images-design.md)

## Global Constraints

- **ブランチ:** `feature/workspace-root-images`。作業場所は `.worktrees/feature-workspace-root-images`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- 条件を1つでも満たさない `src` は、1文字も変えない。
- `convertImgPath()`、`transformImageHref()`、`transformHtmlBlock()`、`src/embed-images.ts` の動作は変えない。既存のテストは変更しない。
- リンク、`srcset`、`<source>`、`poster` は変えない。
- コードのコメントは英語。ガイドは英語版と日本語版を同じコミットで変える。
- 結合テストは `TEMP` と `TMP` に専用のフォルダを指定して実行する。

## Review Focus

- **macOS と Linux の絶対パス**: ワークスペースに同じ並びのファイルがなければ、今と同じ画像が表示される(Task 1、Task 3)。
- **フォルダと同じ名前**: `/img` がフォルダのときは直さない(Task 1)。
- **壊れたパーセントエンコード**(`/img%FF.png`): パスの判定はエラーを投げずに `null` を返す(Task 1)。PDF などへの変換は、今も `convertImgPath()` がこのパスでエラーになる。既存の不具合なので、この計画では直さない。
- **`<img src='/a.png' alt="1 > 2">` や大文字の `<IMG SRC=/a.png>`**: `src` だけが変わる(Task 2)。
- **PDF の、文の途中の `<img>`**: 表示される(Task 3)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/workspace-images.ts`(新規) | `createWorkspaceImageResolver()` |
| `src/utils.ts` | 走査を `mapTags()` に分け、`rewriteImageSources()` を加える |
| `src/extension.ts` | `getDocumentWorkspaceFolder()` を分ける。画像の処理の前に、上の2つを通す |
| `test/unit/workspace-images.test.ts`(新規)、`test/unit/utils.test.ts`、`test/integration-workspace/` | テスト |
| `guide/en/usage.md`、`guide/ja/usage.md`、`test/fixtures/guide-published-anchors.txt`、`CHANGELOG.md`、`docs/issue-triage-wave3.md` | 文書 |

---

### Task 0: 準備

- [x] **Step 1:** `develop` が `63cd762` から進んでいれば、このブランチに取り込む(マージの前にユーザーの承認を得る)。
- [x] **Step 2:** `npm run test:unit`、`npm run check` → 成功

### Task 1: パスの判定

**Files:** Create `src/workspace-images.ts`、`test/unit/workspace-images.test.ts`

**Interfaces — Produces:**

```ts
/** Returns a path relative to the document, or null when the src has to stay as written. */
export type ImageSrcResolver = (src: string) => string | null;

export function createWorkspaceImageResolver(documentPath: string, workspaceFolder: string): ImageSrcResolver;
```

- [x] **Step 1: 失敗するテストを書く**

`fs.mkdtempSync()` で作ったフォルダに、`img/a.png`、`img/a b.png`、`img/C#.png`、`img/画像.png`、`.attachments/a.png`、`docs/sub/` を置く。フォルダの外(隣)に `secret.png` を置く。

```ts
const cases: Array<[document: string, src: string, expected: string | null]> = [
  ['docs/x.md', '/img/a.png', '../img/a.png'],
  ['docs/sub/x.md', '/img/a.png', '../../img/a.png'],
  ['x.md', '/img/a.png', './img/a.png'],
  ['docs/x.md', '/.attachments/a.png', '../.attachments/a.png'],
  ['docs/x.md', '/img/a%20b.png?v=1#top', '../img/a%20b.png?v=1#top'],
  ['docs/x.md', '/img/C%23.png', '../img/C%23.png'],
  ['docs/x.md', '/img/%E7%94%BB%E5%83%8F.png', '../img/%E7%94%BB%E5%83%8F.png'],
  ['docs/x.md', '/img/画像.png', '../img/画像.png'],
  ['docs/x.md', '/docs/../img/a.png', '../docs/../img/a.png'],
  // Stay as written
  ['docs/x.md', '/img/missing.png', null],
  ['docs/x.md', '/img', null],
  ['docs/x.md', '/', null],
  ['docs/x.md', '', null],
  ['docs/x.md', 'img/a.png', null],
  ['docs/x.md', '../img/a.png', null],
  ['docs/x.md', '//img/a.png', null],
  ['docs/x.md', '/%2Fimg/a.png', null],
  ['docs/x.md', '/%5Cimg/a.png', null],
  ['docs/x.md', '%2Fimg/a.png', null],
  ['docs/x.md', '/img/a.png/', null],
  ['docs/x.md', '\\img\\a.png', null],
  ['docs/x.md', '/../secret.png', null],
  ['docs/x.md', '/%2E%2E/secret.png', null],
  ['docs/x.md', '/img%FF.png', null],
  ['docs/x.md', '/img/a.png%00', null],
  ['docs/x.md', 'https://example.com/img/a.png', null],
  ['docs/x.md', 'data:image/png;base64,AAAA', null],
];
```

加えて:

- 一時フォルダに置いた `img/a.png` の絶対パス(Windows 以外では `/` で始まる)を渡す → `null`
- 文書がフォルダの外にあるとき、`/img/a.png` → `null`
- Windows のみ: `/img/a.png:stream`、`/C:/img/a.png` → `null`
- すべての OS: `/img\\a.png`(`img/a.png` を指す)→ `'../img\\a.png'`、`/img\\..\\..\\secret.png` → `null`。PDF への変換が、どの OS でも `\` を `/` とみなすため

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/workspace-images.test.ts` → モジュールが見つからず FAIL
- [x] **Step 3: `src/workspace-images.ts` に実装する**

  - 付け足す文字列は、作成時に1回だけ `path.relative(path.dirname(documentPath), workspaceFolder)` から作る。空なら `.`。`..` 以外の部分を含めば、常に `null` を返す関数にする。
  - 次の順に調べる。`src` の1文字目が `/` → `?` と `#` より前をデコード(失敗したら `null`)→ `\` を `/` に置き換え → 2文字目と最後の文字が `/` でない → Windows では `:` を含まない → つなげた場所がフォルダの中 → `fs.statSync()` でファイルがある。
  - つなげるのは `path.join()` で、`path.resolve()` は使わない(絶対パスとして解釈させないため)。
  - 中にあるかは `path.relative()` で調べる。`fs.statSync()` はそのほかの条件をすべて満たした後にだけ呼び、例外は「ない」とみなす。

- [x] **Step 4: 確認する** — 同じコマンド → PASS。`--experimental-test-coverage` で行・分岐が 80% 以上
- [x] **Step 5: コミットする** — `feat: find images that start with "/" in the workspace folder`

### Task 2: 生 HTML の `<img src>`

**Files:** Modify `src/utils.ts`(`transformHtmlBlock()` の周辺)、`test/unit/utils.test.ts`

**Interfaces:**

- Consumes: `ImageSrcResolver`(Task 1)
- Produces: `rewriteImageSources(html: string, resolve: ImageSrcResolver): string`

- [x] **Step 1: 失敗するテストを書く** — `resolve` は `(src) => src.startsWith('/img/') ? '..' + src : null` とする。

```ts
const cases: Array<[html: string, expected: string]> = [
  ['<img src="/img/a.png">', '<img src="../img/a.png">'],
  ["<p>\n<IMG alt=\"1 > 2\" SRC='/img/a.png' width=10/></p>", '<p>\n<IMG alt="1 > 2" SRC="../img/a.png" width=10/></p>'],
  ['<img src=/img/a.png>', '<img src="../img/a.png">'],
  ['<img src=" &#47;img/a.png&amp;b ">', '<img src="../img/a.png&amp;b">'],
  // Only the first of two attributes counts
  ['<img src="b.png" src="/img/a.png">', '<img src="b.png" src="/img/a.png">'],
  ['<img src src="/img/a.png">', '<img src src="/img/a.png">'],
  // Everything else stays as written
  ['<div class="page" />', '<div class="page" />'],
  ['<img src="b.png" />', '<img src="b.png" />'],
  ['<a href="/img/a.png">x</a>', '<a href="/img/a.png">x</a>'],
  ['<img srcset="/img/a.png 2x">', '<img srcset="/img/a.png 2x">'],
  ['<source src="/img/a.png">', '<source src="/img/a.png">'],
  ['<!-- <img src="/img/a.png"> -->', '<!-- <img src="/img/a.png"> -->'],
  ['<script>"<img src=/img/a.png>"</script>', '<script>"<img src=/img/a.png>"</script>'],
  ['<style><img src="/img/a.png"></style>', '<style><img src="/img/a.png"></style>'],
  ['<textarea><img src="/img/a.png"></textarea>', '<textarea><img src="/img/a.png"></textarea>'],
  ['<img src="/img/a.png"', '<img src="/img/a.png"'],
  ['', ''],
];
```

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/utils.test.ts` → 追加した分が FAIL
- [x] **Step 3: 実装する**

  - `transformHtmlBlock()` の走査を、内部の関数 `mapTags(html: string, mapTag: (html: string, start: number, tag: TagMarkup) => string): string` に移す。`transformHtmlBlock()` は `mapTags()` に `transformTag()` を渡すだけにする。閉じタグも今と同じく `mapTag` に渡す。
  - `rewriteImageSources()` は、`img` の開始タグの最初の `src` にだけ `resolve` を使う。`rewriteAttributes()` は値のない属性を飛ばすため、最初の `src` は先に `tag.attributes` から選び、値がなければタグを変えない。値は `decodeHTMLAttribute()` で戻し、`[\t\n\f\r ]` を前後から除いてから渡す。
  - `rewriteAttributes()` は `"` と `<` だけをエスケープする。文字参照を戻した値を渡すときは、先に `&` を `&amp;` にする。

- [x] **Step 4: 確認する** — 同じコマンド → 既存の分も含めて PASS。`npm run check` → 成功
- [x] **Step 5: コミットする** — `feat: rewrite the src of raw HTML images with a resolver`

### Task 3: 書き出しにつなぐ

**Files:** Modify `src/extension.ts`(`createDocumentIncludeReader()`、`convertMarkdownToHtml()`)、`test/integration-workspace/workspace.test.ts`、Create `test/integration-workspace/workspace/` の `docs/images.md`、`docs/missing-image.md`、`shared/parts/image.md`、`img/markdown.png`、`img/inline.png`、`img/block.png`、`img/included.png`(8×8 の、1色ずつ違う不透明な PNG。PDF では同じ画像が1つにまとめられるため、色を変える)

**Interfaces:**

- Consumes: `createWorkspaceImageResolver()`(Task 1)、`rewriteImageSources()`(Task 2)
- Produces: `getDocumentWorkspaceFolder(uri: vscode.Uri): string | undefined` — 文書と同じファイルシステムにあるフォルダの `fsPath`

- [x] **Step 1: 失敗する結合テストを書く**

`docs/images.md`:

```markdown
![markdown](/img/markdown.png)

Inline <img alt="inline" src="/img/inline.png"> image.

<p><img alt="block" src="/img/block.png"></p>

:[included](../shared/parts/image.md)
```

`shared/parts/image.md`(文書とは違う深さに置き、基準を取り違えると失敗するようにする): `![included](/img/included.png)`

`docs/missing-image.md`: `![missing](/img/missing.png)`

- HTML に書き出す → `alt` が `markdown`、`inline`、`block`、`included` の画像の `src` が、それぞれ `../img/<alt>.png`。`docs/missing-image.md` では `/img/missing.png` のまま。
- `embedImages` を `true` にして書き出す → 上の4つが `data:image/png;base64,` で始まり、`missing` は `/img/missing.png`。設定は `vscode.ConfigurationTarget.Global` で変え、`finally` で元に戻す(ワークスペースの `settings.json` は Git で管理しているため)。
- PDF に書き出す → `docs/images.pdf` の中の `/Subtype /Image` がちょうど4つ。画像が1つでも切れると、ブラウザが代わりの絵を入れるため数が変わる(Chrome で確認済み)。
- 作ったファイルは、テストの後に消す。

- [x] **Step 2: 失敗を確認する** — `npm run build && npx vscode-test --config .vscode-test.mjs --label integration-workspace` → 追加した分が FAIL
- [x] **Step 3: 実装する**

  - `createDocumentIncludeReader()` の `isSameFileSystem` の確認を `getDocumentWorkspaceFolder()` に移し、両方で使う。
  - `convertMarkdownToHtml()` で、フォルダがあるときだけ `createWorkspaceImageResolver(filename, folder)` を作る。
  - `md.renderer.rules.image`: `transformImageHref()` に渡す値を `resolver?.(href) ?? href` にする。
  - `installSanitizeRules()` に渡す2つの関数を、次の表のとおりにする。`R` は `rewriteImageSources()`、`T` は `transformHtmlBlock()`。`R` を先に通す。

| | HTML ブロック | 文の途中 |
| --- | --- | --- |
| フォルダなし | 今と同じ | 今と同じ |
| PDF・PNG・JPEG | `R` → `T` | `R` |
| HTML | `R` | `R` |
| HTML(`embedImages`) | `R` → `T` | `R` → `T` |

- [x] **Step 4: 確認する** — Step 2 のコマンド → PASS。`npm run check`、`npm run test:unit`、`npm run test:integration` → 成功
- [x] **Step 5: コミットする** — `feat: show images that start with "/" from the workspace folder`

### Task 4: 文書

**Files:** Modify `guide/en/usage.md`、`guide/ja/usage.md`、`test/fixtures/guide-published-anchors.txt`、`CHANGELOG.md`、`docs/issue-triage-wave3.md`、spec と plan の進捗

- [x] **Step 1: ガイドの「Share an HTML file with its images」の節の前に、次の節を加える**

```markdown
<a id="image-paths"></a>

## Paths of images

A relative path, such as `![](images/photo.png)`, starts from the folder of the document.

A path that starts with `/`, such as `![](/images/photo.png)` or `<img src="/images/photo.png">`, starts from the workspace folder that contains the document, as in the VS Code preview. When several folders are open, only the folder that contains the document is used. For Azure DevOps Wiki files, open the root folder of the wiki, which contains `.attachments`.

If the image is not there, or the document is not in an open folder, the path is used as written: an absolute path on your computer, such as `/home/user/photo.png` (on Windows, on the drive of the document; in HTML output without embedded images, on the drive of the HTML file).

- **In an included file**, both kinds of paths start from the exported document or its workspace folder, not from the included file. A path that starts with `/` therefore points to the same image in every file.
- **In HTML output**, a path that starts with `/` is written as a relative path, such as `../images/photo.png`, when the image is in the workspace folder. Like other relative paths, it no longer works when the HTML file is moved without the images. To avoid this, [embed the images](#embed-images).
- **Links**, such as `[text](/docs/page.md)`, are not changed.
```

```markdown
<a id="image-paths"></a>

## 画像のパス

`![](images/photo.png)` のような相対パスは、文書のフォルダが基準です。

`![](/images/photo.png)` や `<img src="/images/photo.png">` のように `/` で始まるパスは、VS Code のプレビューと同じく、文書が入っているワークスペースのフォルダが基準です。複数のフォルダを開いているときは、文書が入っているフォルダだけを使います。Azure DevOps Wiki のファイルでは、`.attachments` が入っている、Wiki のルートのフォルダを開いてください。

そこに画像がない場合や、文書が開いているフォルダに入っていない場合は、書かれたままのパスを使います。`/home/user/photo.png` のような、コンピューター上の絶対パスになります（Windows では、文書と同じドライブの中を探します。画像を埋め込まない HTML 出力では、HTML ファイルと同じドライブです）。

- **Include したファイルの中**: どちらのパスも、Include したファイルではなく、エクスポートする文書のフォルダとワークスペースのフォルダが基準です。そのため、`/` で始まるパスは、どのファイルに書いても同じ画像を指します。
- **HTML 出力**: 画像がワークスペースのフォルダにあれば、`/` で始まるパスは `../images/photo.png` のような相対パスで書き出されます。ほかの相対パスと同じく、HTML ファイルだけを移すと画像が表示されなくなります。これを避けるには、[画像を埋め込んで](#embed-images)ください。
- **リンク**: `[text](/docs/page.md)` などのリンクは変わりません。
```

- [x] **Step 2: `usage.md#image-paths` を `guide-published-anchors.txt` の末尾に加える** — `npx tsx --test test/unit/guide-docs.test.ts test/unit/guide-structure.test.ts` → PASS
- [x] **Step 3: `CHANGELOG.md` の未リリースの節の `### Changes` に加える**

```markdown
* Images whose path starts with `/`, such as `![](/images/photo.png)`, are now found in the workspace folder that contains the document, as in the VS Code preview. If the image is not there, the path is used as written, as before. In HTML output, the path of an image found this way is written relative to the document (`../images/photo.png`). See [Paths of images](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#image-paths) [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) [#447](https://github.com/yzane/vscode-markdown-pdf/issues/447)
```

- [x] **Step 4: `docs/issue-triage-wave3.md` の #90 のメモ(`sec-90`)に、実装した日と返信案を加え、候補の一覧の7番目の行も更新する**(リリース後にユーザーが投稿する)

````markdown
This is available in version X.Y.Z. An image path that starts with `/`, such as `![](/img/test.png)`, is now found in the workspace folder that contains the Markdown file, as in the VS Code preview. It works for PDF, HTML, PNG and JPEG, and also for `<img src="/img/test.png">`.

Open the folder that contains `img` in VS Code (File > Open Folder), then export. See [Paths of images](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#image-paths) for details.

I am closing this issue as completed.
````

  和訳(確認用): 「バージョン X.Y.Z で対応しました。`![](/img/test.png)` のように `/` で始まる画像のパスを、VS Code のプレビューと同じく、Markdown ファイルが入っているワークスペースのフォルダから探します。PDF・HTML・PNG・JPEG のすべてと、`<img src="/img/test.png">` で使えます。VS Code で `img` の入っているフォルダを開いて(「ファイル」>「フォルダーを開く」)から、エクスポートしてください。詳細は「画像のパス」を参照してください。対応済みとして、この issue をクローズします。」

- [x] **Step 5: コミットする** — `docs: describe image paths that start with "/"`

## 最後の確認

- [x] spec の「動作が変わる場合」の各行を、ビルドした拡張で確かめる。変わらないとした行は、`develop` の出力と比べる。(画像がワークスペースにある・ない、文書がフォルダの外にある、HTML 出力の行を書き出しで確かめた。2か所に同じパスの画像がある行、`outputDirectory`、`<base>` の行は、コードで確かめた。)
- [x] `docs/images.md` と同じ書き方の文書を PDF と PNG に書き出し、4つの画像が表示されることを目で確かめる。
- [x] 2つのフォルダに、同じ名前で中身の違う画像を置いて開き、文書が入っているフォルダの画像が使われることを見る。
- [x] フォルダの外にある文書と、絶対パスの画像の書き出しが、`develop` と同じ結果になる(書き出しは Windows で比べ、WSL ではパスの変換だけを比べた)。
- [x] WSL で `test/unit/workspace-images.test.ts` が成功する(`utils.test.ts` は WSL に依存パッケージがないため動かさず、`rewriteImageSources()` と `transformImageHref()` だけを確かめた)。
- [x] `git diff develop --stat` に、上の表にないファイルがない。

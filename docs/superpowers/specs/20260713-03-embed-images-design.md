# HTML 出力への画像埋め込み `markdown-pdf.embedImages` 設計

> **改訂 7 (2026-12-29):** `develop`(`119d3dc`)と照合し、全面的に書き直した。それ以前の版(改訂 1〜6)は git 履歴(`2b0707e` まで)を参照。主な変更:
>
> - 主な根拠を [issue #236](https://github.com/yzane/vscode-markdown-pdf/issues/236) に改めた(HTML への埋め込みをそのまま要望している)。[PR #358](https://github.com/yzane/vscode-markdown-pdf/pull/358) は Markdown の書き出しであり、目的だけが重なる。
> - **ワークスペース外の画像も埋め込む。** root 包含チェック、`resolveEmbedRootPath()`、`uri` の受け渡しを取りやめた(判断 4)。
> - **別のコンピューター上の画像(UNC)は、ファイルに触れる前に除外する**(判断 5)。
> - 埋め込めなかったローカル画像を、ログに加えて画面でも通知する(判断 6)。
> - 状態(残り容量と警告)を `createImageEmbedder()` に集約し、`EmbedImagesContext` をなくした(判断 7)。
> - 読み込み後のサイズ再確認を取りやめた(判断 8)。
> - 文書の更新先を README からユーザーガイドと CHANGELOG に改め、実装と同じブランチで行う。
>
> **追補 (2026-12-29、マージ前レビューの反映):** `a.png#gh-dark-mode-only` のような `#` 付きの画像は、SVG 以外なら埋め込む。ログの絶対パスはファイル名だけにする。拡張パス(`\\?\UNC\`)、重複した属性、`none` モードの文中の `script` / `style` / `textarea` の扱いを明記した。

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] spec 作成+レビュー反映(2026-07-13、改訂 6 まで)
- [x] `develop` との照合と書き直し(2026-12-29、改訂 7)
- [x] 実装 plan の書き直し([20260713-03-embed-images.md](../plans/20260713-03-embed-images.md)、2026-12-29)
- [x] 改訂 7 のユーザー確認(2026-12-29)
- [x] 実装・テスト(`feature/embed-images`、2026-12-29)
- [x] ガイド(英日)と CHANGELOG の更新(実装と同じブランチ、2026-12-29)
- [x] #236 / #358 への返信案を棚卸し文書に記載(2026-12-29)
- [x] `develop` へマージ(2026-12-29)
- [x] #358 へ返信+クローズ(2026-12-29 確認済み)
- [x] リリース後に #236 へ返信+クローズ(**投稿は要ユーザー承認**)(2027-01-01)

## 背景・目的

書き出した HTML は画像をリンクで参照する。そのため HTML を人に送る、別の場所へ移す、`outputDirectory` で別フォルダに出力する、のいずれでも画像が表示されなくなる。

- [issue #236](https://github.com/yzane/vscode-markdown-pdf/issues/236)(open、👍 3): HTML 出力で画像を Base64 で埋め込む設定の要望。上の問題をそのまま挙げている。
- [PR #358](https://github.com/yzane/vscode-markdown-pdf/pull/358)(open): 画像を埋め込んだ **Markdown** を書き出すコマンド。「1ファイルで渡したい」という目的は重なるが、出力形式が違う。MIME が `image/png` 固定で、画像が1つ読めないだけで全体が失敗するため、コードは流用しない。

本設定は PC 内の画像を HTML に埋め込む。`markdown-pdf.stylesInline`([#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)、`develop` に取り込み済み・未リリース)と併用すると、PC 内の画像と `markdown-pdf.styles` の CSS が1つの HTML に入る。

### 検討して見送った案

CSS・画像・Web 上のリソース・図をすべて1つの HTML に入れる設定(Chromium 経由で取得)を 2026-12-29 に検討した。要望が見つからず、Web 上のリソースは相手がオンラインなら表示できるため、今回は作らない。オフライン表示の要望が出たら別の spec で扱う。

## 現状(`develop` `119d3dc` で確認)

画像参照の書き換えは2経路ある。

1. **Markdown の画像記法**: `convertMarkdownToHtml()` が `md.renderer.rules.image` を差し替え、`utils.transformImageHref(href, type, filename)` を呼ぶ。`html` では `decodeURIComponent(href)` して引用符を除く。
2. **生 HTML の `img`**: `installSanitizeRules()` の第4引数 `transformBlock` で処理する。`html` 出力では渡されない。また `html_block` にだけ適用され、文中の `img`(`html_inline`)は変換されない。

実測で確認した挙動(2026-12-29。分類・読み込み・UNC の除外は、使い捨ての試作でも spec どおりに動くことを確認した):

| 入力 | 結果 |
| --- | --- |
| `![](img%zz.png)` | markdown-it が `img%25zz.png` に直すため、例外にならない |
| `![](img%FF.png)` | `decodeURIComponent` が `URIError` を投げ、変換全体が失敗する |
| `![](file:///C:/x/a.png)` | markdown-it の `validateLink` が拒否し、画像にならない。`file:` は生 HTML でのみ現れる |
| `![](images\a.png)` | `images%5Ca.png` になる(`\` は decode 後に現れる) |
| `path.resolve('C:\\ws', '//host/share/a.png')` | `\\host\share\a.png`(UNC)になる |
| 応答しない UNC への `fs.realpathSync()` | 約21秒止まる |
| `picture` の `source srcset` や `img srcset` が読めず、`src` だけ埋め込み済み | ブラウザは `srcset` 側を選び、画像が壊れて表示される |

## 設計判断

### 判断 1: 設定は `markdown-pdf.embedImages`(boolean、既定 `false`)

埋め込みは HTML を大きくするため、既定はオフ。設定値は型検査されないので `=== true` で判定する(`stylesInline` と同じ)。

### 判断 2: HTML 出力だけに適用する

PDF / PNG / JPEG では Chromium がローカル画像を直接読めるため、埋め込む利点がない。オンでも現行どおり処理する。

### 判断 3: 対象は `img` の `src`。Markdown の画像記法と、生 HTML(ブロックと文中の両方)

- `installSanitizeRules()` に省略可能な第5引数 `transformInline` を追加し、`html_inline` にも適用できるようにする。省略時は現行どおり。
- `srcset`(`img` と `source`)、CSS の `url(...)`、Web 上の画像、PlantUML(サーバーの URL)、Mermaid は対象外。
- **`srcset` がローカルファイルを指す場合は警告する。** `src` を埋め込んでも画像が壊れて表示されるため(現状の表)。
- 埋め込みのために走査するときは、`img` の `src` 以外を書き換えない。`transformHtmlBlock()` が行う自己終了タグの正規化(`<div/>` → `<div></div>`)は適用しない。

### 判断 4: ワークスペース外の画像も埋め込む

以前の版は、文書が指す任意のファイルが出力に入るのを防ぐため、ワークスペース内に限っていた。これを取りやめる。

- PDF 出力は `convertImgPath()` で絶対パスにするだけで、範囲を制限していない。HTML だけ厳しくしても一貫しない。
- `docs` だけを開いて `../images/a.png` を使うような普通の文書で画像が欠ける。

残るリスクは、他人の文書に書かれたパスの画像が、気付かないまま HTML に入ること。次で抑える。

- 既定はオフ。信頼できない文書では使わないことを、設定の説明とガイドに書く。
- **画像の拡張子を持つファイルだけを埋め込む。** シンボリックリンクはリンク先の拡張子で判定する(`logo.png` → `.env` を防ぐ)。

### 判断 5: 別のコンピューター上の画像は、文書が同じ共有にあるときだけ埋め込む

Windows では UNC パスに触れるだけで、そのサーバーへ接続する。文書に書かれたパスで知らないサーバーへ接続することと、応答待ちで止まることを避ける。

- 解決後のパスの root が `\\` で始まるときは、`path.parse(documentPath).root` と(大文字小文字を無視して)一致する場合だけ続ける。それ以外は失敗として扱う。
- **この判定は文字列だけで行い、`realpathSync` / `statSync` / `readFileSync` より前に置く。** `%5C%5Chost`、`%2F%2Fhost`、`file://host/share` も、解決後に判定するため同じ扱いになる。
- `\\?\` と `\\.\` で始まるパスも埋め込まれない(`?` は `%3F` と書かれた場合も、root が一致しないため失敗になる)。
- 利用者が作ったジャンクションやシンボリックリンクの先がネットワーク上にある場合は、対象外としない(文書の内容だけでは作れないため)。

### 判断 6: ローカル画像が埋め込めなかったら、ログと画面で知らせる

埋め込めたと思って HTML を渡してしまうのを防ぐ。

- **警告する**: 見つからない、読めない、大きすぎる、対応していない拡張子、別の共有、不正なパス、`#` 付きの SVG、ローカルを指す `srcset`。
- **警告しない**: `http:` / `https:` / `data:` などの URL、`//host/...`(ブラウザは Web の URL として扱う)、空の `src`。
- どの場合も元の参照を残し、書き出しは続ける。
- 画面の通知は手動の書き出し時に1回だけ(「Show Details」でログを開く)。保存時の自動書き出しではログだけ。`notifySanitize()` と同じ形にする。

### 判断 7: ロジックは `src/embed-images.ts` に置き、状態は `createImageEmbedder()` にまとめる

`vscode` とログに依存しないモジュールにして、単体テストで確認できるようにする。書き出し1回ごとに1つ作り、残り容量と警告を内部に持つ。`utils.ts` からは型だけを import する。

### 判断 8: サイズ上限は1ファイル 10MB、合計 100MB。確認は読み込み前だけ

巨大なファイルで拡張機能が止まるのを防ぐため、`statSync` のサイズで判定する。以前の版にあった読み込み後の再確認は、root 包含という境界がなくなり、守る対象が「確認直後にファイルが大きくなった場合」だけになるため取りやめる。残り容量からは、実際に読んだバイト数を引く。

### 判断 9: 生 HTML の属性値は、文字参照を1回だけ decode してから使う

`<img src="a&amp;b.png">` は `a&b.png` を指す。`entities` の `decodeHTMLAttribute()` を使う。markdown-it 経由で入っている 4.5.0 を直接 import するため、`dependencies` に `entities`(`^4.5.0`)を加える。Markdown の画像記法は markdown-it が decode 済みなので適用しない。埋め込めないときは、元の属性の文字列をそのまま残す。

## アーキテクチャ

### `src/embed-images.ts`(新規)

```ts
export const EMBED_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const EMBED_IMAGES_TOTAL_MAX_BYTES = 100 * 1024 * 1024;

export interface ImageEmbedder {
  /** Takes a src that has no HTML character references left. Returns null when the original has to stay. */
  embedSrc(src: string): string | null;
  /** Same as embedSrc() for a raw HTML attribute value; decodes character references exactly once. */
  embedHtmlAttribute(rawValue: string): string | null;
  /** Records a warning when a raw srcset value refers to a local file. */
  checkSrcset(rawValue: string): void;
  /** One entry for each local image that stays a reference. */
  getWarnings(): readonly string[];
}

export function createImageEmbedder(
  documentPath: string,
  limits?: { maxFileBytes?: number; maxTotalBytes?: number },
): ImageEmbedder
```

**`src` の分類**(先に一致したもの):

1. 空文字 → 対象外(警告なし)。
2. `\\` で始まる → ローカルパス。
3. `//` で始まる → 対象外(警告なし)。
4. `file:` → `new URL()` と `fileURLToPath()` に**そのまま**渡す(先に decode すると二重になる)。例外は失敗。
5. 2文字以上のスキーム(`https:` など)→ 対象外(警告なし)。1文字は `C:` のようなドライブとみなす。
6. それ以外 → ローカルパス。

**ローカルパス**: `?` と `#` 以降は除く → `decodeURIComponent` を1回(例外は失敗)→ Windows 以外では `\` を `/` に置換(PDF 出力の `convertImgPath()` に合わせる)→ `path.resolve(path.dirname(documentPath), p)`。引用符は除かない(`it's.png` を読めるようにする)。

**読み込み**(順序を守る):

1. UNC の判定(判断 5)。
2. 拡張子の判定: png / jpg / jpeg / gif / svg / webp / bmp / avif / ico。
3. `realTarget = fs.realpathSync(path)`。`realTarget` の拡張子も同じ表で判定し、MIME はこちらで決める。
4. `fs.statSync(realTarget)` で通常ファイルか、1ファイルの上限と残り容量以内かを確認する。
5. `fs.readFileSync(realTarget)` → `data:<mime>;base64,<...>`。残り容量から実際のバイト数を引く。
6. `#` 以降があるとき、SVG なら失敗とする(Chrome は data URI の SVG の一部だけを表示できず、全体を表示することを確認済み)。ほかの形式では data URI の末尾に残す(CSS の `[src$="#gh-dark-mode-only"]` などが引き続き効くように)。属性内でエスケープが必要な文字を含む場合は除く。

失敗はすべて警告に記録して `null` を返し、例外を投げない。警告には文書に書かれた `src` と理由(fs のエラーは `code`)を入れ、絶対パスは入れない(ログにホームフォルダ名を残さないため)。`src` 自体が絶対パスのときは、ファイル名だけを入れる。長い `src` は 200 文字で切る。

**`checkSrcset()`**: 値を1回 decode し、カンマと空白で分けた候補のどれかがローカルなら、最初のものを挙げて警告する。`data:` で始まる値は無視する。

**生 HTML の走査**: 同じ名前の属性が複数あるときは、ブラウザと同じく最初のものだけを扱う。サニタイズ後も `script` / `style` / `textarea` が残るモードでは、文中のその中身は文字列なので変換しない(エスケープされるモードでは、中の `img` が実際の画像になるため変換する)。

**拡張パス**: `\\?\UNC\` で始まるパスは、ルートからサーバーを区別できないため、常に「別の共有」とみなす。

### `src/markdown-it-sanitize.ts`

`installSanitizeRules()` に第5引数 `transformInline?: (html: string) => string` を追加し、`html_inline` の sanitize 後に適用する。

### `src/utils.ts`

- `transformImageHref(href, type, filename, embedder?)`: `html` のとき `embedder?.embedSrc(href)` を先に試し、`null` なら現行の処理に進む。現行の `decodeURIComponent` は失敗時に元の `href` を使うようにする(設定がオフでも `img%FF.png` で書き出し全体が失敗しなくなる。意図した変更)。
- `transformHtmlBlock(html, filename, embedder?)`: `embedder` があるときは `img` の `src` を `embedHtmlAttribute()` に渡し、`null` なら元の属性をそのまま残す。`img` と `source` の `srcset` は `checkSrcset()` に渡す。自己終了タグは正規化しない。`embedder` がなければ現行どおり。

### `src/extension.ts`

- `convertMarkdownToHtml()`: `type === 'html'` かつ設定が `=== true` のとき `createImageEmbedder(filename)` を作り、画像記法・ブロック・文中の3か所に渡す。戻り値に `embedWarnings: readonly string[]` を加える。引数は変えない。
- `notifyEmbedWarnings(warnings, isOnSave)` を追加し、`markdownPdf()` のループ後に `notifySanitize()` と並べて呼ぶ。複数形式の書き出しでも、`html` の警告を後の形式で上書きしない。

### 設定(`package.json`)

```jsonc
"markdown-pdf.embedImages": {
  "type": "boolean",
  "default": false,
  "markdownDescription": "If set to true, embed local images in the exported HTML file instead of linking to them, so that they are still shown when the file is moved or sent to someone. Applies to HTML output only. Images on the web stay links. Do not enable this for documents you do not trust: any image file on your computer that the document refers to is copied into the HTML file."
}
```

## 文書(実装と同じブランチで更新)

- `guide/en/options.md`・`guide/ja/options.md`: 新しい分類「HTML options」に `markdown-pdf.embedImages` を追加する。一覧表は英日とも英語表記にそろえる。見出しがないと `guide-structure.test.ts` が失敗する。
- `guide/en/usage.md`・`guide/ja/usage.md`: `<a id="embed-images"></a>` 付きの節を追加する。使い方、`stylesInline` との併用、埋め込まれないもの(Web 上の画像、PlantUML、Mermaid、`srcset`、CSS の `url()`)、上限、信頼できない文書への注意を書く。返信からリンクするので `test/fixtures/guide-published-anchors.txt` に追記する。
- `guide/en/styling.md`・`guide/ja/styling.md`: `styles-inline` の節にある「文書内の画像は埋め込まれない」の項目から、上の節へリンクする。
- `CHANGELOG.md`: 未リリースの節の `### Changes` に設定の追加(#236)、`### Fixes` に `img%FF.png` の件を書く。
- README は変更しない(`What's New` はリリース作業で更新する)。
- 「1ファイルで完結する」とは書かない(対象外のものが残るため)。

## テスト

- **単体(`test/unit/embed-images.test.ts`、新規)**: 分類と読み込みの各分岐。特に次を固定する。
  - 文書フォルダの外の画像(`../a.png`、絶対パス)が埋め込まれる。
  - 別の共有の UNC は、`fs.realpathSync` / `statSync` / `readFileSync` を**1度も呼ばずに**失敗する(Windows のみ。`\\host\...`、`%5C%5Chost...`、`%2F%2Fhost...`、`file://host/...`)。
  - `logo.png` がシンボリックリンクで `.env` を指すとき失敗する(リンクを作れない環境では skip)。
  - 警告する場合としない場合(判断 6)。警告に絶対パスが入らない。
  - 1ファイルの上限、合計の上限。
- **単体(既存ファイルに追加)**: `transformImageHref()`、`transformHtmlBlock()`、`installSanitizeRules()` の `transformInline`。既存のテストは変更せずに通ること。
- **結合(`test/integration/extension.test.ts`)**: 画像記法、ブロックの `img`、文中の `img`、文書フォルダの外の画像、存在しない画像を含む文書を HTML に書き出し、結果を確認する。オンのまま PDF を書き出せることも確認する。
- **手動**: 書き出した HTML を別フォルダへ移してブラウザで表示する。存在しない画像で通知が出て、保存時の自動書き出しでは出ない。

## 別に扱う課題(今回は直さない)

- PDF / PNG / JPEG で、生 HTML の `<img src="img%zz.png">` があると `convertImgPath()` が `URIError` を投げ、書き出し全体が失敗する。画像記法の `![](img%FF.png)` でも同じ。
- HTML 出力で `![](a%23b.png)` が `a#b.png` になり、画像が表示されない。引用符を含むファイル名(`it's.png`)も引用符が消える。設定をオンにして埋め込めた場合は起きない。
- PDF / PNG / JPEG で文中の `img` が変換されない。
- 生 HTML のブロックに `1 < 2` のような `<` があると、`transformHtmlBlock()` と `sanitizeRawHtml()` が次のタグと続けて1つのタグとみなす。後者は設定に関係なく `<img src=...>` を `<imgsrc=...>` に壊すことがある。埋め込みの走査では対処済み。[20261230-01](20261230-01-html-tag-scan-design.md) で対応。
- HTML 出力の相対リンク化([#371](https://github.com/yzane/vscode-markdown-pdf/pull/371))。

## 関連する PR

[#464](https://github.com/yzane/vscode-markdown-pdf/pull/464)(ローカルの PlantUML)と [#465](https://github.com/yzane/vscode-markdown-pdf/pull/465)(draw.io)は、描いた図を data URI で埋め込む。本設定は `data:` を対象外とするため、内容は衝突しない。同じ箇所(`extension.ts`、ガイド、CHANGELOG)を変更するので、取り込む順序によって競合の解消が必要になる。

## 受け入れ条件

- オンの HTML 出力で、画像記法と生 HTML(ブロックと文中)のローカル画像が data URI になる。文書フォルダやワークスペースの外でも同じ。
- 別の共有の UNC にはアクセスしない。
- 埋め込めないローカル画像は元の参照のまま残り、書き出しは成功し、ログと画面で分かる。
- オフのとき、および PDF / PNG / JPEG では、出力が現行と一致する(`img%FF.png` の件を除く)。
- `npm run test:unit`、`npm run check`、`npm run build`、`npm run test:integration` が成功し、`src/embed-images.ts` の行・分岐カバレッジが 80% 以上。

# 画像 base64 埋め込みによる自己完結 HTML 出力 `markdown-pdf.embedImages` 設計

> 改訂 (2026-07-13): Codex レビューを反映。パストラバーサル防御を「opt-in + アローリストのみ」から「許可 root への realpath 包含 + 通常ファイル判定 + サイズ上限」へ強化(Critical 指摘)。decode 例外・Windows パス・query/fragment の正規化順序を契約に明文化。raw HTML 経路のフォールバックを「原文スライス保持」が成立する `string | null` 契約へ変更。スコープ文言を `img[src]` に限定。

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-7)で、[#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) を再実装で採用すると決定した。

#358 が実際に追加するのは「Markdown ファイル自体を画像 base64 埋め込み付きでエクスポートする新コマンド」(md 出力)だが、その根底の目的は "one markdown, one file" — **依存ファイルなしの 1 ファイルで共有したい**という要望である。本採用はこれを「HTML 出力への画像インライン化」という形で満たす再解釈であり、md エクスポート自体はスコープ外とする(実装完了時の #358 クローズ返信でこの読み替えを明示する。なお PR 実装には MIME を `image/png` 固定にするバグもあり patch 流用は不可)。

現行の HTML 出力は画像を相対パス(または `file://`)のまま参照するためポータブルではない。base64 インライン化の前例は KaTeX フォント(`buildKatexStyleTag()`)と絵文字(`buildEmojiTag()`)のみで、ドキュメント画像は対象外である。

## 現状

画像参照の書き換えは 2 経路ある([extension.ts](../../../src/extension.ts) / [utils.ts](../../../src/utils.ts)):

1. **Markdown image トークン経路**: `convertMarkdownToHtml()` 内で `md.renderer.rules.image` を差し替え、`utils.transformImageHref(href, type, filename)` を適用する。
   - `type === 'html'`: `decodeURIComponent(href)` + 引用符除去(相対パスのまま)。
   - それ以外: `convertImgPath()` で `file://` 絶対 URL 化。
2. **raw HTML 経路**: `installSanitizeRules()` の第 4 引数に渡す変換関数で html_block / html_inline を処理する。現行は `type !== 'html' ? (h) => utils.transformHtmlBlock(h, filename) : undefined` であり、**html 出力時は raw HTML 変換自体が注入されない**。`transformHtmlBlock()` は `<img>` の `src` を `convertImgPath()` で書き換え、加えて非 void 要素の自己終了タグを開閉ペアに正規化する。**`transformImgTag()` は `src` 属性を常に二重引用符付きで再構築する**ため、「src 値を変えなければ原文のまま」は現行実装では成立しない(引用符・空白の表記が変わる)。

`buildKatexStyleTag()` には「url スキャン → 拡張子 MIME マップ → 基準ディレクトリ包含ガード → base64 data URI 化」の確立したイディオムがあり、設計を流用する。

## 設計判断

### 判断 1: 設定は `markdown-pdf.embedImages`(boolean、既定 `false`)とする

- 候補: (a) `embedImages` boolean、(b) `imageMode` enum(`"default"` / `"embed"` など)。
- **決定: (a) boolean。** 現時点で必要な状態は「埋め込む / 埋め込まない」の 2 値のみで、第 3 のモードの具体的な需要は確認されていない(YAGNI)。boolean は Settings UI 上のチェックボックスになり最も分かりやすい。
- **必ず opt-in(既定 false)。** 埋め込みは出力を肥大化させ、エンコードコストもかかるため。設定読み取りは `=== true` で境界検証する。

### 判断 2: 埋め込みは HTML 出力時のみ行う

- pdf / png / jpeg では Chromium がローカル画像を `file://` で直接読めるため埋め込みの利用者価値がなく、一時 HTML の肥大化とエンコード時間だけが増える。
- したがって `embedImages: true` でも pdf / png / jpeg 出力の画像処理は現行どおり(`convertImgPath()`)とし、設定は無視する。README にこの適用範囲を明記する。

### 判断 3: 2 経路の両方を埋め込み対象にする(対象は `img[src]` のみ)

Markdown image トークン経路だけを変換すると、raw HTML の `<img src="...">` が相対参照のまま残る。html 出力かつ `embedImages: true` のときに限り、これまで注入していなかった raw HTML 変換パスを有効化する。

- 対象は Markdown image トークンと raw HTML の **`img` 要素の `src` 属性のみ**。`srcset` 属性、`<picture><source srcset>`、CSS `url(...)` は対象外(やらないこと参照)。したがって本機能の主張は「`img[src]` について自己完結」であり、「あらゆる画像参照の自己完結」ではない。README・受け入れ条件もこの粒度で書く。
- 副作用として、`transformHtmlBlock()` の自己終了タグ正規化が html 出力(embed 有効時のみ)にも適用される。非 html 出力で検証済みの正規化であり、**意図的に受け入れる**。

### 判断 4: パストラバーサル防御 — 許可 root への realpath 包含 + 通常ファイル判定 + サイズ上限(opt-in・アローリストは補助線)

脅威モデル: 埋め込みは「ブラウザが画像を表示する」を「参照先ファイルのバイト列を共有可能な出力へ複製する」に変える。悪意ある Markdown / raw HTML が `<img src="../../秘密ファイル.png">`、絶対パス、あるいは**画像拡張子を持つシンボリックリンク**で文書外のファイルを出力へ吸い出すリスクがある。また `fs.readFileSync` は上限なしだと巨大ファイル・特殊ファイルで Extension Host をブロックし得る。

初稿では「opt-in + 拡張子アローリストのみ(ディレクトリ制限なし)」としたが、レビューで「アローリストは `../../*.png`・シンボリックリンク・巨大ファイルを防げない」と指摘され、防御として不成立と判断した。以下に改める:

1. **許可 root への包含チェック(主防御)**: 参照を解決した後、`fs.realpathSync()` で実体パスを求め(シンボリックリンク脱出の防止)、許可 root の realpath 配下にあることを `path.relative()` で検証する(`buildKatexStyleTag()` のガードと同じ判定式)。許可 root は**文書が属するワークスペースフォルダ**(`vscode.workspace.getWorkspaceFolder(uri)`。マルチルート対応)、文書がワークスペース外の場合は**文書のディレクトリ**とする。root 外の参照は埋め込まず warning ログの上でフォールバックする。
   - トレードオフ: ワークスペース外の共有アセット(例 `~/pictures/logo.png`)は埋め込めなくなる。正当な `../assets/` はワークスペース内なら従来どおり通る。外部参照の解禁は、必要になった時点で明示的な追加設定(許可ディレクトリのリスト)として別途検討する(今回は実装しない)。
2. **通常ファイル判定**: `fs.statSync()`(realpath 後)で `isFile()` を確認する。ディレクトリ・FIFO 等はフォールバック。
3. **サイズ上限**: stat のサイズが**ファイル単体上限**(定数 `EMBED_IMAGE_MAX_BYTES = 10 * 1024 * 1024`)を超える場合、および変換 1 回あたりの**合計上限**(定数 `EMBED_IMAGES_TOTAL_MAX_BYTES = 100 * 1024 * 1024`)を超過する場合は埋め込まず warning ログの上でフォールバックする。合計の追跡は変換単位のクロージャで行う(下記アーキテクチャ)。上限は読み込み**前**に stat で判定し、巨大ファイルを読まない。
4. **拡張子 → MIME アローリスト**(補助線): 一致しない参照は埋め込まない。
5. **opt-in 既定 off**(補助線): 信頼できない文書を embed 有効で変換しない選択が利用者に残る。README のセキュリティ注記に「embed 有効時、文書が参照するワークスペース内の画像ファイルの内容が出力 HTML に複製される。信頼できない文書では有効にしないこと」を記載する。

補足(SVG): SVG を data URI で `<img src>` に埋めた場合、ブラウザは SVG 2 の secure static/animated モードで処理し、スクリプト・外部参照を無効化するため、**`<img>` コンテキストに限れば**新たなスクリプト実行経路は増えない。ただし出力 HTML から data URI を取り出して単独文書として開けば別であり、この限定を spec 上の前提として明記しておく。

## スコープ

### やること

- 設定 `markdown-pdf.embedImages`(boolean、既定 `false`)を追加する。
- `src/utils.ts` に埋め込みヘルパー(包含チェック・サイズ上限込み)と画像 MIME マップを追加する(下記)。
- `transformImageHref()` に embed 対応を追加する(html 出力 + embed 有効時に data URI を返す)。
- `transformHtmlBlock()` の `src` 変換を `string | null` 戻りの関数注入に対応させ、`null` 時は**属性の元スライスを保持**する(`transformImgTag()` の再構築を回避)。
- `src/extension.ts` の注入分岐変更と、変換単位の合計サイズ追跡。
- unit test(下記テスト戦略)。

### やらないこと

- Markdown(.md)形式でのエクスポート(#358 本来のコマンド。クローズ返信で読み替えを明示する)。
- pdf / png / jpeg 出力への埋め込み適用(判断 2)。
- リモート画像(http/https)のダウンロード埋め込み(ネットワーク・SSRF 系の考慮が別次元。リモート URL は無変換で残す)。
- **`srcset` / `<picture><source>` / CSS `url(...)` の埋め込み**(対象は `img[src]` のみ。README にも明記。要望が出たら follow-up)。
- ワークスペース外ファイルの埋め込み許可設定(判断 4 のトレードオフ参照。必要になったら明示的な許可ディレクトリ設定として別 spec)。
- fragment(`#...`)付き参照の埋め込み(SVG スプライトの `#symbol` 参照は data URI 化で意味が失われるため、埋め込まずフォールバックする)。
- front-matter からの `embedImages` 上書き。
- README / CHANGELOG 更新は次期リリース作業で一括反映(記載要件は本 spec に列挙)。
- GitHub への返信・PR クローズ操作(実装完了後に別途実施)。

## アーキテクチャ

### 設定スキーマ(`package.json`)

```jsonc
"markdown-pdf.embedImages": {
  "type": "boolean",
  "default": false,
  "markdownDescription": "Embed local images referenced by Markdown image syntax and raw HTML img[src] as base64 data URIs in HTML output, producing a single self-contained file. Applies to HTML export only. Only files inside the document's workspace folder are embedded (falls back to the original reference otherwise). Note: enabling this copies the bytes of referenced image files into the output — do not enable for untrusted documents."
}
```

### 画像 MIME マップとヘルパー(`src/utils.ts`)

```ts
const IMAGE_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
};

export const EMBED_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const EMBED_IMAGES_TOTAL_MAX_BYTES = 100 * 1024 * 1024;

export interface EmbedImageResult {
  dataUri: string;
  bytes: number;
}

/**
 * Encodes a local image reference as a data URI, or returns null when the
 * reference is not embeddable (remote URL, data URI, fragment reference,
 * unknown extension, outside allowedRoot, not a regular file, over size
 * limits, unreadable). Callers fall back to the non-embedding transform
 * on null. Never throws.
 */
export function embedImageAsDataUri(
  src: string,
  filename: string,
  allowedRoot: string,
  remainingBytes: number,
): EmbedImageResult | null
```

`embedImageAsDataUri` の契約(順序も含めて規定):

1. **query / fragment の分離を decode より前に行う**(生 `src` の `?` / `#` は URL の区切り。decode 後に切るとファイル名の一部である `%23` → `#` を誤って切除する)。fragment が付いていた場合は `null`(埋め込み対象外。やらないこと参照)。query は除去して続行する。
2. `decodeURIComponent` + 引用符除去。**不正な `%` シーケンス(`URIError`)は catch して `null`** + warning ログ。
3. スキーム判定: `http:` / `https:` / `data:` 等 → `null`(無変換で残す対象)。`file:` URL は `url.fileURLToPath()` でファイルシステムパスへ変換する(自前の文字列加工をしない)。**Windows のドライブレター(`C:\...` / `C:/...`)を URL スキームと誤判定しない**こと — スキーム判定の前に `path.isAbsolute()` / `path.win32.isAbsolute()` を確認するか、1 文字スキームをパスとして扱う。UNC パス(`\\server\share\...`)もパスとして扱う。
4. スキームなしの相対参照は `path.resolve(path.dirname(filename), href)` で解決(絶対パスはそのまま)。
5. 拡張子(小文字化)が `IMAGE_MIME` にない → `null`(意図的な仕様のためログしない)。
6. `fs.realpathSync()` で実体パスを求め(失敗 = 不存在等は `null` + warning)、`path.relative(realAllowedRoot, realTarget)` が `..` 始まりまたは絶対なら `null` + warning(包含チェック。`allowedRoot` 側も realpath 済みで比較)。
7. `fs.statSync().isFile()` でなければ `null` + warning。サイズが `EMBED_IMAGE_MAX_BYTES` 超、または `remainingBytes` 超なら `null` + warning(読み込み前に判定)。
8. `fs.readFileSync` で読み、`{ dataUri: 'data:<mime>;base64,<...>', bytes }` を返す。読み込み失敗は warning + `null`。
9. **全経路で throw しない。**

### `transformImageHref()` の拡張(`src/utils.ts`)

```ts
export interface EmbedImagesContext {
  allowedRoot: string;
  consumeBudget(bytes: number): boolean;  // 実装は extension.ts 側クロージャ(下記)
  remainingBytes(): number;
}

export function transformImageHref(
  href: string,
  type: string,
  filename: string,
  embed?: EmbedImagesContext,
): string
```

- `type === 'html'` かつ `embed` 指定時: `embedImageAsDataUri(href, filename, embed.allowedRoot, embed.remainingBytes())` を試み、成功したら `embed.consumeBudget(result.bytes)` を呼んで `dataUri` を返す。`null` なら現行 html 挙動(decoded 相対パス)へフォールバック。
- 第 4 引数省略時は現行挙動(既存呼び出し・既存テストの互換維持)。

### `transformHtmlBlock()` の src 変換注入(`src/utils.ts`)

```ts
export function transformHtmlBlock(
  html: string,
  filename: string,
  srcTransform?: (src: string, filename: string) => string | null,
): string
```

- `srcTransform` 省略時は現行どおり `convertImgPath` を使う(常に string を返すため既存挙動は不変)。
- `srcTransform` が **`null` を返した場合、`transformImgTag()` は `src` 属性の元スライスをそのまま出力に残す**(値・引用符・空白の再構築をしない)。これにより「埋め込めない `<img>` は原文のまま」が実際に成立する(現行の `transformImgTag()` は src を常に二重引用符で再構築するため、この変更なしには成立しない)。
- embed 用には `(src, filename) => { const r = embedImageAsDataUri(...); ...; return r ? r.dataUri : null; }` 相当のクロージャを渡す。

### `convertMarkdownToHtml()` の注入分岐と合計サイズ追跡(`src/extension.ts`)

```ts
const embedEnabled = type === 'html'
  && (vscode.workspace.getConfiguration('markdown-pdf')['embedImages'] === true);
// Workspace folder containing the document, or the document's directory when outside any workspace.
const allowedRoot = embedEnabled ? resolveEmbedRoot(uri) : undefined;
let embedRemaining = utils.EMBED_IMAGES_TOTAL_MAX_BYTES;  // conversion-scoped budget
```

- 合計サイズの追跡は**変換 1 回のスコープのクロージャ変数**で行う(`utils.ts` のヘルパーは per-file の純粋関数のまま保ち、状態を持たせない)。
- image トークン経路・raw HTML 経路の両方が同じ budget クロージャを共有する。
- raw HTML 変換の注入は 3 分岐: 非 html → 現行 / html + embed → `srcTransform` 付き / html 単独 → `undefined`(現行)。

## エラーハンドリング

- 個々の画像の埋め込み不成立(root 外・サイズ超過・非通常ファイル・decode 失敗・読み込み失敗)は該当画像のみフォールバックし、export 全体は継続する。これらは `logWarn` に対象(可能ならパス)付きで記録する。未知拡張子・リモート URL・fragment 付きは意図的な対象外のためログしない。
- ヘルパーは throw しない。予期しない例外は既存の `convertMarkdownToHtml()` の catch(`reportError`)が最終防衛線となる。

## テスト戦略

### 自動テスト

- `test/unit/embed-image.test.ts`(新規): `embedImageAsDataUri`
  - **MIME マップ全件の table-driven test**(png / jpg / jpeg / gif / svg / webp / bmp / avif / ico。fixture は数バイトのダミー)。
  - `http://` / `https://` / `data:` URL → null。
  - 未知拡張子・拡張子なし → null。
  - 不存在ファイル → null(throw しない)。
  - **不正な `%` シーケンス(`img%zz.png` 等)→ null(URIError を漏らさない)**。
  - 相対パス(`./img.png`、`../img.png`)の `filename` 基準解決(root 内なら成功)。
  - `file:///` URL 入力(`fileURLToPath` 経由)。
  - **Windows ドライブパス(`C:\...`、`C:/...`)・UNC パスがスキーム誤判定されない**(Windows 実行時)。
  - **`%23` を含むファイル名(`img#1.png`)が decode 前の fragment 分離で壊れない**。query 付き(`img.png?v=1`)は除去して解決。**fragment 付き(`sprite.svg#icon`)→ null**。
  - 大文字拡張子(`.PNG`)。
  - **root 外参照(`../../outside.png`、絶対パスで root 外)→ null**。
  - **root 外実体を指すシンボリックリンク(root 内の `link.png` → 外部ファイル)→ null**(symlink 作成不可の環境では skip 可)。
  - **ディレクトリを指す参照 → null**。
  - **`EMBED_IMAGE_MAX_BYTES` 超のファイル → null**(fixture は上限定数を小さく差し替えられる設計にするか、スパースな大ファイルを避けて上限をテスト用に注入可能にする)。**`remainingBytes` 不足 → null**。
- 既存 transform 系テストに追加:
  - `transformImageHref`: embed 指定 + html でローカル画像 → data URI。リモート URL / 埋め込み不能 → decoded フォールバック。第 4 引数省略で現行挙動(既存テスト無修正)。budget 消費の呼び出し。
  - `transformHtmlBlock`: `srcTransform` が string を返す → 置換。**`null` を返す → `src` 属性が原文スライスのまま(単一引用符・無引用符・属性間空白が保存される)**。省略時は現行挙動(回帰)。comment / `<script>` / `<style>` / `<textarea>` 内は注入時も不変。
- 既存回帰: `npm run test:unit` / `npm run check` / `npm run build`。

### 手動確認(開発用 Extension Host)

- Markdown 画像 + raw HTML `<img>`(相対・絶対・`file://`・リモート URL 混在)を含む文書を `embedImages: true` で HTML export し、ワークスペース内のローカル画像が `data:` URI になり、単一ファイルを別ディレクトリ / 別マシンに移しても表示されること。
- ワークスペース外の画像参照がフォールバックされ、OutputChannel に warning が出ること。
- `embedImages: false` / 未設定で現行と同一出力(回帰)。`embedImages: true` のまま PDF export が成功する(設定無視)。
- 存在しない画像参照を含めても export が完了し、warning が出ること。

## README / CHANGELOG 記載要件(次期リリース時)

- Options に `markdown-pdf.embedImages`: 目的(`img[src]` の自己完結 HTML)、適用範囲(HTML 出力のみ / `srcset`・CSS `url()` は対象外)、埋め込み対象はワークスペースフォルダ内のファイルのみ、サイズ上限(単体 10MB・合計 100MB)、リモート URL は対象外、セキュリティ注記。
- CHANGELOG の `### Changes` に追加し、#358 を参照する。
- #358 クローズ返信には「md エクスポートではなく自己完結 HTML で要望の目的を満たした」旨の読み替え説明を含める(棚卸し B-7 の要件)。

## 受け入れ条件

- `embedImages: true` + HTML export で、Markdown image トークン・raw HTML `img[src]` の両経路の**ワークスペース内**ローカル画像が data URI 化される(`srcset`・CSS `url()` は対象外であることが文書化されている)。
- 許可 root 外・シンボリックリンク脱出・非通常ファイル・サイズ超過・decode 失敗・リモート URL・未知拡張子・fragment 付きは埋め込まれず、export は継続する。throw しない契約が unit test で固定されている。
- raw HTML 経路で埋め込み不能な `<img>` の `src` 属性が原文のまま保持される。
- `embedImages` 無効時と pdf/png/jpeg 出力では出力が現行と一致する(既存テスト無修正で通過)。
- 上記 unit test が存在して通り、`npm run test:unit` / `npm run check` / `npm run build` が成功する。

## Spec self-review

- プレースホルダーはない。
- レビューの Critical(任意ファイル読取・シンボリックリンク・サイズ無制限)に対し、realpath 包含 + isFile + 事前 stat の単体/合計上限を主防御として初期実装に含めた。「問題が出たら上限」という先送りを撤回した。
- 許可 root をワークスペースフォルダ(外なら文書ディレクトリ)とし、`../assets` の正当利用と防御の両立、および外部参照を許可制の follow-up に送る判断を根拠付きで記録した。
- decode 例外・Windows ドライブ/UNC・query/fragment の処理順序(decode 前分離)・SVG fragment を契約とテストに明文化した。
- 「原文のまま」フォールバックが現行 `transformImgTag()` では成立しない事実(常時再構築)を認め、`string | null` 契約 + 元スライス保持へ設計変更した。
- 「自己完結」の主張を `img[src]` に限定し、`srcset`/CSS `url()` を明示的な対象外とした。
- SVG の secure mode 主張に「`<img>` コンテキストに限る」という限定を付した。
- MIME マップ全件の table-driven test と、budget(合計上限)の所在(extension.ts クロージャ、utils は純粋)を明確化した。

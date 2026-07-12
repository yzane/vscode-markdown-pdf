# 画像 base64 埋め込みによる自己完結 HTML 出力 `markdown-pdf.embedImages` 設計

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-7)で、[#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) を再実装で採用すると決定した。

#358 が実際に追加するのは「Markdown ファイル自体を画像 base64 埋め込み付きでエクスポートする新コマンド」(md 出力)だが、その根底の目的は "one markdown, one file" — **依存ファイルなしの 1 ファイルで共有したい**という要望である。本採用はこれを「HTML 出力への画像インライン化」という形で満たす再解釈であり、md エクスポート自体はスコープ外とする(実装完了時の #358 クローズ返信でこの読み替えを明示する。なお PR 実装には MIME を `image/png` 固定にするバグがあり patch 流用は不可)。

現行の HTML 出力は画像を相対パス(または `file://`)のまま参照するためポータブルではない。base64 インライン化の前例は KaTeX フォント(`buildKatexStyleTag()`)と絵文字(`buildEmojiTag()`)のみで、ドキュメント画像は対象外である。

## 現状

画像参照の書き換えは 2 経路ある([extension.ts](../../../src/extension.ts) / [utils.ts](../../../src/utils.ts)):

1. **Markdown image トークン経路**: `convertMarkdownToHtml()` 内で `md.renderer.rules.image` を差し替え、`utils.transformImageHref(href, type, filename)` を適用する。
   - `type === 'html'`: `decodeURIComponent(href)` + 引用符除去(相対パスのまま)。
   - それ以外: `convertImgPath()` で `file://` 絶対 URL 化。
2. **raw HTML 経路**: `installSanitizeRules()` の第 4 引数に渡す変換関数で html_block / html_inline を処理する。現行は `type !== 'html' ? (h) => utils.transformHtmlBlock(h, filename) : undefined` であり、**html 出力時は raw HTML 変換自体が注入されない**。`transformHtmlBlock()` は `<img>` の `src` を `convertImgPath()` で書き換え、加えて非 void 要素の自己終了タグを開閉ペアに正規化する(コメント / `<script>` / `<style>` / `<textarea>` 内はスキップ)。

`buildKatexStyleTag()` には「url スキャン → 拡張子 MIME マップ → パストラバーサル防御 → base64 data URI 化」の確立したイディオムがあり、read + encode 部分の設計を流用する。

## 設計判断

### 判断 1: 設定は `markdown-pdf.embedImages`(boolean、既定 `false`)とする

- 候補: (a) `embedImages` boolean、(b) `imageMode` enum(`"default"` / `"embed"` など)。
- **決定: (a) boolean。** 現時点で必要な状態は「埋め込む / 埋め込まない」の 2 値のみで、第 3 のモード(例: 出力先へ画像コピー)の具体的な需要は確認されていない(YAGNI)。boolean は Settings UI 上のチェックボックスになり最も分かりやすい。将来モードが増えた場合は deprecation を伴わずに enum 設定を追加追補できる(boolean → enum への破壊的変更は避けられるよう、README では「HTML 出力を自己完結させる」目的ベースで説明する)。
- **必ず opt-in(既定 false)。** 埋め込みは出力を肥大化させ、エンコードコストもかかるため。

### 判断 2: 埋め込みは HTML 出力時のみ行う

- pdf / png / jpeg では Chromium がローカル画像を `file://` で直接読めるため埋め込みの利用者価値がなく、一時 HTML の肥大化とエンコード時間だけが増える。
- したがって `embedImages: true` でも pdf / png / jpeg 出力の画像処理は現行どおり(`convertImgPath()`)とし、設定は無視する。README にこの適用範囲を明記する。

### 判断 3: 2 経路の両方を埋め込み対象にする

Markdown image トークン経路だけを変換すると、raw HTML の `<img src="...">` が相対参照のまま残り「自己完結した 1 ファイル」にならない。html 出力かつ `embedImages: true` のときに限り、これまで注入していなかった raw HTML 変換パスを有効化する。

- 副作用として、`transformHtmlBlock()` の自己終了タグ正規化が html 出力(embed 有効時のみ)にも適用される。これは非 html 出力で既に検証済みの正規化であり、ブラウザ表示上も無害なため、**意図的に受け入れる**(embed 用に正規化スキップ版を分岐させる複雑さに見合わない)。

### 判断 4: パストラバーサル防御はディレクトリ制限ではなく「opt-in + 拡張子アローリスト + 失敗時フォールバック」で行う

脅威モデル: 埋め込みは「ブラウザが画像を表示する」を「参照先ファイルのバイト列を共有可能な出力へ複製する」に変える。悪意ある Markdown / raw HTML が `<img src="../../秘密ファイル">` のように文書外のファイルを出力へ吸い出すリスクがある。

- `buildKatexStyleTag()` の「基準ディレクトリ配下限定」ガードは、参照元が同梱 KaTeX CSS 固定だから成立する。ドキュメント画像で文書ディレクトリ配下に限定すると、`../assets/logo.png` や絶対パスといった**正当な利用を壊す**。現行の `file://` 解決(pdf 出力)も文書外の絶対パス・親ディレクトリ参照を許しており、埋め込みだけ厳しくすると挙動が非対称になる。
- **決定: 解決パスのディレクトリ制限は設けない。** 代わりに以下を防御線とする:
  1. 既定 off の opt-in 設定(信頼できない Markdown を embed 有効で変換しない選択が利用者に残る)。
  2. 拡張子 → MIME のアローリストに一致するファイルのみ埋め込む(下記マップ)。一致しない参照は埋め込まず現行変換にフォールバックする。
  3. 読み込み失敗(不存在・権限・ディレクトリ指定など)は warning ログの上でフォールバックし、export は継続する。
- README のセキュリティ注記に「embed 有効時、文書が参照するローカル画像ファイルの内容が出力 HTML に複製される。信頼できない文書では有効にしないこと」を記載する。
- 補足: SVG を data URI で `<img src>` に埋めた場合、ブラウザは SVG 内スクリプトを実行しない(`<img>` コンテキストでは script は無効)ため、埋め込みによる新たなスクリプト実行経路は増えない。

## スコープ

### やること

- 設定 `markdown-pdf.embedImages`(boolean、既定 `false`)を追加する。
- `src/utils.ts` に埋め込みヘルパーと画像 MIME マップを追加する(下記)。
- `transformImageHref()` に embed 対応を追加する(html 出力 + embed 有効時に data URI を返す)。
- `transformHtmlBlock()` の `src` 変換を関数注入可能にし、html 出力 + embed 有効時に raw HTML 経路を有効化する(`src/extension.ts` の注入分岐変更)。
- unit test(下記テスト戦略)。

### やらないこと

- Markdown(.md)形式でのエクスポート(#358 本来のコマンド。クローズ返信で読み替えを明示する)。
- pdf / png / jpeg 出力への埋め込み適用(判断 2)。
- リモート画像(http/https)のダウンロード埋め込み(ネットワーク・タイムアウト・SSRF 系の考慮が別次元になる。リモート URL は無変換で残す)。
- CSS 内 `url(...)` 参照画像の埋め込み(ユーザー CSS のインライン化は [20260713-01](20260713-01-styles-inline-decisions-design.md) 論点 1 の follow-up として別 spec)。
- 埋め込みサイズ上限(まず制限なしで出す。巨大出力が問題になったら上限設定を follow-up で検討)。
- front-matter からの `embedImages` 上書き(要望が出たら `emoji`/`breaks` と同パターンで追補可能)。
- README / CHANGELOG 更新は次期リリース作業で一括反映(記載要件は本 spec に列挙)。
- GitHub への返信・PR クローズ操作(実装完了後に別途実施)。

## アーキテクチャ

### 設定スキーマ(`package.json`)

```jsonc
"markdown-pdf.embedImages": {
  "type": "boolean",
  "default": false,
  "markdownDescription": "Embed local images as base64 data URIs in HTML output, producing a single self-contained file. Applies to HTML export only (PDF/PNG/JPEG already produce self-contained output). Note: enabling this copies the bytes of referenced local image files into the output — do not enable for untrusted documents."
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

/**
 * Encodes a local image reference as a data URI, or returns null when the
 * reference is not embeddable (remote URL, data URI, unknown extension,
 * unreadable file). Callers fall back to the non-embedding transform on null.
 */
export function embedImageAsDataUri(src: string, filename: string): string | null
```

`embedImageAsDataUri` の契約:

1. `decodeURIComponent(src)` + 引用符除去(既存 html 経路と同じ正規化)。
2. スキームが `http:` / `https:` / `data:` など `file:` 以外の URL → `null`(無変換で残す対象)。
3. `file:` URL はファイルシステムパスへ変換。スキームなしは `path.resolve(path.dirname(filename), href)` で解決(絶対パスはそのまま)。query / fragment(`?` / `#` 以降)は解決前に除去する。
4. 拡張子(小文字化)が `IMAGE_MIME` にない → `null`。
5. `fs.readFileSync` で読み、`data:<mime>;base64,<...>` を返す。読み込み失敗は `logWarn`(パスと `formatError(error)`)して `null`。
6. throw しない(全経路で string か null を返す)。

### `transformImageHref()` の拡張(`src/utils.ts`)

```ts
export function transformImageHref(href: string, type: string, filename: string, embedImages?: boolean): string {
  if (type === 'html') {
    const decoded = decodeURIComponent(href).replace(/("|')/g, '');
    if (embedImages) {
      return embedImageAsDataUri(href, filename) ?? decoded;
    }
    return decoded;
  }
  return convertImgPath(href, filename);
}
```

- 第 4 引数は optional とし、既存呼び出し・既存テストの互換を保つ。
- embed 失敗時のフォールバックは現行 html 挙動(decoded 相対パス)で、リンク切れがあっても現状より悪化しない。

### `transformHtmlBlock()` の src 変換注入(`src/utils.ts`)

```ts
export function transformHtmlBlock(
  html: string,
  filename: string,
  srcTransform?: (src: string, filename: string) => string,
): string
```

- `srcTransform` 省略時は現行どおり `convertImgPath` を使う(既存呼び出しの互換維持)。
- embed 用には `(src, filename) => embedImageAsDataUri(src, filename) ?? src` を渡す(埋め込めない `<img src>` は**原文のまま**残す。非 html 出力と違い `file://` 化しない — html 出力の現行意味論は相対パス保持のため)。

### `convertMarkdownToHtml()` の注入分岐(`src/extension.ts`)

```ts
const embedImages = type === 'html'
  && (vscode.workspace.getConfiguration('markdown-pdf')['embedImages'] === true);

// image token 経路
const transformedHref = utils.transformImageHref(href, type, filename, embedImages);

// raw HTML 経路
installSanitizeRules(
  md,
  sanitizeMode,
  sanitizeReport,
  type !== 'html'
    ? function (h: string) { return utils.transformHtmlBlock(h, filename); }
    : embedImages
      ? function (h: string) { return utils.transformHtmlBlock(h, filename, embedSrcTransform); }
      : undefined,
);
```

- `embedImages` の読み取りは設定境界で `=== true` により boolean 検証する。

## エラーハンドリング

- 個々の画像の埋め込み失敗(不存在・権限・未知拡張子)は該当画像のみフォールバックし、export 全体は継続する。失敗は `logWarn` に対象パス付きで記録する(未知拡張子は意図的な仕様のためログしない。読み込みエラーのみログする)。
- ヘルパーは throw しない。予期しない例外は既存の `convertMarkdownToHtml()` の catch(`reportError`)が最終防衛線となる。

## テスト戦略

### 自動テスト

- `test/unit/embed-image.test.ts`(新規): `embedImageAsDataUri`
  - 各拡張子(png / jpg / jpeg / svg / webp / gif)で正しい MIME の data URI を返す(fixture は数バイトのダミーで可)。
  - `http://` / `https://` / `data:` URL → null。
  - 未知拡張子(`.txt`、拡張子なし)→ null。
  - 存在しないファイル → null(throw しない)。
  - 相対パス(`./img.png`、`../img.png`)が `filename` のディレクトリ基準で解決される。
  - `file:///` URL 入力が解決される。
  - query / fragment 付き(`img.png?v=1`、`img.png#frag`)が解決される。
  - 大文字拡張子(`.PNG`)が小文字化されて一致する。
- 既存 `test/unit/` の transform 系テストに追加:
  - `transformImageHref`: embed 有効 + html でローカル画像が data URI になる。embed 有効でもリモート URL は decoded のまま。embed 無効・第 4 引数省略で現行挙動(回帰)。
  - `transformHtmlBlock`: `srcTransform` 注入時に `<img src>` が data URI 化される。省略時は現行挙動(回帰)。script/style/comment 内が embed でも書き換わらない。
- 既存回帰: `npm run test:unit` / `npm run check` / `npm run build`。

### 手動確認(開発用 Extension Host)

- Markdown 画像 + raw HTML `<img>`(相対・絶対・`file://`・リモート URL 混在)を含む文書を `embedImages: true` で HTML export し、ローカル画像がすべて `data:` URI になり、単一ファイルを別ディレクトリ / 別マシンに移しても表示されること。
- 同文書を `embedImages: false` / 未設定で export し、現行と同一出力になること(回帰)。
- `embedImages: true` のまま PDF export し、従来どおり成功すること(設定が無視されること)。
- 存在しない画像参照を含めても export が完了し、OutputChannel に warning が出ること。

## README / CHANGELOG 記載要件(次期リリース時)

- Options に `markdown-pdf.embedImages`: 目的(自己完結 HTML)、適用範囲(HTML 出力のみ)、リモート URL は対象外、セキュリティ注記(ローカルファイル内容が出力へ複製される)、出力サイズへの影響。
- CHANGELOG の `### Changes` に追加し、#358 を参照する。
- #358 クローズ返信には「md エクスポートではなく自己完結 HTML として要望の目的を満たした」旨の読み替え説明を含める(棚卸し B-7 の要件)。

## 受け入れ条件

- `embedImages: true` + HTML export で、Markdown image トークン・raw HTML `<img>` の両経路のローカル画像が data URI 化され、出力 HTML が画像について自己完結する。
- リモート URL・未知拡張子・読み込み不能ファイルは埋め込まれず、export は継続する。
- `embedImages` 未設定 / false、および pdf / png / jpeg 出力では出力が現行と一致する(既存テストが無修正で通る)。
- 上記 unit test が存在して通り、`npm run test:unit` / `npm run check` / `npm run build` が成功する。

## Spec self-review

- プレースホルダーはない。
- #358 の実スコープ(md エクスポート)と本採用(自己完結 HTML)の読み替えを冒頭とクローズ返信要件の両方に明記した。
- 2 経路(image トークン / raw HTML)の両対応と、html 出力時に raw HTML 変換が未注入という現行分岐の変更点を具体化した。
- 設定名(boolean vs enum)、適用出力タイプ、パストラバーサル防御方針(ディレクトリ制限なし + アローリスト + opt-in)をそれぞれ選択肢・決定・根拠付きで記録した。
- 自己終了タグ正規化が html 出力(embed 時)に新たに適用される副作用を、意図的な受け入れとして明記した。
- embed 失敗時のフォールバック値が経路ごとに違う(トークン経路 = decoded、raw HTML 経路 = 原文)理由を現行意味論と対応づけた。
- PR 実装の MIME 固定バグ(`image/png`)に対し、拡張子 MIME マップで対処していることを確認した。

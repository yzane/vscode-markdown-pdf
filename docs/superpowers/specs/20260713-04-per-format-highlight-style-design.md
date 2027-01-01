# 出力フォーマット別コードハイライトスタイル 設計

> **不採用 (2026-12-31):** この設定は実装しない。既存の `markdown-pdf.styles` で PDF と HTML の配色を分けられるため、書き方をガイドに載せた。理由は [pr-triage-wave1.md](../../pr-triage-wave1.md) の B-8 を参照。HTML と PNG / JPEG を別々の配色にする要望が来たら、この文書をもとに検討する。

> 改訂 (2026-07-13): Codex レビューを反映し設計を 2 点変更。(1) スキーマ方式を「既存 `highlightStyle` の `anyOf` 二枝化」から**新設定 `markdown-pdf.highlightStyleByFormat` の追加**へ変更 — 混合型設定は Settings GUI が JSON 編集へフォールバックし、既存 513 件の enum ドロップダウンを全ユーザーが失うため(VS Code の contribution 仕様上の確定挙動として扱う)。(2) `resolveHighlightStyle()` にディレクトリ包含検証を追加 — 現行実装はスタイル名を `path.join` するだけで、`../` によるスタイルディレクトリ外への脱出を防いでいない(既存の弱点であり、enum なしの object 値導入で拡大するため本件で修正する)。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)を反映。(1) 包含判定を親ディレクトリ成分単位に修正(`..foo.css` のような正当名を誤拒否しない)。(2) `resolveHighlightStyle()` は非 export のため、包含検証のテストは公開 API `buildStyleTags()` 経由で行うと明記(export 化はしない)。(3) 「値の選択(優先順位)」と「選択後のファイル存在フォールバック」が別段階であること — フォーマット指定値が不存在でも `default` / `highlightStyle` へは**戻らず** `tomorrow.css` へ落ちる — を意図的な仕様として明文化し、境界テストを追加。
>
> 改訂 3 (2026-07-13): Codex レビュー(3巡目)を反映。`..foo.css` の誤拒否テストは「不存在 → tomorrow で許容」の逃げ道を撤廃し、**一時 baseDir の styles 配下に実ファイルを作成して成功側(その CSS が出力され、警告コールバックが呼ばれない)を確認する**ことを必須化。カバレッジ確認に「c8 の uncovered 一覧に変更行・変更分岐が残っていないこと」を追加(`src/utils.ts` 全体の 80% では新規分岐の網羅を証明できないため)。
>
> 改訂 4 (2026-07-13): Codex レビュー(5巡目)を反映。**`resolveHighlightStyle()` の採用条件を `fs.existsSync()` から「通常ファイルであること」へ変更**(判断 6 を新設)。`existsSync` は実在ディレクトリ(`node_modules/highlight.js/styles/base16` は実在する)にも真を返すため、`"base16"` のような値は包含チェックも通過して採用され、`readFile()` が読み取りエラーを握り潰して**ハイライト CSS が空・`tomorrow.css` フォールバックなし・警告なし**という無言の劣化になる。ディレクトリ・非通常ファイル・stat 例外を不存在と同じフォールバック経路へ倒す。

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] spec 作成+Codex レビュー反映(`feature/pr-wave1-b-specs`、最終 9df81a7)
- [x] 実装 plan 作成([20260713-04-per-format-highlight-style.md](../plans/20260713-04-per-format-highlight-style.md))
- [ ] 実装(plan の手順に従う。`highlightStyleByFormat` 方式)
- [ ] テスト・検証(plan の検証手順)
- [ ] CHANGELOG 追記+README Options 追記
- [ ] develop マージ(**要ユーザー承認**)
- [ ] [#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) へ返信+クローズ([pr-triage-wave1.md](../../pr-triage-wave1.md) フェーズ4)

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-8)で、[#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) を再実装で採用すると決定した。

要望は「印刷用 PDF はライト系、画面閲覧用 HTML はダーク系」のように、**出力フォーマットごとに highlight.js のスタイルを切り替えたい**というもの。現行の `markdown-pdf.highlightStyle` は単一文字列のみで、複数フォーマットを一括 export すると全フォーマットが同じスタイルになる。

#409 の旧 JS patch は `path.extname(uri.fsPath)` で出力形式を判定するが、現行 TS の `readStyles(uri, htmlBody)` が受け取る `uri` は**ソース `.md` の URI** であり、この判定は現行構造では成立しない。また patch は `package.json` の `highlightStyle` に `object` 型を足すだけで、現存する CSS ファイル名 `enum` に object 値が違反して設定が拒否される欠陥を持つ。これらを解消した形で再実装する。

## 現状

- `package.json`: `markdown-pdf.highlightStyle` は `"type": ["string", "null"]` + 513 エントリの `enum`(highlight.js スタイルファイル名の列挙。既定 `""`)。なお enum に `null` は含まれないため、`null` 値は現行スキーマでも実は不許可である(type の `null` は実質無効。本件では既存スキーマに触れないため現状のまま。観察として記録)。
- [extension.ts](../../../src/extension.ts):
  - export ループ(`markdownPdf()`)は `type` を持つが、`makeHtml(converted.html, uri, ctx, homeDir)` → `readStyles(uri, data)` には `type` が渡っていない。
  - `readStyles()` は `getConfiguration('markdown-pdf')['highlightStyle'] || ''` で単一文字列として読み、`utils.buildStyleTags()` へ渡す。
- [utils.ts](../../../src/utils.ts):
  - `buildStyleTags()` は `highlightStyle` 文字列を受け取り、`resolveHighlightStyle()` がレガシー別名(`LEGACY_HIGHLIGHT_STYLE_ALIASES`)の解決、実ファイル存在確認、不存在時の `tomorrow.css` フォールバックと `onMissingHighlightStyle` コールバック(警告 toast)を担う。
  - **`resolveHighlightStyle()` は値を `path.join(baseDir, 'node_modules', 'highlight.js', 'styles', resolvedStyle)` に連結し、存在すれば採用するだけ**であり、`../../../evil.css` のような値でスタイルディレクトリ外のファイルを `makeCss()` に読み込ませられる。package.json の enum は Settings GUI 上の補助であり実行時を強制しない(settings.json 直接編集で任意値が届く)ため、これは**現行にも存在する弱点**である。
  - 採用条件が **`fs.existsSync()` のみ**であるため、**実在ディレクトリも「存在する」と判定されて採用される**。`node_modules/highlight.js/styles/base16` は実在するディレクトリであり(既存 enum の `base16/*.css` 群の親)、`"base16"` や `"."` のような値は包含チェック(判断 5)も通過する。採用後、`makeCss()` → `readFile()` は `readFileSync` のディレクトリ読み取りエラーを catch して `logWarn` + `''` を返すため、結果は **`<style>` タグなし(ハイライト CSS が一切当たらない)+ `usedFallback: false` のため `tomorrow.css` へも落ちず警告 toast も出ない**という無言の劣化になる。export 自体は継続する(throw しない)。これも**現行にも存在する弱点**であり、enum のない object 値の導入で到達しやすくなる。
  - [utils.ts](../../../src/utils.ts) の `buildStyleTags()` は `if (options.highlightStyle)` で空文字を弾いてから `resolveHighlightStyle()` を呼ぶため、空文字がスタイルディレクトリ自身を指す経路には入らない(観察として記録)。

## 設計判断

### 判断 1: 新設定 `markdown-pdf.highlightStyleByFormat`(object)を追加する(既存 `highlightStyle` のスキーマは無変更)

- 候補:
  - (a) `markdown-pdf.highlightStyle` を `anyOf` で「従来の string + enum 枝」と「フォーマット別 object 枝」に分離する(初稿の案)。
  - (b) 既存設定は触らず、新設定 `markdown-pdf.highlightStyleByFormat`(object)を追加して優先適用する。
- **決定: (b)。** 根拠:
  - VS Code の Settings GUI は、object/array と他の型が混在する設定をリッチ描画せず JSON 編集へフォールバックする(contribution points の仕様)。案 (a) では **object を使わない既存ユーザーも含む全員が 513 件の enum ドロップダウンを失う**。これは後方互換の明確な退行であり、「可能性」ではなく確定挙動として扱う。
  - 案 (b) は既存 `highlightStyle` のスキーマ・GUI・挙動を一切変えない(後方互換が完全)。新設定は object 専用なので、GUI が JSON 編集になるのは object 設定として自然な挙動であり退行ではない。
  - 案 (b) の弱点である「2 設定間の優先順位の説明コスト」は、優先順位を単純な 1 本の鎖(下記判断 3)に固定し、設定説明と README に 1 行で書けるため許容できる。
- 初稿で案 (a) を推した理由(単一の関心 = 単一の設定)は GUI 退行の確定を前提にすると成立しないため、撤回する。

### 判断 2: `highlightStyleByFormat` のプロパティ値には enum を付けない

513 エントリの enum を 5 プロパティ(`pdf`/`html`/`png`/`jpeg`/`default`)へ複製すると `package.json` が数千行単位で肥大化する。各プロパティは `"type": "string"` とし、補完は諦める。不正なスタイル名は実行時フォールバック(`resolveHighlightStyle()` → `tomorrow.css` + `onMissingHighlightStyle` 警告)が捕捉する。`markdownDescription` で highlight.js のスタイル一覧へのリンクを案内する。

### 判断 3: フォーマット別解決は `readStyles()` の手前で行い、`buildStyleTags()` の契約は変えない

設定値からフォーマット別の**単一スタイル名文字列への解決**を先に済ませ、`buildStyleTags()` / `resolveHighlightStyle()` は現行の単一文字列契約のまま使う。解決順は:

```
highlightStyleByFormat[type] → highlightStyleByFormat.default → highlightStyle(既存 string) → 組み込み既定(tomorrow.css)
```

- レガシー別名解決・存在確認・`tomorrow.css` フォールバック・警告 toast が、**解決後の値へ自動的に適用される**(棚卸し B-8 の要件)。
- 変更範囲が「`type` の受け渡し + 解決ヘルパー 1 つ + resolver の包含検証」に収まる。
- **2 段階の意味論を意図的な仕様とする**: 上記チェーンは「**値の選択**」であり、選択された値のファイルが不存在だった場合の「**存在フォールバック**」(`tomorrow.css` + 警告)とは別段階である。例えば `{ pdf: "missing.css", default: "github.css" }` の pdf export は `missing.css` が選択され、不存在のため `tomorrow.css` に落ちる — **`default` の `github.css` へは戻らない**。存在チェックの結果で別の設定値へ飛ぶと「設定したのに別の設定値が効く」という予測しづらい挙動になるため、不存在は常に警告付きで組み込み既定へ落とし、ユーザーに設定値の修正を促す(現行の string 設定の不存在時挙動とも一致する)。

### 判断 4: `type` は明示的な引数として `makeHtml()` → `readStyles()` に通す

`makeHtml()` に渡る `ctx: diagnostics.ConvertContext` は `outputType` を持つが、コード内コメントで「ctx/homeDir は catch ブロックの診断文脈にのみ使う」と役割を限定している。診断用オブジェクトを機能ロジックの入力に転用すると契約が崩れるため、`type` を独立引数として追加する:

- `makeHtml(data, uri, type, ctx, homeDir)`
- `readStyles(uri, htmlBody, type)`

### 判断 5: `resolveHighlightStyle()` にスタイルディレクトリ包含検証を追加する

enum なしの object 値経由で任意文字列が resolver に届くようになるため、解決パスが `node_modules/highlight.js/styles` 配下にあることを検証する。判定は**親ディレクトリ成分単位**で行う(`relative.startsWith('..')` の素朴判定は `..foo.css` のような正当なファイル名まで誤拒否するため使わない)。包含違反は「不存在」と同じ扱い(= `tomorrow.css` フォールバック + `usedFallback: true` → 警告経路)にする。

- `base16/zenburn.min.css` のような**正当なサブディレクトリ値は包含チェックを通る**(既存 enum にも含まれる形式)ため、後方互換に影響しない。
- この検証は既存の string 設定経路にも同時に効く(前述のとおり現行にも存在する弱点の修正であり、意図的な堅牢化として記録する)。
- 包含判定は `path.resolve` / `path.relative` による**字句的判定**である。`styles/` 配下は npm が配置する拡張機能同梱コンテンツであり、脅威モデル上「利用者の設定値」を境界とみなす。したがって styles ディレクトリ内にシンボリックリンクが仕込まれる想定は置かず、リンク解決(`realpath`)は行わない。

### 判断 6: 採用条件は「存在」ではなく「通常ファイルであること」にする

`fs.existsSync()` はディレクトリにも真を返すため、`"base16"` のような値が包含チェックを通過して採用され、無言でハイライト CSS が失われる(現状節)。採用条件を **`fs.statSync()` の `isFile()`** に変更する:

- **通常ファイル**のときだけ採用する。**ディレクトリ・非通常ファイル(FIFO / デバイス等)・stat 例外(不存在 `ENOENT`、権限 `EACCES`、`NUL` を含む値による `ERR_INVALID_ARG_VALUE` 等)はすべて不存在と同じ扱い**、すなわち `tomorrow.css` + `usedFallback: true`(→ `onMissingHighlightStyle` の警告 toast)にする。
- **stat 例外を漏らさない**こと。現行の `existsSync` は内部で例外を握り潰して `false` を返すため、単純に `statSync` へ置き換えると `NUL` を含む設定値などで `buildStyleTags()` が throw する退行になる。try/catch(または `throwIfNoEntry: false` + catch)で必ず包む。
- 判定順序は **包含検証(判断 5)→ stat/`isFile()`**。どちらの不成立も同じフォールバック経路に合流するため利用者からは区別されないが、包含違反の値に対して stat を行わないほうが素直である。
- `statSync` はシンボリックリンクを追跡するため、styles 配下のリンクが外部の通常ファイルを指す場合は採用される。判断 5 の字句的包含と同じ理由(拡張機能同梱コンテンツを信頼する)で許容する。
- 戻り値の形・呼び出し側の契約は不変。export は継続し、この分岐で throw しない。

## スコープ

### やること

- `package.json` に新設定 `markdown-pdf.highlightStyleByFormat` を追加する(既存 `highlightStyle` は無変更)。
- `src/utils.ts` に設定値解決ヘルパー `resolveHighlightStyleForType()` を追加する。
- `src/utils.ts` の `resolveHighlightStyle()` にディレクトリ包含検証(判断 5)と通常ファイル判定(判断 6)を追加する。
- `src/extension.ts` で `type` を `makeHtml()` → `readStyles()` に通し、`readStyles()` で 2 設定からの解決を行う。
- unit test(下記テスト戦略)。

### やらないこと

- 既存 `markdown-pdf.highlightStyle` のスキーマ変更(anyOf 化を含む。判断 1 で撤回)。enum に `null` がない既存の不整合も本件では触れない。
- `buildStyleTags()` の契約変更(判断 3)。
- front-matter からの上書き(現行も未対応。要望が出たら別途)。
- 他のスタイル系設定のフォーマット別化(需要未確認)。
- enum のプロパティへの複製(判断 2)。
- README / CHANGELOG 更新は次期リリース作業で一括反映(記載要件は本 spec に列挙)。
- GitHub への返信・PR クローズ操作(実装完了後に別途実施)。

## アーキテクチャ

### 設定スキーマ(`package.json`)

```jsonc
"markdown-pdf.highlightStyleByFormat": {
  "type": "object",
  "default": {},
  "properties": {
    "pdf":     { "type": "string" },
    "html":    { "type": "string" },
    "png":     { "type": "string" },
    "jpeg":    { "type": "string" },
    "default": { "type": "string" }
  },
  "additionalProperties": false,
  "markdownDescription": "Per-output-format highlight.js style file names (keys: `pdf`, `html`, `png`, `jpeg`, plus optional `default`). Takes precedence over `markdown-pdf.highlightStyle`; resolution order is format entry → `default` entry → `markdown-pdf.highlightStyle` → built-in default. [highlight.js demo](https://highlightjs.org/demo) [highlight.js/src/styles](https://github.com/highlightjs/highlight.js/tree/main/src/styles)"
}
```

### 設定値解決ヘルパー(`src/utils.ts`)

VS Code 非依存の純粋関数として追加する。

```ts
/**
 * Resolves the effective highlight style file name for the given export type
 * from the per-format setting and the legacy single-string setting. Returns ''
 * when nothing applies, which buildStyleTags() treats as the built-in default.
 */
export function resolveHighlightStyleForType(byFormat: unknown, base: unknown, type: string): string
```

契約:

- `byFormat` が object(非 null、非 Array)で `byFormat[type]` が非空 string → それを返す。
- そうでなく `byFormat.default` が非空 string → それを返す。
- そうでなく `base` が非空 string → それを返す(従来挙動)。
- いずれでもない(null / undefined / 非 string / 空 object / Array / number / boolean 等)→ `''`。
- throw しない。object 内の未知キーは無視する(スキーマの `additionalProperties: false` が第一防衛線、実行時は寛容に読む)。

### `resolveHighlightStyle()` の包含検証と通常ファイル判定(`src/utils.ts`)

レガシー別名解決後、`fs.existsSync()` による現行の存在確認を次で置き換える:

```ts
const stylesDir = path.join(baseDir, 'node_modules', 'highlight.js', 'styles');
const stylePath = path.resolve(stylesDir, resolvedStyle);
const relative = path.relative(stylesDir, stylePath);
const escaped = relative === '..'
  || relative.startsWith('..' + path.sep)
  || path.isAbsolute(relative);

// Treat directory escape, non-regular files, and stat failures the same as a
// missing style: built-in fallback + warning path. existsSync() also accepts
// directories (styles/base16 is a real one), which yields empty CSS silently.
if (!escaped && isRegularFile(stylePath)) {
  return { filename: stylePath, requestedStyle: highlightStyle, resolvedStyle, usedFallback: resolvedStyle !== highlightStyle };
}
return { filename: <tomorrow.css>, requestedStyle: highlightStyle, resolvedStyle: 'tomorrow.css', usedFallback: true };
```

```ts
/** Returns true only for an existing regular file; any stat failure counts as missing. */
function isRegularFile(target: string): boolean {
  try {
    return fs.statSync(target).isFile();
  } catch {
    // ENOENT / EACCES / ERR_INVALID_ARG_VALUE (e.g. NUL in the value) etc.
    return false;
  }
}
```

- 戻り値の形・呼び出し側(`buildStyleTags()` の `onMissingHighlightStyle` 経路)は不変。
- `isRegularFile()` は本 spec の範囲では `resolveHighlightStyle()` 専用のモジュール内ヘルパーとし、export しない(既存の非 export 契約を維持する)。

### `type` の受け渡しと解決(`src/extension.ts`)

- `makeHtml(data, uri, type, ctx, homeDir)` — 呼び出し元 `markdownPdf()` のループは `type` を保持済み。
- `readStyles(uri, htmlBody, type)`:

```ts
const byFormat = vscode.workspace.getConfiguration('markdown-pdf')['highlightStyleByFormat'];
const base = vscode.workspace.getConfiguration('markdown-pdf')['highlightStyle'];
const highlightStyle = utils.resolveHighlightStyleForType(byFormat, base, type);
```

- 解決後は現行どおり `buildStyleTags({ highlightStyle, ... })` に渡す。`onMissingHighlightStyle` の警告文言は現行のまま使える。複数フォーマット一括 export で不正名を指定した場合の警告重複は現行の不正名指定時と同じ頻度であり許容する。

## エラーハンドリング

- 不正な設定型・未知キー・空 object はすべて `''` 解決 → 既定 `tomorrow.css` にフォールバックし、export は失敗しない。
- 存在しないスタイル名・**ディレクトリ包含違反**・**ディレクトリや非通常ファイルを指す値**・**stat 例外**は `resolveHighlightStyle()` が捕捉し、`tomorrow.css` フォールバック + 警告 toast。いずれの場合も export は継続する。
- ヘルパーは throw しない。`resolveHighlightStyle()` の stat も try/catch で包み、例外を呼び出し側へ漏らさない。

## テスト戦略

### 自動テスト

- `test/unit/highlight-style-for-type.test.ts`(新規): `resolveHighlightStyleForType`
  - `byFormat` 未設定 / 空 object + `base` string `"github.css"` → `"github.css"`(従来挙動)。
  - `byFormat: { pdf: "github.css", html: "a11y-dark.css" }` + `"pdf"` → `"github.css"`、+ `"html"` → `"a11y-dark.css"`。
  - 未指定フォーマット(`"png"`)+ `default` あり → `default` の値。`default` なし + `base` あり → `base`。両方なし → `''`。
  - フォーマット値が空文字 → `default` → `base` の順で次へ(非空のみ採用)。
  - `byFormat` が Array / number / boolean / null、`base` が非 string → その項をスキップして次へ / 最終的に `''`。throw しない。
- `resolveHighlightStyle` の包含検証: **`resolveHighlightStyle()` は非 export であり、export 化はしない**(契約不変の維持)。検証は公開 API **`buildStyleTags()` 経由**で行う — 出力 `<style>` に `tomorrow.css` の内容が含まれること、および `onMissingHighlightStyle` コールバックが呼ばれることを確認する:
  - `"../../../evil.css"`、深い `"../../.."` 連鎖、絶対パス風の値 → tomorrow フォールバック + `onMissingHighlightStyle` 呼び出し(styles ディレクトリ外に実在するファイルを指すケースでも拒否されることを、テスト用の実在ファイルを置いて確認する)。
  - **親成分でない `..` 始まりの正当名(`..foo.css`)は誤拒否されない — 成功側で確認する**: テスト用の一時 baseDir に `node_modules/highlight.js/styles/..foo.css` を**実際に作成**し(`buildStyleTags()` は `baseDir` オプションを取るため一時ディレクトリを指せる)、出力 `<style>` に**その CSS の内容が含まれ**、`onMissingHighlightStyle` が**呼ばれない**ことを確認する。「不存在 → tomorrow」の観察では包含違反による拒否と区別できないため、成功側の確認を必須とする。
  - **正当なサブディレクトリ値 `"base16/zenburn.min.css"` → 従来どおりそのスタイルが解決される**(後方互換)。
  - レガシー別名(`"github-gist.css"` 等)の既存テストが無修正で通る。
- **通常ファイル判定(判断 6)**。包含検証と同じく **`buildStyleTags()` 経由**で確認する:
  - **実在ディレクトリを指す値 → tomorrow フォールバック + `onMissingHighlightStyle` 呼び出し**。一時 baseDir に `node_modules/highlight.js/styles/base16/` を**ディレクトリとして作成**し、値 `"base16"` を渡す(現行実装は `existsSync` が真になり包含チェックも通るため、ここが RED になる)。`"."` のようにスタイルディレクトリ自身へ解決される値も同様に tomorrow + 警告。
  - **stat 例外が漏れない**: `NUL` を含む値(TypeScript ソース上の表現で `"a\0b.css"` — エスケープシーケンス `\0` を含むリテラルとして書き、実行時に NUL 1 バイトを含む文字列になる。**この spec / plan の本文には生の NUL バイトを一切書かない**)で `buildStyleTags()` が **throw せず** tomorrow + 警告になる(`statSync` は `ERR_INVALID_ARG_VALUE` を throw するが `existsSync` は握り潰すため、置き換え時の退行検出になる)。設定値は settings.json 由来であり任意文字列が届く。
  - **通常ファイルは従来どおり採用される**(成功側): 一時 baseDir に実ファイルを作成したケース(`..foo.css` / `base16/zenburn.min.css`)で、その CSS 内容が出力に含まれ `onMissingHighlightStyle` が呼ばれない。
  - 非通常ファイル(FIFO 等)の網羅は OS 依存のため必須にしない。ディレクトリ・不存在・stat 例外の 3 系統で `isRegularFile()` の全分岐(true / false / catch)が閉じる。
- **値の選択と存在フォールバックの境界テスト**(判断 3 の 2 段階意味論): `resolveHighlightStyleForType({ pdf: "missing.css", default: "github.css" }, '', 'pdf')` → `"missing.css"`(選択段階では default に戻らない)。その値を `buildStyleTags()` に渡すと tomorrow フォールバック + 警告(存在段階)。
- 既存 `buildStyleTags` のテストは無修正で通ること(契約不変の確認)。
- 既存回帰: `npm run test:unit` / `npm run check` / `npm run build`。

### 手動確認(開発用 Extension Host)

`npm run check`(tsc)/ `npm run build`(esbuild)は **VS Code contribution schema の意味検証を行わない**ため、スキーマの受理・GUI 挙動は Extension Host での手動確認を独立の受け入れ条件とする:

- 既存 `highlightStyle` の Settings GUI ドロップダウン(513 件 enum)が**従来どおり表示・選択できる**(無変更の確認)。
- `highlightStyleByFormat` が設定エラーにならず受理される(settings.json 記入。GUI が JSON 編集誘導になるのは object 設定として想定内)。
- `{ "pdf": "github.css", "html": "a11y-dark.css" }` で複数フォーマット export し、PDF がライト系・HTML がダーク系になる。
- 未指定フォーマットで `default` → `highlightStyle` → 組み込み既定の順に効く。
- 存在しないスタイル名・`../` 入りの値で警告 toast + `tomorrow.css` フォールバック。**`{ "pdf": "missing.css", "default": "github.css" }` の pdf export が `github.css` ではなく tomorrow + 警告になる**(2 段階意味論の確認)。

## README / CHANGELOG 記載要件(次期リリース時)

- Options に `markdown-pdf.highlightStyleByFormat` を追加: object 形式(`pdf`/`html`/`png`/`jpeg`/`default`)、解決順(フォーマット指定 → `default` → `highlightStyle` → 組み込み既定)、settings.json 記入例。既存 `highlightStyle` の説明に「フォーマット別は `highlightStyleByFormat`」の相互参照を 1 行追加。
- CHANGELOG の `### Changes` に追加し、#409 を参照する。

## 受け入れ条件

- 既存 `highlightStyle`(string)の挙動・スキーマ・Settings GUI が現行と一致する(既存テスト無修正で通過 + Extension Host での GUI 確認)。
- `highlightStyleByFormat` が設定バリデーションに受理され、出力フォーマットごとに指定スタイルが適用される。
- 解決順(フォーマット指定 → `default` → `highlightStyle` → `tomorrow.css`)が unit test で固定されている。
- レガシー別名解決・不存在フォールバック・警告 toast が解決後の値にも適用される。
- `../` 等によるスタイルディレクトリ外への脱出が拒否され、`base16/...` 形式の正当値・親成分でない `..` 始まり名は通る(公開 API `buildStyleTags()` 経由の unit test で固定。`resolveHighlightStyle()` は非 export のまま)。
- フォーマット指定値が不存在の場合に `default` / `highlightStyle` へ戻らず tomorrow + 警告になる 2 段階意味論が unit test と手動確認で固定されている。
- 上記 unit test が存在して通り、`npm run test:unit` / `npm run check` / `npm run build` が成功する。新規ヘルパーの実測カバレッジ確認は plan の検証タスクに従う。

## Spec self-review

- プレースホルダーはない。
- レビューの Critical(resolver のパストラバーサル)に対し、`buildKatexStyleTag()` と同じ判定式による包含検証を追加し、既存 string 経路にも効く堅牢化であること・`base16/` サブディレクトリ値の後方互換を明記した。
- レビューの High(anyOf の GUI 退行)を確定挙動として受け、案 (b) 新設定方式へ変更した。初稿の案 (a) 推薦理由の撤回と、案 (b) の弱点(2 設定の優先順位)の緩和策(単純な 1 本鎖 + 1 行説明)を記録した。
- 実装前に設計選択が確定しており、plan 側に決定ゲートは不要になった。
- 既存スキーマの `null` 不整合(type にあるが enum にない)を、触らない判断とともに観察として記録した。
- `npm run check`/`build` が manifest 意味検証をしないため、GUI/スキーマ受理を独立の手動受け入れ条件にした。
- #409 patch の 2 欠陥(ソース uri での形式判定、enum 違反スキーマ)への対応(明示的 type 引数、既存スキーマ無変更の新設定)を維持した。
- (改訂 2)包含判定を親成分単位に修正し、`..foo.css` の誤拒否テストを追加した。非 export の `resolveHighlightStyle()` を export せず `buildStyleTags()` 経由で検証する方法を明記した。「値の選択」と「存在フォールバック」の 2 段階意味論(不存在値は default へ戻らない)を意図的な仕様として境界テスト付きで明文化した。
- (改訂 3)`..foo.css` テストを実ファイル作成による成功側の確認に強化した(不存在観察では拒否と区別不能なため)。カバレッジは utils.ts 全体の閾値に加えて変更行の uncovered 確認を plan に要求した。
- (改訂 4)High 指摘「`existsSync` のみでは実在ディレクトリ `styles/base16` が採用され CSS 空・fallback / 警告なしになる」を判断 6 として反映した。採用条件を通常ファイル判定(`statSync().isFile()`)に変更し、ディレクトリ・非通常ファイル・stat 例外をすべて `tomorrow.css` + `usedFallback: true`(警告 toast)へ倒し、export は継続する契約にした。`existsSync` が握り潰していた stat 例外を漏らさないための try/catch を必須化し、判定順序(包含検証 → stat)と `isRegularFile()` を非 export に保つことを明記した。テストは `buildStyleTags()` 経由でディレクトリ値・stat 例外値・成功側の 3 系統を要求した。なお NUL を含むテスト値は **TypeScript のエスケープ表記 `a\0b.css`** として記述し、spec / plan / テストソースの本文に生の NUL バイトを埋め込まない。

# 出力フォーマット別コードハイライトスタイル 設計

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-8)で、[#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) を再実装で採用すると決定した。

要望は「印刷用 PDF はライト系、画面閲覧用 HTML はダーク系」のように、**出力フォーマットごとに highlight.js のスタイルを切り替えたい**というもの。現行の `markdown-pdf.highlightStyle` は単一文字列のみで、複数フォーマットを一括 export(`type: "all"` など)すると全フォーマットが同じスタイルになる。

#409 の旧 JS patch は `path.extname(uri.fsPath)` で出力形式を判定するが、現行 TS の `readStyles(uri, htmlBody)` が受け取る `uri` は**ソース `.md` の URI** であり、この判定は現行構造では成立しない。また patch は `package.json` の `highlightStyle` に `object` 型を足すだけで、現存する CSS ファイル名 `enum` に object 値が違反して設定が拒否される欠陥を持つ。これらを解消した形で再実装する。

## 現状

- `package.json`: `markdown-pdf.highlightStyle` は `"type": ["string", "null"]` + 約 500 エントリの `enum`(highlight.js スタイルファイル名の列挙。既定 `""`)。
- [extension.ts](../../../src/extension.ts):
  - export ループ(`markdownPdf()`)は `type` を持ち、`makeHtml(converted.html, uri, ctx, homeDir)` を呼ぶ。`makeHtml` → `readStyles(uri, data)` には `type` が渡っていない。
  - `readStyles()` は `getConfiguration('markdown-pdf')['highlightStyle'] || ''` で単一文字列として読み、`utils.buildStyleTags()` へ渡す。
- [utils.ts](../../../src/utils.ts):
  - `buildStyleTags()` は `highlightStyle` 文字列を受け取り、`resolveHighlightStyle()` がレガシー別名(`LEGACY_HIGHLIGHT_STYLE_ALIASES`)の解決、実ファイル存在確認、不存在時の `tomorrow.css` フォールバックと `onMissingHighlightStyle` コールバック(警告 toast)を担う。空文字列なら既定 `tomorrow.css`。

## 設計判断

### 判断 1: 設定スキーマは既存 `highlightStyle` を `anyOf` で二枝化する(新設定の追加はしない)

- 候補:
  - (a) `markdown-pdf.highlightStyle` を `anyOf` で「従来の string + enum 枝」と「フォーマット別 object 枝」に分離する。
  - (b) 既存設定は触らず、新設定 `markdown-pdf.highlightStyleByFormat`(object)を追加して優先適用する。
- **決定: (a) `anyOf`。** 1 つの設定に 1 つの関心(ハイライトスタイル)を保ち、2 設定間の優先順位規則(どちらが勝つか、片方だけ設定した場合など)をユーザーに説明する必要をなくす。JSON Schema の `anyOf` は VS Code の設定バリデーションで機能し、string 値は従来どおり enum 検証される。
- 留意点: `anyOf` を持つ設定は Settings GUI がドロップダウン描画をやめ「Edit in settings.json」系の表示になる可能性がある。これは受け入れる(object 値はもともと GUI で編集できない)。実装時に Extension Host で GUI 表示を手動確認し、既存の string 利用者の編集体験が壊滅的に劣化する場合のみ (b) へ切り替える(その判断は plan 側の確認ステップに置く)。

### 判断 2: object 枝のプロパティ値には enum を付けない

約 500 エントリの enum を 5 プロパティ(`pdf`/`html`/`png`/`jpeg`/`default`)へ複製すると `package.json` が数千行単位で肥大化する。object 枝の各プロパティは `"type": "string"` とし、補完は諦める。不正なスタイル名は既存の実行時フォールバック(`resolveHighlightStyle()` → `tomorrow.css` + `onMissingHighlightStyle` 警告)が捕捉するため、検証の欠落にはならない。`markdownDescription` で highlight.js のスタイル一覧へのリンクを案内する。

### 判断 3: フォーマット別解決は `readStyles()` の手前で行い、`buildStyleTags()` の契約は変えない

`type` を `buildStyleTags()` まで通して内部で解決する案もあるが、設定値(string | object)からフォーマット別の**単一スタイル名文字列への解決**を先に済ませれば、`buildStyleTags()` / `resolveHighlightStyle()` は現行の単一文字列契約のまま無修正で済む。これにより:

- レガシー別名解決・存在確認・`tomorrow.css` フォールバック・`onMissingHighlightStyle` 警告が、**フォーマット別解決後の値へ自動的に適用される**(棚卸し B-8 の要件)。
- 変更範囲が「`type` の受け渡し + 解決ヘルパー 1 つ」に収まる。

### 判断 4: `type` は明示的な引数として `makeHtml()` → `readStyles()` に通す

`makeHtml()` に渡る `ctx: diagnostics.ConvertContext` は `outputType` を持つが、コード内コメントで「ctx/homeDir は catch ブロックの診断文脈にのみ使う」と役割を限定している。診断用オブジェクトを機能ロジックの入力に転用すると契約が崩れるため、`type` を独立引数として追加する:

- `makeHtml(data, uri, type, ctx, homeDir)`
- `readStyles(uri, htmlBody, type)`

## スコープ

### やること

- `package.json` の `markdown-pdf.highlightStyle` スキーマを `anyOf` 二枝(string+enum 枝 / object 枝)に改修する。
- `src/utils.ts` に設定値解決ヘルパー `resolveHighlightStyleForType()` を追加する。
- `src/extension.ts` で `type` を `makeHtml()` → `readStyles()` に通し、`readStyles()` でフォーマット別解決を行う。
- unit test(下記テスト戦略)。

### やらないこと

- `buildStyleTags()` / `resolveHighlightStyle()` の契約変更(判断 3)。
- front-matter からの `highlightStyle` 上書き(現行も未対応。要望が出たら別途)。
- `includeDefaultStyles` や `markdown-pdf.styles` など他のスタイル系設定のフォーマット別化(需要未確認。ハイライトのみが #409 の要望)。
- enum の object 枝への複製(判断 2)。
- README / CHANGELOG 更新は次期リリース作業で一括反映(記載要件は本 spec に列挙)。
- GitHub への返信・PR クローズ操作(実装完了後に別途実施)。

## アーキテクチャ

### 設定スキーマ(`package.json`)

```jsonc
"markdown-pdf.highlightStyle": {
  "anyOf": [
    {
      "type": ["string", "null"],
      "enum": [ /* 既存の約500エントリをそのまま維持 */ ]
    },
    {
      "type": "object",
      "properties": {
        "pdf":     { "type": "string" },
        "html":    { "type": "string" },
        "png":     { "type": "string" },
        "jpeg":    { "type": "string" },
        "default": { "type": "string" }
      },
      "additionalProperties": false
    }
  ],
  "default": "",
  "markdownDescription": "Set the highlight.js style file name, either as a single string or as an object with per-format entries (`pdf`/`html`/`png`/`jpeg`) plus an optional `default`. [highlight.js demo](https://highlightjs.org/demo) [highlight.js/src/styles](https://github.com/highlightjs/highlight.js/tree/main/src/styles)"
}
```

- 既存 enum・既定値 `""`・既存 `markdownDescription` のリンクは維持する(string 枝の既存利用者に対する後方互換)。
- トップレベルの `"type": ["string", "null"]` は削除し、型制約は各枝に移す(トップレベル type と `anyOf` の併存は object 枝を殺すため。#409 patch の欠陥はここにあった)。

### 設定値解決ヘルパー(`src/utils.ts`)

VS Code 非依存の純粋関数として追加する。

```ts
/**
 * Resolves the highlightStyle setting value (string or per-format object)
 * to a single style file name for the given export type. Returns '' when
 * nothing applies, which buildStyleTags() treats as the built-in default.
 */
export function resolveHighlightStyleForType(value: unknown, type: string): string
```

契約:

- `value` が string → そのまま返す(従来挙動)。
- `value` が null / undefined → `''`。
- `value` が object(非 null、非 Array)→ `value[type]` が非空 string ならそれ、なければ `value.default` が非空 string ならそれ、どちらもなければ `''`。
- 上記以外の型(number、boolean、Array など。settings.json を直接編集した場合に混入し得る)→ `''`(既定スタイルへフォールバック)。
- throw しない。object 内の未知キーは無視する(スキーマの `additionalProperties: false` が第一防衛線、実行時は寛容に読む)。

### `type` の受け渡し(`src/extension.ts`)

- `makeHtml(data: string | undefined, uri: vscode.Uri, type: string, ctx, homeDir)` — 呼び出し元 `markdownPdf()` のループは `type` を保持済みのため、引数を足すだけでよい。
- `readStyles(uri: vscode.Uri, htmlBody: string | undefined, type: string)`:

```ts
const highlightStyleSetting = vscode.workspace.getConfiguration('markdown-pdf')['highlightStyle'];
const highlightStyle = utils.resolveHighlightStyleForType(highlightStyleSetting, type);
```

- 解決後は現行どおり `buildStyleTags({ highlightStyle, ... })` に渡す。`|| ''` の現行イディオムは `resolveHighlightStyleForType` が包含するため不要になる。
- `onMissingHighlightStyle` の警告文言は現行のまま使える(警告対象がフォーマット別解決後のスタイル名になるだけ)。複数フォーマット一括 export で不正名を指定した場合、フォーマットごとに `readStyles()` が呼ばれ警告が複数回出得るが、これは現行の不正名指定時と同じ頻度であり許容する。

## エラーハンドリング

- 不正な設定型・未知キー・空 object はすべて `''` 解決 → 既定 `tomorrow.css` にフォールバックし、export は失敗しない。
- 存在しないスタイル名はフォーマット別解決後に既存の `resolveHighlightStyle()` が捕捉し、`tomorrow.css` フォールバック + 警告 toast(現行挙動の維持)。
- ヘルパーは throw しない。

## テスト戦略

### 自動テスト

- `test/unit/highlight-style-for-type.test.ts`(新規): `resolveHighlightStyleForType`
  - string `"github.css"` + 任意 type → そのまま返す。
  - 空文字 / null / undefined → `''`。
  - object `{ pdf: "github.css", html: "a11y-dark.css" }` + `"pdf"` → `"github.css"`、+ `"html"` → `"a11y-dark.css"`。
  - object + 未指定フォーマット(`"png"`)+ `default` あり → `default` の値。
  - object + 未指定フォーマット + `default` なし → `''`。
  - object のフォーマット値が空文字 → `default` へ(非空のみ採用)。
  - Array / number / boolean → `''`。
- 既存 `buildStyleTags` / `resolveHighlightStyle` のテストは無修正で通ること(契約不変の確認)。
- `package.json` スキーマの JSON 妥当性は `npm run check` / ビルドで担保。
- 既存回帰: `npm run test:unit` / `npm run check` / `npm run build`。

### 手動確認(開発用 Extension Host)

- string 設定(既存利用)で従来どおり動く(回帰)。Settings GUI での `highlightStyle` の表示劣化の程度を確認する(判断 1 の留意点。GUI が JSON 編集誘導になるのは許容、string 入力自体が不能になる場合は判断 1 の (b) へ切り替え)。
- object 設定 `{ "pdf": "github.css", "html": "a11y-dark.css" }` で `"all"` export し、PDF がライト系・HTML がダーク系になる。
- object 設定 + png/jpeg(未指定、`default` あり)で `default` が効く。
- object 設定に存在しないスタイル名を入れると警告 toast + `tomorrow.css` フォールバック。
- settings.json に object 値を書いても VS Code が設定エラーを表示しない(スキーマ受理の確認 — #409 patch の欠陥の再発防止)。

## README / CHANGELOG 記載要件(次期リリース時)

- Options の `markdown-pdf.highlightStyle` 説明に object 形式(`pdf`/`html`/`png`/`jpeg`/`default`)と解決順(フォーマット指定 → `default` → 組み込み既定)、settings.json 記入例を追加。
- CHANGELOG の `### Changes` に追加し、#409 を参照する。

## 受け入れ条件

- `highlightStyle` に従来どおり string を設定でき、挙動が現行と一致する(既存テスト無修正で通過)。
- `highlightStyle` に object を設定でき、VS Code の設定バリデーションが受理し、出力フォーマットごとに指定スタイルが適用される。
- フォーマット未指定時は `default` → 組み込み既定(`tomorrow.css`)の順にフォールバックする。
- レガシー別名解決・不存在フォールバック・警告 toast がフォーマット別解決後の値にも適用される。
- 上記 unit test が存在して通り、`npm run test:unit` / `npm run check` / `npm run build` が成功する。

## Spec self-review

- プレースホルダーはない。
- #409 patch の 2 欠陥(ソース uri での形式判定、enum 違反スキーマ)それぞれに対応する設計(明示的 type 引数、anyOf 二枝 + トップレベル type 削除)を明記した。
- `buildStyleTags()` の契約を変えずに既存フォールバック群をフォーマット別解決値へ適用する構成(判断 3)が、棚卸し B-8 の要件と一致することを確認した。
- ctx.outputType を使わない理由(診断専用契約の維持)を記録した。
- enum を object 枝に複製しない判断と、その検証欠落が実行時フォールバックで補われることを記録した。
- anyOf による Settings GUI 劣化リスクと、その確認ステップ・切り替え条件(代替案 b)を明記した。
- 複数フォーマット export 時の警告重複が現行水準であることを確認した。

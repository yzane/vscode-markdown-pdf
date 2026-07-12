# PR #427 stylesInline 採用に伴う未決事項の決定 設計

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-1)で、[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) を「マージで採用(再実装しない)」と決定した。#427 は `markdown-pdf.stylesInline`(boolean、既定 `false`)を追加し、有効時に `markdown-pdf.styles` で指定したユーザー CSS を `<link rel="stylesheet">` ではなくファイル内容を読み込んだインライン `<style>` として埋め込む。WSL 上の VS Code から Windows 側ブラウザで HTML を開くと `file:///home/...` の `<link>` が解決できない実問題(および [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) の要望)を解消する。

棚卸し時点で 2 つの設計判断が未決のまま残っており、レビュー・マージ前に決定が必要である。本 spec はその 2 論点について選択肢を比較し、決定と根拠を記録する決定文書である。#427 本体の実装内容(設定追加、`readStyles()` 分岐、`makeCss` 利用、テスト)は PR のコミットをそのまま活かすため、本 spec では再設計しない。

## 現状

- `readStyles()`([extension.ts](../../../src/extension.ts))は `markdown-pdf.styles` / `markdown.styles` の各エントリを `fixHref()`(内部で `utils.resolveHref()`)により `file://` 絶対 URL へ解決し、`utils.buildStyleTags()` が `<link rel="stylesheet" href="...">` を生成する。
- `utils.makeCss()`([utils.ts](../../../src/utils.ts))は CSS ファイル内容をそのまま `<style>` タグで包む。CSS 内の `url(...)` は一切書き換えない。
- KaTeX CSS のみ `utils.buildKatexStyleTag()` が `url(fonts/...)` を base64 data URI へ書き換えて完全自己完結の `<style>` を生成する前例がある(対象は同梱 KaTeX CSS 固定で、任意のユーザー CSS ではない)。
- develop では `readStyles(uri, htmlBody)` に第 2 引数が追加済みであり、#427(base `master`)の取り込み時に 1 行の手動リベースが必要(棚卸し B-1 に記載済み。本 spec の論点ではないが、マージ作業の前提として再掲する)。

## 論点 1: インライン化した CSS 内の相対 `url(...)` 参照が壊れる問題

### 問題

`<link href="file:///path/to/user.css">` の場合、CSS 内の相対 `url(...)`(フォント、背景画像など)は CSS ファイルの場所を基準に解決される。`stylesInline` 有効時は CSS 本文が出力 HTML(実体は一時 HTML / 保存された HTML)に直接埋め込まれるため、相対 `url(...)` の基準がドキュメント側へ変わり、CSS ファイルの隣に置かれたフォントや画像への参照が壊れる。

### 選択肢

- **案 A: 制約としてドキュメントに注記する(追加実装なし)**
  - `stylesInline` の README 説明に「CSS 内の相対 `url(...)` は解決されない。インライン化する CSS では `url(...)` を使わないか、絶対 URL / data URI を使うこと」と明記する。
- **案 B: `url(...)` を CSS ファイル基準の `file://` 絶対 URL に書き換える**
  - `makeCss` 系処理に KaTeX と同様の `url()` スキャンを追加し、相対参照を CSS ファイルのディレクトリ基準で絶対化する。
- **案 C: `url(...)` 参照先を base64 data URI としてインライン化する**
  - `buildKatexStyleTag()` のイディオム(url スキャン + MIME マップ + base64 化 + パストラバーサル防御)を汎用化してユーザー CSS に適用する。

### 決定: 案 A(初期リリースは doc 注記に留める)。案 C は将来の follow-up 候補として記録する

根拠:

- **案 B は #427 の動機と矛盾するため不採用。** `stylesInline` の主目的は「WSL 上のパス(`file:///home/...`)を Windows 側ブラウザが解決できない」問題の解消である。相対 `url(...)` を `file:///home/...` に絶対化しても、その URL は同じ理由で Windows 側ブラウザから解決できない。書き換えコストを払っても核心のユースケースが直らない。
- **案 C は技術的に可能だが、#427 のマージ採用というスコープを超える。** #427 は投稿者のコミットを活かすリターゲット+リベースで取り込む方針であり、こちらで大きな機能追加を上乗せするとレビュー対象が PR 本体から乖離する。また任意のユーザー CSS はフォント・画像が大きくなり得て、無条件 data URI 化は出力を予期せず肥大化させる。B-7(画像 base64 埋め込み。[20260713-03](20260713-03-embed-images-design.md))と同系のインフラになるため、実装するなら B-7 の後に共通化して別 spec で扱うのが筋が良い。
- **案 A の実害は限定的。** 印刷・共有向けのユーザー CSS はタイポグラフィ/レイアウト中心で `url(...)` を含まないことが多い。含む場合も data URI や https URL への書き換えで利用者側が回避できる。制約を README に明記すれば、サイレントな崩れではなく既知の制約になる。

### 案 A 採用時のドキュメント要件

- README(および README.ja)の `markdown-pdf.stylesInline` 説明に以下を含める:
  - 有効時は `markdown-pdf.styles` の CSS がインライン `<style>` として埋め込まれること。
  - CSS 内の相対 `url(...)` は書き換えられず、参照が壊れること。回避策(絶対 URL / data URI / `url()` を使わない)。
- README 更新はプロジェクト運用に従い次期リリース作業で一括反映する。

## 論点 2: インライン化の対象範囲(`markdown-pdf.styles` のみか、`markdown.styles` も含めるか)

### 問題

#427 がインライン化するのは `markdown-pdf.styles` のみで、VS Code 本体設定の `markdown.styles`(`includeDefaultStyles` 有効時に `<link>` として出力)は対象外である。WSL シナリオでは `markdown.styles` に置いた CSS も同様に `file:///home/...` の `<link>` になり解決できないため、対象範囲を意図的に決める必要がある。

### 選択肢

- **案 A: PR のスコープを維持する(`markdown-pdf.styles` のみ)。対象範囲をドキュメントに明記する**
- **案 B: `stylesInline` 有効時は `markdown.styles` もインライン化する**

### 決定: 案 A(`markdown-pdf.styles` のみ)。対象範囲を doc 注記する

根拠:

- **`markdown.styles` は VS Code 組み込み Markdown preview と共有される設定**であり、本拡張専用ではない。preview 側では `<link>` として扱われ続けるため、本拡張だけがファイル内容を読み込んでインライン化すると、同じ設定値が文脈によって別の解決意味論(パス解決タイミング、更新反映、失敗時挙動)を持つことになる。
- **WSL 問題に当たるユーザーには実用的な回避経路がある。** 該当 CSS を `markdown-pdf.styles` へ移せば(または両方に書けば)`stylesInline` の恩恵を受けられる。README にこの誘導を書けば十分機能する。
- **PR マージ採用の方針と整合する。** 論点 1 と同じく、投稿者のコミットに機能拡張を上乗せしない。`markdown.styles` の対称化は、実際に要望が出た時点で follow-up として検討する。

### 案 A 採用時のドキュメント要件

- README の `stylesInline` 説明に「対象は `markdown-pdf.styles` のみ。VS Code の `markdown.styles` は従来どおり `<link>` で参照される。インライン化したい CSS は `markdown-pdf.styles` に指定すること」を明記する。

## スコープ

### やること

- 本 spec の 2 決定(論点 1 = 案 A、論点 2 = 案 A)を #427 のレビュー・マージ手順の前提とする。
- マージ作業(別途実施)は棚卸し B-1 の手順に従う: 投稿者へ develop へのリターゲット+リベースを依頼し、レビュー後にマージ。反応がなければ `.worktrees/` 配下の隔離 `feature/*` worktree で手動取り込みし、develop へのマージ直前にユーザー確認を得る。
- `readStyles(uri, htmlBody)` 第 2 引数のドリフトに対する 1 行の手動リベースを取り込み時に行う。
- PR 同梱の `test/unit/utils.test.ts` をそのまま利用する。
- README / CHANGELOG は次期リリース作業で一括更新する(上記ドキュメント要件を反映)。

### やらないこと

- CSS 内 `url(...)` の絶対化・data URI 化の実装(将来 follow-up。実装する場合は B-7 のインフラと共通化を検討し別 spec を起こす)。
- `markdown.styles` のインライン化。
- #427 のコード自体の再設計・再実装。
- GitHub 上での返信・PR 操作(本 spec の範囲外。マージ作業時に別途実施)。

## テスト戦略

本 spec は決定文書であり、新規コードを伴わない。検証はマージ作業時に行う。

- PR 同梱の unit test(`test/unit/utils.test.ts` の stylesInline ケース)がリベース後に通ること。
- `npm run test:unit` / `npm run check` / `npm run build` が成功すること。
- 手動確認: `stylesInline: true` で HTML export し、`<link>` の代わりに `<style>` が埋め込まれること。相対 `url(...)` を含む CSS で参照が壊れること(= 既知の制約どおりであること)を確認し、README 注記と齟齬がないこと。

## 受け入れ条件

- 論点 1・論点 2 の決定と根拠が本 spec に記録されている。
- #427 のマージ手順(リターゲット依頼 → レビュー → マージ、または手動取り込み)が、この決定を前提として実施できる。
- README 注記の要件(url() 制約、対象範囲、回避策)が列挙されており、次期リリース作業でそのまま反映できる。

## Spec self-review

- プレースホルダーはない。
- 2 論点それぞれで選択肢・決定・根拠を明記した。
- 案 B(絶対化)が WSL の動機を満たさないという不採用理由を、#427 の主目的と対応づけて記載した。
- url() data URI 化を B-7 と関連づけ、将来の共通化先を示した。
- `markdown.styles` が VS Code preview と共有される設定である点を、対象範囲決定の根拠として記載した。
- readStyles 第 2 引数ドリフトへの対応をマージ作業の前提として再掲した。

# PR #427 stylesInline 採用に伴う未決事項の決定 設計

> 改訂 (2026-07-13): Codex による実コード・PR diff 突き合わせレビューを反映。PR 実装の 3 欠陥(パス解決欠落・`</style>` 脱出・boolean 境界検証)を「採用時に必須の追加修正」として追加し、「PR コードをそのまま採用」から「PR コード + 必須修正で採用」へ前提を変更した。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)を反映。欠陥 3 の `=== true` 判定を `buildStyleTags()` 側(utils 層)に置き、設定境界の検証を VS Code モックなしで unit test 可能にした。追加テスト要件の層分け(utils 層でのテスト方法)を明記した。

> 改訂 3 (2026-12-29): `feature/styles-inline-import` での取り込み結果を反映。投稿者への依頼ではなく、投稿者のコミットを残した手動取り込みに変更した。欠陥 1〜3 に加えて次の 3 点を修正した。(4) BOM 付き CSS はインライン化すると先頭のルールが無効になるため、BOM を取り除く。(5) UTF-8 として読めない CSS は文字化けするため、`<link>` のままにして warning を出す。(6) 読み込めないファイルは消失させず `<link>` のままにする(パーセントエンコードされたパスはブラウザなら解決できるため)。CSS 内の相対 `@import` も `url(...)` と同じ制約とする。ドキュメントは README ではなく `guide/en|ja` の `options.md` / `styling.md` に、リリース時ではなく取り込みと同時に書く(`guide-structure.test.ts` が全設定キーの見出しを要求するため)。

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] spec 作成+Codex レビュー反映(2巡。`feature/pr-wave1-b-specs`、最終 9df81a7)
- [x] 実装 plan 作成([20260713-01-styles-inline-decisions.md](../plans/20260713-01-styles-inline-decisions.md))
- [ ] [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) へ develop リターゲット/リベース+必須修正(欠陥1〜3)を依頼
- [ ] 取り込み(投稿者リベース→レビュー / 反応なければ手動取り込み)— 決定事項 (a)(b) と必須修正を反映
- [ ] テスト(PR 同梱 unit+本 spec の追加テスト要件)
- [ ] CHANGELOG 追記
- [ ] develop マージ(**要ユーザー承認**)
- [ ] [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) へ返信(手動取り込み時はクローズ)+[#319](https://github.com/yzane/vscode-markdown-pdf/pull/319)/[#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) を返信+クローズ([pr-triage-wave1.md](../../pr-triage-wave1.md) フェーズ2/3)

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-1)で、[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) を「マージで採用(再実装しない)」と決定した。#427 は `markdown-pdf.stylesInline`(boolean、既定 `false`)を追加し、有効時に `markdown-pdf.styles` で指定したユーザー CSS を `<link rel="stylesheet">` ではなくファイル内容を読み込んだインライン `<style>` として埋め込む。WSL 上の VS Code から Windows 側ブラウザで HTML を開くと `file:///home/...` の `<link>` が解決できない実問題(および [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) の要望)を解消する。

本 spec は当初、棚卸し時点の未決 2 論点の決定文書として作成したが、レビューで PR 実装自体に採用をブロックする欠陥が確認されたため、**(a) 2 論点の決定**と **(b) 採用時に必須の追加修正**の両方を記録する。PR の設計方針(`buildStyleTags()` への `stylesInline` オプション追加、`makeCss()` によるインライン化)自体は維持し、投稿者のコミットを活かす採用方法も変えない。

## 現状

- `readStyles()`([extension.ts](../../../src/extension.ts))は `markdown-pdf.styles` / `markdown.styles` の各エントリを `fixHref()`(内部で `utils.resolveHref()`)により `file://` 絶対 URL へ解決し、`utils.buildStyleTags()` が `<link rel="stylesheet" href="...">` を生成する。`resolveHref()` は http/https/data をそのまま通し、`~` 展開、絶対パス、`stylesRelativePathFile` に応じたワークスペース基準/文書基準の相対解決を行う。
- `utils.makeCss()`([utils.ts](../../../src/utils.ts))は CSS ファイル内容を**無加工で** `<style>` タグに包む。CSS 内の `url(...)` は書き換えず、HTML エスケープも行わない。`readFile()` は読み込み失敗時に warning ログの上で `''` を返す(throw しない)。
- KaTeX CSS のみ `utils.buildKatexStyleTag()` が `url(fonts/...)` を base64 data URI へ書き換えて完全自己完結の `<style>` を生成する前例がある(対象は同梱 KaTeX CSS 固定で、任意のユーザー CSS ではない)。
- develop では `readStyles(uri, htmlBody)` に第 2 引数が追加済みであり、#427(base `master`)の取り込み時に手動リベースが必要。

## 採用時に必須の追加修正(レビューで確認した PR 実装の欠陥)

以下 3 点は #427 の diff と現行コードの突き合わせで確認済みの実欠陥であり、**修正なしのマージは不可**とする。投稿者リベース経路ではリベース依頼と併せて修正を依頼し、手動取り込み経路ではこちらで TDD 修正する。

### 欠陥 1: インライン枝がパス解決を経ずに生の設定値を読む

PR の `buildStyleTags()` インライン枝は `makeCss(options.markdownPdfStyles[i])` と**生の設定値**をそのまま `readFile` する。`<link>` 枝が通る `resolveHrefFn`(= `fixHref()`/`resolveHref()`)の解決を経ないため:

- 相対パスがプロセス cwd 基準で読まれ、文書基準/ワークスペース基準(`stylesRelativePathFile`)の現行意味論が壊れる。
- `~/...` が展開されず読み込み失敗する。
- `https://...` は `fs.readFileSync("https://...")` となり、warning ログの上で**暗黙に消失**する(`<link>` なら機能していた)。

**修正要件:** インライン枝でも `resolveHrefFn` の解決結果を基点にする。解決結果が `file://` URL ならファイルシステムパスへ変換して読み込む。`http:`/`https:`/`data:` に解決されたエントリはインライン化せず**従来どおり `<link>` として出力**する(消失させない)。

### 欠陥 2: `makeCss()` の無加工連結による `<style>` タグ脱出

CSS ファイルに `</style><script>...` が含まれると `<style>` タグを脱出して任意の HTML/スクリプトを注入できる。Markdown 本文の sanitize より後に連結されるため既存 sanitize では防げない。ユーザー自身が設定する CSS とはいえ、ワークスペース設定(`.vscode/settings.json`)経由でクローンしたリポジトリから `markdown-pdf.styles` を注入できるため、信頼境界を越える。

**修正要件:** インライン化する CSS 本文に `</style`(大文字小文字不問)を検出した場合はインライン化せず `<link>` へフォールバックし、warning ログを出す。

### 欠陥 3: `stylesInline` の boolean 境界検証がない

PR は `getConfiguration(...)['stylesInline'] || false` で読むため、文字列 `"false"` などの真値がそのまま有効扱いになる。

**修正要件:** 有効判定は **`buildStyleTags()` 側で `options.stylesInline === true`** として行う(境界での入力検証規約)。判定を VS Code 非依存の utils 層に置くことで、設定境界の検証を VS Code モックなしの unit test で固定できる。`extension.ts` の読み取りは設定値の素通しでよい(`=== true` を重ねても無害)。

### 追加テスト要件(採用条件)

PR 同梱テストは絶対パスの一時 CSS のみで上記回帰を検出しない。以下を採用条件として追加する:

- 相対パス CSS の文書基準解決(`stylesRelativePathFile: true`)とワークスペース基準解決(同 `false`)。
- `~/` パスの展開。
- `https://` エントリが `<link>` として出力される(インライン化・消失しない)。
- CSS 本文に `</style>` を含む場合に `<link>` フォールバック + warning。
- `buildStyleTags()` に非 boolean の `stylesInline`(例 文字列 `"false"`)を渡すと `<link>` 出力になる(無効扱い)。

テストの層分け: 上記はいずれも **`buildStyleTags()`(`resolveHrefFn` 注入)の utils 層 unit test** で検証する。パス解決の意味論(文書基準/ワークスペース基準/`~`)は `resolveHrefFn` に本物相当の `resolveHref()` ラッパーを注入して固定し、設定境界(非 boolean)は欠陥 3 の修正により utils 層で判定されるため VS Code モックを要しない。`extension.ts` 側の配線(設定読み取り → `buildStyleTags()` へ素通し)は手動確認で担保する。

## 論点 1: インライン化した CSS 内の相対 `url(...)` 参照が壊れる問題

### 問題

`<link href="file:///path/to/user.css">` の場合、CSS 内の相対 `url(...)`(フォント、背景画像など)は CSS ファイルの場所を基準に解決される。`stylesInline` 有効時は CSS 本文が出力 HTML に直接埋め込まれるため、相対 `url(...)` の基準がドキュメント側へ変わり、CSS ファイルの隣に置かれたフォントや画像への参照が壊れる。

### 選択肢

- **案 A: 制約としてドキュメントに注記する(追加実装なし)**
- **案 B: `url(...)` を CSS ファイル基準の `file://` 絶対 URL に書き換える**
- **案 C: `url(...)` 参照先を base64 data URI としてインライン化する**

### 決定: 案 A(初期リリースは doc 注記に留める)。案 C は将来の follow-up 候補として記録する

根拠:

- **案 B は主要ユースケース(WSL → Windows ブラウザ)を解決しないため、初期採用の追加実装としては割に合わず不採用。** 相対 `url(...)` を `file:///home/...` に絶対化しても、その URL は `<link>` が壊れるのと同じ理由で Windows 側ブラウザから解決できない。非 WSL 環境では CSS 本来の基準を保つ改善にはなるが、それだけのために PR スコープを拡げない。
- **案 C は技術的に可能だが、#427 のマージ採用というスコープを超える。** 任意のユーザー CSS はフォント・画像が大きくなり得て、無条件 data URI 化は出力を予期せず肥大化させる。B-7(画像 base64 埋め込み。[20260713-03](20260713-03-embed-images-design.md))と同系のインフラになるため、実装するなら B-7 の後に共通化して別 spec で扱う。**WSL ユースケースで `url(...)` まで含めて完全に自己完結させるには案 C が必要**であり、その意味で案 A は完全解ではなく暫定であることを明記しておく。
- **案 A の実害は限定的。** 印刷・共有向けのユーザー CSS はタイポグラフィ/レイアウト中心で `url(...)` を含まないことが多い。含む場合も data URI や https URL への書き換えで利用者側が回避できる。制約を README に明記すれば、サイレントな崩れではなく既知の制約になる。

注意: 「インライン化すれば HTML がポータブルになる」という一般化はしない。ポータブルになるのは CSS 本文であり、CSS 内の相対参照・文書内の画像参照は対象外(後者は B-7 のスコープ)。README の文言もこの粒度で書く。

### 案 A 採用時のドキュメント要件

- README(および README.ja)の `markdown-pdf.stylesInline` 説明に以下を含める:
  - 有効時は `markdown-pdf.styles` のローカル CSS がインライン `<style>` として埋め込まれること。http/https のエントリは従来どおり `<link>` になること。
  - CSS 内の相対 `url(...)` は書き換えられず、参照が壊れること。回避策(絶対 URL / data URI / `url()` を使わない)。
- README 更新はプロジェクト運用に従い次期リリース作業で一括反映する。

## 論点 2: インライン化の対象範囲(`markdown-pdf.styles` のみか、`markdown.styles` も含めるか)

### 問題

#427 がインライン化するのは `markdown-pdf.styles` のみで、VS Code 本体設定の `markdown.styles`(`includeDefaultStyles` 有効時に `<link>` として出力)は対象外である。WSL シナリオでは `markdown.styles` に置いた CSS も同様に解決できないため、対象範囲を意図的に決める必要がある。

### 選択肢

- **案 A: PR のスコープを維持する(`markdown-pdf.styles` のみ)。対象範囲をドキュメントに明記する**
- **案 B: `stylesInline` 有効時は `markdown.styles` もインライン化する**

### 決定: 案 A(`markdown-pdf.styles` のみ)。対象範囲を doc 注記する

根拠:

- **`markdown.styles` は VS Code 組み込み Markdown preview と共有される設定**であり、本拡張専用ではない。preview 側では `<link>` として扱われ続けるため、本拡張だけがファイル内容を読み込んでインライン化すると、同じ設定値が文脈によって別の解決意味論を持つことになる。
- **WSL 問題に当たるユーザーには実用的な回避経路がある。** 該当 CSS を `markdown-pdf.styles` へ移せば(または両方に書けば)`stylesInline` の恩恵を受けられる。README にこの誘導を書けば十分機能する。
- **PR マージ採用の方針と整合する。** `markdown.styles` の対称化は、実際に要望が出た時点で follow-up として検討する。

### 案 A 採用時のドキュメント要件

- README の `stylesInline` 説明に「対象は `markdown-pdf.styles` のみ。VS Code の `markdown.styles` は従来どおり `<link>` で参照される。インライン化したい CSS は `markdown-pdf.styles` に指定すること」を明記する。

## スコープ

### やること

- 本 spec の 2 決定(論点 1 = 案 A、論点 2 = 案 A)と「採用時に必須の追加修正」(欠陥 1〜3 + 追加テスト要件)を #427 のレビュー・マージ手順の前提とする。
- マージ作業(別途実施)は棚卸し B-1 の手順に従う: 投稿者へ develop へのリターゲット+リベースを依頼し(**追加修正の依頼を含む**)、レビュー後にマージ。反応がなければ `.worktrees/` 配下の隔離 `feature/*` worktree で手動取り込みし(**欠陥 1〜3 をこちらで TDD 修正**)、develop へのマージ直前にユーザー確認を得る。
- `readStyles(uri, htmlBody)` 第 2 引数のドリフトに対する手動リベースを取り込み時に行う。
- PR 同梱の `test/unit/utils.test.ts` を利用し、追加テスト要件のケースを加える。
- README / CHANGELOG は次期リリース作業で一括更新する(上記ドキュメント要件を反映)。

### やらないこと

- CSS 内 `url(...)` の絶対化・data URI 化の実装(将来 follow-up。実装する場合は B-7 のインフラと共通化を検討し別 spec を起こす)。
- `markdown.styles` のインライン化。
- `</style` 検出以上の CSS 無害化(CSS パーサ導入など)。フォールバック方式で十分であり、複雑さに見合わない。
- PR の設計方針(`buildStyleTags()` オプション化・`makeCss()` 利用)自体の再設計。
- GitHub 上での返信・PR 操作(本 spec の範囲外。マージ作業時に別途実施)。

## テスト戦略

- PR 同梱の unit test(stylesInline の基本 2 ケース)がリベース後に通ること。
- 「追加テスト要件」節の 5 系統のテストが追加され、通ること。
- `npm run test:unit` / `npm run check` / `npm run build` が成功すること。
- 手動確認: `stylesInline: true` で HTML export し、ローカル CSS が `<style>` に、https エントリが `<link>` になること。相対 `url(...)` 入り CSS で参照が壊れること(= 既知の制約どおりであること)。WSL 環境が使えるなら WSL → Windows ブラウザで本来の動機ケースを確認する。

## 受け入れ条件

- 論点 1・論点 2 の決定と根拠、および必須追加修正 3 点が本 spec に記録されている。
- #427 のマージは、欠陥 1〜3 の修正と追加テスト要件の充足をレビュー必須条件として実施される。
- README 注記の要件(url() 制約、対象範囲、http/https の扱い、回避策)が列挙されており、次期リリース作業でそのまま反映できる。

## Spec self-review

- プレースホルダーはない。
- レビュー(Codex、実コード・PR diff 突き合わせ)で確認された 3 欠陥を、根拠(PR diff の該当変更・現行 `resolveHref()`/`makeCss()`/`readFile()` の挙動)と修正要件・テスト要件付きで反映した。
- 「そのまま採用」から「必須修正付き採用」への前提変更を冒頭の改訂注記と背景に明示した。
- 案 B の不採用理由を「動機と矛盾」から「主要ユースケースを解決しない」に正し、案 A が暫定解であること(完全解には案 C が必要)を明記した。
- 「インライン化 = ポータブル」という過度な一般化を README 文言レベルで禁じた。
- `</style` 脱出の信頼境界(ワークスペース設定経由の注入)を脅威モデルとして記載した。
- (改訂 2)欠陥 3 の判定を utils 層(`buildStyleTags()`)に置くことで、追加テスト要件 5 系統すべてが VS Code モックなしの unit test で完結する層分けにした。

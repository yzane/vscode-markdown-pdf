# オープンIssue棚卸し — Wave 1(2026-06-24)

リリース済みの現行コード(2.2.0)と CHANGELOG に照合した、オープン GitHub issue の検証付き棚卸し。
目的: 新規作業の優先順位付けの前に、既に解消済みの issue を特定してクローズできるようにする。

- 英語の返信ブロックは GitHub に投稿するための本文。
- 「和訳(確認用)」は投稿前に意味を確認するための参考訳(投稿はしない)。
- 返信本文はコードフェンスで囲み、生 Markdown としてコピーできるようにしている(リッチコピペによるリンク二重化を防ぐため)。

**Wave 1 = 58件を検証。** 今すぐクローズ(完全解消): **3** / stale クローズ(未再現): **1** / 返信付きクローズ(完全解消): **26** / 重複クローズ(解消済みではない): **1** / 部分解消・要判断: **2** / 解消見込み・ソフトクローズ: **7** / 残すバックログ: **18**(うち Mermaid 13)。※2026-07-13 に [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)/[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) を E(バックログ)→ D へ移動 — #342 は追試で再現せず、#204 は未追試のまま(当時はスニペット無し・PlantUML も対象と整理)D 節へ。※2026-08-08 に v2.2.0(2026-07-28 リリース)を反映 — 照合基準を v2.2.0 に更新し、D 節の返信文も v2.2.0 基準に、[#302](https://github.com/yzane/vscode-markdown-pdf/issues/302) は「Output Diagnostics」コマンド出荷済みを前提に作成。同日、D 節を「再確認依頼→返答待ち」から「説明付きクローズ+再発時コメント依頼(ソフトクローズ)」へ方針変更し、全ドラフトの「reopen してください」表現を「コメントでお知らせください(こちらで再オープン)」に統一(メンテナがクローズした issue は報告者では再オープン不可のため)。同日、[#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) を B「完全解消」から分離 — 実体は open のままの [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複であり、**解消済みではなく重複としてクローズする**(議論は #429 で継続)。※2026-08-09 に [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68) を A-1(完全解消)→ D(ソフトクローズ)へ移動 — v1.0.3 更新後も未解消との報告があり、現行実装にもマルチルート対応の残課題があるため「修正済み」とは扱わない。同日、[#30](https://github.com/yzane/vscode-markdown-pdf/issues/30) を A-1→ B-2 へ移動 — 元の Mermaid 機能要望は完全解消しているが、後続の具体的な描画失敗報告を区別して説明する専用返信が必要なため。同日、[#72](https://github.com/yzane/vscode-markdown-pdf/issues/72) も A-1→ B-2 へ移動 — 元の container 対応は完全解消しているが、CSS未指定による無装飾と、セキュリティ上採用しない任意JavaScriptレンダラー要望を説明する専用返信が必要なため。同日、[#97](https://github.com/yzane/vscode-markdown-pdf/issues/97) も A-1→ B-2 へ移動 — 起動エラーは機能上解消している一方、`--no-sandbox`のセキュリティ上の制約と別途残す強化課題を専用返信で説明するため。同日、[#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) も A-1→ B-2 へ移動 — #97 と同じ修正・制約であるため、WSL環境を明示した同等の専用返信を行い、セキュリティ強化課題は #97 と共通で扱う。同日、[#124](https://github.com/yzane/vscode-markdown-pdf/issues/124) と [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148) も A-1→ B-2 へ移動 — v1.4.4のフォント修正をそれぞれの症状に即して説明する専用返信を行うため。同日、[#178](https://github.com/yzane/vscode-markdown-pdf/issues/178) も A-1→ B-2 へ移動 — include判定の修正内容と、現行実装がコード領域を保護することを説明する専用返信が必要なため。同日、[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) を D→E へ戻した — 後続コメントに具体的なネストした `stateDiagram` の再現スニペットがあり、同コメントでは PlantUML は正常と報告されていたため。#342 の `graph TD` の追試では代替できず、現行環境で #204 固有の再現確認を行うまで open のまま維持する。同日、[#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) を C→B-2 へ移動 — 元のsandbox起動エラーは機能上解消しており、後続の共有ライブラリ不足はRemote Linux側の実行環境要件として専用返信で説明するため。セキュリティ強化は#97と共通で扱い、Remote環境向けREADME案内を別のdocs改善として本書に残す。※2026-12-30 に E の18件のうち [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176)/[#195](https://github.com/yzane/vscode-markdown-pdf/issues/195)/[#315](https://github.com/yzane/vscode-markdown-pdf/issues/315)/[#397](https://github.com/yzane/vscode-markdown-pdf/issues/397)/[#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) の5件を修正した([20261230-03](superpowers/specs/20261230-03-escape-generated-html-design.md))。未リリースのため open のまま E に残し、リリース後に返信してクローズする。E の内訳は未対応 13件(うち Mermaid 8)・リリース待ち 5件。

> ※ [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)(CVE XSS)は Wave 1 の58件には**含まれない**(クラスタ対象外。別途検証済み)。整合のため本書末尾に「番外」として掲載する。

> 手法メモ: 直前のパスは、リリース済みコードを確認せず GitHub の open/closed 状態だけを使ったため、既に修正済みの issue を候補として誤って挙げていた。本棚卸しは各 issue をコード + CHANGELOG と照合している。多くは数年前(1.0.x–1.4.x)に修正済みなのに未クローズのままだった。

---

## 対応進捗

**2026-12-27 トリアージ完了:** Wave 1 の58件は38件クローズ・20件 open 維持（C 2件・E 18件）。番外の #411 もクローズ済み。実行フェーズの41チェック項目はすべて完了（open 維持の方針確定を含む）。残課題は各項で管理し、実装・ドキュメント改善は別作業とする。2026-12-30 に、修正済みの5件の「リリース後の返信」を追加した。

> 対応を実行したらチェックを入れ、末尾に完了日を追記する(例: `…(2026-08-08 クローズ確認済み)`)。**実行フェーズ順**(58件+番外 [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411))。次の対象 = 最初の未チェック項目。返信文面は各セクションのドラフトを使用し、投稿は生 Markdown で行う。E 節の18件のうち13件はバックログとして open のまま維持するため対応不要。残る5件は修正済みで、リリース後に返信する(2026-12-30 更新)。

### フェーズ1: 即クローズ(A-1・3件。返信は任意 — 使う場合は `v{VERSION}` 雛形)

- [x] [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92) — 返信投稿・クローズ済み(2026-08-09)
- [x] [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162) — 返信投稿・クローズ済み(2026-08-09)
- [x] [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389) — 返信投稿・クローズ済み(2026-08-09)

### フェーズ2: stale クローズ(A-2・1件)

- [x] [#264](https://github.com/yzane/vscode-markdown-pdf/issues/264) — 返信投稿・staleクローズ済み(2026-08-09)

### フェーズ3: 返信付きクローズ(B・27件)

B-1 数式クラスタ(15件):

B-1(i) 共通返信(3件):

- [x] [#167](https://github.com/yzane/vscode-markdown-pdf/issues/167) — 共通返信投稿・クローズ済み(2026-08-09)
- [x] [#199](https://github.com/yzane/vscode-markdown-pdf/issues/199) — 共通返信投稿・クローズ済み(2026-08-09)
- [x] [#276](https://github.com/yzane/vscode-markdown-pdf/issues/276) — 共通返信投稿・クローズ済み(2026-08-09)

B-1(ii) 専用返信(12件):

- [x] [#21](https://github.com/yzane/vscode-markdown-pdf/issues/21) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#120](https://github.com/yzane/vscode-markdown-pdf/issues/120) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#179](https://github.com/yzane/vscode-markdown-pdf/issues/179) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#205](https://github.com/yzane/vscode-markdown-pdf/issues/205) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#212](https://github.com/yzane/vscode-markdown-pdf/issues/212) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#221](https://github.com/yzane/vscode-markdown-pdf/issues/221) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#237](https://github.com/yzane/vscode-markdown-pdf/issues/237) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#322](https://github.com/yzane/vscode-markdown-pdf/issues/322) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#333](https://github.com/yzane/vscode-markdown-pdf/issues/333) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#355](https://github.com/yzane/vscode-markdown-pdf/issues/355) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#395](https://github.com/yzane/vscode-markdown-pdf/issues/395) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#419](https://github.com/yzane/vscode-markdown-pdf/issues/419) — 専用返信投稿・クローズ済み(2026-08-09)

B-2 個別返信(11件):

- [x] [#30](https://github.com/yzane/vscode-markdown-pdf/issues/30) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) — WSL/Remote Linux の実行環境要件を説明する専用返信投稿・クローズ済み(2026-08-09)
- [x] [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#341](https://github.com/yzane/vscode-markdown-pdf/issues/341) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67) — 専用返信投稿・クローズ済み(2026-08-09)
- [x] [#125](https://github.com/yzane/vscode-markdown-pdf/issues/125) — 専用返信投稿・クローズ済み(2026-08-09)

B-3 重複クローズ(1件):

- [x] [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) — [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複として返信・クローズ済み(2026-08-09、#429はopen維持)

### フェーズ4: ソフトクローズ(D・7件)

- [x] [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68) — v2.2.0 で PDF 出力まで追試し、専用返信投稿・ソフトクローズ済み(2026-12-27、マルチルート対応の残課題は保持)
- [x] [#302](https://github.com/yzane/vscode-markdown-pdf/issues/302) — 診断コマンド案内付きで返信・ソフトクローズ済み(2026-08-09)
- [x] [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422) — 専用返信投稿・ソフトクローズ済み(2026-08-09)
- [x] [#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) — 既定 URL を再確認し、共通返信投稿・ソフトクローズ済み(2026-08-09)
- [x] [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) — #312 と同じ共通返信投稿・ソフトクローズ済み(2026-08-09)
- [x] [#366](https://github.com/yzane/vscode-markdown-pdf/issues/366) — 専用返信投稿・ソフトクローズ済み(2026-08-09)
- [x] [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) — 元の再現例に限定した返信投稿・ソフトクローズ済み(2026-08-09)

### フェーズ5: 番外(1件)

- [x] [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) — v2.1.0 サニタイズ対応済みとして返信投稿・クローズ済み(2026-08-09)

### フェーズ6: 要判断(C・2件 — open 維持・返信なしで確定)

- [x] [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) — open 維持・返信なし(2026-12-27 方針確定。無効化・不要な読み込み回避・オフライン対応は残課題)
- [x] [#190](https://github.com/yzane/vscode-markdown-pdf/issues/190) — open 維持・返信なし(2026-12-27 方針確定。裸マーカーとカスタムマーカーの残課題を保持)

### 対応不要(E・18件のうち13件 — バックログとして open 維持)

[#227](https://github.com/yzane/vscode-markdown-pdf/issues/227) [#241](https://github.com/yzane/vscode-markdown-pdf/issues/241) [#245](https://github.com/yzane/vscode-markdown-pdf/issues/245) [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) [#421](https://github.com/yzane/vscode-markdown-pdf/issues/421) [#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) [#244](https://github.com/yzane/vscode-markdown-pdf/issues/244) [#268](https://github.com/yzane/vscode-markdown-pdf/issues/268) [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290) [#306](https://github.com/yzane/vscode-markdown-pdf/issues/306) [#320](https://github.com/yzane/vscode-markdown-pdf/issues/320) [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) [#433](https://github.com/yzane/vscode-markdown-pdf/issues/433) — アクションなし(方針が決まったら本書を更新。#421 のコメント投稿は任意)

※2026-12-30: [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) の5件は、修正したため下の「リリース後の返信」へ移した。

### リリース後の返信(E・5件 — 修正済み・リリース待ち)

修正版のリリース後に、E 節の返信案を投稿してクローズする。

- [x] [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) — 専用返信を投稿してクローズ (2027-01-01 返信・クローズ確認済み)
- [x] [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) — 専用返信を投稿してクローズ (2027-01-01 返信・クローズ確認済み)
- [x] [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) — 専用返信を投稿してクローズ (2027-01-01 返信・クローズ確認済み)
- [x] [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) — 専用返信を投稿してクローズ(Mermaid 10.2 以降が必要なことも伝える) (2027-01-01 返信・クローズ確認済み)
- [x] [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) — 専用返信を投稿してクローズ (2027-01-01 返信・クローズ確認済み)

---

## 選定方法 — なぜこの58件か

**全体方針:** 264件を一度に検証するのではなく、「**リリース済みの大型変更に対応する = 『修正済みなのに未クローズ』である確率が最も高いクラスタ**」を Wave 1 に優先選定した。対応する大型変更は次の2つ:

- **2.0.0**(全面 TypeScript 書き直し + `chromium-resolver` による Chromium 解決の刷新)
- **2.1.0**(KaTeX 数式 / PlantUML フェンス / 既定サニタイズ / 最新 Chromium 取得)

加えて、確度が機械的に高い **CHANGELOG 参照群** と、コミュニティ需要が最大の **Mermaid 群** を含めた。

**選定手順(機械的):**

1. open issue 全264件を取得。
2. `CHANGELOG.md` 内の `#NNN` 参照を抽出し、open と突き合わせ → グループ1。
3. 残りをタイトルのキーワードでテーマ分類 → グループ2〜4。
4. バケットは重複しうるため、**グループ1(CHANGELOG参照)を最優先で確定**し、他グループからは重複を除外。

| グループ | 選定理由 | 抽出条件(タイトル等) | 件数 | issue番号 |
|---|---|---|---|---|
| 1. CHANGELOG参照群 | 出荷済み修正に**明示的に紐づく**のに未クローズ = 最高確度のクローズ候補 | `CHANGELOG.md` の `#NNN` ∩ open | 13 | [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67) [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68) [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72) [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92) [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97) [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124) [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148) [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162) [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178) [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389) |
| 2. 数式/LaTeX群 | 2.1.0 で **KaTeX 数式対応が新規追加** → 「数式が描画されない」系の旧 issue が一括解消の見込み | `math\|latex\|katex\|formula\|equation\|$\|grammar\|symbol` | 16 | [#21](https://github.com/yzane/vscode-markdown-pdf/issues/21) [#120](https://github.com/yzane/vscode-markdown-pdf/issues/120) [#167](https://github.com/yzane/vscode-markdown-pdf/issues/167) [#179](https://github.com/yzane/vscode-markdown-pdf/issues/179) [#199](https://github.com/yzane/vscode-markdown-pdf/issues/199) [#205](https://github.com/yzane/vscode-markdown-pdf/issues/205) [#212](https://github.com/yzane/vscode-markdown-pdf/issues/212) [#221](https://github.com/yzane/vscode-markdown-pdf/issues/221) [#227](https://github.com/yzane/vscode-markdown-pdf/issues/227) [#237](https://github.com/yzane/vscode-markdown-pdf/issues/237) [#276](https://github.com/yzane/vscode-markdown-pdf/issues/276) [#322](https://github.com/yzane/vscode-markdown-pdf/issues/322) [#333](https://github.com/yzane/vscode-markdown-pdf/issues/333) [#355](https://github.com/yzane/vscode-markdown-pdf/issues/355) [#395](https://github.com/yzane/vscode-markdown-pdf/issues/395) [#419](https://github.com/yzane/vscode-markdown-pdf/issues/419) |
| 3. Chromium/起動 + PlantUML群 | 2.0.0/2.1.0 で **Chromium 解決を刷新** + 2.1.0 で **PlantUML フェンス追加** → 起動失敗/インストール/図描画の旧 issue が解消の見込み | `chromium\|chrome\|browser\|launch\|puppeteer\|install\|antigravity` および `plantuml\|uml`(グループ1の重複 [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92)/[#162](https://github.com/yzane/vscode-markdown-pdf/issues/162)/[#389](https://github.com/yzane/vscode-markdown-pdf/issues/389)/[#97](https://github.com/yzane/vscode-markdown-pdf/issues/97)/[#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) を除く) | 9 | [#125](https://github.com/yzane/vscode-markdown-pdf/issues/125) [#190](https://github.com/yzane/vscode-markdown-pdf/issues/190) [#241](https://github.com/yzane/vscode-markdown-pdf/issues/241) [#245](https://github.com/yzane/vscode-markdown-pdf/issues/245) [#264](https://github.com/yzane/vscode-markdown-pdf/issues/264) [#302](https://github.com/yzane/vscode-markdown-pdf/issues/302) [#341](https://github.com/yzane/vscode-markdown-pdf/issues/341) [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) |
| 4. Mermaid群 | 全 issue 中**最大のコミュニティ需要**([#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) = 38リアクション)を含む最大級クラスタ。解消済みか実際に壊れているかの明確化価値が高い | `mermaid\|gitgraph`(グループ1の [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) を除く) | 20 | [#30](https://github.com/yzane/vscode-markdown-pdf/issues/30) [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) [#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) [#244](https://github.com/yzane/vscode-markdown-pdf/issues/244) [#268](https://github.com/yzane/vscode-markdown-pdf/issues/268) [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290) [#306](https://github.com/yzane/vscode-markdown-pdf/issues/306) [#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) [#320](https://github.com/yzane/vscode-markdown-pdf/issues/320) [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) [#366](https://github.com/yzane/vscode-markdown-pdf/issues/366) [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) [#421](https://github.com/yzane/vscode-markdown-pdf/issues/421) [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422) [#433](https://github.com/yzane/vscode-markdown-pdf/issues/433) |

合計 13 + 16 + 9 + 20 = **58件**。

> 注: 上のグループ(選定・検証の単位)と、セクション A〜E(**処理結果=アクション別**の分類)は別物。例えば数式群16件は検証の結果、15件が B(返信付きクローズ)、1件([#227](https://github.com/yzane/vscode-markdown-pdf/issues/227))が E(バックログ)へ振り分けられている。

**Wave 1 に含めなかったもの(= Wave 2 送り・約206件):** 残りはヘッダ/フッタ・ページ番号・目次などの**機能要望寄り**、または CSS 忠実度・エラー全般のように**解消との対応が一対一でない**テーマで、確度の見極めに個別検証を要する。高利回りクラスタを先に処理する方針で後回しにした。

**選定の限界(検証で補正):** グループ2〜4はタイトルのキーワード一致による粗い分類のため、誤分類が混じる。例: **[#227](https://github.com/yzane/vscode-markdown-pdf/issues/227)**(行頭 `<3`)は条件の `symbol` に一致して数式群へ入ったが、実体は絵文字機能で数式とは無関係 → 検証段階で NOT-RESOLVED・誤分類として弾いた(セクション E 参照)。選定はあくまで網羅の入口であり、最終判断は各 issue の本文 + コード照合で行っている。

---

## A. 今すぐクローズ可

### A-1. リリース済みバージョンで完全解消(3件・返信は任意)

コピー用:

```
#92  #162  #389
```

| # | 修正バージョン | 概要 |
|---|---|---|
| [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92) / [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162) / [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389) | 2.1.0 | ` ```plantuml ` フェンスブロック対応 |

任意のクローズコメント雛形:

````markdown
This was fixed in **v{VERSION}**. Closing as resolved — if it still occurs on the latest version, please leave a comment and we'll reopen. Thanks for the report!
````

和訳(確認用): 「本件は **v{VERSION}** で修正済みです。解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。ご報告ありがとうございました!」

### A-2. stale クローズ — 未再現・情報不足(1件・専用コメント)

> 修正バージョンは存在しない。「修正済み」の雛形(v{VERSION})は**使わない**こと。

- **[#264](https://github.com/yzane/vscode-markdown-pdf/issues/264)** — 2021-10-07 作成。「インストール後に VS Code の全パネル/ウィンドウが消える」。原因を診断できるだけの再現情報がなく、報告対象のv1.4.4にも現行実装にもワークベンチのパネルやウィンドウを非表示・変更するコマンドはない。解消の根拠となるリリースは特定できないため、stale/未再現としてクローズする。

````markdown
Closing as stale. This was reported against Markdown PDF v1.4.4 and VS Code 1.60.2 in 2021, and there isn't enough reproduction information to diagnose the cause.

Neither v1.4.4 nor the current implementation contains commands that hide or modify VS Code workbench panels or windows. The extension only displays status, progress, and notification UI during Chromium installation and export.

If this still occurs on the latest version, please leave a comment with exact reproduction steps, the current VS Code and Markdown PDF versions, and whether disabling other extensions changes the behavior. We'll reopen and investigate.
````

和訳(確認用): 「staleとしてクローズします。本件は2021年にMarkdown PDF v1.4.4およびVS Code 1.60.2で報告されましたが、原因を診断できるだけの再現情報がありません。

v1.4.4にも現行実装にも、VS Codeのワークベンチパネルやウィンドウを非表示または変更するコマンドはありません。本拡張が表示するUIは、Chromiumのインストールやエクスポート中のステータス、進捗、通知に限られます。

最新版でも発生する場合は、正確な再現手順、現在のVS CodeとMarkdown PDFのバージョン、ほかの拡張機能を無効化した場合にも発生するかをコメントしてください。こちらで再オープンして調査します。」

---

## B. 返信付きでクローズ(完全解消 26件 + 重複クローズ 1件)

> B-1/B-2 の26件は**完全解消**。B-3 の1件([#434](https://github.com/yzane/vscode-markdown-pdf/issues/434))は解消済みではなく、**open のままの [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複**としてクローズする。

### B-1. 数式クラスタ(15件 — すべて 2.1.0 の KaTeX で解消)

#### B-1(i). 共通返信(3件)

コピー用:

```
#167  #199  #276
```

共通返信テンプレート:

````markdown
Math/LaTeX rendering is built in as of **v2.1.0** (2026-05-24): `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and ```math fenced blocks are rendered with KaTeX — the same engine VS Code's built-in Markdown preview uses — controlled by `markdown-pdf.math.enabled` (default `true`). See the README "Math" section.

Please upgrade to v2.1.0 or later. Closing as resolved — if a specific expression still doesn't render on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「数式/LaTeX のレンダリングは **v2.1.0**(2026-05-24)で標準搭載されました。`$...$`、`$$...$$`、`\(...\)`、`\[...\]`、および ```math フェンスブロックが KaTeX(VS Code 組み込みの Markdown プレビューと同じエンジン)でレンダリングされます。`markdown-pdf.math.enabled`(デフォルト `true`)で制御します。README の「Math」セクションを参照してください。v2.1.0 以降へアップデートしてください。解決済みとしてクローズします。特定の式が最新版でもレンダリングされない場合はコメントでお知らせください — こちらで再オープンします。」

#### B-1(ii). 専用返信(12件)

コピー用:

```
#21  #120  #179  #205  #212  #221  #237  #322  #333  #355  #395  #419
```

##### [#21](https://github.com/yzane/vscode-markdown-pdf/issues/21) — 組み込み数式対応と旧テンプレート改変

````markdown
Built-in math rendering was added in **v2.1.0** (2026-05-24). `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, LaTeX environments supported by KaTeX, and ```math fenced blocks are now rendered with KaTeX — the same engine used by VS Code's built-in Markdown preview.

Editing the extension's installed `template.html` or adding external MathJax/KaTeX scripts and styles is no longer necessary. Custom KaTeX macros can be configured through `markdown-pdf.math.katex.macros`. See the README's "Math" section for details.

Closing the original math-support request as completed. If a specific expression still fails on v2.1.0 or later, please leave a comment with a minimal example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**(2026-05-24)で追加されました。`$...$`、`$$...$$`、`\(...\)`、`\[...\]`、KaTeXが対応するLaTeX環境、および```mathフェンスブロックを、VS Code組み込みMarkdownプレビューと同じKaTeXでレンダリングします。拡張機能内の`template.html`を編集したり、外部のMathJax／KaTeXスクリプトやスタイルを追加したりする必要はありません。独自のKaTeXマクロは`markdown-pdf.math.katex.macros`で設定できます。元の数式対応要望は完了としてクローズします。v2.1.0以降でも特定の式が失敗する場合は、最小構成の例と`Markdown PDF: Output Diagnostics`の出力をコメントしてください。こちらで再オープンして調査します。」

##### [#120](https://github.com/yzane/vscode-markdown-pdf/issues/120) — `_`のMarkdown強調への誤変換とLaTeX環境

````markdown
Built-in math rendering was added in **v2.1.0**. Math content is parsed before normal Markdown emphasis, so underscores in expressions such as `$\Phi_i$` and `$$\sum_{i=1}^{n} x_i$$` are passed to KaTeX instead of becoming `<em>` tags. External MathJax scripts and extra escaping are no longer required.

KaTeX syntax and limitations still apply. For multiline equations, use an environment supported by KaTeX and VS Code's Markdown preview, such as `aligned`, rather than a full LaTeX document environment that KaTeX does not support.

Closing as resolved. If the examples in this issue still fail on v2.1.0 or later, please leave a minimal Markdown sample and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。数式の内容は通常のMarkdown強調より先に解析されるため、`$\Phi_i$`や`$$\sum_{i=1}^{n} x_i$$`内のアンダースコアは`<em>`タグにならず、KaTeXへ渡されます。外部MathJaxや追加のエスケープは不要です。KaTeX自体の構文と制約は適用されるため、複数行の式には、KaTeXやVS Codeプレビューが対応する`aligned`などを使用してください。解決済みとしてクローズします。v2.1.0以降でも本issueの例が失敗する場合は、最小構成のMarkdownと診断出力をコメントしてください。」

##### [#179](https://github.com/yzane/vscode-markdown-pdf/issues/179) — 旧MathJax回避策で長い式が失敗

````markdown
Built-in math rendering was added in **v2.1.0**, so formulas are rendered directly with KaTeX during Markdown conversion. The old workaround of injecting external MathJax scripts into the Markdown file is no longer needed and is not the supported rendering path.

The long expression in the original report is only available as an image, so its exact source cannot be retested from this issue. Closing this issue because the external-script workaround it depended on has been superseded by built-in rendering. If the expression still fails on v2.1.0 or later, please paste the formula as text with a minimal Markdown example and include the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加され、Markdown変換時にKaTeXで直接レンダリングされます。Markdownファイルへ外部MathJaxを挿入する旧回避策は不要で、現在の正式な描画経路ではありません。元の長い式は画像でのみ掲載されているため、issueから正確な式を再検証できません。このissueが依存していた外部スクリプトによる回避策は組み込みレンダリングに置き換えられたため、クローズします。v2.1.0以降でも失敗する場合は、式をテキストで含む最小構成のMarkdownと診断出力をコメントしてください。こちらで再オープンして調査します。」

##### [#205](https://github.com/yzane/vscode-markdown-pdf/issues/205) — 下付き文字の`_`が強調タグへ変換される問題

````markdown
Built-in math rendering was added in **v2.1.0**. Math is now parsed before normal Markdown emphasis, and the expression from this issue, `$$y'\Big|_{x=x_0}$$`, is passed to KaTeX without the underscores being converted to `<em>` tags.

Closing as resolved. Please upgrade to v2.1.0 or later. If this expression still fails on the latest version, please leave a minimal Markdown example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。数式は通常のMarkdown強調より先に解析されるため、本issueの`$$y'\Big|_{x=x_0}$$`は、アンダースコアが`<em>`タグへ変換されることなくKaTeXへ渡されます。解決済みとしてクローズします。最新版でも失敗する場合は、最小構成のMarkdownと診断出力をコメントしてください。」

##### [#212](https://github.com/yzane/vscode-markdown-pdf/issues/212) — 外部MathJax回避策とインライン／ブロック数式

````markdown
Built-in math rendering was added in **v2.1.0**. Both inline math (`$...$` and `\(...\)`) and display math (`$$...$$` and `\[...\]`) are rendered with KaTeX during conversion.

The external MathJax script and template changes discussed in the comments are no longer necessary. Closing the original math-support request as completed. If either inline or display math still fails on v2.1.0 or later, please leave a minimal example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。インライン数式（`$...$`と`\(...\)`）とディスプレイ数式（`$$...$$`と`\[...\]`）の両方を変換時にKaTeXでレンダリングします。コメントで紹介された外部MathJaxやテンプレート変更は不要です。元の数式対応要望は完了としてクローズします。v2.1.0以降でもいずれかが失敗する場合は、最小構成の例と診断出力をコメントしてください。」

##### [#221](https://github.com/yzane/vscode-markdown-pdf/issues/221) — `*`のMarkdown強調への誤変換と`\\`の追加エスケープ

````markdown
Built-in math rendering was added in **v2.1.0**. Math content is tokenized before normal Markdown processing, so the `*` characters in expressions such as `$x^\*(\boldsymbol{b}) = a^\*$` are handled as math content instead of producing `<em>` tags. TeX line breaks written as `\\` are also preserved without an additional escaping layer.

The previous workaround of adding extra backslashes is no longer required. Closing as resolved. If either example still fails on v2.1.0 or later, please leave a minimal Markdown example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。数式の内容は通常のMarkdown処理より先にトークン化されるため、`$x^\*(\boldsymbol{b}) = a^\*$`のような式に含まれる`*`は、`<em>`タグを生成せず数式として処理されます。TeXの`\\`改行も追加のエスケープなしで保持されます。従来の余分なバックスラッシュを追加する回避策は不要です。解決済みとしてクローズします。最新版でも失敗する場合は、最小構成のMarkdownと診断出力をコメントしてください。」

##### [#237](https://github.com/yzane/vscode-markdown-pdf/issues/237) — 単一ドル記号のインライン数式

````markdown
Built-in math rendering was added in **v2.1.0**. Single-dollar inline expressions and double-dollar display expressions are both supported, and the example syntax in this issue is passed directly to KaTeX.

The external MathJax and template-injection workarounds discussed in the comments are no longer necessary. Closing as resolved. If this expression renders differently from VS Code's Markdown preview on v2.1.0 or later, please leave a minimal example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。単一ドル記号によるインライン数式と、二重ドル記号によるディスプレイ数式の両方に対応し、本issueの構文はKaTeXへ直接渡されます。コメントにある外部MathJaxやテンプレートへのスクリプト挿入は不要です。解決済みとしてクローズします。v2.1.0以降でVS CodeのMarkdownプレビューと異なる結果になる場合は、最小構成の例と診断出力をコメントしてください。」

##### [#322](https://github.com/yzane/vscode-markdown-pdf/issues/322) — 複数行数式とバックスラッシュの追加エスケープ

````markdown
Built-in math rendering was added in **v2.1.0**. Math content is now passed directly to KaTeX before normal Markdown processing, including multiline environments supported by KaTeX. You no longer need to inject MathJax or add an extra escaping layer to every backslash; use the normal KaTeX/TeX syntax required by the expression itself.

Closing the original rendering issue as resolved. If a multiline expression that works in VS Code's Markdown preview still fails on v2.1.0 or later, please leave a minimal Markdown example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。KaTeXが対応する複数行環境を含め、数式は通常のMarkdown処理より先にKaTeXへ直接渡されます。MathJaxの挿入や、すべてのバックスラッシュへの追加のエスケープは不要です。式自体に必要な通常のKaTeX／TeX構文を使用してください。元の描画問題は解決済みとしてクローズします。VS Codeプレビューでは動く複数行式がv2.1.0以降でも失敗する場合は、最小構成のMarkdownと診断出力をコメントしてください。」

##### [#333](https://github.com/yzane/vscode-markdown-pdf/issues/333) — `cases`・配列内の改行と記号の破損

````markdown
Built-in math rendering was added in **v2.1.0**. Math content is parsed before normal Markdown transformations, so TeX constructs used by supported environments — including `\\` line breaks, `&` alignment markers, `_` subscripts, and escaped braces such as `\{` — are passed intact to KaTeX instead of first being changed into `<br>`, `<em>`, or `&amp;` HTML.

The custom DOM-rewrite scripts and template changes discussed in the comments are no longer necessary. Closing as resolved. If a `cases`, `array`, or other KaTeX-supported environment still fails on v2.1.0 or later, please leave a minimal Markdown example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。数式は通常のMarkdown変換より先に解析されるため、対応環境で使用する`\\`の改行、`&`の位置合わせ、`_`の下付き文字、`\{`のようなエスケープ済み波括弧は、`<br>`、`<em>`、`&amp;`へ変換される前にそのままKaTeXへ渡されます。コメントで紹介されたDOM書き換えスクリプトやテンプレート変更は不要です。解決済みとしてクローズします。`cases`、`array`などKaTeX対応環境が最新版でも失敗する場合は、最小構成のMarkdownと診断出力をコメントしてください。」

##### [#355](https://github.com/yzane/vscode-markdown-pdf/issues/355) — オフライン環境での数式レンダリング

````markdown
Built-in math rendering was added in **v2.1.0**. The earlier comments stating that Markdown PDF did not support math and required Pandoc or a remote MathJax script are now outdated.

Markdown PDF renders math with its bundled KaTeX integration during conversion. The required KaTeX CSS and fonts are included in the generated output, so math rendering does not require access to a CDN or other external network service. This also works in an offline or restricted private-network environment.

Closing the original lack-of-support request as resolved. If math still fails on v2.1.0 or later, please leave a minimal example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。Markdown PDFは数式未対応でPandocや外部MathJaxが必要という以前のコメントは、現在では古い情報です。変換時に同梱のKaTeX連携で数式をレンダリングし、必要なCSSとフォントも生成物へ含まれるため、CDNなどの外部ネットワークへ接続する必要はありません。オフライン環境や通信が制限された社内ネットワークでも利用できます。元の未対応要望は解決済みとしてクローズします。最新版でも失敗する場合は、最小構成の例と診断出力をコメントしてください。」

##### [#395](https://github.com/yzane/vscode-markdown-pdf/issues/395) — 外部MathJax記述によるGitHub表示への影響

````markdown
Built-in math rendering was added in **v2.1.0** using the same KaTeX engine as VS Code's built-in Markdown preview. External MathJax `<script>` elements no longer need to be added to the Markdown file.

Keeping those scripts out of the Markdown also avoids the GitHub-rendering problem described in the last comment. Closing as resolved. If a formula that works in VS Code's Markdown preview still fails during export on v2.1.0 or later, please leave a minimal example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「VS Code組み込みMarkdownプレビューと同じKaTeXエンジンを使用する数式レンダリングが **v2.1.0**で追加されました。Markdownファイルへ外部MathJaxの`<script>`要素を追加する必要はありません。スクリプトをMarkdownへ記述しないため、最後のコメントにあるGitHub上の表示問題も避けられます。解決済みとしてクローズします。VS Codeプレビューで動く式がv2.1.0以降のエクスポートで失敗する場合は、最小構成の例と診断出力をコメントしてください。」

##### [#419](https://github.com/yzane/vscode-markdown-pdf/issues/419) — `\,`・`\;`の数式用空白

````markdown
Built-in math rendering was added in **v2.1.0**. The expression from this issue, including the `\,` and `\;` spacing commands, is passed directly to KaTeX, where those commands are rendered as mathematical spacing rather than literal commas or semicolons.

Closing as resolved. Please upgrade to v2.1.0 or later. If the expression still renders incorrectly on the latest version, please leave a minimal Markdown example and the output from `Markdown PDF: Output Diagnostics` — we will reopen and investigate.
````

和訳(確認用): 「組み込みの数式レンダリングは **v2.1.0**で追加されました。本issueの式に含まれる`\,`と`\;`はKaTeXへ直接渡され、カンマやセミコロンの文字ではなく数式用の空白としてレンダリングされます。解決済みとしてクローズします。最新版でも正しく表示されない場合は、最小構成のMarkdownと診断出力をコメントしてください。」

### B-2. 個別返信(完全解消・11件)

#### [#30](https://github.com/yzane/vscode-markdown-pdf/issues/30) — Mermaid 対応(元の機能要望は1.4.0で解消、後続の個別不具合報告あり)

````markdown
The original feature request — built-in Mermaid diagram support for Markdown PDF exports — was implemented in **v1.4.0** and remains supported. A separate Mermaid preview extension is not required for Markdown PDF exports.

Some later comments report more specific rendering failures on v1.x, such as raw code or a syntax error. Those are narrower compatibility/rendering issues rather than the absence of Mermaid support itself. The export browser handling has also changed substantially in v2.x, and fenced `mermaid` blocks are covered by the current implementation and tests.

Closing this original feature request as completed. If a minimal fenced `mermaid` block still fails on **v2.2.0 or later**, please leave a comment with the diagram source and the output from `Markdown PDF: Output Diagnostics` — we'll reopen and investigate.
````

和訳(確認用): 「元の機能要望である『Markdown PDFのエクスポートに組み込みのMermaid図対応を追加してほしい』という点は、**v1.4.0**で実装され、現在もサポートされています。Markdown PDFでエクスポートするために、別のMermaidプレビュー拡張機能をインストールする必要はありません。

その後のコメントには、生コードのまま出力される、構文エラーになるといったv1.xでの具体的な描画不具合が報告されています。これらはMermaid対応自体が存在しないという問題ではなく、より限定的な互換性・描画上の問題です。また、v2.xではエクスポートに使用するブラウザの処理も大きく変更されており、現在の実装とテストでは、`mermaid`フェンスコードブロックを対象としています。

元の機能要望は完了しているため、本issueをクローズします。**v2.2.0以降**でも最小構成の`mermaid`フェンスコードブロックが失敗する場合は、図のソースと`Markdown PDF: Output Diagnostics`の出力を添えてコメントしてください。こちらで再オープンして調査します。」

#### [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72) — `markdown-it-container`対応(1.1.0で解消、CSSとJavaScriptレンダラーについて注記あり)

````markdown
Support for `markdown-it-container` was added in **v1.1.0** and remains available. For example:

```text
::: warning
Some warning
:::
```

is rendered as `<div class="warning">...</div>`.

The container syntax only adds the CSS class; it does not provide a default visual style. This explains the later reports where the content appeared but had no styling. Add a stylesheet through `markdown-pdf.styles` and define the class there, as shown in the [README's "Container" section](https://github.com/yzane/vscode-markdown-pdf/blob/master/README.md#container).

The later request for loading a configurable JavaScript renderer is not supported and is not planned, because executing workspace-provided JavaScript would introduce an arbitrary-code-execution risk. Container presentation should be customized through `markdown-pdf.styles`.

Closing the original container-support request as completed. If the container markup itself is not generated on v2.2.0 or later, please leave a comment with a minimal example and the output from `Markdown PDF: Output Diagnostics` — we'll reopen and investigate.
````

和訳(確認用): 「`markdown-it-container`対応は**v1.1.0**で追加され、現在も利用できます。例えば`::: warning … :::`は`<div class="warning">...</div>`として出力されます。

コンテナー構文はCSSクラスを追加するだけで、既定の見た目は提供しません。そのため、後続コメントで報告された『内容は表示されるがスタイルが付かない』という動作になります。[READMEの「Container」セクション](https://github.com/yzane/vscode-markdown-pdf/blob/master/README.ja.md#container)にある例のように、`markdown-pdf.styles`でスタイルシートを指定し、その中でクラスを定義してください。

後から要望された、設定可能なJavaScriptレンダラーの読み込みには対応しておらず、実装予定もありません。ワークスペースから提供されたJavaScriptを実行すると、任意コード実行のリスクが生じるためです。コンテナーの見た目は`markdown-pdf.styles`でカスタマイズしてください。

元のコンテナー対応要望は完了しているためクローズします。v2.2.0以降でコンテナーのHTML自体が生成されない場合は、最小構成の例と`Markdown PDF: Output Diagnostics`の出力を添えてコメントしてください。こちらで再オープンして調査します。」

#### [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97) — Linuxでの`No usable sandbox!`起動失敗(1.4.3で機能上解消、セキュリティ上の制約あり)

> **別課題として残すセキュリティ強化(GitHub issue未作成・Wave 1の58件には含めない):** 現行コードはシステムブラウザを選択した場合も常に`--no-sandbox --disable-setuid-sandbox`を指定する。通常はsandboxを有効にして起動し、対応できない環境だけ明示的なオプトインで無効化する方針を検討する。自動的なunsandboxed再試行は行わず、Linuxのuser namespace／SUID sandbox／AppArmor、WSL、コンテナーの環境差を診断・案内できるようにする。既定動作・診断表示・設定のWorkspace Trust制約・各環境のテストと文書化を含むコード変更が必要。

````markdown
The reported `No usable sandbox!` startup failure was functionally resolved in **v1.4.3** by launching Chromium with `--no-sandbox --disable-setuid-sandbox`.

Please note that this disables Chromium's process sandbox. Puppeteer strongly discourages running without a sandbox, so Markdown files and referenced resources should be trusted before export. The current v2.x browser resolver may select an installed system browser, but the same launch flags are still applied.

Closing the reported startup failure as resolved. We will consider a safer sandbox-aware launch policy as separate security-hardening work.
````

和訳(確認用): 「報告された`No usable sandbox!`起動エラーは、Chromiumを`--no-sandbox --disable-setuid-sandbox`で起動することで、**v1.4.3**において機能上は解消しました。

ただし、この設定はChromiumのプロセスsandboxを無効にします。Puppeteerはsandboxなしでの実行を強く非推奨としているため、信頼できるMarkdownファイルと参照リソースだけをエクスポートしてください。現行v2.xではインストール済みのシステムブラウザが選択される場合がありますが、同じ起動オプションが引き続き適用されます。

報告された起動エラーは解消済みとしてクローズします。より安全なsandbox対応の起動方針は、別のセキュリティ強化課題として検討します。」

#### [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) — WSLでの`No usable sandbox!`起動失敗(1.4.3で機能上解消、セキュリティ上の制約あり)

> セキュリティ強化課題は #97 の記載と共通で扱う。新たなGitHub issueは作成せず、Wave 1の58件にも追加しない。

````markdown
The reported WSL `No usable sandbox!` startup failure was functionally resolved in **v1.4.3** by launching Chromium with `--no-sandbox --disable-setuid-sandbox`.

Please note that this disables Chromium's process sandbox. Puppeteer strongly discourages running without a sandbox, so Markdown files and referenced resources should be trusted before export. The current v2.x browser resolver may select an installed system browser, but the same launch flags are still applied.

Closing the reported startup failure as resolved. We will consider a safer sandbox-aware launch policy as separate security-hardening work.
````

和訳(確認用): 「WSLで報告された`No usable sandbox!`起動エラーは、Chromiumを`--no-sandbox --disable-setuid-sandbox`で起動することで、**v1.4.3**において機能上は解消しました。

ただし、この設定はChromiumのプロセスsandboxを無効にします。Puppeteerはsandboxなしでの実行を強く非推奨としているため、信頼できるMarkdownファイルと参照リソースだけをエクスポートしてください。現行v2.xではインストール済みのシステムブラウザが選択される場合がありますが、同じ起動オプションが引き続き適用されます。

報告された起動エラーは解消済みとしてクローズします。より安全なsandbox対応の起動方針は、別のセキュリティ強化課題として検討します。」

#### [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) — WSL/Remote LinuxでのChromium起動失敗(元のsandboxエラーは解消、後続はLinux実行環境の依存関係)

> セキュリティ強化課題は #97 の記載と共通で扱う。新たなGitHub issueは作成せず、Wave 1の58件にも追加しない。
>
> **別課題として残すdocs改善(GitHub issue未作成・Wave 1の58件には含めない):** READMEのChromium FAQに、Remote WSL／SSH／Dev Containerでは拡張がリモート側のExtension Hostで動作し、リモートLinux側で実行可能なブラウザと共有ライブラリが必要であることを追記する。Windows側のChromeを直接利用できないこと、共有ライブラリの具体的なパッケージ名はディストリビューションやブラウザの版によって異なるため起動エラーと公式のブラウザ導入手順を確認することも案内する。（2026-12-29: `feature/triage-documentation` でガイドに追記。`chromium.md#remote-environments`）

````markdown
Thanks everyone for the detailed follow-ups.

The original `No usable sandbox!` failure is resolved on current versions: Markdown PDF launches Chromium with `--no-sandbox --disable-setuid-sandbox`, avoiding that fatal startup error in WSL and container environments.

The later `libnss3`, `libgtk-3`, and `libXcursor` errors are a separate Linux runtime-dependency issue. In a Remote WSL, SSH, or Dev Container window, the extension runs on the remote Linux extension host, so it needs a browser and its required shared libraries in that Linux environment; it cannot use a Windows-side Chrome executable directly.

Since **v2.0.0**, Markdown PDF first looks for an installed Chrome, Chromium, or Edge, and since **v2.1.0** it downloads the latest Chrome Stable as a fallback. The latest follow-up also confirms that installing Chrome for Linux in WSL resolved the problem. See [How is the Chromium browser selected?](https://github.com/yzane/vscode-markdown-pdf#how-is-the-chromium-browser-selected) for the current resolution order.

Closing the original sandbox startup failure as resolved. If browser launch still fails on v2.2.0 or later, please comment with the full launch error and the output from `Markdown PDF: Output Diagnostics` — we'll reopen and investigate.

A safer sandbox-enabled launch policy will be considered separately as a security-hardening improvement.
````

和訳(確認用): 「詳しい追加報告をありがとうございます。元の `No usable sandbox!` エラーは現行バージョンでは解消しています。Markdown PDFはChromiumを `--no-sandbox --disable-setuid-sandbox` 付きで起動し、WSLやコンテナ環境でのこの致命的な起動エラーを回避します。後続の `libnss3`、`libgtk-3`、`libXcursor` エラーは、別のLinux実行時依存関係の問題です。Remote WSL、SSH、Dev Containerでは、拡張機能はリモートLinuxのExtension Hostで動作します。そのため、そのLinux環境内にブラウザと必要な共有ライブラリが必要で、Windows側のChromeを直接使用することはできません。v2.0.0以降はインストール済みのChrome／Chromium／Edgeを最初に検索し、v2.1.0以降はフォールバックとして最新のChrome Stableをダウンロードします。最新の追加報告でも、WSLへChrome for Linuxをインストールして解消したことが確認されています。現在の解決順序はREADMEの『Chromiumブラウザはどのように選択されますか？』を参照してください。元のsandbox起動エラーは解消済みとしてクローズします。v2.2.0以降でもブラウザ起動に失敗する場合は、起動エラー全文と `Markdown PDF: Output Diagnostics` の出力をコメントしてください。こちらで再オープンして調査します。より安全なsandbox有効化方針は、別のセキュリティ強化として検討します。」

#### [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124) — バックスラッシュが円記号として表示される問題(1.4.4で解消)

````markdown
This was fixed in **v1.4.4** by moving Meiryo to the end of the default font-family list, preventing backslashes from being displayed as yen signs in non-Japanese text. The current default stylesheet retains this font order.

Closing as resolved. If it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「本件は、Meiryoを既定のfont-familyリストの末尾へ移動し、日本語以外のテキストでバックスラッシュが円記号として表示されないようにすることで、**v1.4.4**において修正しました。現行の既定スタイルシートでも、このフォント順を維持しています。

解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

#### [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148) — 韓国語が正しく表示されない問題(1.4.4で解消)

````markdown
This was fixed in **v1.4.4** by removing `Droid Sans Fallback` from the default body font-family and moving Meiryo to the end of the list. This allows Korean text to use an appropriate system fallback instead of the incompatible fallback that split Hangul syllables into separate characters. The current default stylesheet retains this body font order and does not include `Droid Sans Fallback` there.

Closing as resolved. If Korean text is still rendered incorrectly on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「本件は、本文の既定font-familyから`Droid Sans Fallback`を削除し、Meiryoをリストの末尾へ移動することで、**v1.4.4**において修正しました。これにより、ハングルの音節を個別の文字へ分解して表示していた互換性のないフォールバックではなく、適切なシステムフォントが使用されます。現行の既定スタイルシートでも、この本文用フォント順を維持しており、そこに`Droid Sans Fallback`は含まれていません。

解決済みとしてクローズします。最新版でも韓国語テキストが正しく表示されない場合はコメントでお知らせください — こちらで再オープンします。」

#### [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178) — Pythonのタプル式がincludeパスと誤認識される問題(1.4.3で解消)

````markdown
This was fixed in **v1.4.3** by tightening the Markdown include matching rules, so Python tuple expressions such as `(1,0,0,0)` are no longer interpreted as file paths.

The current implementation only recognizes explicit `:[label](path.ext)` include directives and preserves content inside fenced and inline code blocks.

Closing as resolved. If it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「本件はMarkdownのinclude判定を厳密化し、`(1,0,0,0)`のようなPythonのタプル式がファイルパスとして解釈されないようにすることで、**v1.4.3**において修正しました。

現行実装では、明示的な`:[label](path.ext)`形式だけをincludeとして認識し、フェンスコードブロック内とインラインコード内の内容はそのまま保持します。

解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

#### [#341](https://github.com/yzane/vscode-markdown-pdf/issues/341) — 古い Chromium(報告者: yhatt)

````markdown
Thank you for raising this. The default auto-install of an outdated Chromium has been addressed across **v2.0.0** and **v2.1.0**.

- **v2.0.0** (2026-04-13): Chromium handling moved to a built-in resolver that **prefers an already-installed Chrome / Chromium / Edge**, falling back to an automatic download only when none is found. The old pinned Chromium 80 build is no longer installed.
- **v2.1.0** (2026-05-24): when a download is needed, the **latest Chrome Stable** is fetched (via the Chrome for Testing API) instead of a long-pinned build id. The new `markdown-pdf.chromium.autoDownload` setting (default `true`) lets you prevent new downloads. Resolution still checks `markdown-pdf.executablePath` and installed system browsers first, and can reuse an existing managed cache if neither is available. After a newer managed build is installed, older managed Chrome builds in that cache are removed.

This implements both remedies you suggested. Closing as resolved — thanks again.
````

和訳(確認用): 「ご指摘ありがとうございます。古い Chromium がデフォルトで自動インストールされる問題は、**v2.0.0** および **v2.1.0** にかけて対応済みです。
- **v2.0.0**(2026-04-13): Chromium の扱いを内蔵リゾルバに移行し、インストール済みの Chrome / Chromium / Edge を優先、見つからない場合のみ自動ダウンロードにフォールバックします。従来の固定された Chromium 80 ビルドはインストールされなくなりました。
- **v2.1.0**(2026-05-24): ダウンロードが必要な場合、長期間固定されたビルドIDではなく最新の Chrome Stable を(Chrome for Testing API 経由で)取得します。新設の `markdown-pdf.chromium.autoDownload` 設定(デフォルト `true`)で、新たなダウンロードを停止できます。解決時には引き続き `markdown-pdf.executablePath`、インストール済みのシステムブラウザの順に確認し、どちらも利用できない場合は既存の管理キャッシュを再利用できます。より新しい管理ビルドをインストールした後は、そのキャッシュ内の古い管理対象Chromeビルドが削除されます。
ご提案いただいた2つの対策を両方実装しています。解決済みとしてクローズします。改めてありがとうございました。」

#### [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67) — `markdown-pdf.styles` でのオンライン(https)CSS(1.0.1で対応済み・注記あり)

````markdown
Online (`https://`) stylesheets in `markdown-pdf.styles` have been supported since v1.0.1 — such URLs are emitted as `<link rel="stylesheet">` and applied to the output.

The later comments describe a separate PDF font-loading problem: the mdss maintainer attributed it to Chromium lazily loading CDN-hosted `@font-face` resources during print. If those fonts still do not appear, inline the CSS and fonts, or use locally downloaded CSS and font files. This does not mean the remote stylesheet URL itself is unsupported.

Closing the original online-stylesheet support request as completed. If the stylesheet rules themselves are not applied on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「`markdown-pdf.styles` でのオンライン(`https://`)スタイルシートは v1.0.1 以降サポートされています。これらの URL は `<link rel="stylesheet">` として出力に適用されます。後続コメントで報告されたのは別のPDFフォント読み込み問題であり、mdssの作者は、印刷時にChromiumがCDN上の`@font-face`リソースを遅延読み込みすることが原因との見解を示しています。現在もフォントが表示されない場合は、CSSとフォントをインライン化するか、CSSファイルとフォントファイルの両方をローカルへダウンロードしてください。これはリモートのスタイルシートURL自体が未対応という意味ではありません。元のオンラインスタイルシート対応要望は完了しているためクローズします。最新版でスタイルシートの規則自体が適用されない場合はコメントでお知らせください — こちらで再オープンします。」

#### [#125](https://github.com/yzane/vscode-markdown-pdf/issues/125) — ARM64 起動失敗(2.0.0で解決)

````markdown
Resolved for the setup described here as of **v2.0.0**: the Chromium resolver checks an installed system browser before any managed download, including `/usr/bin/chromium-browser` and `/usr/bin/chromium` on Linux. After installing the ARM64-compatible Chromium package as described in this issue, setting `markdown-pdf.executablePath` is therefore no longer required when the executable is at either of those paths. The setting remains available for browsers installed elsewhere.

Closing this workaround report as superseded by the default detection. If the latest version still fails to detect or launch an installed ARM-compatible Chromium, please leave a comment with the output from `Markdown PDF: Output Diagnostics` and we'll reopen.
````

和訳(確認用): 「本issueに記載された構成については、**v2.0.0** で解決済みです。Chromiumリゾルバは管理ブラウザをダウンロードする前にインストール済みのシステムブラウザを確認し、Linuxでは`/usr/bin/chromium-browser`と`/usr/bin/chromium`も対象にします。そのため、本issueの手順どおりARM64対応のChromiumパッケージをインストールし、実行ファイルがいずれかのパスにある場合は、`markdown-pdf.executablePath`を設定する必要がなくなりました。別の場所にインストールされている場合は、引き続きこの設定を利用できます。

この回避策は既定の検出動作に置き換えられたためクローズします。最新版でもインストール済みのARM対応Chromiumを検出または起動できない場合は、`Markdown PDF: Output Diagnostics`の出力を添えてコメントしてください — こちらで再オープンします。」

### B-3. 重複クローズ(1件 — 解消済みではない)

#### [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) — Antigravity 2.0([#429](https://github.com/yzane/vscode-markdown-pdf/issues/429)の重複)

> 注意: **完全解消ではない**。同じ Antigravity 2.0 でのインストール問題は [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) で追跡中(E 節のバックログとして open のまま)。#434 は重複整理としてクローズし、議論・調査は #429 に集約する。

````markdown
This is the same Antigravity 2.0 installation problem as #429, which is still open and where we're tracking it. Closing this one as a duplicate to keep the discussion in one place — please continue the discussion (and add any details such as the Antigravity version and the installation error) on #429.
````

和訳(確認用): 「本件は [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) と同じ Antigravity 2.0 でのインストール問題です。#429 は現在も open で、そちらで追跡しています。議論を1か所にまとめるため、本 issue は重複としてクローズします。議論の継続や詳細情報(Antigravity のバージョン、インストール時のエラー等)の追記は [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) にお願いします。」

---

## C. 部分解消 / 設計判断 — 返信内容に注意、クローズは任意(2件)

> いずれも「元の報告の一部のみ解消」または「設計上の仕様」であり、**完全解決ではない**。クローズする場合は下記のとおり限定を明記する。要望として open のまま残す選択も妥当。

#### [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) — Mermaid 無効化オプション(サイズ問題は緩和、ただし無効化/オフラインは未対応)

> 検証: `package.json` の Mermaid 設定は `markdown-pdf.mermaidServer` のみで**無効化トグルは存在しない**。`template/template.html` の `mermaid.initialize(...)` と外部スクリプト `<script src=…>`([utils.ts:495](../src/utils.ts#L495))は**無条件で常時注入**される。よって元要望(Mermaid を無効化する選択肢)は未実装。

**2026-12-27 再確認:** v2.2.0 の実際の HTML エクスポート結果（#68 の追試で生成した Mermaid を含まない Markdown）では 7,410 バイトで、1MB 超のインラインバンドル肥大化は解消済み。ただし CDN の `<script src=...>` と `mermaid.initialize(...)` が残り、`mermaidServer` を空文字列にしても単体テストで確認されているとおり `<script src=""></script>` が生成されるため正式な無効化手段にはならない。2024年の追加コメントではオフライン利用の選択肢も要望されている。自己管理のローカル URL を指定する可能性はあるが、動作は未検証で、拡張機能によるオフライン利用のための Mermaid 同梱・選択肢はない。

**残課題（対応時期未定）:**

- Mermaid を無効化する設定、または Mermaid 図がない場合にローダー・初期化処理を出力しない仕組みの検討。明示的な無効化要望と不要な読み込みの回避は区別する。
- オフラインで Mermaid を利用する方法（ローカル同梱など）の検討。

**対応方針（2026-12-27 確定）:** ファイルサイズの問題は解消済みだが、無効化とオフライン利用の要望が残るため open 維持。返信しない。以下の既存文面は内部判断用であり、投稿しない。

````markdown
The size concern behind this request is mitigated: mermaid is now loaded from an external URL via `<script src>` (the `markdown-pdf.mermaidServer` setting) instead of an inlined bundle, so the generated HTML is no longer bloated.

However, the literal request — an option to disable mermaid — is not implemented: there is no on/off toggle, and the mermaid `<script>` loader plus `mermaid.initialize(...)` are injected unconditionally (only the script URL is configurable). Offline use is therefore not addressed either.

Options: keep this open as a feature request for a real `markdown-pdf.mermaid.enabled` toggle, or close it as superseded if the original size motivation is considered sufficient. Not closing as fully resolved.
````

和訳(確認用): 「この要望の背景にあるサイズ問題は緩和されています。mermaid はインライン化されたバンドルではなく `<script src>`(`markdown-pdf.mermaidServer` 設定)で外部 URL から読み込まれるため、生成 HTML は肥大化しません。ただし、文字どおりの要望(mermaid を無効化するオプション)は未実装です。ON/OFF トグルは無く、mermaid の `<script>` ローダと `mermaid.initialize(...)` は無条件に注入されます(設定できるのはスクリプト URL のみ)。したがってオフライン利用も未対応です。対応案: 真の `markdown-pdf.mermaid.enabled` トグルを求める機能要望として open のまま残すか、当初のサイズ動機が満たされたとみなして superseded としてクローズするか。完全解決としてはクローズしない。」

#### [#190](https://github.com/yzane/vscode-markdown-pdf/issues/190) — PlantUML ガント図・マインドマップ（フェンスは正しいソースを生成、裸マーカー・カスタムマーカーに残課題）

> 2026-12-27 再確認: インストール済み v2.2.0 / VS Code 1.151.1 / Windows の Extension Host で、ガント図とマインドマップそれぞれを裸マーカー、```plantuml フェンス、front matter によるカスタムマーカーの3方式で HTML エクスポートし、画像 URL のエンコード内容を復号して検証した。

| 形式 | ガント図 | マインドマップ |
|---|---|---|
| 裸マーカー・既定設定 | 文字列のまま | 文字列のまま |
| ```plantuml フェンス（v2.1.0 から） | `@startgantt … @endgantt` の画像 URL が生成 | `@startmindmap … @endmindmap` の画像 URL が生成 |
| カスタムマーカー設定 | `@startuml … @enduml` に置き換えて画像 URL を生成 | 同左 |

フェンスの2ケースは PDF 出力まで実行したが、PlantUML サーバーの名前解決に失敗し、生成 PDF は画像を表示できなかった。正しい図が実際に描画されることは未確認。

**残課題（対応時期未定）:**

- `@startgantt` / `@endgantt` および `@startmindmap` / `@endmindmap` を裸マーカーとして扱う要望の検討。
- `plantumlOpenMarker` / `plantumlCloseMarker` を変更しても、markdown-it-plantuml の既定の generateSource が本文を `@startuml` / `@enduml` でラップするため、非 UML 図種の正しいソースにならない。対応方法を検討する。

**対応方針（2026-12-27 確定）:** フェンスは代替手段になるが、裸マーカーの元報告は再現し、カスタムマーカーへの変更も解決策にならないため、open 維持。返信しない。

---

## D. 解消見込み — ソフトクローズ(7件)

> **2026-08-08 方針変更:** 当初は「再確認依頼 → 返答待ち → クローズ」の 2 段階としていたが、報告からの経過年数を踏まえ返答は見込めないため、**「説明付きでクローズし、再発時の窓口(コメント)を明示する」ソフトクローズ**に切り替えた。メンテナがクローズした issue は報告者には再オープンできないため、文面は「reopen してください」ではなく「コメントでお知らせください(こちらで再オープンします)」とする。

- **[#68](https://github.com/yzane/vscode-markdown-pdf/issues/68)** — マルチルートワークスペースで `markdown-pdf.styles` の相対パスが解決されない。CHANGELOG では v1.0.3 で対応済みとされているが、報告者は v1.0.3 への更新後も「still broken」と回答しており、**v1.0.3 で完全解消したとは判断できない**。v1.0.3 で追加されたのは `markdown-pdf.stylesRelativePathFile`(既定 `false`)であり、現行 v2.2.0 のパス解決は `false` なら対象ファイルを含むワークスペースフォルダー基準、`true` なら Markdown ファイル基準、ワークスペース外なら Markdown ファイル基準となる。現在の単体テストはこの3分岐を検証している。2021年の「`stylesRelativePathFile: true` で動作した」という別ユーザーの報告も、提示された `.code-workspace` は1フォルダー構成であり、元のマルチルート再現条件を解消した証拠にはならない。今回の追試で元の症状は再現しなかったため、下記の説明付きでソフトクローズする。

  **2026-12-27 追試:** インストール済み v2.2.0 / VS Code 1.151.1 / Windows で、2ルートの `.code-workspace` を一時的な Extension Host に開き、実際に HTML エクスポートを実行した。共通の `markdown-pdf.styles: ["md-styles.css"]` を設定し、各ルートの配下とワークスペース外の Markdown を対象に `stylesRelativePathFile: false/true` の計6ケースを検証。すべて出力 HTML の CSS リンクが期待するファイルを指した。ワークスペース外では両設定とも Markdown ファイル基準となり、元報告のパス解決問題は再現しなかった。続けて同じ環境の v2.2.0 で、ワークスペース外の Markdown と同じフォルダーに CSS を配置し、ユーザー設定で `markdown-pdf.styles: ["test.css"]`、`stylesRelativePathFile: false` を指定。フォルダー2つのワークスペースとフォルダー0個のワークスペースで実際に PDF を出力した。両方で CSS の赤文字スタイルが適用されることを確認した。元報告の症状は v2.2.0 で再現しなかった。

  **残るマルチルート対応の課題:**

  1. `markdown-pdf.styles`、`markdown-pdf.stylesRelativePathFile`、出力先関連設定などは `resource` スコープではなく、マルチルート内でフォルダーごとに値を分けられない。
  2. CSS 読み込み・相対パス解決・出力先計算などの設定取得が対象 Markdown の URI でスコープされていない。設定を `resource` スコープ化する場合は、これらの取得処理も URI 対応が必要。
  3. 現在の単体テストは選択済みのワークスペースパスを受け取る下位処理のみを検証している。今回の一時的な追試は成功したが、2ルートの Extension Host で `getWorkspaceFolder(resource)` からエクスポートまでを確認する恒久的な統合テストの追加が必要。
  4. convert-on-save は保存された `TextDocument` を使わずアクティブエディターを参照するため、複数フォルダー・複数エディターでは別ファイルを対象にする可能性がある。

  ````markdown
  Thanks for the follow-up. You were right that v1.0.3 did not make this work unconditionally: it added `markdown-pdf.stylesRelativePathFile` (default: `false`). On v2.2.0, relative stylesheet paths are resolved from the containing workspace folder by default; set `"markdown-pdf.stylesRelativePathFile": true` to resolve them from the Markdown file instead. For files outside the workspace folders, paths are relative to the Markdown file in either mode.

  I retested the original scenario on Windows with Markdown PDF v2.2.0, using a Markdown file and a relative stylesheet outside the workspace folders. The stylesheet was applied correctly in the exported PDF both with two workspace folders and with no workspace folders, even with `stylesRelativePathFile` set to its default value (`false`). I could not reproduce the reported issue. Broader multi-root work also remains, including folder-specific settings and making convert-on-save consistently use the saved document's resource.

  I'm closing this issue because it no longer reproduces in the tested configuration. If it still reproduces on v2.2.0 or later, please comment with the `.code-workspace` folder layout, the relevant settings, and the Markdown/CSS file locations — we'll reopen and investigate.
  ````

  和訳(確認用): 「その後のご報告ありがとうございます。v1.0.3 で無条件に動作するようになったわけではない、というご指摘はそのとおりです。v1.0.3 では `markdown-pdf.stylesRelativePathFile`(既定値: `false`)が追加されました。v2.2.0 では、相対スタイルシートパスは既定で対象ファイルを含むワークスペースフォルダーを基準に解決されます。Markdown ファイルを基準にする場合は `"markdown-pdf.stylesRelativePathFile": true` を設定してください。ワークスペースフォルダー外のファイルは、どちらの設定でも Markdown ファイルを基準に解決されます。Windows 上の Markdown PDF v2.2.0 で、元の報告と同様にワークスペースフォルダー外に Markdown ファイルと相対パスで指定するスタイルシートを配置して再検証しました。`stylesRelativePathFile` が既定値 (`false`) の状態でも、ワークスペースに2つのフォルダーがある場合とフォルダーがない場合の両方で、出力された PDF にスタイルシートが正しく適用されました。報告された問題は再現しませんでした。また、フォルダー別設定や convert-on-save が保存されたドキュメントのリソースを確実に使うようにすることなど、より広いマルチルート対応も残っています。検証した構成では問題が再現しなくなっているため、クローズします。v2.2.0 以降でも再現する場合は、`.code-workspace` のフォルダー構成、関連設定、Markdown/CSS ファイルの配置をコメントしてください — 再オープンして調査します。」

- **[#302](https://github.com/yzane/vscode-markdown-pdf/issues/302)** — VS Code Insiders で「Installing Chromium」がハング。2.0/2.1 のリゾルバ(システムブラウザ優先 + 最新ダウンロード + フォールバック)で実質解消の可能性が高い。「Markdown PDF」出力チャネルと「Output Diagnostics」コマンドは **v2.2.0(2026-07-28)で出荷済み**で、環境情報と関連設定を取得できる。ただし進行中の Chromium 解決状態を直接表示するものではない。Insiders 固有の元シナリオは未再現のため「fixed」とは断定せず、下記返信でソフトクローズする(再発時は診断コマンド出力を添えたコメントを依頼し、来たら再オープンして調査)。

  ````markdown
  This report predates the v2.x releases, which substantially reworked Chromium setup. **v2.0.0** (2026-04-13) prefers an already-installed Chrome / Chromium / Edge, so no download occurs when one is found. **v2.1.0** (2026-05-24) downloads the latest Chrome Stable only when a fallback is needed. **v2.2.0** (2026-07-28) also added a "Markdown PDF" output channel and a `Markdown PDF: Output Diagnostics` command to provide environment and relevant settings for troubleshooting.

  We have not reproduced the original VS Code Insiders-specific scenario, so I'm closing this as presumed resolved rather than confirmed fixed. If it still hangs on v2.2.0 or later, please run `Markdown PDF: Output Diagnostics` from the Command Palette and paste its output in a comment — we'll reopen and investigate.
  ````

  和訳(確認用): 「本報告は v2.x より前のものです。v2.x では Chromium のセットアップ処理が大幅に刷新されました。**v2.0.0**(2026-04-13)ではインストール済みの Chrome / Chromium / Edge を優先するため、見つかった場合はダウンロードしません。**v2.1.0**(2026-05-24)では、フォールバックが必要な場合に限り最新の Chrome Stable をダウンロードします。**v2.2.0**(2026-07-28)では、トラブルシューティングに必要な環境情報と関連設定を取得できる「Markdown PDF」出力チャネルと `Markdown PDF: Output Diagnostics` コマンドも追加されました。元の VS Code Insiders 固有の状況は再現確認できていないため、修正済みと断定せず、解消見込みとしてクローズします。v2.2.0 以降でもハングする場合は、コマンドパレットから `Markdown PDF: Output Diagnostics` を実行し、出力をコメントに貼り付けてください — 再オープンして調査します。」

- **[#422](https://github.com/yzane/vscode-markdown-pdf/issues/422)** — Mermaid が生コードのまま出力される(報告時 v1.5.0)。`markdown-pdf.executablePath` に実ブラウザを指定すると**決定論的に直る**という報告で、原因は自動DLされた旧 Chromium(80系)が最新 mermaid を実行できないことである**可能性が高い**(スレッドで確認できるのはブラウザ変更との相関まで。因果は未検証)。[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) の描画レース疑い(非決定的。2026-07-13 の単発追試では再現せず — 本節の #342 の項参照)とは**別メカニズム**。v2.0.0 でシステムブラウザ優先が既定化、v2.1.0 で自動DL自体も最新 Chrome Stable になったため、報告時の前提は解消済みの見込み。解消見込みとしてソフトクローズし、再発時はコメントで報告してもらう。付随する README 改善提案(`executablePath` 設定の案内追記)は v2.0.0 以降は前提が変わっており、そのままでは適用しない。

  ````markdown
  Thanks for the detailed report and the documentation proposal. The most likely cause here is the outdated auto-downloaded Chromium (a pinned v80-era build) failing to run recent mermaid — which would explain why pointing `markdown-pdf.executablePath` at a real browser fixed it deterministically.

  This premise has changed since then:

  - **v2.0.0**: the extension now prefers an already-installed Chrome / Chromium / Edge by default — your workaround is the default behavior now.
  - **v2.1.0**: when a download is still needed, the latest Chrome Stable is fetched instead of the old pinned build.

  I'm closing this as presumed resolved by that premise change. If mermaid still exports as raw code on v2.2.0 or later with default settings (no `executablePath`), please leave a comment and we'll reopen and investigate. Note the proposed README addition no longer applies as written, since `executablePath` is no longer required for this case.
  ````

  和訳(確認用): 「詳細な報告とドキュメント改善のご提案ありがとうございます。本件の最も可能性が高い原因は、自動ダウンロードされる古い Chromium(80系の固定ビルド)が最新の mermaid を実行できないことです。そう考えると、`markdown-pdf.executablePath` に実ブラウザを指定すると決定論的に直っていたことの説明がつきます。この前提はその後変わりました。**v2.0.0** ではインストール済みの Chrome / Chromium / Edge をデフォルトで優先します(あなたの回避策が標準動作になりました)。**v2.1.0** では、ダウンロードが必要な場合も古い固定ビルドではなく最新の Chrome Stable を取得します。この前提変更により解消見込みとしてクローズします。v2.2.0 以降・デフォルト設定(`executablePath` 未設定)でも mermaid が生コードのままエクスポートされる場合は、コメントでお知らせください — 再オープンして調査します。なお、ご提案の README 追記は前提が変わるためそのままでは適用されません。」

- **[#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) / [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318)** — 既定の `markdown-pdf.mermaidServer` URL(`https://unpkg.com/mermaid/dist/mermaid.min.js`)が解決しない(mermaid 10.0.0 リリース時に `dist/mermaid.min.js` の配信が止まった)。**2026-07-13 再検証(当時): この URL は `mermaid@11.16.0/dist/mermaid.min.js` へリダイレクトされ HTTP 200 で取得でき、中身も非 ESM(IIFE、末尾で `globalThis.mermaid` を定義)のため、現行の `<script src>` + `mermaid.initialize` 注入([utils.ts:495](../src/utils.ts#L495) + [template.html](../template/template.html))で動作する形式**。報告当時(mermaid 10.0.0 時点)の障害は実在したが、URL 上の障害は外部側で解消済みの見込み。**→ 2026-07-13 追記: 既定設定(この URL)での Mermaid 入り実エクスポート成功を自前確認済み** — v2.1.0 ベースの現行開発ビルドで PDF/PNG/JPEG とも描画成功(検証環境・手順は D 節 #342 の項)。**→ 2026-08-09 投稿直前再確認(URL とバンドル形式のみ。エクスポートの再実行はしていない): 既定 URL は 302 で `/mermaid@11.16.1/dist/mermaid.min.js` へリダイレクトされ最終 HTTP 200、取得したバンドルに `globalThis.mermaid` を含み ESM の export ブロックは含まれない** — 配信されるパッチバージョンは 11.16.0 → 11.16.1 と動いたが、**「Mermaid 11 系の従来型(非 ESM)ブラウザバンドル」という前提は維持**されている。自前確認が取れているため、下記返信で「外部側で解消」としてソフトクローズし、再発時はコメントで報告してもらう。ただし、これは CDN ファイル消失の解消であり、既定設定の Mermaid がオンライン依存である点は変わらない。「バージョン無固定 URL のため配信内容が時間で変わり、将来また壊れうる」点と合わせ、**バージョン固定またはローカル同梱を別の改善として E 節の修正 (b) で扱う**。ESM 読み込みは必要に応じた互換性対応として検討する。※返信文には変動するパッチバージョンを書かず「Mermaid 11 系の非 ESM バンドル」と記述すること。

  ````markdown
  Re-checked the default `markdown-pdf.mermaidServer` URL (`https://unpkg.com/mermaid/dist/mermaid.min.js`): it resolves again — it redirects to a Mermaid 11 build of `dist/mermaid.min.js` (HTTP 200), and that file is a classic (non-ESM) browser bundle that defines a global `mermaid`. So the outage reported here — which was real when mermaid 10.0.0 stopped shipping that bundle — appears to be resolved on the CDN side.

  We also previously verified that an actual export with default settings renders mermaid correctly on the current build. This only addresses the missing CDN file reported here; with the default setting, Mermaid still requires network access during export.

  I'm closing this as resolved externally. If mermaid still fails to load on v2.2.0 or later with default settings, please leave a comment and we'll reopen. Separately, we'll improve the default Mermaid delivery so it does not depend on an unpinned CDN URL. Version pinning or bundling is the preferred hardening direction; ESM loading may be considered as a compatibility option if needed.
  ````

  和訳(確認用): 「既定の `markdown-pdf.mermaidServer` URL(`https://unpkg.com/mermaid/dist/mermaid.min.js`)を再確認しました。再び解決します — `dist/mermaid.min.js` の Mermaid 11 系ビルドへリダイレクトされ(HTTP 200)、そのファイルはグローバル `mermaid` を定義する従来型(非 ESM)ブラウザバンドルです。したがって、本 issue で報告された障害 — mermaid 10.0.0 がこのバンドルの配信をやめた当時は実在しました — は CDN 側で解消しているように見えます。以前の検証では、既定設定による実エクスポートでも mermaid が正しく描画されました。ただし、これは本 issue で報告された CDN ファイル消失の解消だけを意味し、既定設定では Mermaid のエクスポートに引き続きネットワーク接続が必要です。外部側での解消としてクローズします。v2.2.0 以降・既定設定でも mermaid の読み込みに失敗する場合は、コメントでお知らせください — 再オープンします。別途、既定の Mermaid 配信がバージョン無固定の CDN URL に依存しないよう改善します。バージョン固定またはローカル同梱を堅牢化の優先方針とし、ESM 読み込みは必要に応じた互換性対応として検討します。」

- **[#366](https://github.com/yzane/vscode-markdown-pdf/issues/366)** — invisible links(`~~~`)入りの Mermaid 図が、一時 HTML では描画されるのに JPEG エクスポートでは生テキストになる(報告条件を issue 本文で確認済み: **Markdown PDF v1.5.0・mermaid 10.9.0 固定指定**(jsDelivr / unpkg 両方で発生))。**旧 Chromium 起因の可能性が高い**: v1.5.0 のエクスポートは同梱の旧 Chromium 80 で実行される一方、一時 HTML はシステムの新しいブラウザで表示され得る。mermaid 10.5 前後以降は Chromium 80 に無い機能(`structuredClone` 等)を使うとされるため(PR #365 の投稿者分析 “after and around version 10.5” に基づく — [pr-triage-wave1.md](pr-triage-wave1.md) の #365 の項)、「HTML は OK・エクスポートのみ失敗」という分裂と、バージョン固定でも発生した事実の両方を説明できる。当初は E 節で「描画レース((a))適用後に再検証」と分類していたが、**実装先行ではなく v2.1.0 の既定設定・現行ブラウザでの再現確認を先に行う**: 再現しなければ旧 Chromium 起因の解消済み候補としてクローズへ、再現した場合のみ描画完了待ち不足(E 節 修正 (a))を有力仮説として検証する。**→ 2026-07-13 再現確認を実施し、再現せず**: issue 本文記載の再現コード(init ディレクティブ+`~~~` invisible links 入り flowchart)をそのまま既定設定(mermaid は検証時 11.16.0)で JPEG/PDF エクスポートし、いずれも図が正しく描画されることを目視確認(3ノードとも classDef の色付きで描画。生テキスト化なし。PDF は pdftotext のテキスト抽出でも生コード非含有を確認)。さらに **報告と同一の `mermaidServer` 固定指定(`https://cdn.jsdelivr.net/npm/mermaid@10.9.0/dist/mermaid.min.js`)でも再追試し、同じく JPEG/PDF とも描画成功**(一時 HTML で 10.9.0 の読み込みを確認)— つまり「新しいブラウザ + mermaid 10.9.0」は動作し、報告時と異なる変数はブラウザのみに絞り込めた。検証環境・手順は下記 #342 の項と同一。**現行既定構成では再現しない**ことは確定。**旧 Chromium 起因説と整合するが、因果の確定ではない**(確定には Chromium 80 + mermaid 10.9.0 での失敗再現、または当時のコンソールエラーが必要)。判定は下記返信でソフトクローズとして確定(再発時はコメント依頼)。

  ````markdown
  Thanks for the detailed report — the fact that the temporary HTML rendered correctly while only the JPEG export showed raw text is a useful clue. A likely explanation is the browser difference: on v1.5.0, the export ran in the bundled Chromium 80, while the temporary HTML opened in your newer system browser. Recent mermaid releases require browser capabilities unavailable in Chromium 80, which is consistent with this HTML-ok/export-broken split, although we cannot confirm the original runtime error after the fact.

  This premise has changed since then: as of **v2.0.0** the extension prefers an already-installed Chrome / Chromium / Edge, and as of **v2.1.0** any fallback download fetches the latest Chrome Stable. We re-tested your exact snippet on a current development build based on v2.1.0 with a current browser — both with the default `mermaidServer` and with it pinned to `mermaid@10.9.0` as in your setup — and the diagram exports correctly to JPEG and PDF in both cases.

  Since it no longer reproduces on the current stack — including with your exact mermaid@10.9.0 pin — I'm closing this as presumed resolved. If it still fails on v2.2.0 or later, please leave a comment with the output of the `Markdown PDF: Output Diagnostics` command — we'll reopen and investigate further.
  ````

  和訳(確認用): 「詳細な報告ありがとうございます — 一時 HTML では正しく描画されるのに JPEG エクスポートだけ生テキストになるという事実は有用な手がかりです。可能性が高い説明はブラウザの違いです。v1.5.0 のエクスポートは同梱 Chromium 80 で実行される一方、一時 HTML はより新しいシステムブラウザで開かれます。最近の mermaid は Chromium 80 にないブラウザ機能を必要とするため、この『HTML は正常・エクスポートは失敗』という違いと整合します。ただし、当時の実行時エラーを後から確定することはできません。この前提はその後変わりました。**v2.0.0** 以降はインストール済みの Chrome / Chromium / Edge を優先し、**v2.1.0** 以降はフォールバックのダウンロードも最新の Chrome Stable を取得します。v2.1.0 ベースの現行開発ビルドと現行ブラウザで、あなたのスニペットそのままを再テストしました — 既定の `mermaidServer` と、あなたの設定と同じ `mermaid@10.9.0` 固定の両方で、JPEG / PDF とも図が正しくエクスポートされます。あなたの mermaid@10.9.0 固定を含め現行スタックでは再現しないため、解消見込みとしてクローズします。v2.2.0 以降でもまだ失敗する場合は、`Markdown PDF: Output Diagnostics` コマンドの出力を添えてコメントしてください — 再オープンしてさらに調査します。」

- **[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)** — Mermaid が PDF に描画されず生コードのまま出力される(全 issue 中最多リアクション)。当初は E 節で「描画レース疑い・v2.1.0 での再現確認が前提」のバックログとして保持していたが、**2026-07-13 に再現確認を実施し、再現せず**。#342 記載の再現コード(` ```mermaid ` フェンスの `graph TD`)をそのまま現行コード・既定設定で PDF/PNG エクスポートしたところ、いずれも図が正しく描画され、PDF のテキスト抽出(pdftotext)にも生コード(`graph TD`/`A-->B;`)は含まれなかった。よって**現時点で残存バグとして能動的に修正着手する再現証拠がなく、ソフトクローズ方針(本節)へ移動**した([pr-triage-wave1.md](pr-triage-wave1.md) の #365 の方針と同一)。`waitUntil:'networkidle0'` 直後に `page.pdf()` を呼び Mermaid の描画完了を明示的に待たない構造は現行コードにも残っており(`src/extension.ts:585` 付近)、**断続的なレースの可能性を単発の非再現で反証したわけではない**。描画完了待ちの実装は「再現証拠がないため保留(優先度下げ)」とし、再検討の条件を記録する: (i) 反復試験(同一入力の多数回エクスポート)での間欠失敗、(ii) 低速回線・CDN コールドキャッシュ・大きな図での失敗報告、(iii) 別 OS/ブラウザでの失敗報告、のいずれかが出た場合に `.mermaid[data-processed]` 等による描画完了確認の追加を再検討する。

  検証環境・手順(2026-07-13): `feature/issue-triage-wave1` ブランチのビルド(**v2.1.0 ベースの現行開発ビルド** — tag 2.1.0 に develop の未リリース修正を加えたもので、Marketplace 配布版そのものではない)を `@vscode/test-cli` の拡張開発ホスト(実 VS Code 1.127.0 / Windows 11)で起動し、`extension.markdown-pdf.pdf`/`png`/`jpeg` コマンドで実エクスポート。設定は新規プロファイルの既定値(変更は workspace trust 無効化と、一時 HTML 保持用の `markdown-pdf.debug: true` のみ。#366 の再追試のみ `mermaidServer` を 10.9.0 に固定)。Chromium はリゾルバがシステム Chrome 150.0.7871.114 を選択。`mermaidServer` は既定 URL(検証時は mermaid 11.16.0 へリダイレクト。unpkg 302 → HTTP 200 を同日再確認)。判定は PNG/JPEG の目視+PDF の pdftotext テキスト抽出。**限界**: Marketplace 配布版ではなく開発ビルド+拡張開発ホストでの実行、単一 Windows 環境のみ、各入力とも単発実行(反復なし)のため間欠障害は検出できない、既定 URL が配信する mermaid バージョンは時間で変動する。

  ````markdown
  Thanks everyone for the reports and the patience. We re-tested the original reproduction from this issue — the basic ```mermaid fenced `graph TD` snippet — on a current development build based on v2.1.0 with default settings. It renders correctly in both PDF and PNG, with no raw Mermaid code in the output.

  The browser environment has changed since the original reports. On v1.x, exports ran in the bundled Chromium 80, and several later comments found that using a newer system browser fixed the export. As of **v2.0.0** the extension prefers an installed Chrome / Chromium / Edge, and as of **v2.1.0** any fallback download fetches the latest Chrome Stable.

  This confirms that the original reproduction no longer occurs on the current stack; it does not establish that every distinct diagram type or Mermaid version mentioned later in the thread is resolved. I'm soft-closing this issue on that basis. If the original snippet or another Mermaid diagram still fails on Marketplace v2.2.0 or later with default settings, please leave a comment with a minimal snippet and the output of the `Markdown PDF: Output Diagnostics` command — we'll reopen and investigate.
  ````

  和訳(確認用): 「多くのご報告とお待ちいただいたことに感謝します。本 issue の元の再現例である、基本的な `graph TD` の mermaid スニペットを、v2.1.0 ベースの現行開発ビルドと既定設定で再検証しました。PDF・PNG の両方で正しく描画され、生の mermaid コードは出力されませんでした。元の報告以降、ブラウザ環境が変わっています。v1.x のエクスポートは同梱 Chromium 80 で実行され、後続コメントでも、より新しいシステムブラウザを使用すると直ったという報告が複数あります。**v2.0.0** ではインストール済みの Chrome / Chromium / Edge を優先し、**v2.1.0** ではフォールバック時にも最新の Chrome Stable を取得します。これは元の再現例が現行環境では発生しないことを確認したものです。後続コメントにあるすべての図形式や mermaid バージョンの問題が解消したことを意味しません。この範囲でソフトクローズします。Marketplace v2.2.0 以降の既定設定で元のスニペットまたは別の mermaid 図が失敗する場合は、最小スニペットと `Markdown PDF: Output Diagnostics` コマンドの出力を添えてコメントしてください — 再オープンして調査します。」

---

## E. 残すバックログ — 未対応(13件)と修正済み・リリース待ち(5件)

- **PlantUML サーバ側機能**: [#241](https://github.com/yzane/vscode-markdown-pdf/issues/241)(`!include`)、[#245](https://github.com/yzane/vscode-markdown-pdf/issues/245)(`newpage` 複数ページ)— リモートの PlantUML サーバ依存で、クライアント側未実装。
- **外部IDE**: [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429)(Antigravity インストール失敗)— 本リポジトリ外。**未解決のため open のまま残す**。同一問題の [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) は重複として本 issue に集約(B-3 参照)。
- **誤分類**: [#227](https://github.com/yzane/vscode-markdown-pdf/issues/227)(行頭の `<3` → 絵文字。数式と無関係 → 別途トリアージ要、おそらく仕様/WONTFIX)。
- **docs**: [#421](https://github.com/yzane/vscode-markdown-pdf/issues/421)(README の Mermaid スクリーンショットが旧バージョンで撮影され、最新 mermaid の実出力と差異)— 指摘は妥当。**README 更新(および/またはバージョン固定)の docs タスクとして open のまま追跡**するのが自然。コメントするなら下記。

  ````markdown
  You're right — this is documentation drift: the README's mermaid screenshots were captured with an older mermaid version, while `markdown-pdf.mermaidServer` defaults to the latest mermaid, so live output differs. Keeping this open as a docs task to refresh the README screenshots (and/or pin a mermaid version). Thanks for the precise diagnosis.
  ````

  和訳(確認用): 「ご指摘のとおり、これはドキュメントの陳腐化です。README の mermaid スクリーンショットは古い mermaid バージョンで撮影されたもので、`markdown-pdf.mermaidServer` は最新の mermaid を既定とするため、実際の出力が異なります。README スクリーンショットの更新(および/またはバージョン固定)の docs タスクとして open のまま残します。正確な診断をありがとうございます。」

- **Mermaid(13件 — 未解決 8件、修正済み・リリース待ち 5件)**:

  未解決:

  ```
  #204  #244  #268  #290  #306  #320  #337  #433
  ```

  修正済み・リリース待ち(2026-12-30。返信案は本節の最後):

  ```
  #176  #195  #315  #397  #414
  ```

  > ※ [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422) は当初ここ(描画レースの重複)に分類していたが、実ブラウザ指定で解消することから旧 Chromium 起因の可能性が高く、2.0/2.1 で報告時の前提が変わったため、**セクション D へ移動**した。[#312](https://github.com/yzane/vscode-markdown-pdf/issues/312)/[#318](https://github.com/yzane/vscode-markdown-pdf/issues/318)(既定 URL 切れ)も、2026-07-13 の再検証で既定 URL が復活し非 ESM バンドル(mermaid 11.16.0)を配信していることを確認したため、**セクション D へ移動**した。[#366](https://github.com/yzane/vscode-markdown-pdf/issues/366)(invisible links)も、報告条件(v1.5.0 = 旧 Chromium 80 でのエクスポート・mermaid 10.9.0 は「10.5 前後以降」に該当)が旧 Chromium 起因説と整合するため、**実装先行の再検証をやめてセクション D へ移動**した(2026-07-13 の再現確認で描画成功も確認済み — D 節参照)。[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) も**セクション D(解消見込み・ソフトクローズ)へ移動**した — **2026-07-13 に v2.1.0 ベースの現行開発ビルド・既定設定で再現確認を実施し、再現せず**(PDF/PNG とも描画成功)。一方、[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) は後続コメントに具体的なネストした `stateDiagram` の再現スニペットがあり、同コメントでは PlantUML は正常と報告されていることを再確認した。#342 の `graph TD` の追試結果はこのケースに適用できず、現行環境で #204 のスニペットを未追試であるため、**2026-08-09 に D から E へ戻した**。現行 v2.2.0 相当で PDF/PNG/JPEG を再検証するまで open のまま維持する。

  重複統合マップ:
  - PDFに生コード(旧・描画レース疑い): **[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)**(アンカー)— **2026-07-13 の追試で再現せず、セクション D へ移動済み**(上記注記)。[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) は症状が重なるが、後続コメントのネストした `stateDiagram` は未追試であるため**セクション E で open 維持**。同コメントでは PlantUML は正常と報告されている。[#366](https://github.com/yzane/vscode-markdown-pdf/issues/366) は症状が似るが旧 Chromium 起因の可能性が高く**セクション D へ移動済み**(同上)
  - バージョン依存の syntax error(原因未確定): [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290)(HTML エクスポートは成功・PDF のみ失敗), [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337)(同一 10.4.0 でも jsDelivr 指定では成功する報告あり)
  - `<` を含む図(`<<>>` アノテーション、`Map<String, Object>` など): **[#176](https://github.com/yzane/vscode-markdown-pdf/issues/176)**(アンカー)← [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195), [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315), [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397), [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414)。原因はどれも、図の中の `<` を拡張がエスケープせずに出力し、ブラウザがタグとして読んでいたこと。旧 mermaid のバグや `namespace` が原因ではなかった — **2026-12-30 に [20261230-03](superpowers/specs/20261230-03-escape-generated-html-design.md) で修正済み(リリース待ち)**
  - 既定URL切れ: [#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) ← [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) — **2026-07-13 再検証で外部解消を確認し、セクション D へ移動済み**
  - 幅/レイアウト: [#268](https://github.com/yzane/vscode-markdown-pdf/issues/268), [#306](https://github.com/yzane/vscode-markdown-pdf/issues/306) / ELK: [#433](https://github.com/yzane/vscode-markdown-pdf/issues/433) / 設定: [#244](https://github.com/yzane/vscode-markdown-pdf/issues/244)

  **根本原因の分析(3系統。確度に注意 — 13件全体の解決策ではなく、対象は下記のとおり):**
  1. 図の描画完了前に PDF 化している疑い([#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) はセクション D へ移動済み、[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) は未追試のため E で open 維持)— `exportPdf()` が `waitUntil: 'networkidle0'` の直後に `page.pdf()`/`screenshot()` を呼び、Mermaid の描画完了を明示的に待っていないのは**コード構造上の事実**(`src/extension.ts:585`)であり、この構造は現行コードにも残っている。2026-07-13 の v2.1.0 ベース開発ビルド・既定設定での実エクスポート(#342 記載の再現ケース、単発実行)では PDF/PNG とも描画に成功したが、**単発の非再現は断続的なレースの反証にはならない**。よって仮説を棄却するのではなく、**能動的な実装(描画完了待ちの追加)を裏付けとなる再現証拠がないため保留(優先度下げ)**とする。#204 は後続コメントのネストした `stateDiagram` を現行 v2.2.0 相当で PDF/PNG/JPEG に出力して再検証する。#342 の再検討条件は D 節の同項に記録(反復試験での間欠失敗/低速回線・CDN 遅延・大きな図/別 OS・ブラウザでの失敗報告)。
  2. `markdown-pdf.mermaidServer` の既定がバージョン無固定(`https://unpkg.com/mermaid/dist/mermaid.min.js`)— 配信される mermaid のメジャーバージョンが時間とともに変わるため、既定挙動が非決定的になる。mermaid 10.0.0 時点では `dist/mermaid.min.js` の配信が止まり URL 切れが実際に起きた([#312](https://github.com/yzane/vscode-markdown-pdf/issues/312)/[#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) — 現在は復旧し非 ESM バンドルを配信、D 節参照)。つまり**現在進行中の障害ではなく再発防止・安定性の課題**であり、[#290](https://github.com/yzane/vscode-markdown-pdf/issues/290)/[#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) のような「配信元・時期によって挙動が変わる」報告の背景要因でもある。
  3. 図の中の `<` を拡張がエスケープせずに出力し、ブラウザがタグとして読んでいたこと([#176](https://github.com/yzane/vscode-markdown-pdf/issues/176)/[#195](https://github.com/yzane/vscode-markdown-pdf/issues/195)/[#315](https://github.com/yzane/vscode-markdown-pdf/issues/315)/[#397](https://github.com/yzane/vscode-markdown-pdf/issues/397)/[#414](https://github.com/yzane/vscode-markdown-pdf/issues/414))— ブラウザが図の元の文字を壊し、Mermaid が構文エラーを出したり、余分な状態を描いたりしていた。**2026-12-30 に [20261230-03](superpowers/specs/20261230-03-escape-generated-html-design.md) で修正済み(リリース待ち)**。

  含意される修正: (a) 描画完了待ちの追加は **#342 の再現確認(2026-07-13)で再現証拠が得られなかったため保留・優先度下げ**(D 節 #342 の項の再検討条件を満たす報告が出たら再開)。(b) `mermaidServer` のバージョン固定または Mermaid のローカル同梱を、再現性・オフライン対応・セキュリティを改善する別の堅牢化として扱う。ESM 読み込みは必要に応じた互換性対応として検討する。**ただし (b) で13件すべてが解決するわけではない:**
  - **原因未確定・(b) 適用後に再検証**: [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290), [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) — バージョン依存の syntax error だが、無固定 URL との因果は確定できない。#290 は HTML エクスポート(Puppeteer 不使用)では成功し PDF のみ失敗(旧同梱 Chromium との相互作用の疑い)、#337 は同一 10.4.0 でも jsDelivr 指定では成功する報告があり「mermaid 10.4.0 の非互換」では説明できない。
  - **(b) と関係なく修正済み(リリース待ち)**: [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176)/[#195](https://github.com/yzane/vscode-markdown-pdf/issues/195)/[#315](https://github.com/yzane/vscode-markdown-pdf/issues/315)/[#397](https://github.com/yzane/vscode-markdown-pdf/issues/397)/[#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) — 上記 3 のエスケープの不足が原因で、mermaid のバージョンが原因ではなかった。[#176](https://github.com/yzane/vscode-markdown-pdf/issues/176)/[#315](https://github.com/yzane/vscode-markdown-pdf/issues/315)/[#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) は 9.4.3・10.9.3・11 で構文エラーになっていたが、修正後はどれでも描ける。[#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) は余分な空の状態が出なくなった。[#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) は 10.9.3 と 11 で描けるようになったが、9.4.3 では構文エラーのまま。`namespace` を使うので Mermaid 10.2 以降が必要(既定の URL は最新版を読み込む)。
  - **別の原因で未対応**: [#320](https://github.com/yzane/vscode-markdown-pdf/issues/320)(timeline の `<br>`)— Mermaid が `<br>` を文字として表示しており、拡張の出力は正しい。上記の修正でも変わらない。
  - **独立課題(個別対応が必要)**: [#244](https://github.com/yzane/vscode-markdown-pdf/issues/244)(設定注入)、[#268](https://github.com/yzane/vscode-markdown-pdf/issues/268)/[#306](https://github.com/yzane/vscode-markdown-pdf/issues/306)(幅・レイアウト)、[#433](https://github.com/yzane/vscode-markdown-pdf/issues/433)(ELK 対応)。

### 返信案 — リリース後に投稿(5件)

> 5件とも、図の中の `<` をエスケープせずに出力していたことが原因で、[20261230-03](superpowers/specs/20261230-03-escape-generated-html-design.md) で修正した。2.3.0 のリリース後に使う(投稿とクローズはユーザーが行う)。

#### [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) — クラス図のアノテーション(`<<enumeration>>`)

````markdown
Thank you for the report and the example, and sorry for the late reply. This is fixed in **v2.3.0**.

The extension wrote the text of the diagram to the output without escaping `<`, so the browser read `<<enumeration>>` as an HTML tag and Mermaid received broken text. The text is now escaped, and class diagrams with annotations are drawn correctly.

The workarounds in the comments, such as writing `&lt;`, are no longer needed. Diagrams that already use `&lt;` still work, so you don't have to change them.

Closing as resolved. If it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「ご報告と例をありがとうございます。返信が遅くなり申し訳ありません。**v2.3.0** で修正しました。

拡張機能が図の文字を出力するときに `<` をエスケープしていなかったため、ブラウザが `<<enumeration>>` を HTML のタグとして読み、Mermaid に壊れた文字が渡っていました。現在はエスケープするようになり、アノテーションのあるクラス図が正しく描画されます。

`&lt;` と書くなど、コメントにある回避策は不要になりました。すでに `&lt;` を使っている図もそのまま動くので、書き直す必要はありません。

解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

#### [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) — 状態遷移図の `<<join>>`

````markdown
Thank you for the report, and sorry for the late reply. This is fixed in **v2.3.0**.

You were right about the cause: the extension did not escape `<` inside Mermaid diagrams. The browser read `<<join>>` as an HTML tag and added a closing `</join>` tag, which showed up in the diagram as a stray label or an extra state. The text is now escaped, and neither appears.

If you wrote `&lt;` in your diagrams to avoid this, it is no longer needed, but it still works.

Closing as resolved. If it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「ご報告ありがとうございます。返信が遅くなり申し訳ありません。**v2.3.0** で修正しました。

原因はご指摘のとおりで、拡張機能が Mermaid の図の中の `<` をエスケープしていませんでした。ブラウザが `<<join>>` を HTML のタグとして読んで閉じタグ `</join>` を補い、それが図の中に余分なラベルや状態として表示されていました。現在はエスケープするようになり、どちらも表示されません。

この問題を避けるために図の中で `&lt;` と書いていた場合、その必要はなくなりましたが、そのままでも動きます。

解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

#### [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) — クラス図のアノテーションで構文エラー

````markdown
Thank you for the report and for narrowing it down to the annotation. Sorry for the late reply. This is fixed in **v2.3.0**.

Annotations are supported. The problem was in the extension: it did not escape `<` inside Mermaid diagrams, so the browser read an annotation such as `<<interface>>` as an HTML tag, and Mermaid reported a syntax error. The text is now escaped, and class diagrams with annotations are drawn in both HTML and PDF.

If you wrote `&lt;` in your diagrams to avoid the error, it is no longer needed, but it still works.

Closing as resolved. If it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「ご報告と、アノテーションが原因であることの切り分けをありがとうございます。返信が遅くなり申し訳ありません。**v2.3.0** で修正しました。

アノテーションには対応しています。問題は拡張機能の側にあり、Mermaid の図の中の `<` をエスケープしていなかったため、ブラウザが `<<interface>>` のようなアノテーションを HTML のタグとして読み、Mermaid が構文エラーを出していました。現在はエスケープするようになり、アノテーションのあるクラス図は HTML でも PDF でも描画されます。

エラーを避けるために図の中で `&lt;` と書いていた場合、その必要はなくなりましたが、そのままでも動きます。

解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

#### [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) — `namespace` の中のアノテーションで構文エラー(Mermaid 10.2 以降が必要)

````markdown
Thank you for the full example and for narrowing it down. Sorry for the late reply. This is fixed in **v2.3.0**.

The extension did not escape `<` inside Mermaid diagrams, so the browser read `<<Abstract>>` and `<<Interface>>` as HTML tags, and Mermaid reported a syntax error. The text is now escaped, and your diagram is drawn.

This diagram uses `namespace`, which needs Mermaid 10.2 or later. The default setting loads the latest version, so you only need to change `markdown-pdf.mermaidServer` if you set it to an older version.

If you wrote `&lt;` in your diagrams to avoid the error, it is no longer needed, but it still works.

Closing as resolved. If it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「完全な例と原因の切り分けをありがとうございます。返信が遅くなり申し訳ありません。**v2.3.0** で修正しました。

拡張機能が Mermaid の図の中の `<` をエスケープしていなかったため、ブラウザが `<<Abstract>>` と `<<Interface>>` を HTML のタグとして読み、Mermaid が構文エラーを出していました。現在はエスケープするようになり、ご提示の図が描画されます。

この図が使っている `namespace` には Mermaid 10.2 以降が必要です。既定の設定では最新版を読み込むため、`markdown-pdf.mermaidServer` にそれより古い版を設定している場合だけ変更してください。

エラーを避けるために図の中で `&lt;` と書いていた場合、その必要はなくなりましたが、そのままでも動きます。

解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

#### [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) — シーケンス図の `Map<String, Object>` で構文エラー

````markdown
Thank you for the report and the clear example. This is fixed in **v2.3.0**.

The extension did not escape `<` inside Mermaid diagrams, so the browser read `<String, Object>` as an HTML tag, and Mermaid reported a syntax error. The text is now escaped, and you can write `Map<String, Object>` as it is.

Replacing `<` with `&lt;` is no longer needed for this extension, so you can keep the diagram as you write it for other editors. Diagrams that already use `&lt;` still work here.

Closing as resolved. If it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「ご報告と分かりやすい例をありがとうございます。**v2.3.0** で修正しました。

拡張機能が Mermaid の図の中の `<` をエスケープしていなかったため、ブラウザが `<String, Object>` を HTML のタグとして読み、Mermaid が構文エラーを出していました。現在はエスケープするようになり、`Map<String, Object>` をそのまま書けます。

この拡張機能のために `<` を `&lt;` に置き換える必要はなくなったので、ほかのエディター向けに書いた図をそのまま使えます。すでに `&lt;` を使っている図も、この拡張機能ではそのまま動きます。

解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

---

## 番外 — [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)(Wave 1 の58件対象外・別途検証済み)

> [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) は数式/Chromium/Mermaid/CHANGELOG いずれのクラスタにも入らず、58件には**含めない**。本セッションで個別検証した結果のみ参考掲載。

#### [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) — CVE-2024-7739 XSS

````markdown
Thank you for the report, and thanks to @yunejae12 for the detailed analysis.

The vulnerable default behavior reported for v1.5.0 was addressed in **v2.1.0** (2026-05-24). Raw HTML in Markdown is now sanitized by default with `markdown-pdf.sanitize: "gfm"`. GFM-disallowed tags such as `<script>`, `<iframe>`, and `<style>` are neutralized, and `on*` event-handler attributes and `javascript:` URLs are stripped.

The legacy unsanitized behavior is available only through the explicit `"none"` setting and should be used only with trusted Markdown files.

Please upgrade to v2.1.0 or later. Closing as resolved. If this can still be reproduced with the default sanitization setting on the latest version, please leave a minimal Markdown example and the output from `Markdown PDF: Output Diagnostics` — we'll reopen and investigate.
````

和訳(確認用): 「ご報告ありがとうございます。また、詳しい分析をくださった @yunejae12 さんにも感謝します。v1.5.0 で報告された既定動作の脆弱性は、**v2.1.0**(2026-05-24)で対応しました。Markdown 内の生 HTML は、既定の `markdown-pdf.sanitize: "gfm"` によってサニタイズされます。`<script>`、`<iframe>`、`<style>` など GFM で禁止されるタグは無害化され、`on*` イベントハンドラー属性と `javascript:` URL は除去されます。従来の未サニタイズ動作は、明示的に `"none"` を指定した場合だけ使用でき、信頼できる Markdown ファイルに限定すべきです。v2.1.0 以降へ更新してください。解決済みとしてクローズします。最新版の既定サニタイズ設定でも再現する場合は、最小構成の Markdown と `Markdown PDF: Output Diagnostics` の出力をコメントしてください — こちらで再オープンして調査します。」

---

## 付録: 各 issue の依頼内容(日本語要約)

> 各 issue の報告/要望の中身を1行で要約(出典: 各 issue 本文+コメントの検証結果)。判定・返信文は上の A〜E / 番外を参照。

### A. 今すぐクローズ(A-1: 完全解消 3件 / A-2: stale 1件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92) | コードブロックに埋め込んだ PlantUML が図として描画されない。 |
| [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162) | 3連バッククォートのコードブロック内に書いた PlantUML を PDF が無視する。 |
| [#264](https://github.com/yzane/vscode-markdown-pdf/issues/264) | インストール後に VS Code の全パネル/ウィンドウが消える。 |
| [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389) | 言語指定 plantuml のコードブロックの後に `@startuml` を書くとコードブロック扱いで描画されない。 |

### B. 返信付きクローズ(B-1/B-2: 完全解消 26件 / B-3: 重複クローズ 1件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#21](https://github.com/yzane/vscode-markdown-pdf/issues/21) | LaTeX(`$`/`$$`)入り Markdown を PDF 出力したい(方法の問い合わせ)。 |
| [#120](https://github.com/yzane/vscode-markdown-pdf/issues/120) | LaTeX コードが PDF に変換されない(`}_\text{}` 等が `<em>` に化ける)。 |
| [#167](https://github.com/yzane/vscode-markdown-pdf/issues/167) | KaTeX 数式を PDF に描画したい(プレーンテキストのまま出力される)。 |
| [#179](https://github.com/yzane/vscode-markdown-pdf/issues/179) | 長い LaTeX 式が PDF 変換に失敗する。 |
| [#199](https://github.com/yzane/vscode-markdown-pdf/issues/199) | `$...$` 内(例 `$x_{a}$`)が変換されずソースのまま出力される。 |
| [#205](https://github.com/yzane/vscode-markdown-pdf/issues/205) | `$$...$$` 内の下線 `_` が `<em>`(斜体)に化ける。 |
| [#212](https://github.com/yzane/vscode-markdown-pdf/issues/212) | LaTeX が変換できない(汎用の不具合報告)。 |
| [#221](https://github.com/yzane/vscode-markdown-pdf/issues/221) | LaTeX レンダリングのバグ(`*` が `<em>` 化する)。 |
| [#237](https://github.com/yzane/vscode-markdown-pdf/issues/237) | 数式(`$OUT(X)$`、`\bigcup\atop` 等)が表示できない。 |
| [#276](https://github.com/yzane/vscode-markdown-pdf/issues/276) | 数式(LaTeX)サポートを追加してほしい(機能要望)。 |
| [#322](https://github.com/yzane/vscode-markdown-pdf/issues/322) | プレビューでは描画される LaTeX 数式が PDF では描画されない。 |
| [#333](https://github.com/yzane/vscode-markdown-pdf/issues/333) | LaTeX 数式(`\begin{cases}` 等)の行が改行されない。 |
| [#355](https://github.com/yzane/vscode-markdown-pdf/issues/355) | 数式が全く変換されない(Tex/KaTeX/MathJax 非対応との指摘)。 |
| [#395](https://github.com/yzane/vscode-markdown-pdf/issues/395) | プレビューでは認識される数式が PDF エクスポートで認識されない。 |
| [#419](https://github.com/yzane/vscode-markdown-pdf/issues/419) | `$ ... \, \; ... $`(薄スペース)が正しく描画されない。 |
| [#30](https://github.com/yzane/vscode-markdown-pdf/issues/30) | Mermaid 図のレンダリングをサポートしてほしい(初期の機能要望。v1.4.0で実装済みだが、後続の描画失敗報告と区別する専用返信付きでクローズ)。 |
| [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72) | markdown-it-container(`::: 名前`記法)をサポートしてほしい(v1.1.0で実装済み。CSS未指定では無装飾となり、任意JavaScriptレンダラーはセキュリティ上採用しない旨を専用返信で説明)。 |
| [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97) | CentOS7等で「Failed to launch chrome!(No usable sandbox)」となる(v1.4.3で機能上解消。sandbox無効化の制約と、GitHub issue未作成の別セキュリティ強化課題を専用返信で説明)。 |
| [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) | WSLで「Failed to launch chrome(No usable sandbox)」となる(v1.4.3で機能上解消。#97と同じsandbox無効化の制約をWSL向けに説明し、セキュリティ強化課題は#97と共通で扱う)。 |
| [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) | WSL/Remote LinuxでChromiumが起動しない(元の`No usable sandbox`は機能上解消。後続の共有ライブラリ不足はリモートLinux側の実行環境要件として説明し、READMEへのRemote環境向け案内をdocs改善として残す)。 |
| [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124) | Meiryoフォントの影響でバックスラッシュ`\`が円記号`¥`で表示される(v1.4.4でMeiryoを既定フォントリストの末尾へ移動して解消したことを専用返信で説明)。 |
| [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148) | 韓国語(한글)がPDFで正しく印刷されない(v1.4.4で既定のフォントフォールバック順を更新して解消したことを専用返信で説明)。 |
| [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178) | Pythonコード中の`(1,0,0,0)`がincludeのファイルパスと誤認識される(v1.4.3でinclude判定を厳密化し、現行実装ではコード領域も保護していることを専用返信で説明)。 |
| [#341](https://github.com/yzane/vscode-markdown-pdf/issues/341) | 初期セットアップで入る Chromium が古く(80系)セキュリティ懸念。最新化と自動DL無効化の要望。 |
| [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67) | `markdown-pdf.styles` にオンライン(https)CSS を指定できるようにしてほしい。 |
| [#125](https://github.com/yzane/vscode-markdown-pdf/issues/125) | ARM64 環境で「Unterminated quoted string」等により Chromium が起動できない。 |
| [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) | Antigravity 2.0 で拡張がインストールできない/互換性がない(**B-3: 完全解消ではなく、open のままの [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複としてクローズ。議論は #429 で継続**)。 |

### C. 部分解消・要判断

| # | 依頼内容(報告/要望) |
|---|---|
| [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) | mermaid.js 読み込みで HTML が 1MB 超になるため、mermaid を無効化するオプションが欲しい。 |
| [#190](https://github.com/yzane/vscode-markdown-pdf/issues/190) | PlantUML ガント図・マインドマップの裸マーカーが認識されない。v2.2.0 の追試で再現し、カスタムマーカーも非 UML 図種のソースを正しく生成しない。フェンスでは正しい画像 URL を生成するが、実描画は未確認。 |

### D. 解消見込み・ソフトクローズ

| # | 依頼内容(報告/要望) |
|---|---|
| [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68) | マルチルートワークスペースで `markdown-pdf.styles` の相対パスが解決されない(v1.0.3 更新後も未解消との報告あり。v2.2.0 で HTML の CSS パス解決と、フォルダー2つ／0個の構成での PDF への CSS 適用を確認。元報告は再現せず、フォルダー別設定・convert-on-save などは別の残課題としてソフトクローズ)。 |
| [#302](https://github.com/yzane/vscode-markdown-pdf/issues/302) | VS Code Insiders で「Installing Chromium」がハングして進まない。 |
| [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422) | 自動DL Chromium だと mermaid が誤描画され、実 Chrome を指定すると直る(README 注意喚起の提案)。 |
| [#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) | 既定の mermaidServer URL が解決しなくなった(mermaid 10.0.0 の ESM 化)。 |
| [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) | Mermaid Server が「not found」になる(既定 URL の消失)。 |
| [#366](https://github.com/yzane/vscode-markdown-pdf/issues/366) | invisible links(`~~~`)入りの Mermaid 図が、一時 HTML では描画されるのにエクスポート(JPEG)では生テキストになる(v1.5.0・mermaid 10.9.0 固定指定でも発生)。 |
| [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) | Mermaid が PDF に描画されず生コードのまま(全 issue 中で最多リアクション。2026-07-13 の追試で再現せず → E から移動)。 |

### E. 残すバックログ

| # | 依頼内容(報告/要望) |
|---|---|
| [#227](https://github.com/yzane/vscode-markdown-pdf/issues/227) | 行頭に書いた `<3` がハート(❤️)に変換されてしまう。 |
| [#241](https://github.com/yzane/vscode-markdown-pdf/issues/241) | PlantUML の `!include`(別ファイル取り込み)が描画されない。 |
| [#245](https://github.com/yzane/vscode-markdown-pdf/issues/245) | PlantUML の `newpage`(複数ページ)指定で最初の図しか出力されない。 |
| [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) | Google Antigravity で拡張のインストールが失敗する(未解決・open 維持。[#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) の集約先)。 |
| [#421](https://github.com/yzane/vscode-markdown-pdf/issues/421) | README に載っている Mermaid の出力例(スクショ)が実際の出力と異なる。 |
| [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) | classDiagram のアノテーション(`<<enumeration>>` 等)で出力が空になる。 |
| [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) | 状態遷移図(stateDiagram)の `<<join>>` アノテーションが欠け `</join>` と表示される。 |
| [#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) | 後続コメントのネストした Mermaid `stateDiagram` が HTML では描画されるが PDF/JPG/PNG では syntax error になる。PlantUML は同コメントでは正常。#342 の `graph TD` 追試では代替できないため、現行環境で未追試のまま open 維持。 |
| [#244](https://github.com/yzane/vscode-markdown-pdf/issues/244) | `<script>` で mermaid の設定(sequenceConfig 等)を追加できない。 |
| [#268](https://github.com/yzane/vscode-markdown-pdf/issues/268) | Mermaid を含む PDF を横向きにすると図の幅が収まらない。 |
| [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290) | mermaid 9.1.3 と互換性がなく syntax error になる。 |
| [#306](https://github.com/yzane/vscode-markdown-pdf/issues/306) | gitGraph 図が広すぎて見切れる。 |
| [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) | classDiagram のアノテーションで syntax error になる。 |
| [#320](https://github.com/yzane/vscode-markdown-pdf/issues/320) | mermaid 内の `<br>` が `<br/>` と表示される。 |
| [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) | mermaid 10.4.0 で「syntax error in text」。 |
| [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) | classDiagram の namespace/`<<Abstract>>` で syntax error。 |
| [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) | Export(html) で mermaid に `<` が含まれると syntax error になる。 |
| [#433](https://github.com/yzane/vscode-markdown-pdf/issues/433) | Mermaid の ELK レイアウトに対応してほしい。 |

### 番外

| # | 依頼内容(報告/要望) |
|---|---|
| [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) | Markdown 内の生 HTML/スクリプトによる XSS 脆弱性(CVE-2024-7739)の報告。 |

---

## 未検証(~206件)— Wave 2 候補

テーマ: エラー/クラッシュ、CSS/スタイル/フォント、ヘッダ・フッタ/ページ番号/目次、画像、テーブル、リンク/アンカー、選択/コピー、include/一括出力。既に解消済みの issue がさらに含まれる可能性が高い(特にエラー系と CSS 系)。同じ検証手法で実施する。

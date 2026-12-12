# オープンIssue棚卸し — Wave 2(2026-07-13)

リリース済みの現行コードと CHANGELOG に照合した、オープン GitHub issue の検証付き棚卸しの第2弾。
初回検証(2026-07-13)の基準は当時のリリース版 **2.1.0(コミット `bd0296c`)**、2026-08-08 の追記時点の基準は **v2.2.0(コミット `37bee5a`)**。
[Wave 1](issue-triage-wave1.md)(58件)で未検証だった残り全件を対象とする。

- 英語の返信ブロックは GitHub に投稿するための本文。
- 「和訳(確認用)」は投稿前に意味を確認するための参考訳(投稿はしない)。
- 返信本文はコードフェンスで囲み、生 Markdown としてコピーできるようにしている(リッチコピペによるリンク二重化を防ぐため)。

**Wave 2 = 208件を検証(未検証 0件)。** 今すぐクローズ(完全解消): **7** / stale クローズ(未再現・情報不足): **17** / 返信付きクローズ: **98** / 部分解消・要判断: **22** / 解消見込み・ソフトクローズ: **17** / 残すバックログ: **47**。(2026-12-13 の組み替え後の件数。当初は 95 / 23 / 20 / 46)

> 手法メモ: Wave 1 と同一。各 issue を本文+全コメントまで読み、リリース済みコード + CHANGELOG.md と照合して判定した。GitHub の open/closed 状態だけでは判断していない。多くは 1.x〜2.0 期に修正済みなのに未クローズのままだった。

> **検証上の注意(Wave 2 固有):** 検証に使った worktree(`feature/issue-triage-wave2`)の作業ツリーには当時未リリースの develop 変更(diagnostics/logger、エラー通知ヒント等)が含まれるため、「リリース済みで解消」の判定は初回検証時のリリース版 = **コミット `bd0296c`(タグ 2.1.0)** を `git show bd0296c:...` で参照して根拠にしている。本文中の `file:line` 引用も特記なき限りこの `bd0296c` 基準(可動参照の `master` ブランチは現在 2.2.0 を指すため、固定コミットとは同一視しないこと)。当時 develop にしかなかった修正は「解消済み」とせず C/D で扱った(例: [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) の警告文言改善 — これは後述のとおり v2.2.0 で出荷済み)。

> **2026-08-08 追記(v2.2.0 反映):** v2.2.0(CHANGELOG 見出し: 2026/07/28)がリリースされ、上記の「develop 未リリース」前提が一部成立しなくなった。**現在の基準リリースは v2.2.0**(master = コミット `37bee5a`、`package.json` version 2.2.0)。本書の反映点: (1) [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)/[#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) を B-1(旧ブラウザ起因の一般クローズ)から新設の B-8(v2.2.0 の直接修正)へ移動、(2) [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) の警告文言改善を出荷済みに更新、(3) D 節を v2.2.0 基準に更新し、`Markdown PDF: Output Diagnostics` コマンド(v2.2.0 新設)の案内を追加、(4) D 節を「再確認依頼→返答待ち→クローズ」から「説明付きクローズ+再発時コメント依頼(ソフトクローズ)」へ方針変更し、全ドラフトの「reopen してください」表現を「コメントでお知らせください(こちらで再オープン)」に統一(メンテナがクローズした issue は報告者では再オープン不可のため)。判定根拠の `file:line` 引用は引き続き `bd0296c`(初回検証時点 = 2.1.0)基準。

> **2026-12-13 追記(分類の組み替え):** 再検証と実機確認で実態が変わった7件を、実際のアクションに合う節へ移した。[#417](https://github.com/yzane/vscode-markdown-pdf/issues/417): D-2 → **B-3**(v2.1.0 のサニタイズで解消と確定)。[#289](https://github.com/yzane/vscode-markdown-pdf/issues/289): D-2 → **B-9**(新設。mermaid 更新で解消・実機確認済み)。[#93](https://github.com/yzane/vscode-markdown-pdf/issues/93): D-2 → **B-4**(解消ではなく仕様動作+回避策確認済み)。[#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147): C → **B-6**([#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) への重複統合クローズ)。[#226](https://github.com/yzane/vscode-markdown-pdf/issues/226): B-6 → **E-7**(2026-09-21 の継続報告が未解決のため返信のみ)。[#145](https://github.com/yzane/vscode-markdown-pdf/issues/145): B-4 → **C**(回避策が無くなり機能要望として open 維持)。件数: B 95→98 / C 23→22 / D 20→17 / E 46→47(A は不変・合計 208)。これにより **フェーズ3(B)とフェーズ4(D)の未チェック項目は、すべて判断不要でクローズできるもの**になった(D の【要確認】2件は文面どおりソフトクローズ可)。下の 2026-12-12 追記に書かれた節名・件数は組み替え前のもの。

> **2026-12-12 追記(B-4 以降の再検証):** 未対応の B-4〜B-8・C・D・E-7(計112件)の返信案を、各 issue の最新状態(本文+全コメント)と現行リリース **v2.2.0**(master `37bee5a`。以降の新リリースなし)に照らして再検証した。CSS/ヘッダ・フッタ関連は Chrome 158 + puppeteer-core 24.40.0 での実機確認、Markdown 変換は master の `src` をバンドルして実行確認。**対象112件はすべて open のまま**で、7/13 以降に新規コメントが付いたのは [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)(2026-09-21)のみ(E-7 の2件は既知の 7/20・7/27 が最新)。返信内容を修正したのは次の30件余り(各節の「2026-12-12」注記を参照): B-4 = 共通テンプレート+[#75](https://github.com/yzane/vscode-markdown-pdf/issues/75)/[#171](https://github.com/yzane/vscode-markdown-pdf/issues/171)/[#145](https://github.com/yzane/vscode-markdown-pdf/issues/145)/[#324](https://github.com/yzane/vscode-markdown-pdf/issues/324)/[#335](https://github.com/yzane/vscode-markdown-pdf/issues/335)/[#430](https://github.com/yzane/vscode-markdown-pdf/issues/430)(骨子のみだった7件は投稿可能な全文に展開)、B-5 = [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91)/[#300](https://github.com/yzane/vscode-markdown-pdf/issues/300)/[#297](https://github.com/yzane/vscode-markdown-pdf/issues/297)/[#102](https://github.com/yzane/vscode-markdown-pdf/issues/102)/[#132](https://github.com/yzane/vscode-markdown-pdf/issues/132)/[#257](https://github.com/yzane/vscode-markdown-pdf/issues/257)(+[#309](https://github.com/yzane/vscode-markdown-pdf/issues/309)/[#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) 補足)、B-6 = [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)(専用返信化)/[#396](https://github.com/yzane/vscode-markdown-pdf/issues/396)/[#391](https://github.com/yzane/vscode-markdown-pdf/issues/391)/CLI 系3件、B-7 = [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126)/[#134](https://github.com/yzane/vscode-markdown-pdf/issues/134)/[#210](https://github.com/yzane/vscode-markdown-pdf/issues/210)、B-8 = 括弧書き削除、C = [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147)/[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173)/[#131](https://github.com/yzane/vscode-markdown-pdf/issues/131)/[#441](https://github.com/yzane/vscode-markdown-pdf/issues/441)/[#368](https://github.com/yzane/vscode-markdown-pdf/issues/368)/[#103](https://github.com/yzane/vscode-markdown-pdf/issues/103)/[#274](https://github.com/yzane/vscode-markdown-pdf/issues/274)、D = [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93)(D-1 → D-2 へ移動)/[#325](https://github.com/yzane/vscode-markdown-pdf/issues/325)/[#373](https://github.com/yzane/vscode-markdown-pdf/issues/373)/[#412](https://github.com/yzane/vscode-markdown-pdf/issues/412)/[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)/[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403)/[#289](https://github.com/yzane/vscode-markdown-pdf/issues/289)、E-7 = [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113)/[#135](https://github.com/yzane/vscode-markdown-pdf/issues/135)。分類件数(A〜E)は不変(D 内で最終的に D-1 14→12、D-2 6→8)。棚卸し後に状況が変わった関連 issue: [#364](https://github.com/yzane/vscode-markdown-pdf/issues/364)(E-2)は 2026-11-12 に起票者が not planned でクローズ。範囲外の新規 [#442](https://github.com/yzane/vscode-markdown-pdf/issues/442)〜[#472](https://github.com/yzane/vscode-markdown-pdf/issues/472) のうち返信で参照するものは [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456)/[#461](https://github.com/yzane/vscode-markdown-pdf/issues/461)/[#471](https://github.com/yzane/vscode-markdown-pdf/issues/471) と PR [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453)/[#454](https://github.com/yzane/vscode-markdown-pdf/pull/454)/[#459](https://github.com/yzane/vscode-markdown-pdf/pull/459)/[#463](https://github.com/yzane/vscode-markdown-pdf/pull/463)。**2026-12-13 実機確認の追加:** [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289)(mermaid 12.4.1 で正常描画)、[#417](https://github.com/yzane/vscode-markdown-pdf/issues/417)(添付 main.md が全100ページ出力。原因は地の文の生 `<title>` で、v2.1.0 のサニタイズで解消 → D-1 から D-2 へ移し「修正済み」返信に差し替え。D-1 13→12、D-2 7→8)、[#93](https://github.com/yzane/vscode-markdown-pdf/issues/93)(生 HTML の `file://` リンクが PDF リンク注釈になる)を v2.2.0 の実エクスポートで確認した。あわせて対応進捗チェックリストに【クローズ保留】【クローズ前に対応要】【要確認】【実機確認済み】の印を付けた。**未確認として残る点**(投稿前の1件ごとの確認で見ること): [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) の `file://` リンクが各ビューアで実際に開けるか(注釈の出力は確認済み)、[#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) の `max-height` が実際の mermaid 出力で効くか、[#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) の旧 Adobe Reader の注釈制限(一般知識に基づく推定)。

> **2026-08-08 追記(棚卸し後の継続報告):** [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113)(2026-07-20 コメント)と [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135)(2026-07-27 コメント)に、7/13 の検証以降あらたな再発/継続報告が付いた。いずれも v2.2.0 CHANGELOG に該当する修正は無く「解消済み」と断定できないため、[#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) を A-1 から、[#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) を D-1 から外し、新設の **E-7(棚卸し後の継続報告あり・要調査)** へ移した(A-1 8→7件、D 21→20件、E 44→46件)。なお 7/13 以降に立った新規 issue([#442](https://github.com/yzane/vscode-markdown-pdf/issues/442)/[#445](https://github.com/yzane/vscode-markdown-pdf/issues/445)/[#446](https://github.com/yzane/vscode-markdown-pdf/issues/446))は、本書が対象とする 2026-07-13 スナップショットの範囲外のため 208件には含めない。

---

## 対応進捗

> 対応を実行したらチェックを入れ、末尾に完了日を追記する(例: `…(2026-08-08 クローズ確認済み)`)。**実行フェーズ順**(全208件)。次の対象は、現在のフェーズの詳細表を上から確認したときの最初の未チェック項目とする。返信文面は各セクションのドラフトを使用し、投稿は生 Markdown で行う。E-1〜E-6 の44件はバックログとして open のまま維持するため対応不要。E-7 の3件のみ「返信のみ・クローズしない」のアクションあり(フェーズ5)。

### 1件ごとの確認・実行手順(別セッションでも必須)

Issue は一括処理せず、現在のフェーズの詳細表で先頭にある未チェック項目から **必ず1件ずつ** 次の手順で対応する。

処理順は Issue 番号の昇順ではない。各セクションの詳細表を上から行単位でたどり、同じ行に複数の Issue がある場合は記載された左から右の順に連続して確認する。これにより、同じ原因・機能・返信方針の Issue をまとめて続ける。進捗チェックリストとコピー用一覧もこの順序に合わせ、記載が食い違う場合は詳細表の行順を優先する。

1. Issue 本文、全コメント、現在の open/closed 状態、関連する現行コード・テスト・CHANGELOG、および必要な外部状態を読み取り専用で確認する。
2. GitHub へ書き込む前に、判定、根拠、予定する操作、英語の返信案、確認用の日本語訳を提示する。あわせて、返信案が本書の文面を **「そのまま使用」** するのか **「変更して使用」** するのかを明記する。
3. ユーザーから当該 Issue について明示的な了承を得るまで、コメント投稿、close/reopen、ラベル変更などの GitHub 書き込み操作を行わない。1件の了承を別の Issue へ流用しない。
4. 本書の返信案から根拠、具体例、案内内容などを実質的に変更する場合は、投稿前に本書へ Issue 専用返信案(英語と確認用の日本語訳)として反映する。共通雛形の単純なプレースホルダー置換だけであれば、専用返信案の追加は不要とする。
5. 本書へ反映した場合は、その英語文と同一の文面を GitHub へ投稿し、了承された操作だけを実行する。完了後は結果を確認してから、進捗表のチェックと完了日を更新する。
6. 1件の結果を報告した時点で止まり、次の Issue はあらためて手順1から確認する。
7. 本書の変更は1件ごとにコミットせず、同じ原因・機能のまとまりを処理し終えた時点、またはユーザーから指示された時点でまとめてコミットする。GitHub 上の確認と了承は、コミットをまとめる場合も1件ずつ行う。

> **印の凡例(2026-12-13 追加):** **【クローズ保留】** = そのままクローズすべきでない(返信のみ、または前提作業が必要)。**【クローズ前に対応要】** = クローズ自体は可だが先に行う作業がある。**【要確認】** = 「解消見込み」の裏付けが弱く、可能なら実機確認してからクローズ。**【実機確認済み】** = v2.2.0 の実エクスポートで確認済み。印の無い未チェック項目は、修正後の返信案でそのままクローズして問題なし。

> **クローズに注意が要る項目の一覧(2026-12-13 時点。詳細は各節の返信案の直前/直後の注記):**
>
> | # | 節 | 印 | 扱い |
> |---|---|---|---|
> | [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) / [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) | B-4 | クローズ前に対応要 | README FAQ の公開を確認してから、リンク付きの専用返信を投稿してクローズ |
> | [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) | C | クローズ前に対応要 | #99 に「1つの PDF に結合」の要望を一言残してからクローズ。残さないなら open 維持(その場合は返信の締めの一文を外す) |
> | [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) / [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412) | D | 要確認 | 解消の裏付けが弱い。確認手段が無ければ文面どおりソフトクローズ |
>
> ※2026-12-13 の組み替えで、クローズ保留だった [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145)(→ C・open 維持)と [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)(→ E-7・返信のみ)は、クローズしないフェーズへ移した。[#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) は実機確認で回避策が有効と分かり B-4 でクローズ可。フェーズ3(B)は上表のクローズ前対応を済ませてから該当項目をクローズし、フェーズ4(D)は上表の【要確認】2件以外すべて判断不要でクローズ可。

> **README 追記の見直し(2026-12-13):** [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59)/[#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) と同じ方針(回避策は README に記載 → リンク付き返信 → 公開後にクローズ)を他の項目にも当てはめた候補一覧を [README 追記候補](#sec-readme) にまとめた。採否が決まるまで、候補に挙がっている issue は投稿前に一覧を確認すること。
>
> **【README待ち】の印(2026-12-13 追加):** README を全面的に見直すこと(別ブランチ `feature/readme-restructure` で実施予定。詳細は別ファイルへ分離)が決まったため、返信が README(または分離先のガイド)へのリンクに依存する項目に **【README待ち: Rx】** を付けた(Rx は [README 追記候補](#sec-readme) の ID)。対象はフェーズ3・4 で33件(B-4: 9 / B-5: 17 / B-6: 3 / B-7: 2 / B-9: 1 / D-2: 1)、フェーズ5・6 で12件。**これらは README の見直しが公開され、リンク先のファイル名・見出しが確定してから、返信案をリンク付きに差し替えて処理する**(#59・#75 の専用返信のリンクも、その時点で張り替える)。**印の無い未チェック項目(フェーズ3: 29件、フェーズ4: 16件、計45件)は README と無関係で、今すぐ処理できる。** 次の対象を選ぶときは【README待ち】を飛ばして、最初の印なし未チェック項目に進む。

<a id="phase-1"></a>

### [フェーズ1: 即クローズ](#sec-a1)(A-1・7件。返信は任意)

- [x] [#12](https://github.com/yzane/vscode-markdown-pdf/issues/12)(2026-08-09 クローズ確認済み)
- [x] [#218](https://github.com/yzane/vscode-markdown-pdf/issues/218)(2026-08-10 クローズ確認済み)
- [x] [#69](https://github.com/yzane/vscode-markdown-pdf/issues/69)(2026-08-10 クローズ確認済み)
- [x] [#387](https://github.com/yzane/vscode-markdown-pdf/issues/387)(2026-08-10 クローズ確認済み)
- [x] [#149](https://github.com/yzane/vscode-markdown-pdf/issues/149)(2026-08-10 クローズ確認済み)
- [x] [#164](https://github.com/yzane/vscode-markdown-pdf/issues/164)(2026-08-10 クローズ確認済み)
- [x] [#211](https://github.com/yzane/vscode-markdown-pdf/issues/211)(2026-08-10 クローズ確認済み)

<a id="phase-2"></a>

### [フェーズ2: stale クローズ](#sec-a2)(A-2・17件・共通雛形)

- [x] [#435](https://github.com/yzane/vscode-markdown-pdf/issues/435)(2026-08-15 クローズ確認済み)
- [x] [#375](https://github.com/yzane/vscode-markdown-pdf/issues/375)(2026-08-15 クローズ確認済み)
- [x] [#321](https://github.com/yzane/vscode-markdown-pdf/issues/321)(2026-08-15 クローズ確認済み)
- [x] [#284](https://github.com/yzane/vscode-markdown-pdf/issues/284)(2026-08-15 クローズ確認済み)
- [x] [#243](https://github.com/yzane/vscode-markdown-pdf/issues/243)(2026-08-15 クローズ確認済み)
- [x] [#206](https://github.com/yzane/vscode-markdown-pdf/issues/206)(2026-08-15 クローズ確認済み)
- [x] [#105](https://github.com/yzane/vscode-markdown-pdf/issues/105)(2026-08-15 クローズ確認済み)
- [x] [#350](https://github.com/yzane/vscode-markdown-pdf/issues/350)(2026-08-15 クローズ確認済み)
- [x] [#330](https://github.com/yzane/vscode-markdown-pdf/issues/330)(2026-08-15 クローズ確認済み)
- [x] [#216](https://github.com/yzane/vscode-markdown-pdf/issues/216)(2026-08-15 クローズ確認済み)
- [x] [#202](https://github.com/yzane/vscode-markdown-pdf/issues/202)(2026-08-15 クローズ確認済み)
- [x] [#118](https://github.com/yzane/vscode-markdown-pdf/issues/118)(2026-08-15 クローズ確認済み)
- [x] [#114](https://github.com/yzane/vscode-markdown-pdf/issues/114)(2026-08-15 クローズ確認済み)
- [x] [#307](https://github.com/yzane/vscode-markdown-pdf/issues/307)(2026-08-15 クローズ確認済み)
- [x] [#101](https://github.com/yzane/vscode-markdown-pdf/issues/101)(2026-08-15 クローズ確認済み)
- [x] [#270](https://github.com/yzane/vscode-markdown-pdf/issues/270)(2026-08-15 クローズ確認済み)
- [x] [#28](https://github.com/yzane/vscode-markdown-pdf/issues/28)(2026-08-15 クローズ確認済み)

<a id="phase-3"></a>

### [フェーズ3: 返信付きクローズ](#sec-b)(B・98件)

[B-1](#sec-b1) 旧同梱 Chromium 起因(25件・共通テンプレ+{CAUSE}表):

- [x] [#81](https://github.com/yzane/vscode-markdown-pdf/issues/81)(2026-08-15 クローズ確認済み)
- [x] [#106](https://github.com/yzane/vscode-markdown-pdf/issues/106)(2026-08-15 クローズ確認済み)
- [x] [#107](https://github.com/yzane/vscode-markdown-pdf/issues/107)(2026-08-15 クローズ確認済み)
- [x] [#117](https://github.com/yzane/vscode-markdown-pdf/issues/117)(2026-08-15 クローズ確認済み)
- [x] [#154](https://github.com/yzane/vscode-markdown-pdf/issues/154)(2026-08-15 クローズ確認済み)
- [x] [#161](https://github.com/yzane/vscode-markdown-pdf/issues/161)(2026-08-15 クローズ確認済み)
- [x] [#180](https://github.com/yzane/vscode-markdown-pdf/issues/180)(2026-08-15 クローズ確認済み)
- [x] [#185](https://github.com/yzane/vscode-markdown-pdf/issues/185)(2026-08-15 クローズ確認済み)
- [x] [#189](https://github.com/yzane/vscode-markdown-pdf/issues/189)(2026-08-15 クローズ確認済み)
- [x] [#222](https://github.com/yzane/vscode-markdown-pdf/issues/222)(2026-08-15 クローズ確認済み)
- [x] [#239](https://github.com/yzane/vscode-markdown-pdf/issues/239)(2026-08-15 クローズ確認済み)
- [x] [#249](https://github.com/yzane/vscode-markdown-pdf/issues/249)(2026-08-15 クローズ確認済み)
- [x] [#262](https://github.com/yzane/vscode-markdown-pdf/issues/262)(2026-08-15 クローズ確認済み)
- [x] [#271](https://github.com/yzane/vscode-markdown-pdf/issues/271)(2026-08-15 クローズ確認済み)
- [x] [#291](https://github.com/yzane/vscode-markdown-pdf/issues/291)(2026-08-15 クローズ確認済み)
- [x] [#292](https://github.com/yzane/vscode-markdown-pdf/issues/292)(2026-08-15 クローズ確認済み)
- [x] [#336](https://github.com/yzane/vscode-markdown-pdf/issues/336)(2026-08-15 クローズ確認済み)
- [x] [#347](https://github.com/yzane/vscode-markdown-pdf/issues/347)(2026-08-15 クローズ確認済み)
- [x] [#349](https://github.com/yzane/vscode-markdown-pdf/issues/349)(2026-08-15 クローズ確認済み)
- [x] [#356](https://github.com/yzane/vscode-markdown-pdf/issues/356)(2026-08-15 クローズ確認済み)
- [x] [#357](https://github.com/yzane/vscode-markdown-pdf/issues/357)(2026-08-15 クローズ確認済み)
- [x] [#362](https://github.com/yzane/vscode-markdown-pdf/issues/362)(2026-08-15 クローズ確認済み)
- [x] [#363](https://github.com/yzane/vscode-markdown-pdf/issues/363)(2026-08-15 クローズ確認済み)
- [x] [#383](https://github.com/yzane/vscode-markdown-pdf/issues/383)(2026-08-15 クローズ確認済み)
- [x] [#194](https://github.com/yzane/vscode-markdown-pdf/issues/194)(2026-08-15 クローズ確認済み)

[B-2](#sec-b2) 2.0.0 のパイプライン/プラグイン刷新で解消(9件):

- [x] [#182](https://github.com/yzane/vscode-markdown-pdf/issues/182)(2026-08-16 クローズ確認済み)
- [x] [#196](https://github.com/yzane/vscode-markdown-pdf/issues/196)(2026-08-16 クローズ確認済み)
- [x] [#203](https://github.com/yzane/vscode-markdown-pdf/issues/203)(2026-08-16 クローズ確認済み)
- [x] [#281](https://github.com/yzane/vscode-markdown-pdf/issues/281)(2026-08-16 クローズ確認済み)
- [x] [#296](https://github.com/yzane/vscode-markdown-pdf/issues/296)(2026-08-16 クローズ確認済み)
- [x] [#310](https://github.com/yzane/vscode-markdown-pdf/issues/310)(2026-08-16 クローズ確認済み)
- [x] [#323](https://github.com/yzane/vscode-markdown-pdf/issues/323)(2026-08-16 クローズ確認済み)
- [x] [#353](https://github.com/yzane/vscode-markdown-pdf/issues/353)(2026-08-16 クローズ確認済み)
- [x] [#384](https://github.com/yzane/vscode-markdown-pdf/issues/384)(2026-08-16 クローズ確認済み・8/8既存コメント確認) — PR [#399](https://github.com/yzane/vscode-markdown-pdf/pull/399) のクローズと連動([pr-triage-wave1.md](pr-triage-wave1.md) 参照)

[B-3](#sec-b3) 2.1.0 で解消(3件):

- [x] [#326](https://github.com/yzane/vscode-markdown-pdf/issues/326)(2026-12-12 クローズ確認済み)
- [x] [#354](https://github.com/yzane/vscode-markdown-pdf/issues/354)(2026-12-12 クローズ確認済み)
- [x] [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417) — 2026-12-13 に D から移動。**【実機確認済み 2026-12-13】** 添付 main.md が v2.2.0 で全100ページ出力。専用返信案あり(2026-12-13 クローズ確認済み)

[B-4](#sec-b4) 上流仕様・スコープ外(15件):

> ※2026-12-13: B-4 のうち【README待ち】の9件([#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273))は README の見直し後に回す。B-4 で次に進めるのは [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324)。

- [ ] [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) — **【クローズ前に対応要】** ヘッダ/フッタの画像。README FAQ の公開待ち(2026-12-13 対応順を保留) **【README待ち: R5】**
- [ ] [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) — **【クローズ前に対応要】** ヘッダ/フッタの CSS・フォント・日付。README FAQ の公開待ち(2026-12-13 対応順を保留) **【README待ち: R5】**
- [ ] [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) — ヘッダ/フッタの画像(共通テンプレ+{SPECIFIC}) **【README待ち: R5】**
- [ ] [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) — ヘッダ/フッタのリンク(共通テンプレ+{SPECIFIC}) **【README待ち: R5】**
- [ ] [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) — ヘッダ/フッタの画像(共通テンプレ+{SPECIFIC}) **【README待ち: R5】**
- [ ] [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) — ヘッダ/フッタのレイアウト(共通テンプレ+{SPECIFIC}) **【README待ち: R5】**
- [ ] [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) — 個別返信あり(以下8件とも。2026-12-12 に全文化)
- [ ] [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152)
- [ ] [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335)
- [ ] [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344)
- [ ] [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439)
- [ ] [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116)
- [ ] [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273) **【README待ち: R10】**
- [ ] [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) **【README待ち: R6】**
- [ ] [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) — 2026-12-13 に D から移動。**【実機確認済み 2026-12-13】** 生 HTML リンクの回避策が PDF リンク注釈になることを確認。専用返信案あり **【README待ち: R9】**

[B-5](#sec-b5) 使い方回答・既存機能で対応可能(25件・骨子表+共通の締め):

- [ ] [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96) **【README待ち: R8】**
- [ ] [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98) **【README待ち: R8】**
- [ ] [#130](https://github.com/yzane/vscode-markdown-pdf/issues/130)
- [ ] [#201](https://github.com/yzane/vscode-markdown-pdf/issues/201)
- [ ] [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309)
- [ ] [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) **【README待ち: R8】**
- [ ] [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300) **【README待ち: R7】**
- [ ] [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297) **【README待ち: R7/R9】**
- [ ] [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234) **【README待ち: R7】**
- [ ] [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102) **【README待ち: R7】**
- [ ] [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132) **【README待ち: R7】**
- [ ] [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133) **【README待ち: R3】**
- [ ] [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316)
- [ ] [#240](https://github.com/yzane/vscode-markdown-pdf/issues/240)
- [ ] [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361) **【README待ち: R5】**
- [ ] [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) **【README待ち: R1】**
- [ ] [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377) **【README待ち: R7】**
- [ ] [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) **【README待ち: R4/R6】**
- [ ] [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256) **【README待ち: R7】**
- [ ] [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) **【README待ち: R2】**
- [ ] [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159) **【README待ち: R7】**
- [ ] [#278](https://github.com/yzane/vscode-markdown-pdf/issues/278)
- [ ] [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) **【README待ち: R7】**
- [ ] [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146)
- [ ] [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24)

[B-6](#sec-b6) 重複統合クローズ(15件・共通テンプレ。→ は集約先):

- [ ] [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) → [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) **【README待ち: R1】**
- [ ] [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) → [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)
- [ ] [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) → [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)
- [ ] [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) → [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209)
- [ ] [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) → [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)
- [ ] [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) → [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87)+[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)
- [ ] [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200) → [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219)
- [ ] [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) → [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402)
- [ ] [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332) → [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99)
- [ ] [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) → [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)
- [ ] [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) → [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)
- [ ] [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) → [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)
- [ ] [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) → [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272)
- [ ] [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) → [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — 2026-12-13 に C から移動。専用返信案あり(#173 への返信と同時投稿が望ましい) **【README待ち: R2】**
- [ ] [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) → [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — 同上 **【README待ち: R2】**

[B-7](#sec-b7) 1.x で修正済み(3件):

- [ ] [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126) **【README待ち: R3】**
- [ ] [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) **【README待ち: R3】**
- [ ] [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210)

[B-8](#sec-b8) 2.2.0 の修正で解消(2件):

- [ ] [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)
- [ ] [#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) — 冒頭に `Same fix as #374:` を付ける

[B-9](#sec-b9) 外部要因(mermaid 更新)で解消・実機確認済み(1件):

- [ ] [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289) — 2026-12-13 に D から移動。**【実機確認済み 2026-12-13】** v2.2.0 + mermaid 12.4.1 で報告の記法が正常描画 **【README待ち: R10】**

<a id="phase-4"></a>

### [フェーズ4: ソフトクローズ](#sec-d)(D・17件)

[D-1](#sec-d1) 共通テンプレート+{CAUSE}/{ASK}表(12件):

- [ ] [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58)
- [ ] [#192](https://github.com/yzane/vscode-markdown-pdf/issues/192)
- [ ] [#233](https://github.com/yzane/vscode-markdown-pdf/issues/233)
- [ ] [#299](https://github.com/yzane/vscode-markdown-pdf/issues/299)
- [ ] [#325](https://github.com/yzane/vscode-markdown-pdf/issues/325)
- [ ] [#343](https://github.com/yzane/vscode-markdown-pdf/issues/343)
- [ ] [#348](https://github.com/yzane/vscode-markdown-pdf/issues/348)
- [ ] [#352](https://github.com/yzane/vscode-markdown-pdf/issues/352)
- [ ] [#373](https://github.com/yzane/vscode-markdown-pdf/issues/373)
- [ ] [#392](https://github.com/yzane/vscode-markdown-pdf/issues/392)
- [ ] [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394)
- [ ] [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) **【要確認】** 解消の裏付けが弱い(v2.2.0 でも macOS 起動失敗の新規報告 #461 あり・エラー内容は別)。Apple Silicon 実機が無ければ文面どおりソフトクローズ

[D-2](#sec-d2) 個別(5件):

- [ ] [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425)
- [ ] [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412) **【要確認】** 解消の裏付けが弱い(v2.2.0 でも「Finished と出るが PDF が無い」報告 #451 あり)。文面は断定を弱め済み
- [ ] [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) **【README待ち: R3】**
- [ ] [#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)
- [ ] [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403)

<a id="phase-5"></a>

### [フェーズ5: 継続報告への返信](#sec-e7)(E-7・3件 — 返信のみ、クローズしない)

- [ ] [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) — 返信案あり(クローズしない) **【README待ち: R8】**
- [ ] [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) — 返信案あり(クローズしない)
- [ ] [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) — 2026-12-13 に B-6 から移動。返信案あり(クローズしない)。2026-09-21 の「`.md` でも発生」報告への応答

<a id="phase-6"></a>

### [フェーズ6: 要判断](#sec-c)(C・22件 — クローズは任意。方針決定後に返信)

- [ ] [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) **【README待ち: R8】**
- [ ] [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181)
- [ ] [#372](https://github.com/yzane/vscode-markdown-pdf/issues/372) — 返信は #213 と共通(PR #427 マージ待ち)
- [ ] [#213](https://github.com/yzane/vscode-markdown-pdf/issues/213) — 同上
- [ ] [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103) **【README待ち: R7】**
- [ ] [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) **【README待ち: R1】**
- [ ] [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263)
- [ ] [#370](https://github.com/yzane/vscode-markdown-pdf/issues/370)
- [ ] [#295](https://github.com/yzane/vscode-markdown-pdf/issues/295)
- [ ] [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129) **【README待ち: R7】**
- [ ] [#169](https://github.com/yzane/vscode-markdown-pdf/issues/169)
- [ ] [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) — #338 とは別文面 **【クローズ前に対応要】** 統合先 #99 は「個別ファイルの一括出力」で結合 PDF を含まないため、#99 に結合版の要望を一言残してからクローズ(残さないなら open 維持) **【README待ち: R8】**
- [ ] [#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) — 専用文面(open 維持/クローズは任意)
- [ ] [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438) **【README待ち: R8】**
- [ ] [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — front matter 設定の追跡 issue として open 維持(#82/#147 は B-6 でここへ統合) **【README待ち: R2】**
- [ ] [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) **【README待ち: R2】**
- [ ] [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115)
- [ ] [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248) **【README待ち: R4】**
- [ ] [#269](https://github.com/yzane/vscode-markdown-pdf/issues/269)
- [ ] [#274](https://github.com/yzane/vscode-markdown-pdf/issues/274) **【README待ち: R7】**
- [ ] [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441)
- [ ] [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) — 2026-12-13 に B-4 から移動。回避策なしのため機能要望として open 維持(返信のみ) **【README待ち: R5】**

<a id="phase-0"></a>

### [対応不要](#sec-e)(E-1〜E-6・44件 — バックログとして open 維持)

アクションなし(E 節参照。E-1 現存バグ6件・E-2 実装候補10件などは実装フェーズで扱い、方針が決まったら本書を更新)。

---

## 選定方法 — Wave 2 の対象 208 件

**対象の確定(機械的):**

1. open issue 全件を取得(2026-07-13 時点で **267件**。Wave 1 時点の 264 件から [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439)/[#440](https://github.com/yzane/vscode-markdown-pdf/issues/440)/[#441](https://github.com/yzane/vscode-markdown-pdf/issues/441) が増加)。
2. Wave 1 の 58 件と番外 [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) を除外 → **残り 208 件を全件検証**(Wave 1 で高利回りクラスタを先に処理したため、Wave 2 は「残り全部」が対象)。
3. Wave 1 と同様にタイトル/本文キーワードでテーマ分類し、「解消済みなのに未クローズ」確度が高い順(エラー/クラッシュ系 → CSS/スタイル/フォント系 → 既知の残テーマ)に検証した。結果として全クラスタを消化。

**クラスタ分割(検証の単位。A〜E は処理結果=アクション別の分類で別物):**

| クラスタ | 件数 | 主な着眼点 | issue番号 |
|---|---|---|---|
| エラー/クラッシュ系(新しめ) | 21 | 2.0.0/2.1.0 の Chromium 解決刷新で前提が変わった起動失敗/ハング/無反応 | #435 #431 #425 #412 #408 #383 #375 #374 #350 #336 #330 #321 #293 #291 #284 #249 #243 #226 #216 #206 #202 |
| エラー/クラッシュ系(古め) | 14 | 旧 puppeteer 1.x/2.x × 旧 Chromium のプロトコル不整合・タイムアウト | #189 #185 #181 #180 #161 #154 #149 #118 #107 #106 #105 #91 #81 #28 |
| CSS/スタイル/フォント系 | 26 | styles 解決の 1.x 修正、旧 Chromium 80 のモダン CSS 非対応・フォントフォールバック | #424 #394 #372 #362 #357 #352 #348 #347 #316 #300 #299 #297 #271 #240 #234 #213 #164 #134 #133 #132 #126 #114 #112 #103 #102 #75 |
| ヘッダ/フッタ/ページ番号 | 23 | Chromium printToPDF の隔離コンテキスト制約と、旧 Chromium のページ番号描画バグ | #405 #396 #385 #367 #361 #356 #349 #331 #262 #261 #210 #209 #208 #193 #191 #171 #158 #145 #140 #123 #116 #101 #59 |
| TOC/リンク/アンカー | 19 | 2.0.0 の GitHub 互換スラッグ刷新による見出しID/アンカー不一致の解消 | #391 #387 #296 #263 #182 #109 #87 #70 #69 #370 #311 #309 #303 #203 #200 #152 #142 #93 #219 |
| 画像系 | 13 | img src 変換の 2.0.0 書き直し、include の画像パス、EXIF/サイズ指定 | #430 #393 #390 #343 #292 #272 #236 #233 #220 #192 #169 #90 #24 |
| テーブル/選択・コピー | 8 | markdown-it 10→14 のテーブル修正、旧 Chromium のテキストレイヤ不良 | #323 #310 #129 #363 #325 #324 #194 #373 |
| チェックボックス/絵文字 | 9 | 2.0.0 の checkbox 自前実装化、絵文字データセットの陳腐化 | #12 #32 #117 #163 #218 #295 #58 #135 #258 |
| include/一括出力/CLI | 16 | include 自前実装の挙動、一括/CLI 系の構造的未対応(activeTextEditor 依存) | #368 #338 #332 #329 #99 #96 #130 #98 #201 #304 #253 #165 #128 #143 #402 #438 |
| 機能要望/その他(前半) | 29 | 大半はバックログ想定だが実装済み/修正済み混入を個別確認 | #82 #108 #113 #115 #127 #131 #137 #146 #147 #159 #173 #196 #211 #222 #223 #229 #239 #248 #256 #257 #269 #270 #273 #274 #278 #281 #287 #289 #301 |
| 機能要望/その他(後半) | 30 | 同上 | #307 #317 #326 #328 #334 #335 #344 #353 #354 #359 #364 #369 #377 #378 #379 #381 #382 #384 #388 #392 #398 #403 #406 #407 #417 #423 #426 #439 #440 #441 |

合計 21+14+26+23+19+13+8+9+16+29+30 = **208件**。

**検証で確認した主要な事実(複数 issue の判定根拠に共通):**

- 旧 1.x が同梱していた Chromium は **Chrome/Skia m80**(一次証拠: [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316) 添付 PDF の `Producer (Skia/PDF m80)`)。`:is()`(Chrome 88+)、`:has()`(105+)、`text-underline-offset`(87+)、EXIF 回転(81+)、タグ付き PDF、CJK フォント解決、PDF テキストレイヤ品質は、2.0.0 のブラウザ刷新(インストール済みブラウザ優先 + puppeteer-core v24)と 2.1.0 の最新 Chrome Stable 自動DLで前提が消滅した。
- 旧 1.x の PDF 経路のみ cheerio で HTML を再シリアライズしており、未クローズ `<div>` の自動クローズ等で「PDF と HTML で構造が違う/内容が動く」症状を生んでいた([#353](https://github.com/yzane/vscode-markdown-pdf/issues/353)/[#384](https://github.com/yzane/vscode-markdown-pdf/issues/384) 系)。2.0.0 で cheerio を依存ごと除去し、一度生成した HTML を全出力形式で共用する単一パイプライン化(`src/extension.ts:119-128`)。
- 2.0.0 の GitHub 互換スラッグ(`src/markdown-it-named-headers.ts`)により、アンダースコア・CJK・記号入り見出しのアンカー不一致系が解消(実測: `A_TITLE`→`a_title`、`中文标题`→`中文标题` 保持)。
- コマンドは引数を受けず `activeTextEditor` のみ対象(コマンド登録: `src/extension.ts:58-63`、エディタ判定: `:86`)— CLI/タスク/一括系が構造的に未対応である根拠。
- ヘッダ/フッタテンプレートは Chromium が隔離コンテキストで描画するため、ページ CSS 不達・外部リソース読込不可。**画像は base64 data URI のみ可**(現行 Chromium で実機確認済み)。※2026-12-12 訂正: 当初「リンク不可」としていたが、Chrome 158 での再検証で絶対 URL リンクは PDF のリンク注釈になることを確認(不可なのは文書内アンカーのみ)。テンプレート内の `<style>` ブロックも有効。詳細は B-4 参照。
- 一部判定は机上照合に加えて実挙動で確認した: markdown-it 14 でのテーブル描画([#323](https://github.com/yzane/vscode-markdown-pdf/issues/323)/[#310](https://github.com/yzane/vscode-markdown-pdf/issues/310))、checkbox 自前実装([#12](https://github.com/yzane/vscode-markdown-pdf/issues/12)/[#218](https://github.com/yzane/vscode-markdown-pdf/issues/218)/[#295](https://github.com/yzane/vscode-markdown-pdf/issues/295))、現行 Chromium でのヘッダ/フッタ/ページ番号/空テンプレート挙動([#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) 系)。

---
## A. 今すぐクローズ可

<a id="sec-a1"></a>

### A-1. リリース済みバージョン等で完全解消(7件・返信は任意)

[↑ 対応進捗(フェーズ1)に戻る](#phase-1)

> ※2026-08-08: [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) は 2026-07-20 に再発報告が付いたため E-7 へ移動(8件 → 7件)。

コピー用:

```
#12  #218  #69  #387  #149  #164  #211
```

| # | 解消時期 | 概要 |
|---|---|---|
| [#12](https://github.com/yzane/vscode-markdown-pdf/issues/12) / [#218](https://github.com/yzane/vscode-markdown-pdf/issues/218) | 2.0.0 | checkbox 自前実装化により、前置文字の消失([#12](https://github.com/yzane/vscode-markdown-pdf/issues/12))・インラインコード内の誤変換([#218](https://github.com/yzane/vscode-markdown-pdf/issues/218))が解消(実行確認済み。行頭の text トークンのみ対象: `src/markdown-it-checkbox.ts:62-69`) |
| [#69](https://github.com/yzane/vscode-markdown-pdf/issues/69) / [#387](https://github.com/yzane/vscode-markdown-pdf/issues/387) | 1.6.0 / 2.0.0 | 見出しIDのアンダースコア保持(1.6.0 [#404](https://github.com/yzane/vscode-markdown-pdf/issues/404)、2.0.0 で GitHub 互換スラッグに全面刷新。実測 `A_TITLE`→`a_title`) |
| [#149](https://github.com/yzane/vscode-markdown-pdf/issues/149) | 報告者解決済み | Chrome 更新で解決と本人がコメント済み(puppeteer×Chrome プロトコル不整合。2.x では構造的に消滅) |
| [#164](https://github.com/yzane/vscode-markdown-pdf/issues/164) | 1.4.4 | mermaid JS のインライン埋め込みをやめ URL 参照化(`markdown-pdf.mermaidServer`)。1MB 級 HTML は解消 |
| [#211](https://github.com/yzane/vscode-markdown-pdf/issues/211) | 解消済み(外部) | Eclipse Foundation のコミュニティ自動公開サービスにより Open VSX へ公開済み。メンテナーによる直接公開ではない。2026-08-10 時点で最新リリース v2.2.0 まで追従済み(open-vsx.org/extension/yzane/markdown-pdf) |

クローズコメント雛形(修正バージョンがあるもの):

````markdown
This was fixed in **v{VERSION}**. Closing as resolved — if it still occurs on the latest version, please leave a comment and we'll reopen. Thanks for the report!
````

和訳(確認用): 「本件は **v{VERSION}** で修正済みです。解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。ご報告ありがとうございました!」

#### [#218](https://github.com/yzane/vscode-markdown-pdf/issues/218) 専用返信案(共通雛形から変更)

````markdown
This was fixed in **v2.0.0**, which replaced the previous checkbox dependency with an in-repo implementation. Inline code tokens are no longer treated as checkbox markers, so all three examples reported here now remain unchanged as inline code.

Closing as resolved — if this still occurs on the latest version, please leave a comment and we'll reopen. Thanks for the report!
````

和訳(確認用):

> この問題は、従来の checkbox 依存パッケージを内製実装へ置き換えた **v2.0.0** で修正されました。インラインコードのトークンは checkbox マーカーとして処理されなくなったため、ここで報告された3つの例は、現在すべてインラインコードのまま変更されずに出力されます。
>
> 解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください。こちらで再オープンします。ご報告ありがとうございました!

#### [#69](https://github.com/yzane/vscode-markdown-pdf/issues/69) 専用返信案(共通雛形から変更)

````markdown
This was fixed in **v1.6.0** by #404, which preserves underscores in generated heading IDs. In **v2.0.0**, heading ID generation was further replaced with GitHub/VS Code-compatible slug generation.

Both `# Section print_forms` and ``# Section `print_forms` `` now generate `id="section-print_forms"`. TOCs generated under older slug rules may need to be regenerated.

Closing as resolved for the underscore issue — if an internal link that works in the current VS Code Markdown preview still fails after export on the latest version, please leave a comment with the exact heading and link, and we'll reopen. Thanks for the report!
````

和訳(確認用):

> この問題は、生成される見出し ID でアンダースコアを保持するようにした #404 により、**v1.6.0** で修正されました。さらに **v2.0.0** では、見出し ID 生成を GitHub および VS Code 互換のスラッグ生成方式へ置き換えています。
>
> `# Section print_forms` と ``# Section `print_forms` `` は、現在どちらも `id="section-print_forms"` を生成します。古いスラッグ生成規則で作られた TOC は、再生成が必要な場合があります。
>
> アンダースコアの問題は解消済みとしてクローズします。最新版で、現在の VS Code Markdown プレビューでは機能する内部リンクがエクスポート後に機能しない場合は、該当する見出しとリンクをコメントでお知らせください。こちらで再オープンします。ご報告ありがとうございました!

#### [#387](https://github.com/yzane/vscode-markdown-pdf/issues/387) 専用返信案(共通雛形から変更)

````markdown
This was fixed in **v1.6.0** by #404, which preserves underscores in generated heading IDs. In **v2.0.0**, heading ID generation was further replaced with GitHub/VS Code-compatible slug generation.

All four examples reported here now generate matching link targets and heading IDs. For example, `[A_TITLE](<#a_title>)` renders with `href="#a_title"`, and the `A_TITLE` heading renders with `id="a_title"`.

Closing as resolved — if this still occurs on the latest version, please leave a comment with the exact heading and generated HTML, and we'll reopen. Thanks for the report!
````

和訳(確認用):

> この問題は、生成される見出し ID でアンダースコアを保持するようにした #404 により、**v1.6.0** で修正されました。さらに **v2.0.0** では、見出し ID 生成を GitHub および VS Code 互換のスラッグ生成方式へ置き換えています。
>
> ここで報告された4つの例は、現在すべてリンク先と見出し ID が一致します。例えば、`[A_TITLE](<#a_title>)` は `href="#a_title"` として描画され、`A_TITLE` 見出しには `id="a_title"` が生成されます。
>
> 解決済みとしてクローズします。最新版でも発生する場合は、該当する見出しと生成された HTML をコメントでお知らせください。こちらで再オープンします。ご報告ありがとうございました!

#### [#164](https://github.com/yzane/vscode-markdown-pdf/issues/164) 専用返信案(共通雛形から変更)

````markdown
This was fixed in **v1.4.4**: Mermaid JavaScript is now loaded from the URL configured by `markdown-pdf.mermaidServer` instead of embedding the library source in every exported HTML file.

Exports still contain a small external `<script src="...">` reference, but no longer include the roughly 1 MB inline Mermaid source reported here.

Closing as resolved — if this still occurs on the latest version, please leave a comment and we'll reopen. Thanks for the report!
````

和訳(確認用):

> この問題は **v1.4.4** で修正されました。Mermaid の JavaScript ライブラリ本体をすべての出力 HTML へ埋め込む方式から、`markdown-pdf.mermaidServer` で設定された URL から読み込む方式へ変更しています。
>
> 出力 HTML には小さな外部 `<script src="...">` 参照が引き続き含まれますが、ここで報告された約1MBの Mermaid ライブラリ本体はインライン埋め込みされません。
>
> 解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください。こちらで再オープンします。ご報告ありがとうございました!

#### [#211](https://github.com/yzane/vscode-markdown-pdf/issues/211) 専用返信案(既存の一言から変更)

````markdown
Thanks for following up, and thank you @leb4r for adding Markdown PDF to the Eclipse Foundation’s Open VSX auto-publishing service in EclipseFdn/publish-extensions#400.

Markdown PDF is now available on Open VSX:
https://open-vsx.org/extension/yzane/markdown-pdf

To clarify, it is published by the Open VSX community automation from the public GitHub repository, rather than being published directly by the maintainer. It is currently up to date with the latest release, v2.2.0.

Closing as resolved.
````

和訳(確認用):

> ご対応ありがとうございます。また、Eclipse Foundation の Open VSX 自動公開サービスへ、EclipseFdn/publish-extensions#400 で Markdown PDF を追加してくださった @leb4r さんに感謝します。
>
> Markdown PDF は現在 Open VSX から入手できます。
> https://open-vsx.org/extension/yzane/markdown-pdf
>
> 補足すると、これはメンテナーが直接公開したものではなく、公開 GitHub リポジトリから Open VSX のコミュニティ自動化によって公開されています。現在、最新リリースの v2.2.0 まで追従しています。
>
> 解決済みとしてクローズします。

- [#149](https://github.com/yzane/vscode-markdown-pdf/issues/149) はスレッド内で解決済みのため、そのままクローズで可。

<a id="sec-a2"></a>

### A-2. stale クローズ — 未再現・情報不足(17件・専用コメント)

[↑ 対応進捗(フェーズ2)に戻る](#phase-2)

> 修正バージョンは存在しない(または特定できない)。「修正済み」の雛形(v{VERSION})は**使わない**こと。

コピー用:

```
#435  #375  #321  #284  #243  #206  #105  #350  #330  #216  #202  #118  #114  #307  #101  #270  #28
```

| # | 状況 |
|---|---|
| [#435](https://github.com/yzane/vscode-markdown-pdf/issues/435) | 画像のみで再現情報ゼロ。owner が 2026-05-28 に情報提供を依頼済みだが約11週間無応答(needs-info) |
| [#375](https://github.com/yzane/vscode-markdown-pdf/issues/375) / [#321](https://github.com/yzane/vscode-markdown-pdf/issues/321) / [#284](https://github.com/yzane/vscode-markdown-pdf/issues/284) / [#243](https://github.com/yzane/vscode-markdown-pdf/issues/243) / [#206](https://github.com/yzane/vscode-markdown-pdf/issues/206) / [#105](https://github.com/yzane/vscode-markdown-pdf/issues/105) | 詳細・再現手順なし(テンプレのみ/画像のみ/1行のみ)。いずれも 1.x 世代の報告で、対象コードは 2.0.0 の全面書き直しで消滅 |
| [#350](https://github.com/yzane/vscode-markdown-pdf/issues/350) / [#330](https://github.com/yzane/vscode-markdown-pdf/issues/330) | 旧 Chromium/旧 puppeteer 起因と推定されるが特定不能。2.x でスタックごと刷新済み |
| [#216](https://github.com/yzane/vscode-markdown-pdf/issues/216) | styles 設定値の不正文字列(設定ミス)で、スレッド内で解決手順案内済み |
| [#202](https://github.com/yzane/vscode-markdown-pdf/issues/202) | 2020年の Remote SSH 固有。現行の Remote-SSH では拡張は remote host で動作し fsPath は有効なため成立見込み |
| [#118](https://github.com/yzane/vscode-markdown-pdf/issues/118) | v1.2.0(2019)の CPU プロファイル。対象実装は 2.0.0 で消滅。7年間追加報告なし |
| [#114](https://github.com/yzane/vscode-markdown-pdf/issues/114) | 2019年・情報不足。当時の styles 読み込み不具合期([#126](https://github.com/yzane/vscode-markdown-pdf/issues/126)/[#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) 系)の報告と推定 |
| [#307](https://github.com/yzane/vscode-markdown-pdf/issues/307) | PDF をテキストエディタで開いただけ(正常なバイナリ)。スレッドで回答済み・反応なし |
| [#101](https://github.com/yzane/vscode-markdown-pdf/issues/101) | 本文空・コメントゼロ(2018)。フッタ変更自体は `footerTemplate` として実装・文書化済み |
| [#270](https://github.com/yzane/vscode-markdown-pdf/issues/270) | 本文空。現行既定 CSS は `pre-wrap` で折り返し済み |
| [#28](https://github.com/yzane/vscode-markdown-pdf/issues/28) | 2017年の Vim 拡張競合。現行実装に競合しうる接点なし(activate はコマンド登録のみ) |

stale クローズコメント雛形:

````markdown
Closing as stale: this report predates the v2.0.0 rewrite and doesn't contain enough information to reproduce. The extension has since been fully rewritten (v2.0.0, 2026-04-13) and the browser stack replaced (v2.1.0, 2026-05-24). If you still see this on the latest version, please open a new issue with reproduction steps.
````

和訳(確認用): 「stale としてクローズします。本報告は v2.0.0 の書き直し前のもので、再現に足る情報がありません。その後、拡張は全面的に書き直され(v2.0.0、2026-04-13)、ブラウザスタックも刷新されました(v2.1.0、2026-05-24)。最新版でも発生する場合は、再現手順を添えて新しい issue を作成してください。」

- [#435](https://github.com/yzane/vscode-markdown-pdf/issues/435) 専用返信案(本件は v2.0.0/v2.1.0 リリース後の報告であるため、上記の共通雛形は使用しない):

````markdown
Closing as stale because we don't have enough information to reproduce or investigate this report. The screenshot shows an error while rendering the generated PDF in a viewer, but without the minimal Markdown file, generated PDF, and environment details requested above, we can't determine whether the problem occurred during export or while viewing the file.

If this still occurs on the latest version, please open a new issue and include a minimal Markdown sample, the generated PDF, your OS, VS Code version, extension version, and the output from **Markdown PDF: Output Diagnostics**.
````

和訳(確認用): 「再現・調査に必要な情報が不足しているため、stale としてクローズします。スクリーンショットには、生成された PDF をビューアで表示する際のレンダリングエラーが写っていますが、依頼済みの最小 Markdown ファイル、生成 PDF、環境情報がないため、問題がエクスポート時に発生したのか、ファイル表示時に発生したのかを判断できません。最新版でも発生する場合は、最小 Markdown サンプル、生成 PDF、OS、VS Code のバージョン、拡張機能のバージョン、および **Markdown PDF: Output Diagnostics** の出力を添えて、新しい issue を作成してください。」

- [#307](https://github.com/yzane/vscode-markdown-pdf/issues/307) 用の一言: `What you pasted is the normal internal structure of a PDF opened in a text editor — please open the file with a PDF viewer. Closing as answered.`(和訳: 「貼られた内容は PDF をテキストエディタで開いたときの正常な内部構造です。PDF ビューアで開いてください。回答済みとしてクローズします。」)
- [#216](https://github.com/yzane/vscode-markdown-pdf/issues/216) 専用返信案(共通雛形に設定案内を追加):

````markdown
The existing thread already identified this as a configuration-path issue: correct the CSS file path in the JSON settings file rather than entering it through the User Settings UI.

Closing as stale: this report predates the v2.0.0 rewrite and doesn't contain enough information to reproduce. The extension has since been fully rewritten (v2.0.0, 2026-04-13) and the browser stack replaced (v2.1.0, 2026-05-24). If you still see this on the latest version, please open a new issue with reproduction steps.
````

和訳(確認用): 「既存スレッドで、これは設定パスの問題だと特定されています。User Settings UI に入力するのではなく、JSON 設定ファイルの CSS ファイルパスを修正してください。stale としてクローズします。本報告は v2.0.0 の書き直し前のもので、再現に足る情報がありません。その後、拡張は全面的に書き直され(v2.0.0、2026-04-13)、ブラウザスタックも刷新されました(v2.1.0、2026-05-24)。最新版でも発生する場合は、再現手順を添えて新しい issue を作成してください。」

---
<a id="sec-b"></a>

## B. 返信付きでクローズ(98件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

> 件数が多いため、根本原因別のサブグループごとに共通テンプレート+差し込み表の形式にしている。投稿時はテンプレートの `{CAUSE}` を各 issue の差し込み行で置き換える。

<a id="sec-b1"></a>

### B-1. 旧同梱 Chromium(Chrome 80)起因 — 2.0.0/2.1.0 のブラウザ刷新で解消(25件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

> ※2026-08-08: [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)/[#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) は v2.2.0 に直接修正が入ったため B-8 へ移動(27件 → 25件)。

コピー用:

```
#81  #106  #107  #117  #154  #161  #180  #185  #189  #222  #239  #249  #262  #271  #291  #292  #336  #347  #349  #356  #357  #362  #363  #383  #194
```

共通返信テンプレート:

````markdown
The root cause here was the outdated Chromium (a pinned ~v80 build) bundled by the 1.x releases: {CAUSE}

This has been resolved by the v2.x releases: **v2.0.0** (2026-04-13) replaced the whole browser stack — the extension now prefers an already-installed Chrome / Chromium / Edge, driven by a modern puppeteer-core — and **v2.1.0** (2026-05-24) downloads the latest Chrome Stable when no browser is installed.

Please upgrade to v2.1.0 or later. Closing as resolved — if it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「本件の根本原因は、1.x が同梱していた古い Chromium(80系の固定ビルド)です: {CAUSE}。これは v2.x で解消済みです。**v2.0.0**(2026-04-13)でブラウザスタックを全面刷新し、インストール済みの Chrome / Chromium / Edge を最新の puppeteer-core で優先使用するようになりました。**v2.1.0**(2026-05-24)では、ブラウザ未インストール時に最新の Chrome Stable をダウンロードします。v2.1.0 以降へアップデートしてください。解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

`{CAUSE}` 差し込み(英語):

| # | {CAUSE} |
|---|---|
| [#161](https://github.com/yzane/vscode-markdown-pdf/issues/161) [#154](https://github.com/yzane/vscode-markdown-pdf/issues/154) | a protocol mismatch between the old puppeteer 1.x/2.x and the Chrome build in use ("Protocol error (IO.read)") |
| [#291](https://github.com/yzane/vscode-markdown-pdf/issues/291) | the hard dependency on the pinned "revision r722234" build, which no longer exists in v2.x |
| [#249](https://github.com/yzane/vscode-markdown-pdf/issues/249) | as you isolated yourself, puppeteer-core 2.1.1 — that entire stack was replaced |
| [#185](https://github.com/yzane/vscode-markdown-pdf/issues/185) [#180](https://github.com/yzane/vscode-markdown-pdf/issues/180) | the Chromium auto-download failing silently (for #180: duplicate of #166, whose sandbox part was fixed in v1.4.3) |
| [#189](https://github.com/yzane/vscode-markdown-pdf/issues/189) [#106](https://github.com/yzane/vscode-markdown-pdf/issues/106) | the old 30s navigation timeout (removed in v1.5.0 — the extension now sets `page.setDefaultTimeout(0)`) combined with the old browser |
| [#81](https://github.com/yzane/vscode-markdown-pdf/issues/81) | 2018-era Chromium hangs on external images; the Linux "No usable sandbox" failures in this thread were fixed in v1.4.3 |
| [#107](https://github.com/yzane/vscode-markdown-pdf/issues/107) | the Chromium download failing without retry (also: math is now built in as of v2.1.0 via KaTeX, `markdown-pdf.math.enabled`) |
| [#336](https://github.com/yzane/vscode-markdown-pdf/issues/336) [#383](https://github.com/yzane/vscode-markdown-pdf/issues/383) | an Intel-only Chromium being launched on Apple Silicon (spawn error -86); v2.x downloads the correct mac-arm64 build |
| [#356](https://github.com/yzane/vscode-markdown-pdf/issues/356) [#349](https://github.com/yzane/vscode-markdown-pdf/issues/349) [#262](https://github.com/yzane/vscode-markdown-pdf/issues/262) | a footer/page-number rendering bug in Chromium 80 (we verified `1/8` style page numbers render correctly with default settings on the current build) |
| [#363](https://github.com/yzane/vscode-markdown-pdf/issues/363) [#194](https://github.com/yzane/vscode-markdown-pdf/issues/194) | a broken PDF text layer produced by Chromium 80 (the workaround confirmed in #363 — pointing at an installed Chrome — is now the default behavior) |
| [#271](https://github.com/yzane/vscode-markdown-pdf/issues/271) | a known Chromium-80-on-macOS-Monterey bug that reversed text order in generated PDFs |
| [#362](https://github.com/yzane/vscode-markdown-pdf/issues/362) | `text-underline-offset` requires Chrome 87+, which Chromium 80 predates |
| [#347](https://github.com/yzane/vscode-markdown-pdf/issues/347) | `:has()` requires Chrome 105+; Chromium 80 silently dropped the rule |
| [#357](https://github.com/yzane/vscode-markdown-pdf/issues/357) | `:is()` requires Chrome 88+; Chromium 80 dropped the whole rule. Note: since v2.1.0 raw `<style>` blocks are sanitized by default — set `"markdown-pdf.sanitize": "gfm-allow-style"` or move the CSS to `markdown-pdf.styles` |
| [#292](https://github.com/yzane/vscode-markdown-pdf/issues/292) | Chromium 80 predates default EXIF orientation handling (`image-orientation: from-image`, Chrome 81+) |
| [#117](https://github.com/yzane/vscode-markdown-pdf/issues/117) | a macOS headless rendering issue of the 2019-era Chromium — the generated `checked` HTML attribute was always correct |
| [#222](https://github.com/yzane/vscode-markdown-pdf/issues/222) [#239](https://github.com/yzane/vscode-markdown-pdf/issues/239) | the old Chromium not producing tagged (accessible) PDFs; the current stack generates tagged PDFs by default (`tagged: true` in puppeteer-core 24) — please re-run your accessibility checker |

<a id="sec-b2"></a>

### B-2. 2.0.0 のパイプライン/プラグイン刷新で解消(9件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

コピー用:

```
#182  #196  #203  #281  #296  #310  #323  #353  #384
```

共通返信テンプレート:

````markdown
This was fixed by the **v2.0.0** rewrite (2026-04-13): {CAUSE}

Please upgrade to v2.1.0 or later. Closing as resolved — if it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「本件は **v2.0.0**(2026-04-13)の書き直しで修正済みです: {CAUSE}。v2.1.0 以降へアップデートしてください。解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

`{CAUSE}` 差し込み(英語):

| # | {CAUSE} |
|---|---|
| [#353](https://github.com/yzane/vscode-markdown-pdf/issues/353) [#384](https://github.com/yzane/vscode-markdown-pdf/issues/384) | the PDF path no longer re-serializes the HTML (cheerio removed), so your `<div>` is no longer auto-closed and PDF/HTML exports now share one identical pipeline. Note: v2.1.0 sanitizes raw HTML by default; `<div>` is preserved, but see the README if you use `<style>` blocks |
| [#310](https://github.com/yzane/vscode-markdown-pdf/issues/310) [#323](https://github.com/yzane/vscode-markdown-pdf/issues/323) | markdown-it was upgraded from 10.x to 14.x; we verified your exact snippets now render correctly (escaped `\|` inside table code spans / aligned tables) |
| [#196](https://github.com/yzane/vscode-markdown-pdf/issues/196) | the rewritten include plugin skips fenced code blocks and inline code, so `:[...](...)` inside code is preserved literally, and missing include targets produce a readable inline error instead of an ENOENT crash |
| [#296](https://github.com/yzane/vscode-markdown-pdf/issues/296) [#182](https://github.com/yzane/vscode-markdown-pdf/issues/182) [#203](https://github.com/yzane/vscode-markdown-pdf/issues/203) | heading IDs now follow GitHub/VS Code-compatible slug rules (CJK characters and underscores are preserved; duplicate headings get `-1` suffixes) — anchors that work in VS Code's Markdown preview now work in the export. For #203: dots are removed by design, same as GitHub |
| [#281](https://github.com/yzane/vscode-markdown-pdf/issues/281) | highlight.js was upgraded to v11, which registers `jsonc` as an alias of the JSON grammar |

<a id="sec-b3"></a>

### B-3. 2.1.0 で解消(3件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

#### [#326](https://github.com/yzane/vscode-markdown-pdf/issues/326) — Docsify 互換の ```plantuml フェンス

````markdown
Markdown PDF **v2.1.0** added support for the same `plantuml` fenced code blocks you use with Docsify. Please upgrade to v2.1.0 or later and export the same Markdown file. If the diagram still appears as a code block, please leave a comment with a small Markdown example so we can reopen this issue and take a look.
````

和訳(確認用): 「Markdown PDF **v2.1.0** で、Docsify でお使いの `plantuml` フェンス付きコードブロックに対応しました。v2.1.0 以降にアップデートして、同じ Markdown ファイルをエクスポートしてください。図がまだコードブロックとして表示される場合は、短い Markdown の例をコメントでお知らせください。この Issue を再オープンして確認します。」

#### [#354](https://github.com/yzane/vscode-markdown-pdf/issues/354) — KaTeX CDN の integrity 切れ

````markdown
Thanks for tracking this down. Since **v2.1.0**, Markdown PDF renders math at export time using bundled KaTeX. The exported HTML includes the rendered equations, KaTeX styles, and embedded fonts, so the equations display offline without loading the KaTeX auto-render script from a CDN. Please upgrade to v2.1.0 or later and re-export your Markdown file as HTML. Closing this as resolved.
````

和訳(確認用): 「原因を調べていただきありがとうございます。**v2.1.0** から、Markdown PDF は同梱の KaTeX でエクスポート時に数式をレンダリングします。出力 HTML にはレンダリング済みの数式、KaTeX のスタイル、埋め込みフォントが含まれるため、CDN から KaTeX の自動レンダリング用スクリプトを読み込まずに、オフラインで数式を表示できます。v2.1.0 以降にアップデートし、Markdown ファイルを HTML に再エクスポートしてください。解決済みとしてクローズします。」

#### [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417) — 大きな md の PDF が 56 ページで切れる(v2.1.0 のサニタイズで解消・実機確認済み。2026-12-13 に D から移動)

> 検証(2026-12-13・実機): 報告者添付の `main.md`(4,722行)を v2.2.0 で PDF 化したところ、**全100ページが出力され、文書末尾(`return temp.value`)まで含まれる**ことを確認(報告者の添付 PDF は 56 ページ)。原因も特定できた: 2658 行目の地の文に、コード記法で囲まれていない生のタグ名(`<html>` `<head>` `<body>` `<title>` …)が並んでおり、1.x ではこの閉じられていないインラインの `<title>` が後続の内容をすべてタイトル文字列として飲み込んでいた(報告者の PDF はちょうどこの段落で終わっている)。v2.1.0 以降の既定サニタイズ(GFM Disallowed Raw HTML)が `<title>` をエスケープして文字として出力するため、切り捨ては起きない(v2.2.0 の出力では該当段落は 56 ページ目にあり、`<title>` が文字として表示される)。したがって旧 D-1 の {CAUSE}(「ページ数制限は無い/旧パイプラインの挙動と一致」)より具体的な「v2.1.0 で修正済み」の返信に差し替える。なお `<html>`/`<head>`/`<body>` など denylist 外のタグ名は現在も文字としては表示されない(ブラウザが無視する)ため、バッククォートで囲む案内を添える。

````markdown
Thanks for attaching the source file — it made this easy to track down. The export wasn't hitting a page limit: the paragraph under "HTML Basics" mentions tag names such as `<html>`, `<head>`, `<body>` and `<title>` as plain text, without code formatting. In the 1.x releases that text was passed through as raw HTML, and the unclosed `<title>` tag swallowed everything after it — which is exactly where your 56-page PDF stops.

This is fixed since **v2.1.0**: raw `<title>` (and similar tags) in the Markdown body are now escaped and shown as text instead of being interpreted. I exported your `main.md` with v2.2.0 and got the complete document (100 pages, through the final code block).

Please upgrade to v2.2.0 or later. One tip: wrap tag names in backticks (`` `<html>` ``) when you mention them in prose — `<title>` is now displayed as text, but tags like `<html>`, `<head>` and `<body>` are still treated as HTML by the browser and won't be visible otherwise. Closing as resolved — if the output is still cut off on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「ソースファイルを添付いただきありがとうございます。おかげで原因を特定できました。エクスポートがページ数の上限に達していたわけではありません。『HTML Basics』の段落に、`<html>`・`<head>`・`<body>`・`<title>` といったタグ名がコード記法なしの地の文として書かれています。1.x ではこのテキストが生の HTML としてそのまま渡され、閉じられていない `<title>` タグが以降のすべてを飲み込んでいました — 56 ページの PDF が終わっているのはまさにその箇所です。これは **v2.1.0** 以降で修正されています。Markdown 本文中の生の `<title>`(および同種のタグ)は、解釈されずにエスケープされ、文字として表示されます。添付の `main.md` を v2.2.0 でエクスポートしたところ、文書全体(100 ページ、最後のコードブロックまで)が出力されました。v2.2.0 以降へアップデートしてください。補足: 地の文でタグ名に触れるときはバッククォートで囲んでください(`` `<html>` ``)。`<title>` は文字として表示されるようになりましたが、`<html>`・`<head>`・`<body>` などは今もブラウザが HTML として扱うため、囲まないと表示されません。解決済みとしてクローズします。最新版でも出力が途中で切れる場合は、コメントでお知らせください — こちらで再オープンします。」

<a id="sec-b4"></a>

### B-4. 上流仕様・スコープ外 — 説明付きクローズ(15件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

#### ヘッダ/フッタの隔離コンテキスト制約(6件: [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208))

共通返信テンプレート:

````markdown
This is an upstream Chromium limitation, not something the extension controls: header/footer templates are rendered in an isolated context — the page's stylesheets (including `markdown-pdf.styles`) don't apply, and images or other resources referenced by `http(s)://`, `file://` or relative paths are not loaded. Styling has to live inside the template itself (inline `style="..."` attributes, or a `<style>` block inside the template), and images have to be embedded as base64 data URIs (we verified this against the current Chrome build).

{SPECIFIC}

Closing as an upstream constraint. Documenting this in the README FAQ is a candidate improvement.
````

和訳(確認用): 「これは上流(Chromium)の制約で、拡張側で制御できるものではありません。ヘッダ/フッタテンプレートは隔離されたコンテキストで描画されるため、ページのスタイルシート(`markdown-pdf.styles` を含む)は適用されず、`http(s)://`・`file://`・相対パスで参照した画像などのリソースは読み込まれません。スタイルはテンプレート自体の中(インラインの `style="..."` 属性、またはテンプレート内の `<style>` ブロック)に書く必要があり、画像は base64 data URI として埋め込む必要があります(現行の Chrome ビルドで確認済み)。{SPECIFIC}。上流の制約としてクローズします。README FAQ への記載は改善候補とします。」

> **2026-12-12 再検証(Chrome 158 + puppeteer-core 24.40.0、master と同じ `page.pdf()` オプションで実機確認):** (1) テンプレート内の `<style>` ブロックは有効(旧文面の「インライン style のみ」は強すぎた)。(2) ヘッダ内の絶対 URL リンク(`<a href="https://...">`)は PDF のリンク注釈として出力される(旧文面の「リンクはクリック不可」は誤り。文書内アンカー `href="#..."` のみ不可)。(3) [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) の `@page :first { margin-top: 0; margin-bottom: 0; }` は現行 Chrome では効かず、1ページ目にもヘッダ/フッタが本文に重ねて描画される(スレッドの 2025-03 の成功報告は 1.x 同梱の旧 Chromium 時代のもの)。(4) http(s)/file/相対パスの画像は不可・base64 data URI は可、ページ CSS 不達は従来どおり。以上に合わせて共通テンプレートと #75/#171/#145 の差し込みを修正した。

> ※2026-12-13: [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) は有効な回避策が無くなったため、機能要望として open 維持する方針に変更し **C 節へ移動**した(B-4 のヘッダ/フッタ群は 7件 → 6件)。

`{SPECIFIC}` 差し込み(英語):

| # | {SPECIFIC} |
|---|---|
| [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) | Workaround: embed the image as a base64 data URI — `<img src="data:image/png;base64,..."/>` — confirmed working |
| [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) | Links to absolute URLs (`<a href="https://...">`) in a header/footer do become clickable with a current Chrome (v2.x uses your installed Chrome/Edge or the latest Chrome), but in-document anchors such as `href="#"` or `href="#section"` are not converted into PDF links there, so a "back to top/section" link in the header or footer cannot work |
| [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) | Use inline styles only; `display:flex` with `width:100%` on the outer div is the most reliable layout basis |

`{SPECIFIC}` 和訳(確認用):

- #171: 「ヘッダ/フッタ内の絶対 URL へのリンク(`<a href="https://...">`)は、現行の Chrome(v2.x はインストール済みの Chrome/Edge または最新の Chrome を使用)ではクリック可能になります。しかし `href="#"` や `href="#section"` のような文書内アンカーはヘッダ/フッタでは PDF リンクに変換されないため、『先頭/セクションへ戻る』リンクは実現できません。」(報告者のケースは `<a href="#">` の文書内アンカー)

##### [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) の専用返信

README FAQ の「Styles and images in PDF headers and footers」が GitHub 上で参照できることを確認してから、返信を投稿してクローズする。

````markdown
Thanks for sharing and confirming the Base64 workaround. Chromium renders PDF headers and footers separately from the document, so image URLs and relative paths do not load in these templates. Embed the image directly in `markdown-pdf.headerTemplate` or `markdown-pdf.footerTemplate` as a Base64 data URI, for example `<img src="data:image/png;base64,...">`.

The [README FAQ](https://github.com/yzane/vscode-markdown-pdf/blob/develop/README.md#styles-and-images-in-pdf-headers-and-footers) now includes a `settings.json` example. Closing this issue as a Chromium limitation.
````

和訳(確認用)：「Base64 の回避策を共有し、動作を確認していただきありがとうございます。Chromium は PDF のヘッダ・フッタを本文から分離して描画するため、テンプレート内では画像の URL や相対パスが読み込まれません。`<img src="data:image/png;base64,...">` のように、画像を Base64 のデータ URI として `markdown-pdf.headerTemplate` または `markdown-pdf.footerTemplate` に直接埋め込んでください。README の FAQ に `settings.json` の設定例を追加しました。Chromium の制約として、この Issue をクローズします。」

##### [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) の専用返信

README FAQ の「Styles and images in PDF headers and footers」が GitHub 上で参照できることを確認してから、返信を投稿してクローズする。

````markdown
Chromium renders PDF headers and footers separately from the document, so stylesheets configured through `markdown-pdf.styles` do not apply to them. Put the CSS directly in `markdown-pdf.headerTemplate` or `markdown-pdf.footerTemplate`. Both inline `style` attributes and a `<style>` block inside the template work.

For a readable sans-serif header with a date in `YYYY-MM-DD` format, use this HTML in `markdown-pdf.headerTemplate`:

```html
<style>.hf { font-size: 9px; font-family: sans-serif; }</style>
<div class="hf"><span class="title"></span> · %%ISO-DATE%%</div>
```

`%%ISO-DATE%%` is available in Markdown PDF v1.5.0 and later and uses the UTC date. Chromium's `<span class="date"></span>` uses the environment's date format.

The [README FAQ](https://github.com/yzane/vscode-markdown-pdf/blob/develop/README.md#styles-and-images-in-pdf-headers-and-footers) now explains how to style the templates. Closing this issue as a Chromium print-template limitation.
````

和訳(確認用)：「Chromium は PDF のヘッダとフッタを本文から分離して描画するため、`markdown-pdf.styles` で指定したスタイルシートは適用されません。CSS は `markdown-pdf.headerTemplate` または `markdown-pdf.footerTemplate` に直接書いてください。テンプレート内では `style` 属性と `<style>` ブロックのどちらも使えます。上の HTML を `markdown-pdf.headerTemplate` に指定すると、ヘッダに文書タイトルと `YYYY-MM-DD` 形式の日付を 9px のサンセリフ体で表示できます。`%%ISO-DATE%%` は Markdown PDF v1.5.0 以降で利用でき、UTC の日付を使います。Chromium の `<span class="date"></span>` は実行環境の日付形式を使います。README の FAQ にテンプレートへスタイルを指定する方法を追加しました。Chromium の印刷テンプレートの制約として、この Issue をクローズします。」

#### その他の上流仕様/スコープ外(9件)

| # | 判定理由と返信骨子 |
|---|---|
| [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) | クローズ済み [#100](https://github.com/yzane/vscode-markdown-pdf/issues/100) の重複。素の Chrome の Print to PDF でも再現=上流問題(可変フォント×macOS プレビューア)。※2026-12-12 訂正: 既定 CSS の system font stack は 1.4.4 当時から同一で、報告者はその状態で発症している(=「既定 CSS が解決策を適用済み」は誤り)。回避策は非可変フォントへの上書き |
| [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152) | 他のリーダーでは動作すると報告者自身が確認済み=リンク注釈は正しく生成されており、Kindle アプリの PDF ビューア側の制限 |
| [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) | ※2026-12-12 訂正: 報告者は「権限を付けたい」のではなく「注釈(コメント)が無効なのはなぜか」を尋ねている。添付画像は "Security Method: No Security" かつ "Commenting: Not Allowed" = PDF は無制限で、制限は旧 Adobe Reader 側(Reader 拡張されていない PDF には注釈不可)。qpdf/pdftk での後処理案内は的外れなので削除し、現行ビューアの利用を案内 |
| [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344) | 本拡張は印刷アイコン/印刷コマンドを提供していない(エクスポートコマンドのみ)。他拡張の機能 |
| [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439) | docx 変換は Chromium 印刷ベースの本拡張のスコープ外。報告者は関連拡張(markdown-docx)へのリンクを示し「PDF に集中するのも良い選択」と述べている(※「自己完結済み」とまでは言っていないため、返信でそう断定しない) |
| [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116) | git 統合はスコープ外(wontfix)。front matter 変数([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)・未実装)が入れば運用で代替可能(実装を約束する書き方はしない) |
| [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273) | ` ```flow ` は Markdown Preview Enhanced 独自機能(flowchart.js)。本拡張は mermaid/PlantUML のみで、mermaid の `graph LR` で代替可能 |
| [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) | ※2026-12-12 訂正: 報告者の Markdown に `page-break-inside: avoid` があるのは事実だが、根本原因ではない。Chromium は図(SVG)をページ間で分割しないため、avoid が無くても残りスペースに収まらない図は次ページへ送られ空白が残る(実機確認)。avoid は空白を悪化させるだけ。有効な対処は `.mermaid svg { max-height: ... }` で図をページ高以内に収めること(合成 SVG で確認)。印刷の仕様どおりという判定は維持 |
| [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) | ※2026-12-13 に D から移動。`file://` リンクが出ないのは markdown-it の仕様(`file:` を拒否)で v2.2.0 でも同じ。生 HTML の `<a href="file:///...">` なら PDF のリンク注釈になることを実機確認済み。仕様どおり+回避策提示でクローズ(専用返信は本節の末尾) |

個別返信(9件。2026-12-12 に全件を投稿可能な形へ展開。#93 は末尾):

[#324](https://github.com/yzane/vscode-markdown-pdf/issues/324):

````markdown
Duplicate of #100 (closed): reversed copy in macOS Preview/Pages was traced there to specific (variable) fonts, and as you noted it also reproduces with Chrome's own "Print to PDF", so it is upstream of this extension (Chromium's PDF output combined with the macOS viewer). As a workaround, override the body font with a non-variable font via `markdown-pdf.styles`, e.g. `body { font-family: Arial, Helvetica, sans-serif; }` — the default stylesheet uses the macOS system font, which appears to be affected — or copy from a viewer other than Preview/Pages. Closing as duplicate/upstream — if it still happens on the latest version (v2.2.0+) with a non-variable font, please leave a comment and we'll reopen.
````

和訳(確認用): 「クローズ済みの #100 の重複です。macOS のプレビュー/Pages でのコピー逆順は #100 で特定の(可変)フォントが原因と判明しており、ご指摘のとおり Chrome 自身の『PDF に保存』でも再現するため、本拡張の上流(Chromium の PDF 出力と macOS ビューアの組み合わせ)の問題です。回避策として、`markdown-pdf.styles` で本文フォントを非可変フォントに上書きしてください(例: `body { font-family: Arial, Helvetica, sans-serif; }`)。既定スタイルシートは macOS のシステムフォントを使っており、これが影響を受けているようです。または、プレビュー/Pages 以外のビューアからコピーしてください。重複/上流としてクローズします。最新版(v2.2.0 以降)で非可変フォントを使っても再発する場合は、コメントでお知らせください — こちらで再オープンします。」

[#152](https://github.com/yzane/vscode-markdown-pdf/issues/152):

````markdown
Thanks for the detailed screenshots. As you confirmed, the links work in other PDF readers, which means the exported PDF contains proper link annotations; the Kindle app's PDF viewer simply doesn't make them clickable. That is a limitation of the reader, not something the extension can change in the PDF. Closing as an external limitation — if links fail in a standard PDF viewer on the latest version (v2.2.0+), please leave a comment and we'll reopen.
````

和訳(確認用): 「詳細なスクリーンショットをありがとうございます。ご確認のとおり他の PDF リーダーではリンクが動作しており、出力 PDF には正しいリンク注釈が含まれています。Kindle アプリの PDF ビューアがそれをクリック可能にしていないだけです。これはリーダー側の制限で、拡張側が PDF で変えられるものではありません。外部要因の制限としてクローズします。最新版(v2.2.0 以降)で、標準的な PDF ビューアでもリンクが動作しない場合は、コメントでお知らせください — こちらで再オープンします。」

[#335](https://github.com/yzane/vscode-markdown-pdf/issues/335):

````markdown
The exported PDF has no security settings at all — your screenshot shows "Security Method: No Security" — and the extension (Chromium's print-to-PDF) cannot set or remove PDF permissions. The "Commenting: Not Allowed" line comes from the viewer: older Adobe Reader versions only allow commenting on PDFs that were "Reader-enabled" with Adobe Acrobat. A current Acrobat Reader or another PDF annotator (e.g. Okular, Xournal++, or a browser's PDF viewer) can comment on the file as is. Closing as a viewer-side limitation — if a current viewer also refuses to annotate a PDF exported with the latest version (v2.2.0+), please leave a comment and we'll reopen.
````

和訳(確認用): 「出力 PDF にはセキュリティ設定が一切ありません(スクリーンショットにも "Security Method: No Security" と表示されています)。また本拡張(Chromium の PDF 出力)は PDF の権限を設定も解除もできません。"Commenting: Not Allowed" はビューア側に由来します。古い Adobe Reader は、Adobe Acrobat で『Reader 拡張』された PDF にしか注釈を付けられません。現行の Acrobat Reader や他の PDF 注釈ツール(Okular、Xournal++、ブラウザの PDF ビューア等)なら、そのままのファイルに注釈できます。ビューア側の制限としてクローズします。最新版(v2.2.0 以降)で出力した PDF に現行のビューアでも注釈できない場合は、コメントでお知らせください — こちらで再オープンします。」(※「旧 Adobe Reader は Reader 拡張 PDF のみ注釈可」は一般知識に基づく推定。PDF が非暗号化であることは同一コード経路の出力で確認済み)

[#344](https://github.com/yzane/vscode-markdown-pdf/issues/344):

````markdown
Markdown PDF doesn't provide a printer icon or a print command — it only contributes the `Markdown PDF: Export (...)` commands (Command Palette / editor context menu), which write a file next to your Markdown file. The printer icon you clicked comes from another extension (a print or PDF-viewer extension), so the printer connection problem needs to be reported there. To print with this extension, export to PDF and print the file from your PDF viewer. Closing as not related to this extension — if we misunderstood, please leave a comment and we'll reopen.
````

和訳(確認用): 「Markdown PDF は印刷アイコンや印刷コマンドを提供していません。提供しているのは `Markdown PDF: Export (...)` コマンド(コマンドパレット/エディタの右クリックメニュー)のみで、Markdown ファイルの隣にファイルを出力します。クリックされた印刷アイコンは別の拡張(印刷系または PDF ビューア系)のもので、プリンタ接続の問題はそちらへ報告する必要があります。本拡張で印刷する場合は、PDF にエクスポートして PDF ビューアから印刷してください。本拡張とは無関係としてクローズします。誤解があればコメントでお知らせください — こちらで再オープンします。」

[#439](https://github.com/yzane/vscode-markdown-pdf/issues/439):

````markdown
Thanks for the suggestion and the offer to contribute. Markdown PDF is built around Chromium's rendering/print pipeline (PDF, HTML, PNG, JPEG), and docx/odt would need a completely separate conversion engine, so it is out of scope for this extension. As you noted, dedicated extensions such as the one you linked, or Pandoc, already cover that use case well, and we'd like to stay focused on PDF. Closing as out of scope — if you have further thoughts, please leave a comment.
````

和訳(確認用): 「ご提案とコントリビュートのお申し出をありがとうございます。Markdown PDF は Chromium の描画/印刷パイプライン(PDF・HTML・PNG・JPEG)を前提に作られており、docx/odt にはまったく別の変換エンジンが必要になるため、本拡張のスコープ外です。ご指摘のとおり、リンクいただいたような専用拡張や Pandoc がその用途を十分にカバーしており、本拡張は PDF に注力したいと考えています。スコープ外としてクローズします。ご意見があればコメントでお知らせください。」

[#116](https://github.com/yzane/vscode-markdown-pdf/issues/116):

````markdown
Thanks for the request. Reading git metadata (author, age, commit) is outside the scope of this extension, which only converts the Markdown file it is given. Header/footer templates currently support the file name, page numbers and date placeholders; user-defined values from front matter are tracked as a separate request in #367, and if that lands you could inject git information with your own script. Closing as out of scope — if you have a use case this doesn't cover, please leave a comment and we'll reopen.
````

和訳(確認用): 「ご要望ありがとうございます。git のメタデータ(作者・経過時間・コミット)の読み取りは、渡された Markdown ファイルを変換するだけの本拡張のスコープ外です。ヘッダ/フッタテンプレートが現在サポートするのはファイル名・ページ番号・日付のプレースホルダです。front matter のユーザー定義値は別の要望 #367 で扱っており、それが実装されれば、ご自身のスクリプトで git 情報を差し込めるようになります。スコープ外としてクローズします。これでカバーできないユースケースがあればコメントでお知らせください — こちらで再オープンします。」

[#273](https://github.com/yzane/vscode-markdown-pdf/issues/273):

`````markdown
The ` ```flow ` block is flowchart.js syntax, which is a Markdown Preview Enhanced feature; Markdown PDF supports Mermaid (` ```mermaid `) and PlantUML diagrams only. The same chart can be written in Mermaid, for example:

```mermaid
graph LR
  st([开始]) --> e([结束])
```

Closing as out of scope — if a Mermaid diagram fails to render in the exported PDF on the latest version (v2.2.0+), please leave a comment and we'll reopen.
`````

和訳(確認用): 「` ```flow ` ブロックは flowchart.js の記法で、Markdown Preview Enhanced の機能です。Markdown PDF が対応しているのは Mermaid(` ```mermaid `)と PlantUML の図のみです。同じ図は Mermaid で書けます(例: 上記の `graph LR`)。スコープ外としてクローズします。最新版(v2.2.0 以降)で Mermaid の図が出力 PDF に描画されない場合は、コメントでお知らせください — こちらで再オープンします。」

[#430](https://github.com/yzane/vscode-markdown-pdf/issues/430):

````markdown
Thanks for the sample. This is standard print pagination in Chromium rather than something the extension inserts: a rendered diagram (SVG) can't be split across pages, so when it doesn't fit in the space left on the current page it is moved to the next page, leaving the gap after the heading — and a diagram taller than one page is still cut at the page boundary. The `page-break-inside: avoid` wrappers in your Markdown make the gap larger, so remove them. To keep the heading and diagram together, limit the diagram to the page height with a custom stylesheet via `markdown-pdf.styles`, e.g. `.mermaid svg { max-height: 22cm; }`, or split the flowchart into smaller diagrams. Closing as expected print behavior — if the blank area remains with a diagram that fits on one page on the latest version (v2.2.0+), please leave a comment and we'll reopen.
````

和訳(確認用): 「サンプルをありがとうございます。これは拡張が挿入しているものではなく、Chromium の標準的な印刷時のページ分割です。描画された図(SVG)はページをまたいで分割できないため、現在のページの残りに収まらないと次のページへ送られ、見出しの後に空白が残ります。また1ページより高い図は、結局ページ境界で切られます。Markdown 内の `page-break-inside: avoid` のラッパーは空白をさらに大きくするので、外してください。見出しと図を同じページに収めるには、`markdown-pdf.styles` のカスタムスタイルシートで図をページの高さ以内に制限する(例: `.mermaid svg { max-height: 22cm; }`)か、フローチャートを小さな図に分割してください。印刷の仕様どおりの動作としてクローズします。最新版(v2.2.0 以降)で、1ページに収まる図でも空白が残る場合は、コメントでお知らせください — こちらで再オープンします。」(※`max-height` の効果は mermaid 風の合成 SVG で確認。実際の mermaid 出力では未確認のため、投稿前に報告者のサンプルで一度確認するのが望ましい)

#### [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) — `file://` スキームのリンクが生成されない(仕様動作・回避策は実機確認済み。2026-12-13 に D から B-4 へ移動)

> 検証(2026-12-12): 症状は v2.2.0 でも再現する。原因は PDF 生成(Chromium)ではなく Markdown 層で、markdown-it 14 の `validateLink` が `file:` / `javascript:` / `vbscript:` と大半の `data:` を意図的に拒否するため、`[file](file:///C:/temp/sample.html)` はリンク化されずプレーンテキストになる(master の `src` に `validateLink` の上書きなし)。`mailto:`/`tel:`/`ftp:` 等は元々リンク化される。したがって旧 D-1 の {CAUSE}(「Chromium の print-to-PDF 由来で 2018 年以降に挙動が変わった可能性」)は誤りで、「解消見込み」としてのソフトクローズは不適切。生 HTML の `<a href="file:///...">` はサニタイザを通過する(除去されるのは `javascript:` の href のみ)。**2026-12-13 実機確認:** v2.2.0 で `[md-file](file:///C:/temp/sample.html)` はプレーンテキストのまま出力され、生 HTML の `<a href="file:///C:/temp/sample.html">` は PDF のリンク注釈(`/Link`、URI = `file:///C:/temp/sample.html`)になることを確認した(`mailto:`/`ftp:` の Markdown リンクも注釈化)。ビューア上で実際に開けるかはビューア依存のため未確認。判定は「仕様どおり+回避策提示でクローズ」(または `file:` リンクを許可するオプションの機能要望として open 維持 — メンテナ判断)。

````markdown
This still behaves the same on v2.2.0, and the cause is in the Markdown layer rather than in PDF generation: markdown-it (the parser this extension uses) deliberately refuses to turn `file:` URLs written in Markdown link syntax into links (its link validator rejects `file:`, `javascript:`, `vbscript:` and most `data:` URLs), so `[file](file:///C:/temp/sample.html)` is emitted as plain text. The other schemes in your list (`mailto:`, `tel:`, `ftp:` …) are not affected.

Workaround: write the link as raw HTML, which bypasses that check — `<a href="file:///C:/temp/sample.html">file</a>`. Note that whether a `file://` link can actually be opened from a PDF depends on the viewer; many block it for security reasons.

Since this is the parser's intended behavior, I'm closing this. If the raw-HTML form does not produce a working link for you on v2.2.0 or later, please leave a comment with a minimal sample and the PDF viewer you use, and we'll reopen and investigate. (For the relative-path concern raised in the comment above, see #142 and PR #463.)
````

和訳(確認用): 「これは v2.2.0 でも同じ挙動で、原因は PDF 生成ではなく Markdown 層にあります。本拡張が使うパーサ markdown-it は、Markdown リンク記法で書かれた `file:` URL を意図的にリンク化しません(リンク検証が `file:` / `javascript:` / `vbscript:` と大半の `data:` を拒否)。そのため `[file](file:///C:/temp/sample.html)` はプレーンテキストとして出力されます。一覧の他のスキーム(`mailto:`、`tel:`、`ftp:` 等)は影響を受けません。回避策: 生 HTML で書けばこの検証を通りません — `<a href="file:///C:/temp/sample.html">file</a>`。なお PDF から `file://` リンクを実際に開けるかはビューア依存で、セキュリティ上ブロックするものも多くあります。パーサの意図した挙動のためクローズします。v2.2.0 以降で生 HTML 形式でもリンクが機能しない場合は、最小サンプルと使用ビューアを添えてコメントしてください。再オープンして調査します。(上のコメントにある相対パスの件は #142 と PR #463 を参照してください。)」

<a id="sec-b5"></a>

### B-5. 使い方回答・既存機能で対応可能(25件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

> いずれも「拡張のバグではない」or「既存の設定/機能で実現できる」もの。返信は下表の骨子(英語)をそのまま短文化して投稿する。共通の締め: `Closing as answered — if this doesn't cover your case, please leave a comment and we'll reopen.`(和訳: 「回答済みとしてクローズします。これで解決しない場合はコメントでお知らせください — こちらで再オープンします。」)
>
> **2026-12-12 再検証:** 25件とも open のまま・7/13 以降の新規コメントなし。v2.2.0(master)と Chrome 158 での実機確認により6件の骨子を修正した。[#91](https://github.com/yzane/vscode-markdown-pdf/issues/91): "File name does not get!" は v2.2.0 で文言が置き換わっており、untitled ではなく「ローカルディスク上に実体が無い文書」向けのメッセージだった。[#300](https://github.com/yzane/vscode-markdown-pdf/issues/300): 「マージン0+body padding」は2ページ目以降で本文がヘッダに重なる。`@page { background-color }` が用紙全体に効く。[#297](https://github.com/yzane/vscode-markdown-pdf/issues/297): 現行 Chrome は `@page { border }` を描画する(「非対応」は誤り)。[#102](https://github.com/yzane/vscode-markdown-pdf/issues/102): ユーザー CSS が最後に読まれるのは 1.x から同じで、インラインコードは既定ルールの詳細度が高く `code {}` では上書きできない。[#132](https://github.com/yzane/vscode-markdown-pdf/issues/132): 報告者の追加質問(タスクリストと通常リストの区別)に未回答だった。[#257](https://github.com/yzane/vscode-markdown-pdf/issues/257): front matter の `breaks` は v2.0.0 ではなく v1.4.2 から。ほか [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309)/[#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) にスレッド内の未回答点への補足を追加。

| # | 返信骨子(英語) |
|---|---|
| [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96) | Yes — since v1.3.0, create a parent document with `:[label](chapter1.md)` include directives and export it as a single PDF (recursive; hardened in v2.0.0) |
| [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98) | The extension keys off the VS Code language mode, not the extension: add `"files.associations": { "*.txt": "markdown" }` and the export commands work for .txt |
| [#130](https://github.com/yzane/vscode-markdown-pdf/issues/130) | `Markdown PDF: Export (pdf)` exports directly; `Export (settings.json)` doesn't open settings — it exports using the `markdown-pdf.type` formats |
| [#201](https://github.com/yzane/vscode-markdown-pdf/issues/201) | convertOnSave uses `markdown-pdf.type`, which accepts an array: `["pdf","html","png"]` or `["html"]` |
| [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309) | Use `markdown-pdf.outputDirectory` (absolute, `~`, or relative; `outputDirectoryRelativePathFile` controls the base) — answered in the thread. `${workspaceFolder}` is not expanded in this setting; a relative path such as `"_.out"` is already resolved against the workspace folder |
| [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) | "File name does not get!" was shown when the extension could not find the document as a file on the local disk — typically a virtual/remote file system, or a file that was moved or deleted. Never-saved (untitled) documents get "Please save the file!" instead. Since v2.2.0 the message is explicit: "Cannot determine the file path. Virtual or remote workspaces (e.g. Azure DevOps) are not supported. Save the file to a local folder." Please update to v2.2.0 or later and export from a file saved in a local folder; if it still fails there, run `Markdown PDF: Output Diagnostics` and post the output |
| [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300) | Put the CSS in a file and register it with `markdown-pdf.styles`. `body { background-color: ... }` colors the content area only (the page margins stay white). To color the whole sheet including the margins, use `@page { background-color: #f5f0e6; }` — supported by current Chrome (v2.x uses your installed Chrome/Edge or downloads the latest Chrome). `markdown-pdf.printBackground` must stay `true` (default) |
| [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297) | On v2.x (which renders with a current Chrome) you can draw a border on every page with plain CSS in your `markdown-pdf.styles` stylesheet: `@page { border: 2px solid #000; padding: 5mm; }` — the frame follows `markdown-pdf.margin.*`, and no fixed-size `.page` wrapper is needed. The old Chromium bundled with 1.x did not support this. About the heading rendered as plain text: inside a raw HTML block, Markdown is only parsed when it is separated from the tags by blank lines |
| [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234) | Don't edit files inside the extension folder (overwritten on update); add `pre, code, .hljs { font-family: ...; font-size: ... }` via `markdown-pdf.styles` — user styles load last and win |
| [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102) | Stylesheets listed in `markdown-pdf.styles` are loaded after all built-in styles, so a rule such as `code { font-size: 10px; }` overrides the default for fenced code blocks without editing files in the extension folder (those are overwritten on update). Inline code is the exception: the default rule is `:not(pre):not(.hljs) > code { font-size: inherit; }`, so use the same selector in your CSS to change it. If your rules have no effect at all, export with `Markdown PDF: Export (html)` and check that the `<link>` to your CSS points to the right file |
| [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132) | Online (https) CSS has been supported since v1.0.1 and is loaded; the styles don't apply because `github-markdown.css` only targets descendants of `.markdown-body`, and the exported HTML has a plain `<body>`. Either use a stylesheet that targets plain elements, or wrap your document in a container block (`::: markdown-body` … `:::`), which renders `<div class="markdown-body">`. To tell task lists from normal lists: task items render as `<li><input type="checkbox" ...><label>…`, so `li:has(> input[type="checkbox"]) { list-style: none; }` selects them (v2.x uses a current Chrome, which supports `:has()`) |
| [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133) | `~/path.css` works (home expansion, unit-tested); don't wrap paths in `file://` — the setting expects plain paths |
| [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316) | What was pasted is a PDF opened as text (normal binary). If glyphs show as boxes in a viewer, install CJK fonts on the Linux host (e.g. fonts-noto-cjk) |
| [#240](https://github.com/yzane/vscode-markdown-pdf/issues/240) | Working as intended: `page.pdf()` renders with print media, so `@media print { * { color:black !important } }` legitimately overrides highlight colors — scope the rule or exclude `pre *`/`code *` |
| [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361) | `text-decoration` doesn't draw under images; use `border-bottom` on the wrapping div in the header template |
| [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) | Set `"markdown-pdf.headerTemplate": "<div></div>"` to remove the date/filename header while keeping the footer (empty string doesn't work — tracked in #405) |
| [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377) | Adjustable today via `markdown-pdf.styles`, e.g. `h2 { line-height: 1.5; }` |
| [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) | Insert `<div class="page"></div>` for explicit page breaks (prefer the paired form — the self-closing `<div class="page"/>` works for PDF since v2.0.1 but is not normalized in HTML export, see #248); add `pre, table { page-break-inside: avoid; }` via `markdown-pdf.styles` for automatic control |
| [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256) | Watermarks work today with fixed-position CSS via `markdown-pdf.styles` + a `::: container` block — full worked example in the thread |
| [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) | This is standard CommonMark behavior: a single newline inside a paragraph is a soft break and is rendered as a space. Set `"markdown-pdf.breaks": true` to turn every newline into a line break (or put `breaks: true` in the document's YAML front matter for a single file); alternatively end the line with two spaces or leave a blank line |
| [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159) | Two-column output works via markdown-it-container blocks or `column-count: 2` CSS in `markdown-pdf.styles`; note inline `<style>` is sanitized by default since v2.1.0 (`gfm-allow-style` to keep it) |
| [#278](https://github.com/yzane/vscode-markdown-pdf/issues/278) | `clip.*` defines the capture rectangle for png/jpeg screenshot exports only (the descriptions now say "png and jpeg only"); it doesn't affect PDF |
| [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) | Chromium draws native checkboxes as OS widgets; add `appearance: none; -webkit-appearance: none;` in your CSS rule to make custom styles apply, then style the checked state yourself (`input[type=checkbox]:checked { … }`) since this also removes the native check mark; if you only want a different color, `accent-color: red;` recolors the native checkbox. Inspect HTML via `"markdown-pdf.type": "html"` |
| [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) | Thanks for sharing the line-number workaround; closing as an info-sharing thread (a built-in option is noted as a potential enhancement) |
| [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24) | `<img width/height>` works and survives the v2.1.0 sanitizer; blurry output was the old Chromium (gone since v2.0.0, see also `markdown-pdf.scale`); override the default `img { max-width:100% }` via `markdown-pdf.styles` if needed |

<a id="sec-b6"></a>

### B-6. 重複統合クローズ(15件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

共通返信テンプレート:

````markdown
Consolidating: this is the same request / root cause as #{N}. {EXTRA} Closing as a duplicate — please follow #{N} for updates.
````

和訳(確認用): 「統合します。本件は #{N} と同一の要望/根本原因です。{EXTRA} 重複としてクローズします。以後は #{N} を参照してください。」

| # | 集約先 {N} | {EXTRA}(英語・任意) |
|---|---|---|
| [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) | [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | You are right — verified. Until the fix, `"<div></div>"` is the correct way to hide the header. |
| [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) | [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | A `<script>`-based mechanism conflicts with the sanitization enabled by default since v2.1.0 (script blocks are removed); the direction we plan to take is YAML front matter, tracked in #367. |
| [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) | [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | Current behavior is as documented (`class='title'` = file name); front-matter title injection is tracked there. |
| [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) | [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) | Interim workaround: hard-code the desired text in `headerTemplate` instead of `<span class='title'>`. |
| [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) | [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | Now technically feasible: puppeteer-core 24 supports an experimental `outline` option, and community PRs #453 / #454 proposing it are open. |
| [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) | [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87) + [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | Meanwhile: generate a TOC with "Markdown All in One" — since v2.0.0 its anchors match our heading IDs and work in the PDF. |
| [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200) | [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) | Current workaround: author links as `another-file.html` in the source Markdown. |
| [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) | [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) | Confirmed: the commands take no arguments and act on the active editor only. |
| [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332) | [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) | Thanks for sharing your fork — noted there as a reference implementation. |
| [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) | [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) | No official CLI (the extension requires the VS Code editor context); the third-party tool `markdown-to-file` (npm, based on the 1.x engine of this extension, not maintained here) is an alternative for pipelines. |
| [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) | [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272) | Same root cause: included files' relative image paths resolve against the top-level document. Workaround: write image paths relative to the root document you export. |
| [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) | [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) | (共通テンプレートは使わない。本節末尾の専用返信案を使用) |

> **2026-12-12 再検証:** 14件と集約先11件([#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87) [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272))はすべて open のまま。変更点: (1) [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) は専用返信へ(下記)。(2) [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) の「we'll go with YAML front matter」は確約に読めるため、PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) が未マージである現状に合わせて「予定の方向」に弱めた。(3) [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) にアウトライン実装 PR [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453)/[#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) の存在を追記。(4) CLI 系3件の `markdown-to-file`(npm v1.5.4、wll8 氏作)は実在するが依存が puppeteer-core 2.x / markdown-it 10 = 本拡張 1.x エンジンベースのため、その旨を明記。

> **2026-12-13 組み替え:** [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) は 2026-09-21 の継続報告が未解決のため **E-7(返信のみ・クローズしない)へ移動**。代わりに、統合先を [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) と決めた [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) を C から受け入れた(14件 → 15件)。

#### [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) / [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) 専用返信案(→ [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) へ統合。2026-12-13 に C から移動)

> front matter からの設定取り込みは部分対応にとどまり、追跡は [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173)(C 節・open 維持)に一本化する。本文は #173 への返信と同じで、締めだけが異なる。#173 への返信(C 節)と同じタイミングで投稿するのが望ましい(先にこちらだけ投稿しても、#173 は open のため誘導先としては成立する)。根拠・検証メモは C 節の #173 を参照。

````markdown
Partial support exists: YAML front matter is parsed and hidden from the output (since v1.4.2; v2.0.0 replaced the parser with a stricter built-in one), and these keys can be overridden per document: `breaks`, `emoji`, `plantumlOpenMarker`, `plantumlCloseMarker`, and — since v2.1.0 — `math.enabled` / `math.katex.macros`. PDF layout settings (format, orientation, margins, header/footer templates) are not read from front matter yet; PR #376 proposes this for header/footer templates and is still under review. TOML front matter (#147) is not supported.

Per-document settings are tracked in #173 — closing this one in favor of it.
````

和訳(確認用): 「部分的に対応しています。YAML front matter は解析され出力からは除去されます(v1.4.2 以降。v2.0.0 でより厳格な組み込みパーサに置き換え)。文書ごとに上書きできるキーは `breaks`、`emoji`、`plantumlOpenMarker`、`plantumlCloseMarker`、および v2.1.0 以降の `math.enabled` / `math.katex.macros` です。PDF レイアウト設定(format、orientation、マージン、ヘッダ/フッタテンプレート)はまだ front matter から読み込みません。ヘッダ/フッタテンプレートについては PR #376 が提案しており、レビュー中です。TOML front matter(#147)は未対応です。文書単位設定は #173 で追跡します。本件はそちらへの統合としてクローズします。」

<a id="sec-b7"></a>

### B-7. 1.x で修正済み(3件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

| # | 修正 | 返信骨子(英語) |
|---|---|---|
| [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126) [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) | 1.4.2([#170](https://github.com/yzane/vscode-markdown-pdf/pull/170)) | The "BAD uri lacks scheme" regression came from a VS Code 1.33 `Uri.parse` behavior change and was fixed in v1.4.2 (#170); v2.0.0 replaced the resolution logic entirely with a unit-tested implementation. Note how a relative path in `markdown-pdf.styles` is resolved: with the default `"markdown-pdf.stylesRelativePathFile": false` it is relative to the workspace folder (or to the Markdown file when no folder is open); set it to `true` to resolve it relative to the Markdown file. Closing — if the latest version (v2.2.0+) still misbehaves, leave a comment with your settings and the generated `<link>` href and we'll reopen |
| [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) | 1.5.0 | Since v1.5.0 the default header uses `%%ISO-DATE%%` (renders as `YYYY-MM-DD`); `%%ISO-DATETIME%%` / `%%ISO-TIME%%` are also available, so the original request is covered. A setting to control the locale used by `<span class='date'></span>` is planned (based on PR #267) but not released yet; that work is tracked in #267. Closing this one as resolved |

> **2026-12-12 再検証:** (1) [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126)/[#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) の旧文面は `stylesRelativePathFile` の意味が**逆**だった。既定は `false` = ワークスペースフォルダ基準(フォルダ未オープン時のみファイル基準)、`true` = Markdown ファイル基準(master `src/utils.ts:232-236`、`package.json:197-200`)。#126 には 1.4.2 以降も「同じ問題」コメント(2022-12/2024-01)があり、この既定の誤解が原因と推定されるため、正しい説明が重要。(2) [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) の旧文面「Locale control ... is addressed separately (adopted from PR #267)」は対応済みに読めるが、PR [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) は open・未マージで、master も `--lang=vscode.env.language` 固定のまま(計画のみ)。「計画中・未リリース」と明記した。なお `%%ISO-*%%` は `toISOString()` 由来のため UTC 基準(返信には含めていないが、日付境界の質問が来た場合の参考)。

和訳(確認用):

- #126 / #134: 「『BAD uri lacks scheme』のリグレッションは VS Code 1.33 の `Uri.parse` の挙動変更が原因で、v1.4.2(#170)で修正されました。v2.0.0 では解決ロジック全体をユニットテスト付きの実装に置き換えています。`markdown-pdf.styles` の相対パスの解決方法にご注意ください: 既定の `"markdown-pdf.stylesRelativePathFile": false` ではワークスペースフォルダ基準(フォルダを開いていない場合は Markdown ファイル基準)、`true` にすると Markdown ファイル基準で解決されます。クローズします。最新版(v2.2.0 以降)でも正しく動作しない場合は、設定内容と生成された `<link>` の href を添えてコメントしてください — 再オープンします。」
- #210: 「v1.5.0 以降、既定のヘッダは `%%ISO-DATE%%`(`YYYY-MM-DD` で表示)を使用しており、`%%ISO-DATETIME%%` / `%%ISO-TIME%%` も利用できるため、元の要望は満たされています。`<span class='date'></span>` が使うロケールを制御する設定は(PR #267 をベースに)計画中ですが未リリースで、その作業は #267 で追跡します。本件は解決済みとしてクローズします。」

<a id="sec-b8"></a>

### B-8. 2.2.0 の修正で解消(2件)— 2026-08-08 追加

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

> 当初は B-1(旧ブラウザ起因)で一般クローズする予定だったが、v2.2.0(2026-07-28)に [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374) を明示参照する直接修正(ブラウザ終了のタイムアウト化+一時 HTML の確実な削除)が入ったため、より強い「修正済み」クローズに切り替える。

コピー用:

```
#374  #293
```

共通返信([#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)/[#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) 両方に使用。#293 には冒頭に `Same fix as #374:` を付ける):

````markdown
Fixed in **v2.2.0** (2026-07-28): the "Exporting (pdf) ..." notification no longer stays open indefinitely — browser shutdown after the PDF is written is now bounded by a timeout, and the temporary HTML file is reliably removed.

Please upgrade to v2.2.0 or later. Closing as resolved — if it still occurs on the latest version, please leave a comment and we'll reopen.
````

> **2026-12-12 再検証:** 旧文面の括弧書き「根本のハングは旧ブラウザスタック由来で v2.0.0/v2.1.0 で置き換え済み」は推測であり、[#374](https://github.com/yzane/vscode-markdown-pdf/issues/374) には v2.0.0 リリース後の 2026-05-14 に「Same issue」コメント(版数不明)があってこの説明と整合しないため、括弧書きを削除した。v2.2.0 以降の再発報告は両 issue とも無し。

和訳(確認用): 「**v2.2.0**(2026-07-28)で修正済みです。『Exporting (pdf) ...』通知が消えないままになることはなくなりました — PDF 書き出し後のブラウザ終了はタイムアウトで打ち切られ、一時 HTML ファイルも確実に削除されます。v2.2.0 以降へアップデートしてください。解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

<a id="sec-b9"></a>

### B-9. 外部要因(mermaid の更新)で解消 — 実機確認済み(1件)— 2026-12-13 追加

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

> 当初は D-2(解消見込みのソフトクローズ)だったが、2026-12-13 に v2.2.0 の実エクスポートで正常描画を確認できたため、「確認済みの解決」として B へ移した。

#### [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289) — mermaid のテキスト付きノードで Syntax error(mermaid 9.1.3 時代・v2.2.0 で正常描画を実機確認済み)

````markdown
The reported syntax is valid mermaid, and it renders correctly now: I exported your exact example (`a[Driver] --> Car`) to PDF and PNG with v2.2.0 and both nodes and the arrow are drawn, with no syntax error. The default `mermaidServer` URL is unversioned and always serves the latest mermaid release (12.x at the time of writing), far newer than the 9.1.3 in this report. Closing as resolved — if it still fails for you on v2.2.0 or later, please leave a comment with the diagram source and we'll reopen.
````

和訳(確認用): 「報告された記法は正当な mermaid で、現在は正しく描画されます。ご提示の例(`a[Driver] --> Car`)そのものを v2.2.0 で PDF と PNG にエクスポートしたところ、両方のノードと矢印が描画され、Syntax error は出ませんでした。既定の `mermaidServer` の URL はバージョン指定なしで、常に最新の mermaid リリース(本稿執筆時点で 12 系)を配信しており、この報告当時の 9.1.3 よりはるかに新しいものです。解決済みとしてクローズします。v2.2.0 以降でもまだ失敗する場合は、図のソースを添えてコメントしてください — 再オープンします。」

> ※2026-12-13 実機確認: v2.2.0 で `a[Driver] --> Car` と `Driver --> Car` の両方が PDF/PNG に正常描画された(その時点で既定 URL が配信していたのは mermaid 12.4.1)。「解消見込み」から「確認済みの解決」へ文面を強めた。

---
<a id="sec-c"></a>

## C. 部分解消 / 設計判断 — 返信内容に注意、クローズは任意(22件)

[↑ 対応進捗(フェーズ6)に戻る](#phase-6)

> いずれも「元の報告の一部のみ解消」「設計上の仕様」「対応するかどうかがメンテナ判断」のもの。**完全解決ではない**ため、クローズする場合は限定を明記する。

#### [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) — 仮想ワークスペース(Azure DevOps)非対応(警告文言は v2.2.0 で改善済み)

> 検証: 現行も `uri.fsPath` の実在チェックで弾く構造(仮想 FS 非対応は設計どおり)。警告文言の明示化は **v2.2.0(2026-07-28)で出荷済み**(2.1.0 までは "File name does not get!" のまま)。`capabilities.virtualWorkspaces` 未宣言(宣言すれば仮想 WS でコマンドをグレーアウト可能)。

````markdown
Virtual workspaces that don't expose a real filesystem path (like the Azure DevOps `vscode-vfs` scheme here) are currently unsupported by design: the converter needs a real file path for the temporary HTML, and a Chromium that can run on the extension host. Note this does not affect remote setups like Remote-SSH/WSL, where the extension runs on the remote host and real paths exist. As of **v2.2.0** the cryptic "File name does not get!" message has been replaced with an explicit one: "Cannot determine the file path. Virtual or remote workspaces (e.g. Azure DevOps) are not supported. Save the file to a local folder." Full virtual-workspace support (or declaring `virtualWorkspaces: false` so the commands are greyed out there) is tracked as a backlog/design item. Until then, please save the file to a local folder before exporting.
````

和訳(確認用): 「実ファイルシステムパスを提供しない仮想ワークスペース(本件の Azure DevOps の `vscode-vfs` スキームなど)は、現状設計上サポートしていません。変換には一時 HTML 用の実ファイルパスと、拡張ホスト上で実行できる Chromium が必要です。なお、拡張がリモートホスト側で動作し実パスが存在する Remote-SSH/WSL のようなリモート構成には影響しません。**v2.2.0** で、分かりにくい "File name does not get!" は明示的なメッセージ("Cannot determine the file path. Virtual or remote workspaces (e.g. Azure DevOps) are not supported. Save the file to a local folder.")に置き換えられました。仮想ワークスペースの本対応(または `virtualWorkspaces: false` を宣言してコマンドをグレーアウトすること)はバックログ/設計課題として追跡します。それまでは、エクスポート前にファイルをローカルフォルダへ保存してください。」

#### [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181) — include 記法の誤検出(クラッシュは 2.0.0 で解消、誤検出は残存)

> 検証: 2.0.0 以降、include のファイル不在は例外でなく「INCLUDE ERROR」置換+警告で変換継続(`src/markdown-it-include.ts`、`extension.ts:335-339` 相当)。ただし `INCLUDE_RE = /:\[.+?\]\(\s*(.+?\..+?)\s*\)/`(`src/markdown-it-include.ts:13`)は `text:[link](url)` 形の通常リンクに依然マッチする。

````markdown
Since v2.0.0 a missing include no longer aborts the conversion: you get a warning and an inline "INCLUDE ERROR" marker instead of an ENOENT failure, so the original crash is fixed. However, the underlying false positive — a `text:[link](url)` heading being parsed as an include directive — can still occur. Tightening the include matching is a design decision (compatibility-sensitive); workaround: disable `markdown-pdf.markdown-it-include.enable`, or add a space after the colon.
````

和訳(確認用): 「v2.0.0 以降、include 先のファイルが無くても変換は中断されず、ENOENT エラーの代わりに警告+インラインの "INCLUDE ERROR" マーカーになります(元のクラッシュは修正済み)。ただし根本の誤検出 — `text:[link](url)` 形の見出しが include ディレクティブとして解釈される — は依然発生し得ます。include のマッチング厳格化は互換性に関わる設計判断です。回避策: `markdown-pdf.markdown-it-include.enable` を無効化するか、コロンの後に空白を入れてください。」

#### [#372](https://github.com/yzane/vscode-markdown-pdf/issues/372) / [#213](https://github.com/yzane/vscode-markdown-pdf/issues/213) — 生成 HTML の CSS リンクが絶対 file:// URL 化される(PR #427 `stylesInline` 待ち)

> 検証: 現行も `resolveHref` が常に絶対 `file://` へ書き換え(`src/utils.ts:234`)。[pr-triage-wave1.md](pr-triage-wave1.md) で PR [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(`stylesInline`: CSS を HTML に埋め込み自己完結化)のマージ採用が決定済みで、PR [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371)/[#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) と同様、**クローズは #427 の develop マージ後**とする。

````markdown
Confirmed: the generated HTML currently always rewrites stylesheet links to absolute `file://` URLs, so it is not portable. We are adopting a `stylesInline` option (PR #427) that inlines the CSS content into the HTML, making the output self-contained — this supersedes the path-preserving approach. Will close this once the feature ships.
````

和訳(確認用): 「確認しました。現状、生成 HTML のスタイルシートリンクは常に絶対 `file://` URL に書き換えられるため、配布可能ではありません。CSS の内容を HTML に埋め込んで自己完結化する `stylesInline` オプション(PR #427)を採用予定で、パス保持アプローチはこれで置き換えられます。この機能の出荷後にクローズします。」

#### [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103) — インラインコードの既定色 #C9AE75 のコントラスト不足

> 検証: 現行も `styles/markdown-pdf.css:38-41` に `color: #C9AE75` のまま。上書き手段は確立済み(スレッド内に v2 動作確認済みスニペットあり)。既定色の変更はメンテナ判断。open 継続が妥当。
>
> ※2026-12-12: 同じ内容を設定項目として求める新規 issue [#471](https://github.com/yzane/vscode-markdown-pdf/issues/471)(2026-11、open。起票者は更新のたびに拡張同梱 CSS を手で書き換えている)が立ったため、返信に相互参照を追加。#471 側にも同じ `markdown-pdf.styles` スニペットを案内して #103 へ紐付けるとよい(#471 は本書 208 件の範囲外)。

````markdown
You can override this today without touching extension files: add a stylesheet via `markdown-pdf.styles` with `:not(pre):not(.hljs) > code { color: #A31515; }` (a v2-tested snippet is in this thread). The default `#C9AE75` does have poor print contrast; changing the default is a candidate change — keeping this open until decided. (#471 asks for the same thing as a setting — tracking both together here.)
````

和訳(確認用): 「拡張のファイルに触れずに今すぐ上書きできます。`markdown-pdf.styles` で `:not(pre):not(.hljs) > code { color: #A31515; }` の CSS を追加してください(v2 で動作確認済みのスニペットがこのスレッドにあります)。既定の `#C9AE75` は確かに印刷でコントラスト不足です。既定値の変更は候補としつつ、決定までは open のままにします。(#471 も同じ内容を設定項目として要望しています。両方をここでまとめて追跡します。)」

#### [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) — displayHeaderFooter の分割オプション

> 検証: 現状も `"<div></div>"` で片側のみ非表示は可能。[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) 修正(空文字=非表示)が入れば新オプションは不要になる見込み。設計判断として open 継続。

````markdown
Today, setting either template to `"<div></div>"` hides that side. Once #405 (empty template = hidden) is fixed, an empty string will also work — so we lean toward that fix rather than adding two new settings, to avoid config churn. Will revisit if the empty-template fix proves insufficient.
````

和訳(確認用): 「現状でも、どちらかのテンプレートに `"<div></div>"` を設定すればその側を非表示にできます。#405(空テンプレート=非表示)が修正されれば空文字でも動くようになるため、設定を増やして複雑化するよりその修正を優先する考えです。空テンプレート修正で不十分な場合は再検討します。」

#### [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263) — `{#custom-id}` カスタム見出し ID 記法

> 検証: `{#id}` は Pandoc/markdown-it-attrs 拡張記法で、GitHub も VS Code プレビューも非対応。2.0.0 で「GitHub 互換スラッグ」を仕様として明示した以上、対応するなら opt-in の設計判断。

````markdown
Since v2.0.0, heading IDs intentionally follow GitHub / VS Code slug rules, and `{#custom-id}` is a Pandoc-style extension that neither supports — so it's currently rendered as text. Workaround: place `<a id="custom-id"></a>` above the heading. Whether to add markdown-it-attrs-style support as an opt-in setting is an open design decision.
````

和訳(確認用): 「v2.0.0 以降、見出し ID は意図的に GitHub / VS Code のスラッグ規則に従っています。`{#custom-id}` は Pandoc 系の拡張記法で、GitHub も VS Code も非対応のため、現状は本文として描画されます。回避策: 見出しの上に `<a id="custom-id"></a>` を置いてください。markdown-it-attrs 相当のサポートを opt-in 設定として追加するかは未決の設計判断です。」

#### [#370](https://github.com/yzane/vscode-markdown-pdf/issues/370) — 記号スキップ見出しへのアンカー(絵文字は解消、`[ ]` は残存)

> 検証: 絵文字ケースは 2.0.0 で解消(実測 `⬜ 1.2.3 Title`→`-123-title`)。`## [ ] Title` は checkbox プラグインが見出し内の `[ ]` も変換するため GitHub 流スラッグと不一致のまま。修正候補: 見出し内では checkbox 変換をスキップ(GitHub はリスト項目のみ checkbox 化)。

````markdown
Partially fixed in v2.0.0: the emoji case (`## ⬜ 1.2.3 Title` + `#-123-title`) now works with GitHub-compatible slugs. The `## [ ] 1.2.3 Title` case still differs: our checkbox plugin converts `[ ]` even inside headings, so the ID becomes `123-title` instead of GitHub's `--123-title`. Candidate fix (tracked): skip checkbox conversion inside headings, since GitHub only renders task-list checkboxes in list items.
````

和訳(確認用): 「v2.0.0 で部分的に修正済みです。絵文字ケース(`## ⬜ 1.2.3 Title` + `#-123-title`)は GitHub 互換スラッグで動作します。`## [ ] 1.2.3 Title` のケースはまだ異なります。checkbox プラグインが見出し内の `[ ]` も変換するため、ID が GitHub の `--123-title` ではなく `123-title` になります。修正候補(追跡中): GitHub はリスト項目のみタスクリスト化するため、見出し内では checkbox 変換をスキップすることです。」

#### [#295](https://github.com/yzane/vscode-markdown-pdf/issues/295) — エスケープ `\[ ]` の checkbox 誤変換(テキスト消失は解消、エスケープ無効は現存)

> 検証(実行確認済み): `preceding text \[ ]` → テキスト保持で解消。ただし行頭の `\[ ]` は依然 checkbox 化される。原因は checkbox ルールが `md.core.ruler.push`(`src/markdown-it-checkbox.ts:124-127`)で `text_join` 後に走り、エスケープ由来トークンが判別不能になること。

````markdown
Partially fixed in v2.0.0: preceding text is no longer deleted, and conversion only happens at the start of a line now. However, a line-leading escaped `\[ ]` is still converted to a checkbox — confirmed on the current implementation. Root cause: the checkbox pass runs after markdown-it's `text_join` rule, so escaped brackets are indistinguishable at that point. Keeping the escape-handling part open.
````

和訳(確認用): 「v2.0.0 で部分的に修正済みです。前置テキストが消えることはなくなり、変換は行頭のみになりました。しかし、行頭のエスケープ済み `\[ ]` は依然チェックボックスに変換されます(現行実装で確認済み)。根本原因は、checkbox の処理が markdown-it の `text_join` ルールの後に走るため、その時点ではエスケープ済み括弧を区別できないことです。エスケープ処理の部分は open のままにします。」

#### [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129) — テーブルの縦罫線(仕様=VS Code プレビュー準拠)

> 検証: 既定 CSS(`styles/markdown.css:133-151`)は VS Code プレビュー準拠で横罫線のみ(意図的)。GitHub 風 CSS の回避策はスレッド内で確立済み。組み込みオプション化は設計判断。

````markdown
This is by design: the default stylesheet mirrors VS Code's built-in Markdown preview, which uses horizontal rules only. The GitHub-style CSS posted in this thread works today via the `markdown-pdf.styles` setting (drop `display: block` as noted). Whether to ship a built-in "GitHub table style" option is a design decision — keeping open only for that.
````

和訳(確認用): 「これは設計どおりです。既定のスタイルシートは VS Code 組み込みの Markdown プレビューに合わせており、横罫線のみを使います。このスレッドに投稿された GitHub 風 CSS は、`markdown-pdf.styles` 設定で今すぐ使えます(指摘のとおり `display: block` は外してください)。組み込みの「GitHub テーブルスタイル」オプションを追加するかは設計判断で、その検討のためだけに open を残します。」

#### [#169](https://github.com/yzane/vscode-markdown-pdf/issues/169) — `#fragment` 付き参照画像 + インライン `<style>`(二重の障害)

> 検証: `convertImgPath` が `#` を一律 `%23` にエンコード(`src/utils.ts:163-166,177-179`)するためフラグメント技法が原理的に使えない。加えて 2.1.0 既定サニタイズで本文 `<style>` はコンテンツごと除去。

````markdown
Two separate causes here: (1) the exporter percent-encodes `#` in local image paths, so the `#icon` fragment trick cannot work; (2) since v2.1.0, inline `<style>` blocks are sanitized away by default. Workaround: use `<img class="icon" src="...">` plus external CSS via `markdown-pdf.styles` (or set `markdown-pdf.sanitize` to `"gfm-allow-style"`). Whether to support `#fragment` suffixes on local image paths is a design decision — tracking as an enhancement.
````

和訳(確認用): 「原因は2つあります。(1) エクスポータがローカル画像パスの `#` をパーセントエンコードするため、`#icon` フラグメント技法は原理的に使えません。(2) v2.1.0 以降、インライン `<style>` ブロックは既定でサニタイズ除去されます。回避策: `<img class="icon" src="...">` + `markdown-pdf.styles` の外部 CSS を使ってください(または `markdown-pdf.sanitize` を `"gfm-allow-style"` に)。ローカル画像パスの `#fragment` サフィックス対応は設計判断で、改善案件として追跡します。」

#### [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) / [#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) — フォルダ一括/ファイル取り込み(include で部分対応)

> 検証: `:[label](path.md)` include(1.3.0、2.0.0 で自前実装化・再帰対応)で「複数 md → 1 PDF」は手動列挙により可能。フォルダ自動走査([#368](https://github.com/yzane/vscode-markdown-pdf/issues/368))・CSV 変換/presentation([#338](https://github.com/yzane/vscode-markdown-pdf/issues/338))は未対応。

[#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) 向け:

````markdown
Partially available today: create an index.md listing `:[label](file.md)` include directives (recursive; hardened in v2.0.0) and export it as one PDF. Automatic folder enumeration is not implemented (commands operate on the active editor only). Folder-level (bulk) export is tracked under #99, so I'm closing this one in favor of it; the include approach above covers the "single merged PDF" case today.
````

和訳(確認用): 「部分的には今日でも可能です。`:[label](file.md)` の include ディレクティブを列挙した index.md を作り(再帰対応・v2.0.0 で堅牢化)、それを1つの PDF としてエクスポートしてください。フォルダの自動列挙は未実装です(コマンドはアクティブエディタのみ対象)。フォルダ単位の(一括)エクスポートは #99 で追跡しているため、本件はそちらへの統合としてクローズします。『1つの PDF に結合』のケースは、現時点では上記の include 方式で対応できます。」

> ※2026-12-12: [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) は「フォルダ内の各 md を**個別ファイル**として一括出力」の要望で、#368 の「全 md を **1つの PDF に結合**」とは共通部分がフォルダ列挙のみ。旧文面の「その部分は #99 で追跡」は重なりを言い過ぎていたため表現を修正した。結合版の要望を残したい場合は、クローズ時に #99 へ一言メモを残すか、#368 を open のままにする。

[#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) 向け:

````markdown
Partially available today: Markdown fragments can be imported with `:[label](file.md)` include directives (recursive; hardened in v2.0.0). Non-Markdown imports (e.g. CSV-to-table) are not currently implemented — feel free to open a focused request for CSV import if still needed. Presentation mode is out of scope for this extension (dedicated tools like Marp cover it).
````

和訳(確認用): 「部分的には今日でも可能です。Markdown 断片は `:[label](file.md)` の include ディレクティブで取り込めます(再帰対応・v2.0.0 で堅牢化)。非 Markdown の取り込み(CSV→表など)は現状未実装です。引き続き必要でしたら、焦点を絞った要望として別 issue を立ててください。presentation モードは本拡張のスコープ外です(Marp など専用ツールの領分です)。」

#### [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438) — 保存せずに変換(dirty は反映済み・untitled のみ要保存)

> 検証: 変換はエディタバッファ(`editor.document.getText()`)を使うため、保存済みファイルの未保存変更は既に反映される。未保存(untitled)文書のみ「Please save the file!」で拒否(出力先と相対リソース解決が元ファイルパスに依存するため)。

````markdown
If the file exists on disk, unsaved changes ARE already exported — conversion reads the editor buffer, not the file on disk. Only never-saved (untitled) documents require saving first, because the output path and relative image/include resolution derive from the source file location. If your case is an untitled document, a save-dialog-based flow would be a design change we can consider — could you confirm?
````

和訳(確認用): 「ファイルがディスク上に存在する場合、未保存の変更は既にエクスポートに反映されます(変換はディスク上のファイルではなくエディタバッファを読みます)。一度も保存していない(untitled)文書だけが先に保存を必要とします。出力先パスと相対的な画像/include の解決が元ファイルの場所に依存するためです。untitled のケースでしたら、保存ダイアログを挟むフローは検討し得る設計変更です — 該当するか確認いただけますか?」

#### [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — front matter からの設定取り込み(一部のみ対応・追跡 issue として open 維持)

> ※2026-12-13: 同根の [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) は本件への重複統合クローズとして **B-6 へ移動**した(返信案は B-6 の末尾)。本件が追跡先(canonical)。

> 検証: front matter で `breaks` / `emoji` / `plantumlOpenMarker` / `plantumlCloseMarker`(v1.4.2 以降)と `math.enabled` / `math.katex.macros`(v2.1.0 以降)の per-file 上書きが可能(`src/extension.ts:191-305`。master で読まれるキーはこの6つのみ)。本丸の PDF レイアウト系(`format`/`headerTemplate`/margin 等)と TOML front matter は未対応。3件は同根のため 1 本([#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) を canonical)に統合し、他はそちらへ誘導してクローズ。
>
> ※2026-12-12 訂正: 旧文面の「Partial support exists since v2.0.0」は時期が誤り。front matter の解析と `breaks`/`emoji`/PlantUML マーカーの上書きは **v1.4.2(2020、gray-matter 導入)** からあり、v2.0.0 はパーサを厳格な自前実装に置き換えただけ(`math` は v2.1.0)。また「1本の追跡 issue に統合」と言いながら番号を示していなかったため #173 を明示し、両スレッドで言及されている PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376)(front matter の header/footer テンプレート、open)にも触れた。#173 スレッドにある文書内 `<style>` の回避策は v2.1.0 以降の既定サニタイズで除去される点も注記。

本文(#82/#147 への返信と共通):

````markdown
Partial support exists: YAML front matter is parsed and hidden from the output (since v1.4.2; v2.0.0 replaced the parser with a stricter built-in one), and these keys can be overridden per document: `breaks`, `emoji`, `plantumlOpenMarker`, `plantumlCloseMarker`, and — since v2.1.0 — `math.enabled` / `math.katex.macros`. PDF layout settings (format, orientation, margins, header/footer templates) are not read from front matter yet; PR #376 proposes this for header/footer templates and is still under review. TOML front matter (#147) is not supported.
````

続けて締め(#82/#147 の締めは B-6 を参照):

- [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173)(open 維持): ``Keeping this issue open as the tracking issue for per-document settings (#82 and #147 are consolidated here). Note: the in-document `<style>` workaround mentioned above now requires `"markdown-pdf.sanitize": "gfm-allow-style"` (v2.1.0+).``

和訳(確認用): 「部分的に対応しています。YAML front matter は解析され出力からは除去されます(v1.4.2 以降。v2.0.0 でより厳格な組み込みパーサに置き換え)。文書ごとに上書きできるキーは `breaks`、`emoji`、`plantumlOpenMarker`、`plantumlCloseMarker`、および v2.1.0 以降の `math.enabled` / `math.katex.macros` です。PDF レイアウト設定(format、orientation、マージン、ヘッダ/フッタテンプレート)はまだ front matter から読み込みません。ヘッダ/フッタテンプレートについては PR #376 が提案しており、レビュー中です。TOML front matter(#147)は未対応です。」/ #173 の締め: 「文書単位設定の追跡 issue として本件を open のまま残します(#82・#147 はここに統合)。なお上で紹介されている文書内 `<style>` の回避策は、v2.1.0 以降 `"markdown-pdf.sanitize": "gfm-allow-style"` が必要です。」/ #82・#147 の締め: 「文書単位設定は #173 で追跡します。本件はそちらへの統合としてクローズします。」

#### [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) — メタデータ+脚注(メタデータのみ対応)

> ※2026-12-12 訂正: 上と同じく「since v2.0.0」を v1.4.2 に修正(CHANGELOG 1.4.2 "Avoid to display front matter #157")。

````markdown
Front matter (metadata) is parsed and stripped from the output (since v1.4.2; stricter built-in parser since v2.0.0), with a few per-document options supported (`breaks`, `emoji`, PlantUML markers, `math`). Footnote support (`markdown-it-footnote`) is still on the backlog — consolidating that half with #229.
````

和訳(確認用): 「front matter(メタデータ)は解析され出力から除去されます(v1.4.2 以降。v2.0.0 からはより厳格な組み込みパーサ)。いくつかの文書単位オプション(`breaks`、`emoji`、PlantUML マーカー、`math`)に対応しています。脚注対応(`markdown-it-footnote`)は引き続きバックログで、その部分は #229 に統合します。」

#### [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115) — C# 補間文字列のハイライト(hljs v11 で部分改善)

> 検証: 既定の `tomorrow.css` に `.hljs-subst` 定義なし。`markdown-pdf.highlightStyle` に `github.css` 等を指定すれば解消。既定 CSS への `.hljs-subst` 追加は小修正候補。

````markdown
Partially improved by v2.0.0 (highlight.js v11): setting `markdown-pdf.highlightStyle` to e.g. `github.css` styles `hljs-subst` (interpolated parts) correctly. The bundled default style (`tomorrow.css`) still lacks a `.hljs-subst` rule — adding one is a small candidate fix; keeping open for that.
````

和訳(確認用): 「v2.0.0(highlight.js v11)で部分的に改善しています。`markdown-pdf.highlightStyle` に `github.css` などを指定すれば `hljs-subst`(補間部分)が正しくスタイルされます。同梱の既定スタイル(`tomorrow.css`)には `.hljs-subst` ルールがまだ無く、その追加は小規模な修正候補です。その分だけ open を残します。」

#### [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248) — README の `<div class="page"/>`(PDF 側は 2.0.1 修正、HTML エクスポートと README は残)

> 検証: PDF 側は 2.0.1([#428](https://github.com/yzane/vscode-markdown-pdf/issues/428))で修正。ただし HTML 出力は self-closing タグをそのまま通す(`src/extension.ts:221` で `type !== 'html'` のときのみ `utils.transformHtmlBlock`(`src/utils.ts:569-617`)の正規化を通す)ため症状が残存しうる。README 冒頭にも `<div class="page"/>` 表記が残る。

````markdown
Partially addressed: the PDF-side page break with the self-closing form was fixed in v2.0.1 (#428), and non-HTML exports normalize self-closing divs. HTML export still passes the self-closing tag through as-is, so the "capturing" effect you described can remain there — using `<div class="page"></div>` is the recommended form. Remaining work (kept open): prefer the valid form throughout the README, and optionally normalize in the HTML export path too.
````

和訳(確認用): 「部分的に対応済みです。self-closing 形式の PDF 側改ページは v2.0.1(#428)で修正され、HTML 以外のエクスポートでは self-closing div が正規化されます。HTML エクスポートは self-closing タグをそのまま通すため、ご指摘の『後続を巻き込む』症状はそこでは残り得ます。推奨は `<div class="page"></div>` 形式です。残作業(open 継続): README 全体で正しい形式に統一すること、および任意で HTML エクスポート経路でも正規化することです。」

#### [#269](https://github.com/yzane/vscode-markdown-pdf/issues/269) — VS Code on the Web 対応(アーキテクチャ上の設計判断)

````markdown
The core pipeline (local Chromium via puppeteer-core, filesystem access) cannot run in the browser extension host, so full web support is not feasible with the current architecture. A reduced HTML-only export could theoretically work on the web, but that would be a significant redesign — leaving this as a design-level decision / long-term backlog.
````

和訳(確認用): 「コアのパイプライン(puppeteer-core によるローカル Chromium、ファイルシステムアクセス)はブラウザの拡張ホストでは動作しないため、現行アーキテクチャでの完全な Web 対応は現実的ではありません。HTML エクスポートのみの縮退対応は理論上可能ですが、大規模な再設計になります。設計レベルの判断/長期バックログとして残します。」

#### [#274](https://github.com/yzane/vscode-markdown-pdf/issues/274) — `<kbd>` タグ(タグは通るがスタイル未定義)

> 検証: 2.1.0 の既定サニタイズ(GFM denylist)で `<kbd>` は除去対象外=出力される。同梱 CSS に `kbd` ルールが無いためキー風の見た目にならないだけ。既定 CSS への追加は小修正候補。

````markdown
`<kbd>` tags pass through the v2.1.0 sanitizer (GFM denylist) and appear in the output — what's missing is default styling, so they render as plain text. Workaround today: add kbd CSS via `markdown-pdf.styles` (the CSS rules from the snippet in this thread work there; the in-document `<style>` variant is removed by the default sanitizer since v2.1.0). Candidate small fix (kept open): ship a default `kbd` rule in the bundled CSS matching VS Code's preview.
````

和訳(確認用): 「`<kbd>` タグは v2.1.0 のサニタイザ(GFM の denylist)を通過して出力されます。足りないのは既定のスタイルで、そのため素のテキストとして描画されます。現状の回避策: `markdown-pdf.styles` で kbd 用 CSS を追加してください(このスレッドのスニペットの CSS ルールがそのまま使えます。文書内 `<style>` 方式は v2.1.0 以降の既定サニタイズで除去されます)。小規模な修正候補(open 継続): VS Code プレビューに合わせた既定の `kbd` ルールを同梱 CSS に追加することです。」

#### [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441) — 企業プロキシ下の Chromium ダウンロード(2.x で大部分解消・残課題あり)

> 検証: 2.x の実ダウンロードは `@puppeteer/browsers` 経由で `HTTPS_PROXY`/`HTTP_PROXY`/`NO_PROXY` を尊重(内部で proxy-agent 使用)。一方、拡張自身の最新版チェック(`fetchLatestStableBuildId`: `src/chromium-resolver.ts:143-166`、`fetch` 本体は `:112-123`)はプロキシ環境変数を見ない(失敗時はキャッシュ/ピン留めビルドへフォールバックするため致命ではない)。`NODE_EXTRA_CA_CERTS` は VS Code 起動時の環境に依存し拡張側で制御不能。
>
> ※2026-12-12 追補: 旧文面は次の3点が欠けていた。(1) 拡張はダウンロード前に VS Code の `http.proxy` 設定を `HTTPS_PROXY`/`HTTP_PROXY` へコピーする(`setProxy()`: master `src/extension.ts:950-955`、README にも記載)= `http.proxy` の設定が正式な手段。(2) 2.x の解決順は `executablePath` → インストール済み Chrome/Edge/Chromium → ダウンロードで、ブラウザがあればダウンロード自体が発生しない。(3) v2.2.0 はダウンロード失敗時に「network error / プロキシ配下なら http.proxy を設定」と明示し、`Markdown PDF: Output Diagnostics` も使える。また「最新版チェックはプロキシを使わない」は、拡張ホストのグローバル `fetch` を VS Code 側がプロキシする可能性があるため「明示的には経由しない」に弱めた。`executablePath` は v2.1.0 より前からあるため「(v2.1.0 以降)」は `autoDownload` のみに掛ける。報告者は 7/13 以降も無応答(コメント 0 件)。返信後も応答が無ければソフトクローズ候補。未回復のダウンロードに関する [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445) が関連し得る。

````markdown
Since v2.0.0 the Chromium download goes through `@puppeteer/browsers`, which honors `HTTPS_PROXY` / `HTTP_PROXY` / `NO_PROXY` (via proxy-agent); the extension also copies VS Code's `http.proxy` setting into those variables before downloading, so setting `http.proxy` and restarting VS Code is the supported way to configure it. Also, 2.x only downloads when no usable browser is found: an installed Chrome / Edge / Chromium is used first, so on most Windows machines no download happens at all. Which extension version are you on? On v2.2.0 a failed download now reports a network/proxy reason — if it still fails there, please run `Markdown PDF: Output Diagnostics` and attach the output. Known remaining gap: the extension's own "latest Chrome version" check does not explicitly go through the proxy (it falls back to a cached/pinned build), which we'll track as a hardening item. `NODE_EXTRA_CA_CERTS` must be set in the environment VS Code is launched from — the extension can't inject it. Workarounds: `markdown-pdf.executablePath`, or (v2.1.0+) `"markdown-pdf.chromium.autoDownload": false` with a system Chrome/Edge.
````

和訳(確認用): 「v2.0.0 以降、Chromium のダウンロードは `@puppeteer/browsers` 経由で行われ、(proxy-agent により)`HTTPS_PROXY` / `HTTP_PROXY` / `NO_PROXY` を尊重します。また拡張はダウンロード前に VS Code の `http.proxy` 設定をこれらの環境変数へコピーするため、`http.proxy` を設定して VS Code を再起動するのが正式な設定方法です。加えて 2.x は利用可能なブラウザが見つからない場合にのみダウンロードします。インストール済みの Chrome / Edge / Chromium が優先されるため、大半の Windows 環境ではそもそもダウンロードが発生しません。お使いの拡張バージョンはいくつですか? v2.2.0 ではダウンロード失敗時にネットワーク/プロキシ起因である旨が表示されます。それでも失敗する場合は `Markdown PDF: Output Diagnostics` を実行し、出力を添付してください。既知の残課題: 拡張自身の『最新 Chrome バージョン確認』は明示的にはプロキシを経由しません(キャッシュ/固定ビルドへフォールバックします)。これは堅牢化タスクとして追跡します。`NODE_EXTRA_CA_CERTS` は VS Code を起動する環境側で設定する必要があり、拡張からは注入できません。回避策: `markdown-pdf.executablePath`、または(v2.1.0 以降)`"markdown-pdf.chromium.autoDownload": false` +システムの Chrome/Edge です。」

#### [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) — 1ページ目だけヘッダ/フッタなし(上流制約・回避策なし → 機能要望として open 維持。2026-12-13 に B-4 から移動)

> 検証(2026-12-12・実機): Chromium はヘッダ/フッタテンプレートを全ページに印刷し、ページ単位の切り替え手段が無い。スレッドで共有されていた `@page :first { margin-top: 0; margin-bottom: 0; }` は、Chrome 158 + puppeteer-core 24.40.0 では効かず、1ページ目にもヘッダ/フッタが本文に重ねて描画される(2025-03 の成功報告は 1.x 同梱の旧 Chromium 時代のもの)。拡張側で実現するなら「表紙を別レンダリングして結合」等の実装が必要=設計判断。有効な回避策が無いためクローズせず、機能要望として残す。関連: ページ単位のマージン [#317](https://github.com/yzane/vscode-markdown-pdf/issues/317)、表紙ページ生成 [#388](https://github.com/yzane/vscode-markdown-pdf/issues/388)(いずれも E-6)。

````markdown
This is an upstream Chromium limitation, not something the extension controls: header/footer templates are rendered in an isolated context — the page's stylesheets (including `markdown-pdf.styles`) don't apply, and images or other resources referenced by `http(s)://`, `file://` or relative paths are not loaded. Styling has to live inside the template itself (inline `style="..."` attributes, or a `<style>` block inside the template), and images have to be embedded as base64 data URIs (we verified this against the current Chrome build).

Chromium prints the header/footer templates on every page and offers no per-page switch, so a header-less first page isn't something the extension can configure. Note that the `@page :first { margin-top: 0; margin-bottom: 0; }` tip mentioned above does not work with current Chrome: in our test the header/footer were still drawn on the first page, on top of the content. The only reliable approach today is to export the cover page separately with `"markdown-pdf.displayHeaderFooter": false` and merge the PDFs with an external tool

Since there is no workaround left, I'm keeping this open as a feature request (first page without header/footer). Documenting the header/footer limitations in the README FAQ is a candidate improvement.
````

和訳(確認用): 「これは上流(Chromium)の制約で、拡張側で制御できるものではありません。ヘッダ/フッタテンプレートは隔離されたコンテキストで描画されるため、ページのスタイルシート(`markdown-pdf.styles` を含む)は適用されず、`http(s)://`・`file://`・相対パスで参照した画像などのリソースは読み込まれません。スタイルはテンプレート自体の中(インラインの `style="..."` 属性、またはテンプレート内の `<style>` ブロック)に書く必要があり、画像は base64 data URI として埋め込む必要があります(現行の Chrome ビルドで確認済み)。Chromium はヘッダ/フッタテンプレートを全ページに印刷し、ページ単位の切り替え手段を提供していないため、1ページ目だけヘッダなしにする設定は拡張側では用意できません。なお、上のコメントにある `@page :first { margin-top: 0; margin-bottom: 0; }` の方法は現行の Chrome では機能しません。こちらで試したところ、1ページ目にもヘッダ/フッタが本文の上に重ねて描画されました。現時点で確実な方法は、表紙ページを `"markdown-pdf.displayHeaderFooter": false` で別途エクスポートし、外部ツールで PDF を結合することです。有効な回避策が残っていないため、本件は機能要望(1ページ目のヘッダ/フッタなし)として open のままにします。ヘッダ/フッタの制約を README FAQ に記載することは改善候補とします。」

---
<a id="sec-d"></a>

## D. 解消見込み — ソフトクローズ(17件)

[↑ 対応進捗(フェーズ4)に戻る](#phase-4)

> 解消の可能性が高いが確証が取れないもの。**説明付きでクローズし、再発時の窓口(コメント)を明示する(ソフトクローズ)**。
>
> **2026-08-08 方針変更:** 当初は「再確認依頼 → 返答待ち → クローズ」の 2 段階としていたが、報告からの経過年数を踏まえ返答は見込めないため、ソフトクローズに切り替えた(基準バージョンも v2.2.0 に更新)。メンテナがクローズした issue は報告者には再オープンできないため、文面は「reopen してください」ではなく「コメントでお知らせください(こちらで再オープンします)」とする。

<a id="sec-d1"></a>

### D-1. 旧 Chromium / 旧パイプライン起因の可能性大 — 共通テンプレートでソフトクローズ(12件)

[↑ 対応進捗(フェーズ4)に戻る](#phase-4)

> ※2026-08-08: [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) は 2026-07-27 に継続報告が付いたため E-7 へ移動(15件 → 14件)。
>
> ※2026-12-12 再検証: D の20件とも open のまま・7/13 以降の新規コメントなし。D-1 の全件が v2.0.0(2026-04-13)より前の 1.x への報告であること(=テンプレート冒頭の「This report predates the v2.x releases」が成立すること)を確認済み。変更点: (1) [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) は v2.2.0 でも再現する仕様動作(markdown-it が `file:` リンクを拒否)と判明したため「解消見込み」から外し、D-2 の個別返信へ移動(14件 → 13件)。(2) [#325](https://github.com/yzane/vscode-markdown-pdf/issues/325)/[#373](https://github.com/yzane/vscode-markdown-pdf/issues/373) の {ASK} は報告者が既に書いている情報(使用ビューア/pypdf のバージョン)を尋ねていたため差し替え。(3) [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394)/[#299](https://github.com/yzane/vscode-markdown-pdf/issues/299) の原因は推定のため断定を弱めた。(4) [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) に v2.2.0 での別件 macOS 起動失敗 [#461](https://github.com/yzane/vscode-markdown-pdf/issues/461) への案内を追加。

コピー用:

```
#58  #192  #233  #299  #325  #343  #348  #352  #373  #392  #394  #423
```

共通返信テンプレート:

````markdown
This report predates the v2.x releases: **v2.0.0** (2026-04-13) replaced the bundled ~v80 Chromium with an installed Chrome/Edge or (as of **v2.1.0**) the latest Chrome Stable, and rewrote the HTML pipeline. {CAUSE}

Given the age of this report, I'm closing it as presumed resolved by those releases. If you still see this on v2.2.0 or later with default settings, please leave a comment with {ASK} — attaching the output of the `Markdown PDF: Output Diagnostics` command (added in v2.2.0) also helps — and we'll reopen and investigate.
````

和訳(確認用): 「本報告は v2.x より前のものです。**v2.0.0**(2026-04-13)で同梱の Chromium 80 系をインストール済み Chrome/Edge(**v2.1.0** 以降はさらに最新 Chrome Stable)に置き換え、HTML パイプラインも書き直しました。{CAUSE}。報告から時間が経っているため、これらのリリースで解消した見込みとしてクローズします。v2.2.0 以降・既定設定でもまだ発生する場合は、{ASK} をコメントで共有してください — v2.2.0 で追加された `Markdown PDF: Output Diagnostics` コマンドの出力を添付いただけるとさらに助かります — 再オープンして調査します。」

`{CAUSE}` / `{ASK}` 差し込み(英語):

| # | {CAUSE} | {ASK} |
|---|---|---|
| [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) [#299](https://github.com/yzane/vscode-markdown-pdf/issues/299) | The old Chromium most likely fell back to a Chinese font for CJK glyphs (Han unification) — your font-family CSS itself was loading fine | your OS and whether the font (e.g. Meiryo) exists on the converting machine |
| [#352](https://github.com/yzane/vscode-markdown-pdf/issues/352) | Floats + `100vh` columns paginate poorly in the old print engine | a minimal HTML/markdown sample |
| [#348](https://github.com/yzane/vscode-markdown-pdf/issues/348) | The glyph renders in PNG/HTML, pointing at the old Skia/PDF m80 font subsetter | the TTF (it may also be a font-table issue in the FontForge output) |
| [#343](https://github.com/yzane/vscode-markdown-pdf/issues/343) | v1.5.0's image-src rewriting had known gaps; v2.0.0 rewrote it (quoted attributes, raw-text contexts) | a minimal .md that reproduces the empty table |
| [#233](https://github.com/yzane/vscode-markdown-pdf/issues/233) | How is the SVG embedded — `![](file.svg)` (links can never be clickable there) or inline `<svg>`? Chromium's link handling also changed | a minimal sample with inline `<svg>` |
| [#192](https://github.com/yzane/vscode-markdown-pdf/issues/192) | The current stack generates tagged (accessible) PDFs by default, embedding alt text in the structure tree | the result of an accessibility checker (e.g. Acrobat) — hover tooltips are viewer-dependent |
| [#325](https://github.com/yzane/vscode-markdown-pdf/issues/325) | Same text-layer family as #194/#363, which were traced to Chromium 80 | a PDF regenerated with v2.2.0 and whether the misaligned selection also shows in a second viewer (e.g. Acrobat or Chrome) besides the macOS default one |
| [#373](https://github.com/yzane/vscode-markdown-pdf/issues/373) | Kerning offsets emitted by the old Chromium are interpreted as spaces by pypdf | a PDF regenerated with v2.2.0 together with the pypdf output for it |
| [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58) | `:shortcode:` emoji are PNG-embedded (font-independent); raw Unicode emoji rely on Chromium's emoji font rendering, much improved in current builds | your OS and a sample file if raw emoji still render blank |
| [#392](https://github.com/yzane/vscode-markdown-pdf/issues/392) | The removed HTML re-serialization step could move content when inline HTML/unclosed tags were involved (same root cause as #353/#384) | a minimal markdown sample if it still reorders |
| [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) | Error -86 (EBADARCH) = an Intel-only Chromium launched on Apple Silicon; v2.x detects mac_arm and downloads the ARM64 build | the Output panel log, plus try `markdown-pdf.executablePath` pointing at your installed Chrome (a separate macOS launch failure on v2.2.0 is tracked in #461) |

<a id="sec-d2"></a>

### D-2. 個別のソフトクローズ(5件)

[↑ 対応進捗(フェーズ4)に戻る](#phase-4)

> ※2026-12-13 組み替え: 実機確認で結論が確定した [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417)(→ B-3)・[#93](https://github.com/yzane/vscode-markdown-pdf/issues/93)(→ B-4)・[#289](https://github.com/yzane/vscode-markdown-pdf/issues/289)(→ B-9)を D から B へ移した(D-2 8→5、D 全体 20→17)。3件とも v2.2.0 の実エクスポートで確認済み(master を `git archive` で取り出してビルドし、VS Code のテストランナー経由で `extension.markdown-pdf.pdf` を実行。使用ブラウザは既定解決の Chrome)。D に残る17件は、確証は無いが解消の可能性が高いもの。

#### [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425) — 有効化しているだけでフリーズ(v1.5.0 報告)

````markdown
The report is against v1.5.0, where opening any markdown file activated the extension and could trigger a background download of the old pinned Chromium — a likely load source on a low-memory machine. The extension still activates on markdown files, but since v2.0.0 the Chromium resolution was rewritten: an installed Chrome/Chromium/Edge (or an already-cached download) is used, so the download is skipped whenever one is available. Given the age of this report, I'm closing it as presumed resolved. If the freeze still occurs on v2.2.0 or later, please leave a comment — running extension bisect again and telling us what you were doing when it froze would help — and we'll reopen and investigate.
````

和訳(確認用): 「この報告は v1.5.0 に対するものです。当時は markdown ファイルを開くだけで拡張が activate され、バックグラウンドで旧固定 Chromium のダウンロードが走ることがあり、メモリの少ないマシンでは負荷源になり得ました。markdown ファイルでの activate 自体は現在もありますが、v2.0.0 以降は Chromium の解決が書き直され、インストール済みの Chrome/Chromium/Edge(またはキャッシュ済みダウンロード)があればダウンロードはスキップされます。報告から時間が経っているため、解消見込みとしてクローズします。v2.2.0 以降でもフリーズが再発する場合はコメントでお知らせください — extension bisect を再実行し、フリーズ時に何をしていたか教えていただけると助かります — 再オープンして調査します。」

#### [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412) — 形式選択後に何も起きない(v1.x 報告)

````markdown
This was reported against the 1.x series, where a failed Chromium download could end silently. v2.0.0/2.1.0 rewrote the export pipeline and now show an explicit error when Chromium cannot be obtained, and **v2.2.0** goes further: failures report the specific reason (download blocked, auto-download disabled, no usable browser), and a `Markdown PDF: Output Diagnostics` command was added. A failed export should therefore now surface as an error notification and in the "Markdown PDF" output channel instead of ending silently, so I'm closing this. If it still does nothing on v2.2.0 or later, please run `Markdown PDF: Output Diagnostics` from the Command Palette and paste its output in a comment — we'll reopen and investigate.
````

和訳(確認用): 「これは 1.x 系への報告で、当時は Chromium のダウンロード失敗が無反応で終わることがありました。v2.0.0/2.1.0 でエクスポートパイプラインを書き直し、Chromium を取得できない場合は明示的なエラーを表示するようになりました。さらに **v2.2.0** では、失敗時に具体的な理由(ダウンロード遮断・自動ダウンロード無効・使用可能なブラウザ無し)を報告し、`Markdown PDF: Output Diagnostics` コマンドも追加されました。そのため、エクスポートの失敗は無反応で終わらず、エラー通知および『Markdown PDF』出力チャンネルに表示されるはずなので、クローズします。v2.2.0 以降でもまだ何も起きない場合は、コマンドパレットから `Markdown PDF: Output Diagnostics` を実行し、出力をコメントに貼り付けてください — 再オープンして調査します。」

> ※2026-12-12: 旧文面の「Silent failures should therefore no longer happen」は言い過ぎのため弱めた。v2.2.0 でも「Finished と出るが PDF が無い」([#451](https://github.com/yzane/vscode-markdown-pdf/issues/451))、「HTML だけ生成される」([#461](https://github.com/yzane/vscode-markdown-pdf/issues/461))という報告がある(コード上は起動失敗時にトーストが出るため、無通知経路が証明されたわけではない)。

#### [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) — スタイルシートの絶対パス(機能は実装済み・何が失敗したか不明)

````markdown
Absolute paths are supported and documented — the README's `markdown-pdf.styles` examples use absolute paths, and v2.0.0's resolution logic has unit-test coverage for drive-letter / UNC / posix absolute paths. On Windows, remember to escape backslashes in settings.json (`"C:\\path\\to\\style.css"`). Since the feature itself is supported and covered by tests, I'm closing this. If it still fails on v2.2.0 or later, please leave a comment with the exact path you used, your OS, and what happened — we'll reopen and investigate.
````

和訳(確認用): 「絶対パスはサポート済みで、ドキュメントにも記載されています。README の `markdown-pdf.styles` の例は絶対パスを使っており、v2.0.0 の解決ロジックはドライブレター / UNC / posix の絶対パスをユニットテストでカバーしています。Windows では settings.json 内のバックスラッシュをエスケープしてください(`"C:\\path\\to\\style.css"`)。機能自体はサポート済みでテストにも覆われているため、クローズします。v2.2.0 以降でもまだ失敗する場合は、使用した正確なパス・OS・何が起きたかを添えてコメントしてください — 再オープンして調査します。」

#### [#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) / [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) — スクリーンショットのみで対象記法が不明(GitHub アラート記法の可能性)

> ※2026-12-12: [#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) は 2026-11-12 に起票者自身が not planned でクローズしたため(メンテナ判断ではなく、コメントもなし)、アラート記法の追跡先は open の [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) のみとし、実装提案 PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459)(open)に言及する形へ両返信を更新した。

[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) 向け:

````markdown
Without the exact markdown text (not just screenshots) we can't tell which syntax is involved, so I'm closing this for now. If it's the GitHub alert syntax (`> [!NOTE]` etc.), that's a known gap tracked in #406 (an implementation is proposed in PR #459). If you still see the difference on v2.2.0 or later — the v2.x releases changed the rendering pipeline significantly — please leave a comment with the exact markdown text and we'll reopen and investigate.
````

和訳(確認用): 「Markdown の原文(スクリーンショットではなく)が無いとどの記法が対象か特定できないため、いったんクローズします。GitHub アラート記法(`> [!NOTE]` 等)であれば、#406 で追跡中の既知の未対応です(実装は PR #459 で提案されています)。v2.2.0 以降 — v2.x でレンダリングパイプラインが大きく変わっています — でも差異が出る場合は、Markdown の原文を添えてコメントしてください。再オープンして調査します。」

[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) 向け:

````markdown
Note that `markdown-pdf.highlightStyle` only affects code-block syntax highlighting — VS Code's preview may render extra syntax contributed by other extensions (e.g. Markdown All in One), which doesn't apply to this extension's export. Without the exact markdown text (not just screenshots) of the highlighted text and annotation boxes we can't tell which syntax is involved, so I'm closing this for now. If it's the GitHub alert syntax (`> [!NOTE]` etc.), that's a known gap tracked in #406 (an implementation is proposed in PR #459). If you still see the difference on v2.2.0 or later — the v2.x releases changed the rendering pipeline significantly — please leave a comment with the exact markdown text and we'll reopen and investigate.
````

和訳(確認用): 「なお `markdown-pdf.highlightStyle` はコードブロックのシンタックスハイライトにのみ作用します。VS Code のプレビューは他拡張(Markdown All in One 等)が寄与する追加記法を描画することがあり、それは本拡張のエクスポートには適用されません。ハイライトテキストと注釈ボックスの Markdown 原文(スクリーンショットではなく)が無いとどの記法が対象か特定できないため、いったんクローズします。GitHub アラート記法(`> [!NOTE]` 等)であれば、#406 で追跡中の既知の未対応です(実装は PR #459 で提案されています)。v2.2.0 以降 — v2.x でレンダリングパイプラインが大きく変わっています — でも差異が出る場合は、Markdown の原文を添えてコメントしてください。再オープンして調査します。」

---
<a id="sec-e"></a>

## E. 残すバックログ — 未対応(47件)

[↑ 対応進捗(対応不要)に戻る](#phase-0)

### E-1. 現存バグ(コードで裏取り済み・修正候補)(6件)

> いずれも本棚卸しでコード照合(必要に応じ実行/実機)により**検証基準の 2.1.0(`bd0296c`)で再現する**ことを確認済み。v2.2.0 の CHANGELOG にもこれらの修正は入っていないため、現行 v2.2.0 でも残存している。修正 issue として優先度高。

| # | 内容と根拠 | 修正候補 |
|---|---|---|
| [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) | **出力パス破壊バグ(canonical)**: 拡張子なしの md ファイルで `path.extname()==''` となり、`filename = mdfilename.replace(ext, '.' + type)`(master `src/extension.ts:124`)が**先頭に `.pdf` を挿入**して出力/一時パスを破壊。パス途中に拡張子文字列を含むディレクトリ名でも誤置換する。[#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) と同根(当初は B-6 で重複クローズ予定 → 継続報告のため E-7 で継続調査)。※調査メモ: issue 本文はファイル名を `fadsfa.md` と記載しているが、提示された破損パスと実装挙動は拡張子なし(`ext === ''`)の症状と一致する(canonical 選定はこの実装挙動に基づく)。※2026-12-12: [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) に「`.md` ファイルでも発生」の新コメント(2026-09-21)。`exportHtml` が一時 HTML を await なしの `fs.writeFile` で書いてから `page.goto` する点(master `src/extension.ts:475-482`)が別原因の可能性あり — 修正時に併せて確認 | `path.parse` ベースで basename のみ拡張子付替え |
| [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | **空 headerTemplate が Chrome 既定ヘッダにフォールバック(canonical)**: `transformTemplate(config.headerTemplate \|\| '')`(`src/utils.ts:378`)が空文字を素通しし、Chromium printToPDF が既定ヘッダ(日時)を印字することを実機再現。README の「空にすれば隠せる」記述(README.md:584-591 付近)も誤り。[#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) は重複、[#123](https://github.com/yzane/vscode-markdown-pdf/issues/123)/[#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) にも波及 | 明示的な空設定を `'<div></div>'` に置換+README 修正 |
| [#329](https://github.com/yzane/vscode-markdown-pdf/issues/329) | **include パスの URL エンコード未デコード**: `src/markdown-it-include.ts` に `decodeURIComponent` が皆無(grep 0件)で、VS Code が挿入する `%20` 入りパスが解決不能。画像側(`src/utils.ts:163`)はデコード済みで include 側だけ欠落 | `existsSync` 失敗時に `decodeURIComponent` を試すフォールバック |
| [#287](https://github.com/yzane/vscode-markdown-pdf/issues/287) | **HTML エクスポート経路でリモート URL を decodeURIComponent が破壊**: HTML 出力時の `transformImageHref`(`src/utils.ts:564`)が `%2B`→`+` 等の変換をリモート URL にも適用しリンク切れを生む。デコードはローカルパス解決用でリモートには適用すべきでない。※`convertImgPath`(`:162-189`)は冒頭でデコードするもののリモート URL には元の `src` を返すため、PDF 等の経路では破壊しない — バグは HTML 出力経路に限定 | HTML 経路でもリモート URL(http/https)はデコードをスキップ |
| [#301](https://github.com/yzane/vscode-markdown-pdf/issues/301) | **設定説明の typo**: `package.json:891` に `"Oppening delimiter used for the plantuml parser."` が現存 | 1行修正(修正後 B クローズ) |
| [#163](https://github.com/yzane/vscode-markdown-pdf/issues/163) | **タスクリストにリストの黒丸が併存**: `- [x]` が `<ul><li><input...>` になり、`li` へのクラス付与も `list-style` 抑制 CSS も無いため bullet が表示される(GitHub/VS Code プレビューは非表示)。実行確認済み | checkbox プラグインで `task-list-item` クラス付与+既定 CSS に `list-style-type: none` |

### E-2. 実装候補として有望(低コスト・高価値)(10件)

| # | 内容 | 実装メモ |
|---|---|---|
| [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) / [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | PDF アウトライン(しおり)生成。[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) が PDF ブックマーク系 canonical([#391](https://github.com/yzane/vscode-markdown-pdf/issues/391)/[#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) の集約先)。※2026-12-12: 同一要望の新規 issue [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) と実装 PR [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453)/[#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) が open(いずれも本書の範囲外) | 現行 puppeteer-core ^24.40 は `page.pdf({ outline: true })`(experimental)対応済み。`buildPdfOptions`(`src/utils.ts:368-388`)に 1 オプション+設定露出のみ |
| [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | front matter → ヘッダ/フッタ/タイトル変数展開の canonical([#193](https://github.com/yzane/vscode-markdown-pdf/issues/193)/[#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) の集約先) | Wave 1 PR 棚卸しで PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) 採用済み(計画 B-6)。`parseFrontMatter` 基盤は 2.0.0 で実装済み |
| [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) | title から `.md` 拡張子を除去([#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) の集約先)。現行は `path.basename(uri.fsPath)` 固定 | `path.parse().name` 化+front matter `title` 優先([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)/[#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) と併せて設計) |
| [#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) | 生成 HTML の `<title>` を front matter で指定 | 同上(title 系でまとめて対応) |
| [#261](https://github.com/yzane/vscode-markdown-pdf/issues/261) | PDF プロパティ(Title/Subject/Author/Keywords)。Chromium は `document.title`→`/Title` のみ(実機確認) | /Title は title 系対応で改善。他フィールドは pdf-lib 等の後処理が必要=設計判断 |
| [#108](https://github.com/yzane/vscode-markdown-pdf/issues/108) | 定義リスト(markdown-it-deflist) | 公式プラグイン追加のみ |
| [#229](https://github.com/yzane/vscode-markdown-pdf/issues/229) | 脚注(markdown-it-footnote)。[#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) の脚注分の集約先 | 公式プラグイン追加のみ |
| [#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) / [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) | GitHub アラート記法(`> [!NOTE]`)。完全に同一要望のため 1 本に統合推奨(賛同コメントあり・需要高)。[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)/[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403)(D)も同件の可能性。※2026-12-12: #364 は 2026-11-12 に起票者自身が not planned でクローズ済み → 追跡先は open の #406 のみ。実装提案 PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) が open | markdown-it-github-alerts 等で実装可能 |

### E-3. リンク/パス変換系(4件)

- **[#219](https://github.com/yzane/vscode-markdown-pdf/issues/219)**(canonical)— リンク拡張子の書き換えオプション(`.md`→`.html`/`.pdf`)。[#200](https://github.com/yzane/vscode-markdown-pdf/issues/200)(B-6 で重複クローズ)と [#142](https://github.com/yzane/vscode-markdown-pdf/issues/142) の実質的救済策。現行コードは `<a href>` に一切手を入れていない(`src/extension.ts:207-215` の renderer 差し替えは img のみ)。
- **[#142](https://github.com/yzane/vscode-markdown-pdf/issues/142)** — 相対リンクの絶対 file:// 化は Chromium print-to-PDF の上流バグ(crbug 931511)。拡張側での直接修正は不能で、[#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) が唯一の緩和策候補。
- **[#379](https://github.com/yzane/vscode-markdown-pdf/issues/379)** — 相対リンクへの URL プレフィックス付加オプション(PR 協力の申し出あり)。適用対象(a/img)の設計要検討。
- **[#311](https://github.com/yzane/vscode-markdown-pdf/issues/311)** — include 済みファイルへのリンクを文書内アンカーに変換。ニッチな要望。

### E-4. 画像系(6件)

- **[#272](https://github.com/yzane/vscode-markdown-pdf/issues/272)**(canonical)— include された子文書内の相対画像パスがリベースされない(`src/markdown-it-include.ts` はテキスト展開のみ。画像は親文書基準で解決)。[#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) は B-6 で重複クローズ。
- **[#393](https://github.com/yzane/vscode-markdown-pdf/issues/393)** — 大きい画像がページ境界で分断。既定 CSS への `img { break-inside: avoid }` 追加+FAQ 記載を検討([#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) の空白ページと表裏の関係で、1件にまとめて設計可)。
- **[#390](https://github.com/yzane/vscode-markdown-pdf/issues/390)** — `![](url =WxH)` サイズ記法(markdown-it-imsize)。非標準構文の採否は設計判断。HTML `<img width>` は sanitize 後も有効で回避可。[#303](https://github.com/yzane/vscode-markdown-pdf/issues/303)(imsize 対応)と同件のため統合推奨。
- **[#303](https://github.com/yzane/vscode-markdown-pdf/issues/303)** — markdown-it-imsize 対応([#390](https://github.com/yzane/vscode-markdown-pdf/issues/390) と統合)。
- **[#236](https://github.com/yzane/vscode-markdown-pdf/issues/236)** — HTML 出力の画像 base64 埋め込みオプション。フォントは既に data URI 埋め込み実装があり技術的下地あり。[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(stylesInline)と合わせ「自己完結 HTML」路線で設計可。
- **[#90](https://github.com/yzane/vscode-markdown-pdf/issues/90)** — `/` 始まりパスのワークスペースルート基準解決(VS Code プレビュー互換)。`resolveHref` に類似分岐が既にあり実装容易。

### E-5. 一括出力/CLI/自動化(3件・いずれも canonical)

- **[#99](https://github.com/yzane/vscode-markdown-pdf/issues/99)** — フォルダ/プロジェクト一括エクスポート([#332](https://github.com/yzane/vscode-markdown-pdf/issues/332)/[#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) の集約先)。
- **[#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)** — CLI 対応([#165](https://github.com/yzane/vscode-markdown-pdf/issues/165)/[#253](https://github.com/yzane/vscode-markdown-pdf/issues/253)/[#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) の集約先)。変換パイプラインが vscode API に密結合のため大規模な分離リファクタが必要。
- **[#402](https://github.com/yzane/vscode-markdown-pdf/issues/402)** — コマンドへの URI 引数対応([#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) の集約先)。ハンドラが引数を無視することをコードで確認済み(`src/extension.ts:58-63`)。CLI 化より小規模で実現可能な独立機能。

### E-6. その他の機能要望(15件)

| # | 内容(1行) |
|---|---|
| [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87) | `[TOC]` 記法からの目次自動生成(本文内 TOC 系 canonical)。外部生成 TOC のアンカーは 2.0.0 以降動作 |
| [#112](https://github.com/yzane/vscode-markdown-pdf/issues/112) | VS Code テーマの見た目のままエクスポート(回避 CSS gist がスレッドに既出) |
| [#127](https://github.com/yzane/vscode-markdown-pdf/issues/127) | headerTemplate/footerTemplate の HTML ファイルパス指定 |
| [#137](https://github.com/yzane/vscode-markdown-pdf/issues/137) | 大きいコードブロックの分断防止(既定 CSS への `pre { page-break-inside: avoid }` 検討。[#393](https://github.com/yzane/vscode-markdown-pdf/issues/393) と同系) |
| [#223](https://github.com/yzane/vscode-markdown-pdf/issues/223) | SVG 形式エクスポート(Chromium に SVG 出力機構がなく実現性低=wontfix 候補) |
| [#258](https://github.com/yzane/vscode-markdown-pdf/issues/258) | `:green_circle:` 等の新しめ絵文字(emoji.json/emoji-images データセットが 2015 年頃のまま。一括更新 or twemoji 移行の設計判断。[#135](https://github.com/yzane/vscode-markdown-pdf/issues/135)(E-7)の生絵文字画像化・短縮記法の未収録とも関連) |
| [#317](https://github.com/yzane/vscode-markdown-pdf/issues/317) | ページ単位のマージン設定(Chromium printToPDF の制約) |
| [#328](https://github.com/yzane/vscode-markdown-pdf/issues/328) | 外部 PDF の埋め込み結合(スコープ外寄り) |
| [#334](https://github.com/yzane/vscode-markdown-pdf/issues/334) | markdown-it プラグイン群の VS Code プレビューへの contribute(設計判断) |
| [#381](https://github.com/yzane/vscode-markdown-pdf/issues/381) | 全コンテンツ 1 ページの高さ自動 PDF(コンテンツ高の計測実装が必要) |
| [#388](https://github.com/yzane/vscode-markdown-pdf/issues/388) | front matter からの表紙ページ生成(回避策: 先頭 HTML+`<div class="page"></div>`+ユーザー CSS) |
| [#398](https://github.com/yzane/vscode-markdown-pdf/issues/398) | 出力形式ごとの highlightStyle(設定スキーマ拡張で可能) |
| [#426](https://github.com/yzane/vscode-markdown-pdf/issues/426) | コードブロックの行番号(パッチ提案は 1.x の template 直改造ベースで 2.x には直接適用不可。オプトイン設定として再設計要。[#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) の後継) |
| [#359](https://github.com/yzane/vscode-markdown-pdf/issues/359) | GitHub Discussions の有効化(コード外・オーナー判断) |
| [#440](https://github.com/yzane/vscode-markdown-pdf/issues/440) | Marketplace パブリッシャのドメイン検証(コード外・オーナー任意判断) |

<a id="sec-e7"></a>

### E-7. 棚卸し後の継続報告あり・要調査(3件)— 2026-08-08 追加

[↑ 対応進捗(フェーズ5)に戻る](#phase-5)

> 2026-07-13 の検証時点ではクローズ候補(A-1 / D-1 / B-6)だったが、その後スレッドに**再発・継続の報告**が付いたもの。v2.2.0 の CHANGELOG に該当する修正は無く、コードでの再現裏取りもできていない(= E-1 とは性質が異なる)ため、クローズせず**継続調査**として残す。返信は「解消済み」と断定せず、切り分けに必要な情報を求める形にする。

| # | 継続報告の内容 | 未クローズとする根拠 |
|---|---|---|
| [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) | 2026-07-20 のコメントで、macOS 26.5.2 / VS Code 2.129.1 でも「拡張は active になっているのにコマンドが出ない」「既知の回避策も効かない」と再発報告 | 当初は「VS Code 1.31(2019)で解消」としていたが、この報告はそれを否定する。v2.2.0 CHANGELOG に該当修正なし。`package.json` のコマンドパレット表示は現在も export 系 6 コマンドすべてが `"when": "resourceLangId == markdown"` 条件付き(`extension.markdown-pdf.diagnostics` のみ無条件)で、Markdown 以外にフォーカスがあると出ない構造は残っている |
| [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) | 2026-07-27 のコメントで、「emoji を除くと生成 PDF が >4MB から <700KB(ある文書では 200KB)まで減った」「`:balloon` も動かなかった」と継続報告 | 当初は D-1(新しい PDF backend のフォントサブセットで解消見込み)としていたが、この報告はそれを否定する。v2.2.0 CHANGELOG に emoji / フォントサブセット関連の修正なし。なお報告中の `:balloon` は短縮記法として不正で、正しくは前後をコロンで挟む `:balloon:`(※2026-12-12 訂正: `balloon` は同梱データに存在するため「データセット未収録」の可能性は無い。記法ミスか `markdown-pdf.emoji` 無効かを返信で確認する) |
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | 2026-09-21 のコメントで、「`.md` ファイルでも発生し続ける」と継続報告(一時 HTML 書き込みの await と `os.tmpdir()` 利用の提案付き)。※2026-12-13 に B-6 から移動 | 当初は [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408)(拡張子の誤置換バグ)への重複クローズ予定だったが、通常の `.md` ファイルでの失敗は #408 では説明できない。master の `exportHtml` は一時 HTML を await なしの `fs.writeFile` で書いてから `page.goto` しており(`src/extension.ts:475-482`)、これが別原因の可能性がある(未検証)。なお旧文面の「このスレッドで根本原因確認済み(拡張子なし)」は不正確で、拡張子なしを報告したのは報告者本人ではなく第三者(2022-08-12)。報告者のパス(`…/Requirements.pdf/TechRphRequirements_tmp.html`)は別変種か同名フォルダの可能性があり断定できない |

> **2026-12-12 再検証:** 両 issue とも上記コメント(#113: 2026-07-20、#135: 2026-07-27)以降の新規コメントなし・open のまま。修正点: (1) [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) — コメント主は VS Code を「v2.129.1」と書いており(2.x は存在せず誤記と思われる)拡張の版数も未記載のため、VS Code の正確な版数も尋ねる。また旧文面は「プレビューの webview にフォーカスがあるとコマンドが隠れる」と断定していたが、現行 VS Code では逆に「一覧には出るが `No active Editor!` で失敗する」という報告([#456](https://github.com/yzane/vscode-markdown-pdf/issues/456)、修正 PR [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) open)があるため、断定を外して #456 を案内。なお `when` 条件付きは「export 5種+settings」の6コマンドで、返信文面への影響はなし。(2) [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) — 旧文面は「`:balloon:` が描画されなければ同梱絵文字データセットの不足(#258)」としていたが、`balloon` は同梱データに存在する(master `data/emoji.json:155`、`emoji-images/pngs/balloon.png`)。上の表の「絵文字データセット未収録の可能性」も誤りで、可能性は記法ミス(閉じコロン欠落)か `markdown-pdf.emoji` 無効のいずれか。最終段落を差し替えた。

#### [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) 返信案(クローズしない)

````markdown
Thanks for the update — reopening this line of investigation rather than treating the old VS Code 1.31 fix as the end of the story, since you're seeing it on a current build.

To narrow this down, could you share:

1. The exact **Markdown PDF extension version** (Extensions view → Markdown PDF → the version next to the name) and the exact **VS Code version** (Code → About Visual Studio Code).
2. Whether the **active editor is a Markdown file** when you open the Command Palette. The export commands (`Markdown PDF: Export (pdf)` etc.) are contributed with `"when": "resourceLangId == markdown"`, so they are intentionally hidden unless a Markdown document has focus — a `.txt`/`.mdx`/untitled file, a diff view, or a Settings tab focused instead will hide them. (If the Markdown *preview* tab has focus, the commands may be listed but fail with "No active Editor!" — that is a separate issue, #456.) If the file is Markdown but the language mode shows something else, please tell us what the status-bar language indicator says.
3. On **v2.2.0 or later**, the output of `Markdown PDF: Output Diagnostics` from the Command Palette. That command is contributed **without** a `when` clause, so it is visible even when the export commands are filtered out — if you can run it but not the export commands, that itself confirms the language-mode filter is what's hiding them.
4. Whether the commands appear in the **editor context menu** (right-click inside a Markdown editor), which uses the same condition.
5. Any errors in **Help → Toggle Developer Tools → Console** and in the "Markdown PDF" output channel.

With that we can tell whether this is the `resourceLangId` filter behaving as designed in your setup, or an actual activation/registration failure.
````

和訳(確認用): 「ご報告ありがとうございます。現行ビルドで発生しているとのことなので、古い VS Code 1.31 の修正で決着したものとは扱わず、調査を再開します。切り分けのため、以下を教えてください。(1) Markdown PDF 拡張の正確なバージョン(拡張ビューの Markdown PDF に表示される版数)と、VS Code の正確なバージョン(Code → Visual Studio Code について)。(2) コマンドパレットを開いたとき、**アクティブなエディタが Markdown ファイルかどうか**。エクスポート系コマンド(`Markdown PDF: Export (pdf)` 等)は `"when": "resourceLangId == markdown"` 条件付きで登録されているため、Markdown 文書にフォーカスが無い場合(`.txt`/`.mdx`/未保存ファイル、差分ビュー、設定タブなど)は意図的に非表示になります。(Markdown の*プレビュー*タブにフォーカスがある場合は、コマンドは表示されても「No active Editor!」で失敗することがあります — これは別件 #456 です。)ファイルは Markdown なのに言語モードが別になっている場合は、ステータスバーの言語表示を教えてください。(3) **v2.2.0 以降**であれば、コマンドパレットからの `Markdown PDF: Output Diagnostics` の出力。このコマンドは `when` 条件なしで登録されているため、エクスポート系が絞り込まれていても表示されます。これが実行できてエクスポート系だけ出ないのであれば、言語モードのフィルタが原因だと確定できます。(4) Markdown エディタ上での**右クリックのコンテキストメニュー**にコマンドが出るかどうか(同じ条件を使っています)。(5) **ヘルプ → 開発者ツールの切り替え → コンソール**および「Markdown PDF」出力チャンネルのエラー。これらが分かれば、設定どおりの `resourceLangId` フィルタなのか、実際の activate/登録の失敗なのかを判別できます。」

#### [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) 返信案(クローズしない)

````markdown
Thanks for the follow-up — a 4MB+ → <700KB (200KB in one document) difference purely from removing emoji is a concrete signal, so we'll keep this open and investigate rather than assume the newer browser stack fixed it.

A few things that would help:

1. Your **Markdown PDF extension version** and **OS / OS version** (emoji glyphs come from an OS-provided color font, so the embedded font differs per platform).
2. A **minimal reproduction** — the smallest .md that still shows the size jump, plus the two resulting PDF sizes (with and without emoji).
3. Whether the emoji in question are **raw Unicode emoji** (🎈 typed directly) or **`:shortcode:` form**. The two take different paths: shortcodes are substituted with small PNG images, while raw Unicode emoji are rendered by the browser using the system color-emoji font, which is what can get embedded into the PDF.
4. On **v2.2.0 or later**, the output of `Markdown PDF: Output Diagnostics` from the Command Palette (it reports the Chromium build actually used and where it came from).

On `:balloon` — note that shortcodes need a **closing colon** as well: `:balloon:`. That shortcode is part of the bundled emoji set, so with both colons it should render (as a small embedded PNG that does not inflate the PDF) as long as `markdown-pdf.emoji` is enabled, which is the default. Could you confirm whether `:balloon:` renders for you? If it doesn't, please tell us your `markdown-pdf.emoji` setting and whether the document's front matter sets `emoji: false`.
````

和訳(確認用): 「追加のご報告ありがとうございます。絵文字を外すだけで 4MB 超 → 700KB 未満(ある文書では 200KB)という差は具体的な手がかりなので、新しいブラウザスタックで直ったとは決めつけず、open のまま調査します。以下をいただけると助かります。(1) **Markdown PDF 拡張のバージョン**と **OS / OS バージョン**(絵文字の字形は OS 提供のカラーフォント由来のため、埋め込まれるフォントはプラットフォームごとに異なります)。(2) **最小再現** — サイズ増加が再現する最小の .md と、絵文字あり/なしそれぞれの PDF サイズ。(3) 対象の絵文字が **生の Unicode 絵文字**(🎈 を直接入力)なのか **`:shortcode:` 形式**なのか。両者は経路が異なり、shortcode は小さな PNG 画像に置換されるのに対し、生の Unicode 絵文字はブラウザがシステムのカラー絵文字フォントで描画するため、そのフォントが PDF に埋め込まれ得ます。(4) **v2.2.0 以降**であれば、コマンドパレットからの `Markdown PDF: Output Diagnostics` の出力(実際に使用された Chromium のビルドと入手元が分かります)。なお `:balloon` について — 短縮記法は**閉じるコロンも必要**で、正しくは `:balloon:` です。この短縮記法は同梱の絵文字セットに含まれているため、両側にコロンを付ければ、`markdown-pdf.emoji` が有効(既定)である限り描画されるはずです(小さな埋め込み PNG になり、PDF サイズは膨らみません)。`:balloon:` が描画されるかご確認いただけますか? 描画されない場合は、`markdown-pdf.emoji` の設定値と、文書の front matter に `emoji: false` が無いかを教えてください。」

#### [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) 返信案(クローズしない)

````markdown
Thanks for the reports. Two of the cases in this thread (a source file saved without the `.md` extension, and the temp path that starts with `.pdf` followed by the full path) match a bug in how the output / temporary file path is derived from the source file name. It is still present in v2.2.0 and is tracked in #408. Workaround for that case: make sure the file has a `.md` extension and that no folder name in its path contains the same extension string (e.g. a folder named `something.md`).

@AdamBridges — a failure with a regular `.md` file may be a different problem. Could you share the extension version, the full error message, the file path, and the output of the `Markdown PDF: Output Diagnostics` command here? Thanks for the suggestions about the temporary file handling; we'll look into them.

I'm keeping this issue open for now until we know whether the failure with a regular `.md` file is the same problem or a separate one.
````

和訳(確認用): 「ご報告ありがとうございます。このスレッドの報告のうち2件(`.md` 拡張子なしで保存されたファイル、および `.pdf` の後にフルパスが続く一時ファイルパス)は、出力/一時ファイルのパスを元ファイル名から導出する処理のバグと一致します。v2.2.0 でも残っており、#408 で追跡しています。この場合の回避策: ファイルに `.md` 拡張子を付け、パス中のフォルダ名に同じ拡張子文字列(例: `something.md` というフォルダ)が含まれないようにしてください。@AdamBridges — 通常の `.md` ファイルで失敗する場合は別の問題の可能性があります。拡張機能のバージョン、エラーメッセージ全文、ファイルパス、`Markdown PDF: Output Diagnostics` コマンドの出力をここに共有いただけますか。一時ファイルの扱いに関するご提案ありがとうございます。こちらで検討します。通常の `.md` ファイルでの失敗が同じ問題か別の問題かが分かるまで、本件はいったん open のままにします。」

> 応答が無いまま長期間経過した場合、または別原因が #408 の修正で併せて解消した場合は、あらためて #408 への重複としてクローズする。

### 重複統合マップ(Wave 2 全体)

- 出力パス破壊: **[#408](https://github.com/yzane/vscode-markdown-pdf/issues/408)**(アンカー)(関連: [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) — 当初は重複クローズ予定だったが、`.md` ファイルでも発生との継続報告があり E-7 で継続調査)
- 空テンプレート: **[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405)**(アンカー)← [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385)(関連: [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331))
- front matter 変数: **[#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)**(アンカー)← [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396)(関連: per-file 設定 [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147)/[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) → [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) を canonical 推奨)。※2026-12-13: [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) は [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) への重複統合として B-6 でクローズ、[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) は C で open 維持
- title 改善: **[#209](https://github.com/yzane/vscode-markdown-pdf/issues/209)**(アンカー)← [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158)(関連: [#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) [#261](https://github.com/yzane/vscode-markdown-pdf/issues/261))
- PDF しおり: **[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)**(アンカー)← [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70)(実装は [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) と同件)
- リンク拡張子変換: **[#219](https://github.com/yzane/vscode-markdown-pdf/issues/219)**(アンカー)← [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200)(関連: [#142](https://github.com/yzane/vscode-markdown-pdf/issues/142))
- include 画像パス: **[#272](https://github.com/yzane/vscode-markdown-pdf/issues/272)**(アンカー)← [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220)
- 一括エクスポート: **[#99](https://github.com/yzane/vscode-markdown-pdf/issues/99)**(アンカー)← [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332)(重複クローズ)/ [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368)(C 判定: include による部分解消を説明したうえで #99 へ統合クローズ。C 節参照)
- CLI: **[#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)**(アンカー)← [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304)
- タスク/引数: **[#402](https://github.com/yzane/vscode-markdown-pdf/issues/402)**(アンカー)← [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143)
- GitHub アラート記法: **[#406](https://github.com/yzane/vscode-markdown-pdf/issues/406)**(アンカー。[#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) は 2026-11-12 に起票者が not planned でクローズ済み。実装提案 PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) open。[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)/[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) も同件の可能性 → D-2 でソフトクローズ)
- 画像サイズ記法: **[#390](https://github.com/yzane/vscode-markdown-pdf/issues/390)** ⇔ [#303](https://github.com/yzane/vscode-markdown-pdf/issues/303)(統合推奨)
- 脚注: **[#229](https://github.com/yzane/vscode-markdown-pdf/issues/229)**(アンカー)← [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) の脚注分
- 旧 Chromium ハング通知: **[#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)** ⇔ [#293](https://github.com/yzane/vscode-markdown-pdf/issues/293)(どちらも B-8 でクローズ — v2.2.0 の直接修正)
- KaTeX 数式: [#354](https://github.com/yzane/vscode-markdown-pdf/issues/354) は Wave 1 の数式クラスタ(B-1)と同根(2.1.0 で解消)

<a id="sec-readme"></a>

### README 追記候補(2026-12-13 見直し)

> [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59)/[#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) で採った方針(回避策があるものは README に記載し、返信からリンクして、README が GitHub 上で参照可能になってからクローズ)を、未処理の全項目(B-4〜B-9・C・D・E-7)に当てはめて見直した結果。**採否は未決定**。採用する項目が決まったら、README.md / README.ja.md への追記、該当 issue の返信案の「README リンク付き専用返信」への差し替え、進捗表への【クローズ前に対応要】の付与を行う。
>
> 注意: 本ブランチ(`feature/issue-triage-wave2`)の README は v2.2.0 リリース前に分岐したもので、develop の README(2.2.0 の What's New、「How do I troubleshoot a failed export?」FAQ などを含む)より古い。下表の「README の現状」は **develop の README** を基準に確認した。README の編集は develop へのマージ時に両方の変更が合流する前提で行うこと。

#### R-A. README の現状が誤っている/誤解を招く(優先度: 高)

| ID | 内容 | README(develop)の現状 | 関係する issue |
|---|---|---|---|
| R1 | ヘッダだけ/フッタだけを隠す方法。空文字 `""` では Chrome 既定のヘッダ(日時・タイトル)が出てしまう。現時点で効くのは `"<div></div>"`(Chrome 158 で確認済み) | `markdown-pdf.displayHeaderFooter` の説明が「To hide the header: `"markdown-pdf.headerTemplate": ""`」と案内しており**誤り**。[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) の修正までは `"<div></div>"` を案内すべき | [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123)([#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) は E-1) |
| R2 | front matter で文書ごとに上書きできるキーの一覧(`breaks` / `emoji` / `plantumlOpenMarker` / `plantumlCloseMarker` / `math.enabled` / `math.katex.macros` の6つのみ)。PDF レイアウト系は未対応 | 一覧が無い。さらに FAQ「Why is my front matter no longer parsed?」の例が `"markdown-pdf": displayHeaderFooter: true` で、**効かない設定が効くように読める** | [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) |
| R3 | `markdown-pdf.styles` の相対パスの基準。既定(`stylesRelativePathFile: false`)は**ワークスペースフォルダ基準**(フォルダ未オープン時のみ Markdown ファイル基準)。`~` と絶対パスは可、`file://` で包まない、Windows は `\\` でエスケープ | `stylesRelativePathFile` の説明は「true ならファイル基準」とあるだけで、既定の基準が書かれていない(1.4.2 以降も「効かない」報告が続く原因と推定) | [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126) [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133) [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) |
| R4 | 改ページは `<div class="page"></div>`(閉じタグあり)を推奨形として統一。`<div class="page"/>` は PDF では v2.0.1 以降動くが、HTML エクスポートでは正規化されず後続を巻き込む | 冒頭・Features・FAQ など4箇所に `<div class="page"/>` が残る | [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248) [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) |

#### R-B. 回避策があり、繰り返し質問されている(優先度: 中)

| ID | 追記先の案 | 内容 | 関係する issue |
|---|---|---|---|
| R5 | 既存 FAQ「Styles and images in PDF headers and footers」を拡張 | (a) 絶対 URL のリンクは有効、文書内アンカー(`href="#..."`)は不可。(b) レイアウトは外側の div に `display:flex; width:100%` が確実。(c) 画像の下線は `text-decoration` ではなく外側 div の `border-bottom`。(d) 1ページ目だけヘッダ/フッタなしは不可(`@page :first` は現行 Chrome で効かない)。なお画像(base64)は追記済みのため、[#140](https://github.com/yzane/vscode-markdown-pdf/issues/140)/[#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) は [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) と同じ README リンク付き返信にできる | [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361) [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) |
| R6 | 既存 FAQ「Page Break」を拡張 | (a) コードブロックや表の分断を避ける `pre, table { page-break-inside: avoid; }`。(b) 図・画像はページ間で分割されず、残りに収まらないと次ページへ送られて空白が残る。`max-height` でページ高以内に収める(※`.mermaid svg { max-height }` は実際の mermaid 出力では未確認 — 追記前に確認) | [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430)(E: [#393](https://github.com/yzane/vscode-markdown-pdf/issues/393) [#137](https://github.com/yzane/vscode-markdown-pdf/issues/137)) |
| R7 | 新規 FAQ「How do I customize the look of the output?」(CSS レシピ集) | 前提: 拡張フォルダ内の CSS は更新で上書きされるので編集せず、`markdown-pdf.styles` に自分の CSS を指定する(組み込みスタイルの後に読まれる)。レシピ: コードのフォント/サイズ(インラインコードは `:not(pre):not(.hljs) > code` セレクタが必要)、インラインコードの色、用紙全体の背景色 `@page { background-color }`、全ページの枠線 `@page { border }`、見出しの行間、表の縦罫線(GitHub 風)、`kbd`、チェックボックス(`accent-color` / `appearance: none`)、透かし(fixed 配置+コンテナ)、2段組(`column-count`)、`github-markdown.css` を使う場合の `::: markdown-body` ラッパー | [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234) [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102) [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103) [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300) [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297) [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377) [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129) [#274](https://github.com/yzane/vscode-markdown-pdf/issues/274) [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256) [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159) [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132)(範囲外: [#471](https://github.com/yzane/vscode-markdown-pdf/issues/471)) |
| R8 | Usage または新規 FAQ | (a) `.md` 以外のファイルは言語モードを Markdown にすれば変換できる(`files.associations`)。(b) エクスポート系コマンドは Markdown エディタにフォーカスがあるときだけコマンドパレットに出る。(c) 複数の Markdown を1つの PDF にするには include を列挙した親文書をエクスポートする。(d) 変換にはローカルに保存されたファイルが必要(仮想ワークスペース・未保存の新規文書は不可)。保存済みファイルの未保存の変更は反映される | [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98) [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96) [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438) |
| R9 | FAQ「Why is my raw HTML being escaped or removed?」に追記、または新規 FAQ | (a) 地の文でタグ名(`<title>` `<html>` 等)に触れるときはバッククォートで囲む。(b) 生 HTML ブロック内の Markdown は空行で区切らないと解釈されない。(c) Markdown 記法の `file:` リンクは markdown-it の仕様でリンク化されない。生 HTML の `<a href="file:///...">` なら PDF のリンク注釈になる(実機確認済み) | [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297)(処理済み: [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417) [#353](https://github.com/yzane/vscode-markdown-pdf/issues/353)) |
| R10 | Features の Mermaid 節 / `markdown-pdf.mermaidServer` | 既定 URL はバージョン指定なしで常に最新の mermaid を読み込む(2026-12 時点で 12 系)。出力を固定したい場合はバージョン付き URL(例: `https://unpkg.com/mermaid@11/dist/mermaid.min.js`)を指定する。対応する図は Mermaid と PlantUML のみ(flowchart.js の ` ```flow ` は非対応) | [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289) [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273) |

#### R-C. 載せてもよいが優先度は低い(環境・ビューア依存の注意)

| ID | 内容 | 関係する issue |
|---|---|---|
| R11 | プロキシ配下: `http.proxy` の設定(記載済み)に加え、`NODE_EXTRA_CA_CERTS` は VS Code を起動する環境側で設定する必要があること、`markdown-pdf.chromium.autoDownload: false` +システムのブラウザという回避策 | [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441) |
| R12 | フォント: Linux で CJK が豆腐になる場合は CJK フォントを導入。macOS のプレビュー/Pages でコピーが逆順になる場合は非可変フォントを指定 | [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316) [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) [#299](https://github.com/yzane/vscode-markdown-pdf/issues/299) [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) |
| R13 | PDF のリンクや注釈が効くかはビューア依存(Kindle アプリ、旧 Adobe Reader) | [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152) [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) |
| R14 | Known Issues の「オンライン CSS は PDF で問題が起きる([#67](https://github.com/yzane/vscode-markdown-pdf/issues/67))」が現行でも事実か要確認(https の CSS が読み込まれること自体は確認済み。PDF 出力での適用は未確認) | [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132) |

#### README への追記が不要と判断したもの

- 旧 Chromium/旧パイプライン起因で既に解消したもの(D の大半、B-8、B-9 の解消自体)、重複統合(B-6)、スコープ外([#439](https://github.com/yzane/vscode-markdown-pdf/issues/439) [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344) [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116))。
- README に既に十分な記載があるもの: 出力形式と `markdown-pdf.type`([#130](https://github.com/yzane/vscode-markdown-pdf/issues/130) [#201](https://github.com/yzane/vscode-markdown-pdf/issues/201))、`outputDirectory`([#309](https://github.com/yzane/vscode-markdown-pdf/issues/309))、`clip.*` は png/jpeg 専用([#278](https://github.com/yzane/vscode-markdown-pdf/issues/278))、日付プレースホルダ([#210](https://github.com/yzane/vscode-markdown-pdf/issues/210))、`<img width height>`([#24](https://github.com/yzane/vscode-markdown-pdf/issues/24))、絶対パスの例([#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) は R3 の注意のみ)。
- 情報共有スレッド([#146](https://github.com/yzane/vscode-markdown-pdf/issues/146))。

### ドキュメント課題(本棚卸しで判明した README 修正候補)

> ※2026-12-13: 下の4項目は上の「README 追記候補」に取り込み済み(1 → R1、2 → 追記済みの FAQ と R5、3 → R4。4 は README ではなくテンプレートの課題として残す)。

1. 「headerTemplate を空にすればヘッダを隠せる」記述の誤り(→ [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) 修正とセット)
2. ヘッダ/フッタ内の画像は base64 data URI のみ可、外部 URL/ファイル不可の FAQ 追記([#59](https://github.com/yzane/vscode-markdown-pdf/issues/59)/[#140](https://github.com/yzane/vscode-markdown-pdf/issues/140)/[#191](https://github.com/yzane/vscode-markdown-pdf/issues/191))
3. `<div class="page"/>` 表記を `<div class="page"></div>` に統一([#248](https://github.com/yzane/vscode-markdown-pdf/issues/248))
4. `template/template.html` の `<html>` に `lang` 属性が無い(CJK フォントフォールバック再発予防。[#299](https://github.com/yzane/vscode-markdown-pdf/issues/299)/[#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) 関連)

---
## 付録: 各 issue の依頼内容(日本語要約)

> 各 issue の報告/要望の中身を1行で要約(出典: 各 issue 本文+コメントの検証結果)。判定・返信文は上の A〜E を参照。

### A. 今すぐクローズ(A-1: 完全解消 7件 / A-2: stale 17件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#12](https://github.com/yzane/vscode-markdown-pdf/issues/12) | チェックボックスの前に書いた文字が消える(旧プラグインのバグ・作者本人起票)。 |
| [#69](https://github.com/yzane/vscode-markdown-pdf/issues/69) | アンダースコア入り見出しで TOC リンクが壊れる。 |
| [#149](https://github.com/yzane/vscode-markdown-pdf/issues/149) | executablePath 指定の Chrome 71 で「Protocol error (IO.read)」により失敗。 |
| [#164](https://github.com/yzane/vscode-markdown-pdf/issues/164) | 生成 HTML に mermaid の JS が丸ごと埋め込まれ 1MB 級になる。 |
| [#211](https://github.com/yzane/vscode-markdown-pdf/issues/211) | VSCodium(Open VSX)で拡張が入手できない。 |
| [#218](https://github.com/yzane/vscode-markdown-pdf/issues/218) | インラインコード内の `[x]` がチェックボックスに誤変換される。 |
| [#387](https://github.com/yzane/vscode-markdown-pdf/issues/387) | アンダースコア入り見出しの id から `_` が消えアンカーが機能しない。 |
| [#28](https://github.com/yzane/vscode-markdown-pdf/issues/28) | markdown-pdf を入れると VSCodeVim が動かなくなる(2017)。 |
| [#101](https://github.com/yzane/vscode-markdown-pdf/issues/101) | フッタを変えたい(本文なし・タイトルのみ)。 |
| [#105](https://github.com/yzane/vscode-markdown-pdf/issues/105) | Chrome dev 版指定でエクスポート失敗(スクリーンショットのみ)。 |
| [#114](https://github.com/yzane/vscode-markdown-pdf/issues/114) | PDF が一切スタイルされずに出力される。 |
| [#118](https://github.com/yzane/vscode-markdown-pdf/issues/118) | 拡張が extension host の高 CPU 負荷を起こす(v1.2.0)。 |
| [#202](https://github.com/yzane/vscode-markdown-pdf/issues/202) | Remote SSH 接続時のみ「File name does not get!」で変換不可。 |
| [#206](https://github.com/yzane/vscode-markdown-pdf/issues/206) | 変換時に「The "file" argument must be of type string」エラー。 |
| [#216](https://github.com/yzane/vscode-markdown-pdf/issues/216) | ローカル css 指定で「Scheme contains illegal characters」エラー。 |
| [#243](https://github.com/yzane/vscode-markdown-pdf/issues/243) | 「Unresponsive」表示のパフォーマンス問題(本文貼り忘れで内容不明)。 |
| [#270](https://github.com/yzane/vscode-markdown-pdf/issues/270) | コードブロックの行が折り返されない(本文空)。 |
| [#284](https://github.com/yzane/vscode-markdown-pdf/issues/284) | エラー画像のみの変換失敗報告。 |
| [#307](https://github.com/yzane/vscode-markdown-pdf/issues/307) | PDF 出力がバイナリの生テキストに見える(テキストエディタで開いただけ)。 |
| [#321](https://github.com/yzane/vscode-markdown-pdf/issues/321) | カーソルが無効化される(bisect で本拡張と判断・詳細なし)。 |
| [#330](https://github.com/yzane/vscode-markdown-pdf/issues/330) | exportPdf() で TypeError: Cannot read property 'protocol'。 |
| [#350](https://github.com/yzane/vscode-markdown-pdf/issues/350) | エクスポートで CPU 高負荷(ファン高速回転)・何も出力されない。 |
| [#375](https://github.com/yzane/vscode-markdown-pdf/issues/375) | 本拡張が原因で他拡張が動かなくなりクラッシュする(詳細なし)。 |
| [#435](https://github.com/yzane/vscode-markdown-pdf/issues/435) | 不明なエラーで変換失敗(画像1枚のみ・needs-info 無応答)。 |

### B. 返信付きクローズ(98件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24) | 変換結果の画像サイズを変えたい(HTML width 指定時に PDF でぼやける)。 |
| [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) | PDF 内のチェックボックスを CSS でスタイルできない。 |
| [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) | ヘッダ/フッタに画像(外部 URL)が出力されない。 |
| [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) | 生成 PDF に目次(ナビゲーション)がない。 |
| [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) | スタイルシートの CSS がヘッダ/フッタに適用されない。 |
| [#81](https://github.com/yzane/vscode-markdown-pdf/issues/81) | 外部 URL 画像入り md で PDF 生成がハングする。 |
| [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) | front matter から拡張の設定(headerTemplate, format 等)を読み取ってほしい。 |
| [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) | 「File name does not get!」警告だけ出てエクスポート失敗。 |
| [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) | `file://` スキームのリンクが生成されない(markdown-it が `file:` リンクを拒否する仕様。他スキームは正常)。 |
| [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96) | 複数 md から1つの PDF を生成できるか(質問)。 |
| [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98) | .md 以外(.txt 等)のファイルタイプで使いたい。 |
| [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102) | markdown-pdf.styles の CSS でコードの font-size を上書きできない。 |
| [#106](https://github.com/yzane/vscode-markdown-pdf/issues/106) | 6-7MB の jpg を10枚以上含むと PDF 生成が終わらない。 |
| [#107](https://github.com/yzane/vscode-markdown-pdf/issues/107) | 中国環境で Chromium DL 失敗→変換無反応+数式対応の質問。 |
| [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116) | git の author/commit をヘッダ/フッタ変数に追加してほしい。 |
| [#117](https://github.com/yzane/vscode-markdown-pdf/issues/117) | macOS でチェック済みボックスのチェックが PDF/PNG/JPG で消える。 |
| [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126) | md と同フォルダの css を相対指定すると参照されない。 |
| [#130](https://github.com/yzane/vscode-markdown-pdf/issues/130) | コマンドパレットから直接 PDF 出力したい。 |
| [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132) | オンライン(https)CSS を指定してもスタイルが反映されない。 |
| [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133) | `~/` 指定で BAD uri、`file:///` 指定だと二重 URL になる。 |
| [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) | 相対パス指定で「BAD uri lacks scheme」となり styles が効かない。 |
| [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) | headerTemplate で小さい画像が使えない。 |
| [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) | VS Code タスクから PDF エクスポートを実行したい。 |
| [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) | コードブロックに行番号を付ける手順の共有(Tips 投稿)。 |
| [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) | YAML/TOML front matter への対応予定は?(質問) |
| [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152) | Kindle アプリで開くと PDF のリンクがクリックできない。 |
| [#154](https://github.com/yzane/vscode-markdown-pdf/issues/154) | PDF エクスポートで「Protocol error (IO.read)」。 |
| [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) | ヘッダの title からファイル拡張子を除きたい。 |
| [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159) | 2段組レイアウトの Markdown を PDF でも段組のまま出力したい。 |
| [#161](https://github.com/yzane/vscode-markdown-pdf/issues/161) | PDF のみ「Protocol error (IO.read)」で失敗(png/html は成功)。 |
| [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) | コマンドラインからの変換対応(質問)。 |
| [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) | headerTemplate に `<a href>` を入れてもリンクにならない。 |
| [#180](https://github.com/yzane/vscode-markdown-pdf/issues/180) | Linux(Ubuntu 系)で PDF 生成に失敗する([#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) の重複)。 |
| [#182](https://github.com/yzane/vscode-markdown-pdf/issues/182) | 中国語見出しへの TOC リンクが PDF で飛ばない。 |
| [#185](https://github.com/yzane/vscode-markdown-pdf/issues/185) | HTML は生成されるが PDF が生成されない(v1.4.3)。 |
| [#189](https://github.com/yzane/vscode-markdown-pdf/issues/189) | puppeteer の 30 秒ナビゲーションタイムアウトで失敗。 |
| [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) | http:// の画像をヘッダに入れたい。 |
| [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) | front matter の title がヘッダに反映されない。 |
| [#194](https://github.com/yzane/vscode-markdown-pdf/issues/194) | PDF のテキスト選択位置が表示と大きくずれる。 |
| [#196](https://github.com/yzane/vscode-markdown-pdf/issues/196) | コード内の `RULE:[...](...)` が include と誤解釈され ENOENT になる。 |
| [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200) | HTML 出力時に .md 相対リンクを .html に変換してほしい。 |
| [#201](https://github.com/yzane/vscode-markdown-pdf/issues/201) | convertOnSave 時のエクスポート形式を選びたい。 |
| [#203](https://github.com/yzane/vscode-markdown-pdf/issues/203) | `_` や `.` を含むアンカーリンクが PDF/HTML で飛ばない。 |
| [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) | 凝った CSS のヘッダが HTML では効くのに PDF では効かない。 |
| [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) | ヘッダの日付を YYYY-MM-DD 形式にしたい。 |
| [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) | include 結合した子文書内の相対画像パスが壊れる([#272](https://github.com/yzane/vscode-markdown-pdf/issues/272) と同根)。 |
| [#222](https://github.com/yzane/vscode-markdown-pdf/issues/222) | リスト/引用が PDF 変換後にアクセシビリティチェックで落ちる。 |
| [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234) | 生成 PDF のコードのフォント/サイズを変えられない。 |
| [#239](https://github.com/yzane/vscode-markdown-pdf/issues/239) | タグ付き(アクセシブル)PDF を生成してほしい。 |
| [#240](https://github.com/yzane/vscode-markdown-pdf/issues/240) | `@media print` の color 指定でシンタックスハイライトが消える。 |
| [#249](https://github.com/yzane/vscode-markdown-pdf/issues/249) | v1.2.1 以降 PDF 出力時エラー(puppeteer-core 2.1.1 起因と切り分け済み)。 |
| [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) | CI パイプライン用の CLI / Docker イメージが欲しい。 |
| [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256) | 全ページへの透かし/背景画像の追加方法を知りたい。 |
| [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) | Markdown 上の単一改行が PDF で反映されない。 |
| [#262](https://github.com/yzane/vscode-markdown-pdf/issues/262) | pageNumber がヘッダでは効くのにフッタで効かない。 |
| [#271](https://github.com/yzane/vscode-markdown-pdf/issues/271) | macOS で PDF の文字が逆順(鏡文字状)に出力される。 |
| [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273) | ` ```flow `(flowchart.js 記法)が描画されない。 |
| [#278](https://github.com/yzane/vscode-markdown-pdf/issues/278) | clip.height 等の設定が何のためのものか知りたい(質問)。 |
| [#281](https://github.com/yzane/vscode-markdown-pdf/issues/281) | ` ```jsonc ` コードブロックをハイライトしてほしい。 |
| [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289) | mermaid のテキスト付きノード(`a[Driver] --> Car`)が Syntax error になる。 |
| [#291](https://github.com/yzane/vscode-markdown-pdf/issues/291) | 「Only Chrome at revision r722234 is guaranteed to work」で変換不可。 |
| [#292](https://github.com/yzane/vscode-markdown-pdf/issues/292) | JPEG の EXIF 回転メタデータが PDF 出力で無視される。 |
| [#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) | 「Exporting (pdf)...」通知が消えない([#374](https://github.com/yzane/vscode-markdown-pdf/issues/374) と同根)。 |
| [#296](https://github.com/yzane/vscode-markdown-pdf/issues/296) | PDF 出力時に TOC の一部リンクだけ飛ばない。 |
| [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297) | ページ全体に枠線を付ける方法を知りたい(質問)。 |
| [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300) | PDF 全体の背景色を CSS で変えたい(質問)。 |
| [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) | エクスポートコマンドをコマンドラインから呼びたい(質問)。 |
| [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309) | convertOnSave の出力先ディレクトリを指定したい(質問)。 |
| [#310](https://github.com/yzane/vscode-markdown-pdf/issues/310) | テーブルセル内コードスパンの `\|` エスケープが `\` ごと出力される。 |
| [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316) | Linux で変換した PDF が「文字化け」して見える(実体は PDF バイナリの直接表示)。 |
| [#323](https://github.com/yzane/vscode-markdown-pdf/issues/323) | Markdown テーブルが PDF でテーブルとして描画されない。 |
| [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) | PDF からコピーしたテキストが逆順になる([#100](https://github.com/yzane/vscode-markdown-pdf/issues/100) の重複)。 |
| [#326](https://github.com/yzane/vscode-markdown-pdf/issues/326) | docsify 互換の ` ```plantuml ` フェンスを PlantUML として描画してほしい。 |
| [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) | ヘッダの日付とファイル名を PDF から除外したい。 |
| [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332) | 全 md 一括エクスポートできる fork を作った(紹介)。 |
| [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) | PDF のセキュリティ設定の方法を知りたい — 注釈(コメント)が無効になっている(実体はビューア側の制限。PDF 自体は "No Security")。 |
| [#336](https://github.com/yzane/vscode-markdown-pdf/issues/336) | macOS(Apple Silicon)で spawn Unknown system error -86。 |
| [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344) | 印刷アイコンから印刷しても出力されない(他拡張の機能)。 |
| [#347](https://github.com/yzane/vscode-markdown-pdf/issues/347) | markdown-pdf.styles の `p:has(img)` が PDF に効かない。 |
| [#349](https://github.com/yzane/vscode-markdown-pdf/issues/349) | ページ番号が「/」だけになり表示されない。 |
| [#353](https://github.com/yzane/vscode-markdown-pdf/issues/353) | `<div>` 内の Markdown が PDF 出力時だけ構造が崩れる。 |
| [#354](https://github.com/yzane/vscode-markdown-pdf/issues/354) | HTML エクスポートの KaTeX CDN integrity 切れで数式が描画されない。 |
| [#356](https://github.com/yzane/vscode-markdown-pdf/issues/356) | フッタのページ番号が「/」だけになる(Linux)。 |
| [#357](https://github.com/yzane/vscode-markdown-pdf/issues/357) | Markdown 内 `<style>` の `:is()` ルールが PDF に効かない。 |
| [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361) | ヘッダ画像の下に下線を引きたい(質問)。 |
| [#362](https://github.com/yzane/vscode-markdown-pdf/issues/362) | text-underline-offset が効かない。 |
| [#363](https://github.com/yzane/vscode-markdown-pdf/issues/363) | 生成 PDF でテキスト選択・検索が効かない(macOS)。 |
| [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374) | 「Exporting (pdf)...」通知が消えず一時 HTML が残る。 |
| [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377) | 見出しの line-height を調整したい。 |
| [#383](https://github.com/yzane/vscode-markdown-pdf/issues/383) | 変換時エラー(実体は Apple Silicon×intel Chromium。[#336](https://github.com/yzane/vscode-markdown-pdf/issues/336) の対処で解決報告)。 |
| [#384](https://github.com/yzane/vscode-markdown-pdf/issues/384) | Export PDF と Export HTML で生成 HTML が異なり CSS が効かない。 |
| [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) | README の「ヘッダを隠すには空にする」記述が誤り([#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) の重複)。 |
| [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) | PDF にしおり(アウトライン)を自動生成してほしい([#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) の重複)。 |
| [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) | markdown 内の `<script>` からヘッダ/フッタ変数を注入したい([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) へ統合)。 |
| [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) | 改ページ位置が不適切。任意の位置で改ページする記法はあるか(質問)。 |
| [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417) | 大きな md の変換で PDF が 56 ページ・内容半分で切れる(地の文の生 `<title>` が後続を飲み込んでいた。v2.1.0 で解消・実機確認済み)。 |
| [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) | 大きな図の前に空白ページが挿入される(図は分割されず次ページへ送られる印刷仕様。ユーザー CSS の page-break-inside は悪化要因)。 |
| [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439) | docx/odt 変換機能の追加予定を尋ねる(質問)。 |

### C. 部分解消・要判断(22件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103) | インラインコードの既定色(#C9AE75)が薄すぎて印刷で読めない。 |
| [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115) | C# 補間文字列(hljs-subst)がハイライトされない。 |
| [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) | displayHeaderFooter をヘッダ/フッタ別のオプションに分割してほしい。 |
| [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129) | 既定スタイルのテーブルに縦罫線が出ない(GitHub 風にしたい)。 |
| [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) | メタデータ(front matter)と脚注のサポート。 |
| [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) | 1ページ目だけヘッダ/フッタなし(表紙)にしたい。 |
| [#169](https://github.com/yzane/vscode-markdown-pdf/issues/169) | `#fragment` 付き参照画像+`<style>` の属性セレクタ CSS がエクスポートで効かない。 |
| [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) | ファイル単位で設定(余白等)を上書きしたい。 |
| [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181) | 本文中の `text:[link](path)` が include と誤認され ENOENT で変換全体が失敗。 |
| [#213](https://github.com/yzane/vscode-markdown-pdf/issues/213) | 出力 HTML の `<link href>` を相対パスのまま出したい。 |
| [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248) | README 推奨の `<div class="page"/>` が不正 HTML で後続を巻き込む。 |
| [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263) | `{#custom-id}` 形式のカスタム見出し ID をサポートしてほしい。 |
| [#269](https://github.com/yzane/vscode-markdown-pdf/issues/269) | vscode.dev(Web 版 VS Code)で動く Web 拡張にしてほしい(VS Code チーム起票)。 |
| [#274](https://github.com/yzane/vscode-markdown-pdf/issues/274) | `<kbd>` タグが preview では装飾されるが PDF/HTML では素のまま。 |
| [#295](https://github.com/yzane/vscode-markdown-pdf/issues/295) | エスケープした `\[ ]` がチェックボックスに変換される。 |
| [#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) | markdown-preview-enhanced 相当のファイル取り込み(@import)機能が欲しい。 |
| [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) | フォルダ内の全 markdown を直接1つの PDF にエクスポートしたい。 |
| [#370](https://github.com/yzane/vscode-markdown-pdf/issues/370) | 記号をスキップする GitHub 流アンカー(`[ ]`/絵文字入り見出し)がリンクにならない。 |
| [#372](https://github.com/yzane/vscode-markdown-pdf/issues/372) | 生成 HTML の CSS リンクが絶対パス化され配布できない(PR [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) 添付)。 |
| [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) | Azure DevOps 仮想ワークスペース上のファイルを変換できるようにしてほしい。 |
| [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438) | ファイルを保存せずに PDF 変換できるようにしたい。 |
| [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441) | 企業プロキシ下で Chromium ダウンロードが HTTPS_PROXY を無視しハング/失敗する。 |

### D. 解消見込み・ソフトクローズ(17件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58) | macOS で生 Unicode 絵文字が PDF で空白/白色になる。 |
| [#192](https://github.com/yzane/vscode-markdown-pdf/issues/192) | PDF で画像の alt テキストが保持されない(508 準拠のアクセシビリティ)。 |
| [#233](https://github.com/yzane/vscode-markdown-pdf/issues/233) | リンク付き SVG を PDF 化するとリンクがクリック不可。 |
| [#299](https://github.com/yzane/vscode-markdown-pdf/issues/299) | 日本語の「用」が PDF で字形の違う(中国語字形の)文字になる。 |
| [#325](https://github.com/yzane/vscode-markdown-pdf/issues/325) | 選択ハイライトが文字より半行下にずれる(macOS)。 |
| [#343](https://github.com/yzane/vscode-markdown-pdf/issues/343) | テーブル内の画像が PDF のみ表示されない(HTML は正常)。 |
| [#348](https://github.com/yzane/vscode-markdown-pdf/issues/348) | FontForge 製 TTF の特定グリフが PDF でのみ欠落する。 |
| [#352](https://github.com/yzane/vscode-markdown-pdf/issues/352) | 埋め込み HTML の float レイアウトが PDF でだけ崩れる。 |
| [#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) | プレビューで描画される blockquote 系表示が PDF で再現されない(記法不明)。 |
| [#373](https://github.com/yzane/vscode-markdown-pdf/issues/373) | pypdf でテキスト抽出すると大文字の後に余分な空白が入る。 |
| [#392](https://github.com/yzane/vscode-markdown-pdf/issues/392) | 画像やインライン HTML を含むと段落の順序が PDF で入れ替わる。 |
| [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) | CSS の font-family 指定が PDF に反映されない(中華フォント風になる)。 |
| [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) | プレビューで見えるハイライトテキストと注釈ボックスが PDF に出ない(記法不明)。 |
| [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412) | 形式選択後に何も起きない(ファイル生成なし・エラーなし)。 |
| [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) | Apple Silicon(M5)で unknown system error -86 により変換失敗。 |
| [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) | markdown-pdf.styles で絶対パスを使えるようにしてほしい(実装済みだが失敗報告)。 |
| [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425) | 拡張を有効にしているだけで VS Code がフリーズする(bisect で特定)。 |

### E. 残すバックログ(47件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87) | `[TOC]` 記法からの目次自動生成サポート。 |
| [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) | `/` 始まり(ワークスペースルート基準)の画像パス対応。 |
| [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) | フォルダを選んで配下の全 md を一括エクスポートしたい。 |
| [#108](https://github.com/yzane/vscode-markdown-pdf/issues/108) | 定義リスト(markdown-it-deflist)対応。 |
| [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | 見出しを PDF のしおり(ブックマーク)として埋め込んでほしい。 |
| [#112](https://github.com/yzane/vscode-markdown-pdf/issues/112) | VS Code のダークテーマの見た目のまま HTML/PDF を出力したい。 |
| [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) | コマンドパレットに Markdown PDF コマンドが出てこない(2026-07-20 に現行環境での再発報告あり)。 |
| [#127](https://github.com/yzane/vscode-markdown-pdf/issues/127) | headerTemplate/footerTemplate に HTML ファイルパスを指定したい。 |
| [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) | CI/CD パイプラインで使える CLI 版が欲しい。 |
| [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) | 生 Unicode 絵文字を使うと PDF が肥大化する(2026-07-27 に 4MB 超 → 700KB 未満の継続報告あり)。 |
| [#137](https://github.com/yzane/vscode-markdown-pdf/issues/137) | 大きいコードブロックがページ境界で分断される。 |
| [#142](https://github.com/yzane/vscode-markdown-pdf/issues/142) | 相対リンクが PDF でローカル絶対パス(file:///)に変換され配布時に壊れる。 |
| [#163](https://github.com/yzane/vscode-markdown-pdf/issues/163) | タスクリストにチェックボックスとリストの黒丸が併存する。 |
| [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) | ヘッダ title の `.md` 拡張子を省きたい。 |
| [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) | `.md` リンクを出力形式に合わせ `.html`/`.pdf` に書き換えるオプション。 |
| [#223](https://github.com/yzane/vscode-markdown-pdf/issues/223) | SVG 形式でのエクスポート対応。 |
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | 一時 HTML が誤ったパスで見つからず ERR_FILE_NOT_FOUND([#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) と同根)。 |
| [#229](https://github.com/yzane/vscode-markdown-pdf/issues/229) | `[^1]` 形式の脚注が PDF に出力されない。 |
| [#236](https://github.com/yzane/vscode-markdown-pdf/issues/236) | HTML 出力時に画像を base64 埋め込みするオプション。 |
| [#258](https://github.com/yzane/vscode-markdown-pdf/issues/258) | `:green_circle:` / `:orange_circle:` 等の新しめ絵文字をサポートしてほしい。 |
| [#261](https://github.com/yzane/vscode-markdown-pdf/issues/261) | PDF のプロパティ(Title/Subject/Author/Keywords)を設定したい。 |
| [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272) | `:[](../b/b.md)` で include した子文書内の相対画像パスが壊れる。 |
| [#287](https://github.com/yzane/vscode-markdown-pdf/issues/287) | `%2B` 等のエンコード済み URL が HTML エクスポートでデコードされリンク切れになる。 |
| [#301](https://github.com/yzane/vscode-markdown-pdf/issues/301) | 設定説明文の typo(Oppening → Opening)修正。 |
| [#303](https://github.com/yzane/vscode-markdown-pdf/issues/303) | markdown-it-imsize(`![](img.png =100x200)` サイズ記法)対応。 |
| [#311](https://github.com/yzane/vscode-markdown-pdf/issues/311) | include 済みファイルへの `.md` リンクを文書内アンカーに変換してほしい。 |
| [#317](https://github.com/yzane/vscode-markdown-pdf/issues/317) | 先頭ページだけマージン0にするなどページ単位のマージン設定が欲しい。 |
| [#328](https://github.com/yzane/vscode-markdown-pdf/issues/328) | 外部 PDF をドキュメントに埋め込んで結合出力したい。 |
| [#329](https://github.com/yzane/vscode-markdown-pdf/issues/329) | include パスの URL エンコード文字(`%20`)がデコードされない。 |
| [#334](https://github.com/yzane/vscode-markdown-pdf/issues/334) | 本拡張の markdown-it プラグイン群を VS Code プレビューにも contribute してほしい。 |
| [#359](https://github.com/yzane/vscode-markdown-pdf/issues/359) | リポジトリで GitHub Discussions を有効化してほしい。 |
| [#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) | GitHub アラート記法(`> [!NOTE]` 等)の PDF 描画対応。 |
| [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | YAML front matter の値を `%%key%%` でヘッダ/フッタや PDF プロパティに展開したい。 |
| [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) | Markdown 見出しから PDF アウトライン(しおり)を自動生成してほしい。 |
| [#379](https://github.com/yzane/vscode-markdown-pdf/issues/379) | 相対リンクに指定プレフィックス(GitHub URL 等)を付加する設定が欲しい。 |
| [#381](https://github.com/yzane/vscode-markdown-pdf/issues/381) | 全コンテンツが1ページに収まる「高さ自動」の PDF を出力したい。 |
| [#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) | 生成 HTML の `<title>` をファイル名ではなく任意文字列にしたい。 |
| [#388](https://github.com/yzane/vscode-markdown-pdf/issues/388) | front matter のタイトル/タグから表紙ページを生成し CSS で装飾したい。 |
| [#390](https://github.com/yzane/vscode-markdown-pdf/issues/390) | `![x](url =400x300)` 形式(ADO wiki 構文)での画像リサイズ対応。 |
| [#393](https://github.com/yzane/vscode-markdown-pdf/issues/393) | 残りスペースに収まらない画像がページ境界で分断される。 |
| [#398](https://github.com/yzane/vscode-markdown-pdf/issues/398) | 出力形式ごと(PDF はライト・HTML はダーク等)に highlightStyle を切り替えたい。 |
| [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) | tasks.json からエクスポートコマンドに引数(ファイルパス)を渡して一括実行したい。 |
| [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | headerTemplate を空にしてもヘッダが消えず、逆に Chrome 既定ヘッダが出る。 |
| [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) | GitHub 対応のハイライト/アラートボックス記法の対応。 |
| [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) | 拡張子なしファイルで一時 HTML パスが壊れ ENOENT になる。 |
| [#426](https://github.com/yzane/vscode-markdown-pdf/issues/426) | コードブロックへの実用的な行番号表示(パッチ提案・本体取り込み要望)。 |
| [#440](https://github.com/yzane/vscode-markdown-pdf/issues/440) | Marketplace の yzane パブリッシャにドメインを設定し DNS 検証する提案。 |

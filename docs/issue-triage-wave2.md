# オープンIssue棚卸し — Wave 2(2026-07-13)

リリース済みの現行コードと CHANGELOG に照合した、オープン GitHub issue の検証付き棚卸しの第2弾。
初回検証(2026-07-13)の基準は当時のリリース版 **2.1.0(コミット `bd0296c`)**、2026-08-08 の追記時点の基準は **v2.2.0(コミット `37bee5a`)**。
[Wave 1](issue-triage-wave1.md)(58件)で未検証だった残り全件を対象とする。続きは [Wave 3](issue-triage-wave3.md)(2026-07-14 以降の新着)。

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

> 対応を実行したらチェックを入れ、末尾に完了日を追記する(例: `…(2026-08-08 クローズ確認済み)`)。**実行フェーズ順**(全208件)。次の対象は、現在のフェーズの詳細表を上から確認したときの最初の未チェック項目とする。返信文面は各セクションのドラフトを使用し、投稿は生 Markdown で行う。E-1〜E-6 は原則バックログとして open のまま維持するため対応不要(#408 は2026-12-27 に #226 への重複クローズ対象へ変更)。E-7 の3件に個別アクションあり(フェーズ5。#135 は2026-12-27 に検証結果を踏まえてクローズへ変更)。

### 1件ごとの確認・実行手順(別セッションでも必須)

Issue は一括処理せず、現在のフェーズの詳細表で先頭にある未チェック項目から **必ず1件ずつ** 次の手順で対応する。

**2026-12-27 方針:** 今回のトリアージでクローズしない Issue は返信せず open のまま維持する。修正・検討対象は残課題として明記し、方針確定後に進捗だけチェックする。GitHub への投稿は最終返信文面と操作の明示的な承認後に限る。

**2026-12-29 方針:** 返信の投稿は Claude が行わず、ユーザーが行う(`AGENTS.md`)。以下の手順の「投稿」は、文面を用意してユーザーに渡すことと読み替える。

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
> ※2026-12-13 の組み替えで、クローズ保留だった [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145)(→ C・open 維持)と [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)(→ E-7・返信のみ)は、クローズしないフェーズへ移した。※2026-12-30: #226 は `bugfix/output-files` で修正したため、リリース後に返信してクローズする。[#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) は実機確認で回避策が有効と分かり B-4 でクローズ可。フェーズ3(B)は上表のクローズ前対応を済ませてから該当項目をクローズし、フェーズ4(D)は上表の【要確認】2件以外すべて判断不要でクローズ可。

> **README 追記の見直し(2026-12-13):** [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59)/[#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) と同じ方針(回避策は README に記載 → リンク付き返信 → 公開後にクローズ)を他の項目にも当てはめた候補一覧を [README 追記候補](#sec-readme) にまとめた。採否が決まるまで、候補に挙がっている issue は投稿前に一覧を確認すること。
>
> **2027-01-01 更新:** 2.3.0 でガイドが公開されたため、【README待ち】の39件を再開した(#372/#213 は PR #371 の方針待ち、#299 は open 維持のため対象外)。返信文と順番は [G. ガイド公開後の返信](#sec-g) を使う。31件は返信してクローズ、8件(#145 #431 #438 #263 #103 #274 #113 #368)は返信だけして open のままにする。39件の【README待ち】の印は、G 節の返信文へのリンクに置き換えた。
>
> **2027-01-02 更新:** 39件の確認が一巡した。31件は返信してクローズ済み(#263 は予定を変えてクローズ)。8件(#430 #145 #431 #438 #103 #274 #113 #368)は保留で、返信していない。理由と対応の見込みは、各チェック項目に書いた。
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

- [x] [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) — **【クローズ前に対応要】** ヘッダ/フッタの画像。README FAQ の公開待ち(2026-12-13 対応順を保留) (返信文: [G 節](#g-59)) (2027-01-01 返信・クローズ確認済み)
- [x] [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) — **【クローズ前に対応要】** ヘッダ/フッタの CSS・フォント・日付。README FAQ の公開待ち(2026-12-13 対応順を保留) (返信文: [G 節](#g-75)) (2027-01-01 返信・クローズ確認済み)
- [x] [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) — ヘッダ/フッタの画像(共通テンプレ+{SPECIFIC}) (返信文: [G 節](#g-140)) (2027-01-01 返信・クローズ確認済み)
- [x] [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) — ヘッダ/フッタのリンク(共通テンプレ+{SPECIFIC}) (返信文: [G 節](#g-171)) (2027-01-01 返信・クローズ確認済み)
- [x] [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) — ヘッダ/フッタの画像(共通テンプレ+{SPECIFIC}) (返信文: [G 節](#g-191)) (2027-01-01 返信・クローズ確認済み)
- [x] [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) — ヘッダ/フッタのレイアウト(共通テンプレ+{SPECIFIC}) (返信文: [G 節](#g-208)) (2027-01-01 返信・クローズ確認済み)
- [x] [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) — 個別返信あり(以下8件とも。2026-12-12 に全文化)(2026-12-13 #100 の重複としてクローズ確認済み)
- [x] [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152)(2026-12-13 クローズ確認済み)
- [x] [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335)(2026-12-13 クローズ確認済み)
- [x] [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344)(2026-12-13 クローズ確認済み)
- [x] [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439)(2026-12-13 クローズ確認済み)
- [x] [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116)(2026-12-13 クローズ確認済み)
- [x] [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273) (返信文: [G 節](#g-273)) (2027-01-02 返信・クローズ確認済み)
- [ ] [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) (返信文: [G 節](#g-430)) **後回し**(2027-01-01。文面は未確定。1枚の図のままでは枠の空白が埋まらず、図を8つに分ける案まで確認済み)
- [x] [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) — 2026-12-13 に D から移動。**【実機確認済み 2026-12-13】** 生 HTML リンクの回避策が PDF リンク注釈になることを確認。専用返信案あり (返信文: [G 節](#g-93)) (2027-01-02 返信・クローズ確認済み)

[B-5](#sec-b5) 使い方回答・既存機能で対応可能(25件・骨子表+共通の締め):

- [x] [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96) (返信文: [G 節](#g-96)) (2027-01-02 返信・クローズ確認済み)
- [x] [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98) (返信文: [G 節](#g-98)) (2027-01-02 返信・クローズ確認済み)
- [x] [#130](https://github.com/yzane/vscode-markdown-pdf/issues/130)(2026-12-13 クローズ確認済み)
- [x] [#201](https://github.com/yzane/vscode-markdown-pdf/issues/201)(2026-12-13 クローズ確認済み)
- [x] [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309)(2026-12-13 クローズ確認済み)
- [x] [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) (返信文: [G 節](#g-91)) (2027-01-02 返信・クローズ確認済み)
- [x] [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300) (返信文: [G 節](#g-300)) (2027-01-01 返信・クローズ確認済み)
- [x] [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297) (返信文: [G 節](#g-297)) (2027-01-01 返信・クローズ確認済み)
- [x] [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234) (返信文: [G 節](#g-234)) (2027-01-01 返信・クローズ確認済み)
- [x] [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102) (返信文: [G 節](#g-102)) (2027-01-01 返信・クローズ確認済み)
- [x] [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132) (返信文: [G 節](#g-132)) (2027-01-01 返信・クローズ確認済み)
- [x] [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133) (返信文: [G 節](#g-133)) (2027-01-01 返信・クローズ確認済み)
- [x] [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316)(2026-12-13 クローズ確認済み)
- [x] [#240](https://github.com/yzane/vscode-markdown-pdf/issues/240)(2026-12-13 クローズ確認済み)
- [x] [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361) (返信文: [G 節](#g-361)) (2027-01-01 返信・クローズ確認済み)
- [x] [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) — #405 の修正で返信案を差し替え(2026-12-30)。リリース後に返信+クローズ([#405 の修正と返信案](#sec-405)) (2027-01-01 返信・クローズ確認済み)
- [x] [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377) (返信文: [G 節](#g-377)) (2027-01-01 返信・クローズ確認済み)
- [x] [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) (返信文: [G 節](#g-407)) (2027-01-01 返信・クローズ確認済み)
- [x] [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256) (返信文: [G 節](#g-256)) (2027-01-01 返信・クローズ確認済み)
- [x] [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) (返信文: [G 節](#g-257)) (2027-01-02 返信・クローズ確認済み)
- [x] [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159) (返信文: [G 節](#g-159)) (2027-01-01 返信・クローズ確認済み)
- [x] [#278](https://github.com/yzane/vscode-markdown-pdf/issues/278)(2026-12-13 クローズ確認済み)
- [x] [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) (返信文: [G 節](#g-32)) (2027-01-01 返信・クローズ確認済み)
- [x] [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146)(2026-12-13 クローズ確認済み)
- [x] [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24)(2026-12-13 クローズ確認済み)

[B-6](#sec-b6) 重複統合クローズ(15件・共通テンプレ。→ は集約先):

- [x] [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) → [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) — 修正済み(2026-12-30)。リリース後に返信+クローズ([#405 の修正と返信案](#sec-405)) (2027-01-01 返信・クローズ確認済み)
- [x] [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) → [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)(2026-12-14 #367 の重複としてクローズ確認済み)
- [x] [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) → [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)(2026-12-14 #367 の重複としてクローズ確認済み)
- [x] [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) → [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209)(2026-12-14 #209 の重複としてクローズ確認済み)
- [x] [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) → [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)(2026-12-14 #109 の重複としてクローズ確認済み)
- [x] [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) → [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87)+[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)(2026-12-14 #87 の重複としてクローズ確認済み。#109 も案内)
- [x] [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200) → [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219)(2026-12-14 #219 の重複としてクローズ確認済み)
- [x] [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) → [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402)(2026-12-15 #402 の重複としてクローズ確認済み)
- [x] [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332) → [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99)(2026-12-15 統合クローズ確認済み。[#99 で #332 と #402 を案内](https://github.com/yzane/vscode-markdown-pdf/issues/99#issuecomment-7706529083))
- [x] [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) → [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)(2026-12-15 #128 の重複としてクローズ確認済み)
- [x] [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) → [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)(2026-12-15 #128 の重複としてクローズ確認済み)
- [x] [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) → [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)(2026-12-15 #128 の重複としてクローズ確認済み)
- [x] [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) → [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272)(2026-12-15 #272 の重複としてクローズ確認済み)
- [x] [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) — 実装済み(2026-12-31、`feature/front-matter-settings`)。リリース後に返信+クローズ(専用返信案は B-6 の末尾) (2027-01-01 返信・クローズ確認済み)
- [x] [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) — 同上 (2027-01-01 返信・クローズ確認済み)

[B-7](#sec-b7) 1.x で修正済み(3件):

- [x] [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126) (返信文: [G 節](#g-126)) (2027-01-01 返信・クローズ確認済み)
- [x] [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) (返信文: [G 節](#g-134)) (2027-01-01 返信・クローズ確認済み)
- [x] [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) (2026-12-26 クローズ確認済み)

[B-8](#sec-b8) 2.2.0 の修正で解消(2件):

- [x] [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374) (2026-12-26 クローズ確認済み)
- [x] [#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) — 冒頭に `Same fix as #374:` を付ける (2026-12-26 クローズ確認済み)

[B-9](#sec-b9) 外部要因(mermaid 更新)で解消・実機確認済み(1件):

- [x] [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289) — 2026-12-13 に D から移動。**【実機確認済み 2026-12-13】** v2.2.0 + mermaid 12.4.1 で報告の記法が正常描画 (返信文: [G 節](#g-289)) (2027-01-02 返信・クローズ確認済み)

<a id="phase-4"></a>

### [フェーズ4: ソフトクローズ](#sec-d)(D・17件)

[D-1](#sec-d1) 共通テンプレート+{CAUSE}/{ASK}表(12件):

- [x] [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58) (2026-12-26 クローズ確認済み)
- [x] [#192](https://github.com/yzane/vscode-markdown-pdf/issues/192) — PDF 生成処理単体で `/Alt` 保持を確認 (2026-12-26 クローズ確認済み)
- [x] [#233](https://github.com/yzane/vscode-markdown-pdf/issues/233) — PDF 生成処理単体で SVG の埋め込み方法別にリンク注釈を確認 (2026-12-26 クローズ確認済み)
- [ ] [#299](https://github.com/yzane/vscode-markdown-pdf/issues/299) **【クローズ保留】** 現行の PDF 生成処理で関連する Unicode マッピングの問題を確認 (2026-12-26)。起票者の字形の問題と同一か未確認のため open 維持・返信未投稿。
- [x] [#325](https://github.com/yzane/vscode-markdown-pdf/issues/325) (2026-12-26 クローズ確認済み)
- [x] [#343](https://github.com/yzane/vscode-markdown-pdf/issues/343) — PDF 生成処理単体でテーブル内画像3種類の出力を確認 (2026-12-26 クローズ確認済み)
- [x] [#348](https://github.com/yzane/vscode-markdown-pdf/issues/348) — 同一フォントでの解消未確認 (2026-12-26 ソフトクローズ確認済み)
- [x] [#352](https://github.com/yzane/vscode-markdown-pdf/issues/352) — 起票サンプルの左右 float を PDF 生成処理単体で確認 (2026-12-26 クローズ確認済み)
- [x] [#373](https://github.com/yzane/vscode-markdown-pdf/issues/373) — pypdf 6.15.0 で報告の文章を正常に抽出 (2026-12-26 クローズ確認済み)
- [x] [#392](https://github.com/yzane/vscode-markdown-pdf/issues/392) — 起票例と画像記法2種類で段落順保持を確認 (2026-12-26 クローズ確認済み)
- [x] [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) — Windows で起票 CSS と PDF 埋め込み Meiryo を確認 (2026-12-26 クローズ確認済み)
- [x] [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) — Apple Silicon 実機での解消未確認、専用返信案で対応 (2026-12-26 ソフトクローズ確認済み)

[D-2](#sec-d2) 個別(5件):

- [x] [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425) (2026-12-26 ソフトクローズ確認済み)
- [x] [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412) — 原因・解消未確認 (2026-12-26 ソフトクローズ確認済み)
- [x] [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) (返信文: [G 節](#g-424)) (2027-01-01 返信・クローズ確認済み)
- [x] [#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) — 機能追加要望として #406 と同じ話題に集約 (2026-12-26 クローズ確認済み)
- [x] [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) — 未対応の拡張記法と代替方法を案内 (2026-12-26 クローズ確認済み)

<a id="phase-5"></a>

### [フェーズ5: 継続報告への返信](#sec-e7)(E-7・3件 + #408 の重複整理 — 原則は返信のみ、#135 は検証結果を踏まえクローズ)

- [ ] [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) — 返信案あり(クローズしない) (返信文: [G 節](#g-113)) **保留**(2027-01-02。2018年の報告は VS Code 1.31 で直ったとのコメントあり。2026年7月の報告(Mac、VS Code 2.129.1)は原因不明。文面は用意済み)
- [x] [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) — 現行で数 MB 単位の増加は未再現、Noto Color Emoji で検証 (2026-12-27 クローズ確認済み)
- [x] [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) — 実機でパス誤生成を再現(2026-12-27)。`bugfix/output-files` で修正し、`develop` にマージ済み(2026-12-31)。リリース後に返信+クローズ([返信案](#sec-226)) (2027-01-01 返信・クローズ確認済み)
- [x] [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) — #226 への重複統合 (2026-12-27 クローズ確認済み)

<a id="phase-6"></a>

### [フェーズ6: 要判断](#sec-c)(C・22件 — クローズは任意。方針決定後に返信)

- [ ] [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) (返信文: [G 節](#g-431)) **保留**(2027-01-02。対応の見込みあり・未試作。本文だけなら保存先をたずねる画面を足せば書き出せる。画像・CSS・include は読み込みを `workspace.fs` に置き換え、include の制限も作り直しが必要。デスクトップ版のみ)
- [x] [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181) — include 誤検出を再現、修正対象として E-1 に記録、返信せず open 維持 (2026-12-27 確認済み)
- [ ] [#372](https://github.com/yzane/vscode-markdown-pdf/issues/372) — 返信は #213 と共通(PR #427 マージ待ち)
- [ ] [#213](https://github.com/yzane/vscode-markdown-pdf/issues/213) — 同上
- [ ] [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103) (返信文: [G 節](#g-103)) **保留**(2027-01-02。先に `markdown-pdf.css` を直し、リリース後に返信してクローズする方針。(1) 既定の色 `#C9AE75`(白地でのコントラスト比 2.1)を濃くする。候補は `#A31515`(7.9)。(2) セレクタを `:where(:not(pre):not(.hljs)) > code` にして、利用者の `code { color }` で上書きできるようにする(動作は確認済み)。別件: `markdown.css` は 2020年3月の VS Code の写しで、今のプレビューと見出しや余白が違う。更新は全利用者の見た目が変わるため分けて検討する)
- [x] [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) — #405 の修正で返信案を差し替え(2026-12-30)。リリース後に返信+クローズ([#405 の修正と返信案](#sec-405)) (2027-01-01 返信・クローズ確認済み)
- [x] [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263) (返信文: [G 節](#g-263)) (2027-01-02 返信・クローズ確認済み)
- [x] [#370](https://github.com/yzane/vscode-markdown-pdf/issues/370) — 見出し内 checkbox 誤変換を再現、修正対象として E-1 に記録、返信せず open 維持 (2026-12-27 確認済み)
- [x] [#295](https://github.com/yzane/vscode-markdown-pdf/issues/295) — エスケープ誤変換を再現、修正対象として E-1 に記録、返信せず open 維持 (2026-12-27 確認済み)
- [x] [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129) (返信文: [G 節](#g-129)) (2027-01-01 返信・クローズ確認済み)
- [x] [#169](https://github.com/yzane/vscode-markdown-pdf/issues/169) — PDF 用画像パス変換でフラグメント消失を確認、E-4 に修正検討対象として記録、返信せず open 維持 (2026-12-27 確認済み)
- [ ] [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) — #338 とは別文面 **【クローズ前に対応要】** 統合先 #99 は「個別ファイルの一括出力」で結合 PDF を含まないため、#99 に結合版の要望を一言残してからクローズ(残さないなら open 維持) (返信文: [G 節](#g-368)) **保留**(2027-01-02。対応の見込みあり・未試作。include でまとめる仕組みはあるので、足りないのはフォルダ内の列挙。並び順、改ページ、サブフォルダの扱いを決める必要がある。文面は用意済み)
- [x] [#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) — Markdown/HTML の取り込み対応を確認、CSV 等の拡張要望を E-6 に記録、返信せず open 維持 (2026-12-27 確認済み)。※2026-12-30: `bugfix/include-file-access` で CSV は include の対象外になったため、返信案を修正
- [ ] [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438) — 2027-01-02 対応案(未試作): `outputDirectory`(絶対パス・`~`・開いているフォルダからの相対パス)で保存先が決まればそこへ保存し、決まらなければ画面でたずねる。課題は `Untitled-1` の名前が使い回されることによる上書きと、相対パスの画像・include の基準。#431 の仮想ワークスペースにも使える (返信文: [G 節](#g-438)) **保留**(2027-01-02。使いたい理由が不明。理由をたずねる文面を用意済み)
- [x] [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — front matter の設定を実装済み(2026-12-31、`feature/front-matter-settings`)。返信案を差し替え、リリース後に返信+クローズ (2027-01-01 返信・クローズ確認済み)
- [x] [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) — 脚注と front matter の設定を実装済み(2026-12-31)。返信案を差し替え、リリース後に返信+クローズ (2027-01-01 返信・クローズ確認済み)
- [x] [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115) — C# 補間部分の既定 CSS 不足を確認、修正対象として E-1 に記録、返信せず open 維持 (2026-12-27 確認済み)
- [x] [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248) (返信文: [G 節](#g-248)) (2027-01-02 返信・クローズ確認済み)
- [x] [#269](https://github.com/yzane/vscode-markdown-pdf/issues/269) — Web 対応の設計検討対象として E-6 に記録、返信せず open 維持 (2026-12-27 確認済み)
- [ ] [#274](https://github.com/yzane/vscode-markdown-pdf/issues/274) (返信文: [G 節](#g-274)) **保留**(2027-01-02。#103 と一緒に `markdown-pdf.css` を直し、リリース後に返信してクローズする方針。ガイドの CSS recipes にある `kbd` の指定を既定に加える(見た目は確認済み))
- [x] [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441) — プロキシ/CA のドキュメント課題 R11 と最新バージョン確認の改善検討を E-6 に記録、返信せず open 維持 (2026-12-27 確認済み)
- [ ] [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) — 2026-12-13 に B-4 から移動。回避策なしのため機能要望として open 維持(返信のみ) (返信文: [G 節](#g-145)) **保留**(2027-01-02。2.3.0 のままでも、CSS の `@page` の `@top-left` などで1ページ目だけ消せることを確認。ただしファイル名と日付は自動で入らない。拡張機能がこの CSS を作る案は未試作。ガイド `headers-footers.md` の「This is not possible」は訂正が必要)

<a id="phase-0"></a>

### [対応不要](#sec-e)(E-1〜E-6・44件 — バックログとして open 維持)

アクションなし(E 節参照。E-1 現存バグ6件・E-2 実装候補10件などは実装フェーズで扱い、方針が決まったら本書を更新)。

<a id="phase-after"></a>

### [棚卸しの後に対応した issue](#sec-f)(F・208件には含めない)

- [x] [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) — 2026-12-30 `bugfix/edge-compat-layer` で修正し、`develop` にマージ済み。返信は 2026-12-30 に投稿済み。リリース後にクローズ (2027-01-01 クローズ確認済み)
- [x] [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) — #473 と同じ原因の可能性が高い。リリース後に返信してクローズ (2027-01-01 返信・クローズ確認済み)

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

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #59](#g-59)。以下は以前の案。

README FAQ の「Styles and images in PDF headers and footers」が GitHub 上で参照できることを確認してから、返信を投稿してクローズする。

````markdown
Thanks for sharing and confirming the Base64 workaround. Chromium renders PDF headers and footers separately from the document, so image URLs and relative paths do not load in these templates. Embed the image directly in `markdown-pdf.headerTemplate` or `markdown-pdf.footerTemplate` as a Base64 data URI, for example `<img src="data:image/png;base64,...">`.

The [README FAQ](https://github.com/yzane/vscode-markdown-pdf/blob/develop/README.md#styles-and-images-in-pdf-headers-and-footers) now includes a `settings.json` example. Closing this issue as a Chromium limitation.
````

和訳(確認用)：「Base64 の回避策を共有し、動作を確認していただきありがとうございます。Chromium は PDF のヘッダ・フッタを本文から分離して描画するため、テンプレート内では画像の URL や相対パスが読み込まれません。`<img src="data:image/png;base64,...">` のように、画像を Base64 のデータ URI として `markdown-pdf.headerTemplate` または `markdown-pdf.footerTemplate` に直接埋め込んでください。README の FAQ に `settings.json` の設定例を追加しました。Chromium の制約として、この Issue をクローズします。」

##### [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) の専用返信

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #75](#g-75)。以下は以前の案。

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
| [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) | クローズ済み [#100](https://github.com/yzane/vscode-markdown-pdf/issues/100) の重複。報告者は Chrome の Print to PDF でも再現を確認。#100 ではフォントの変更で解消し、可変フォントが関係した事例も報告されている。#324 の添付 PDF で実際に影響したフォントは未特定。回避策は別の PDF ビューアの利用、または `markdown-pdf.styles` で通常版の Arial などを指定して再出力すること |
| [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152) | 報告者によると同じ PDF のリンクは別のリーダーで動作する。報告時の Kindle アプリでの PDF 互換性の問題として扱う。現行 Kindle アプリの挙動は未検証 |
| [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) | 添付画像の確認記録では "Security Method: No Security" と "Commenting: Not Allowed" が併記。v2.2.0 の PDF 出力に権限を変更する設定はない。同じ出力経路で生成した PDF は非暗号化と確認済み。報告時のビューア名・バージョンや原因は未特定のため、注釈に対応する別のビューアを案内し、Acrobat の Reader 向け注釈権限は参考情報として示す |
| [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344) | v2.2.0 の拡張は PDF ファイルを出力するが、印刷アイコンや物理プリンターへの印刷機能は提供していない。報告されたアイコンの提供元は未特定。PDF をエクスポートしてビューアから印刷する手順を案内 |
| [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439) | docx 変換は Chromium 印刷ベースの本拡張のスコープ外。報告者は関連拡張(markdown-docx)へのリンクを示し「PDF に集中するのも良い選択」と述べている(※「自己完結済み」とまでは言っていないため、返信でそう断定しない) |
| [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116) | git 統合はスコープ外(wontfix)。front matter 変数([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)・未実装)が入れば運用で代替可能(実装を約束する書き方はしない) |
| [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273) | ` ```flow ` は Markdown Preview Enhanced 独自機能(flowchart.js)。本拡張は mermaid/PlantUML のみで、mermaid の `graph LR` で代替可能 |
| [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) | ※2026-12-12 訂正: 報告者の Markdown に `page-break-inside: avoid` があるのは事実だが、根本原因ではない。Chromium は図(SVG)をページ間で分割しないため、avoid が無くても残りスペースに収まらない図は次ページへ送られ空白が残る(実機確認)。avoid は空白を悪化させるだけ。有効な対処は `.mermaid svg { max-height: ... }` で図をページ高以内に収めること(合成 SVG で確認)。印刷の仕様どおりという判定は維持 |
| [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) | ※2026-12-13 に D から移動。`file://` リンクが出ないのは markdown-it の仕様(`file:` を拒否)で v2.2.0 でも同じ。生 HTML の `<a href="file:///...">` なら PDF のリンク注釈になることを実機確認済み。仕様どおり+回避策提示でクローズ(専用返信は本節の末尾) |

個別返信(9件。2026-12-12 に全件を投稿可能な形へ展開。#93 は末尾):

[#324](https://github.com/yzane/vscode-markdown-pdf/issues/324):

````markdown
Duplicate of #100

Thanks for confirming that the same behavior occurs with Chrome's own Print to PDF. In #100, users reported reversed text when copying from macOS Preview and found that switching fonts helped. One report specifically involved a variable font.

Try copying from another PDF viewer. If you need to use Preview, try exporting again with a non-variable font such as Arial. Add `body { font-family: Arial, Helvetica, sans-serif; }` to a CSS file configured through `markdown-pdf.styles`.

If the text still copies in reverse after exporting with a non-variable font on Markdown PDF v2.2.0 or later, please leave a comment with the font and PDF viewer you used so we can take another look.
````

和訳(確認用): 「#100 の重複です。Chrome 自体の『PDF に保存』でも同じ挙動が起きることを確認いただき、ありがとうございます。#100 では、macOS のプレビューでコピーした文字が逆順になることと、フォントを変更すると解消したことが報告されています。そのうち1件は可変フォントを使ったときに発生していました。別の PDF ビューアでコピーしてみてください。プレビューを使う必要があれば、Arial などの非可変フォントを指定して再エクスポートしてください。`markdown-pdf.styles` で指定する CSS ファイルに `body { font-family: Arial, Helvetica, sans-serif; }` を追加できます。Markdown PDF v2.2.0 以降で非可変フォントを使って出力してもコピー結果が逆順になる場合は、使用したフォントと PDF ビューアをコメントでお知らせください。あらためて確認します。」

[#152](https://github.com/yzane/vscode-markdown-pdf/issues/152):

````markdown
Thanks for the screenshots and for checking the same PDF in another reader. Since the links work there, this looks like a PDF compatibility issue with the Kindle app you tested. You can use the other PDF reader when you need to follow those links.

I'm closing this as a viewer compatibility issue. If a link also fails in another PDF reader after exporting with Markdown PDF v2.2.0 or later, please leave a comment with the Markdown for that link and the name and version of the reader so we can take another look.
````

和訳(確認用): 「スクリーンショットを共有し、同じ PDF を別のリーダーでも確認していただき、ありがとうございます。そちらではリンクが動作するため、今回お使いの Kindle アプリとの PDF 互換性の問題と考えられます。リンクを開く必要がある場合は、動作を確認できた PDF リーダーをお使いください。ビューアの互換性の問題としてクローズします。Markdown PDF v2.2.0 以降でエクスポートした PDF のリンクが別のリーダーでも動作しない場合は、該当リンクの Markdown と、リーダーの名前・バージョンをコメントでお知らせください。あらためて確認します。」

[#335](https://github.com/yzane/vscode-markdown-pdf/issues/335):

````markdown
Thanks for the screenshot. The properties show **Security Method: No Security** and **Commenting: Not Allowed**. Markdown PDF uses Chromium to export PDFs and has no setting for PDF security or commenting permissions.

Try opening the same PDF in a viewer with annotation support, such as [Okular](https://docs.kde.org/stable_kf6/en/okular/okular/annotations.html). If you specifically need PDF commenting in an Adobe Reader workflow, Adobe documents [how to enable commenting rights in Acrobat Pro](https://helpx.adobe.com/acrobat/desktop/share-and-review-documents/share-documents/reader-users-commenting.html).

I'm closing this because setting PDF permissions is outside the scope of the extension. If you still cannot add comments in a current annotation-capable viewer after exporting directly with Markdown PDF v2.2.0 or later, please share the viewer name and version and a small sample PDF so we can investigate.
````

和訳(確認用): 「スクリーンショットをありがとうございます。プロパティには『Security Method: No Security』と『Commenting: Not Allowed』が表示されています。Markdown PDF は Chromium で PDF を出力しており、PDF のセキュリティやコメント権限を設定する項目はありません。同じ PDF を Okular など、注釈に対応するビューアで開いてみてください。Adobe Reader での注釈が必要な場合は、Adobe が Acrobat Pro でコメント権限を有効にする手順を案内しています。PDF の権限設定は拡張の対象外なのでクローズします。Markdown PDF v2.2.0 以降で直接エクスポートした PDF に、現行の注釈対応ビューアでもコメントを追加できない場合は、ビューア名・バージョンと小さなサンプル PDF を共有してください。調査します。」

[#344](https://github.com/yzane/vscode-markdown-pdf/issues/344):

````markdown
With your Markdown file open in VS Code, run `Markdown PDF: Export (pdf)` from the Command Palette. Open the exported PDF in your PDF viewer and use the viewer's Print command to select your printer.

Markdown PDF exports files and does not provide a printer icon or connect to a printer. I'm closing this because the reported printing action falls outside the extension's scope. If `Markdown PDF: Export (pdf)` itself fails to create a PDF, please comment with the error shown in the **Markdown PDF** output channel.
````

和訳(確認用): 「VS Code で Markdown ファイルを開き、コマンドパレットから `Markdown PDF: Export (pdf)` を実行してください。エクスポートした PDF を PDF ビューアで開き、ビューアの印刷コマンドからプリンターを選択してください。Markdown PDF はファイルを出力する拡張で、印刷アイコンの提供やプリンターへの接続は行いません。報告された印刷操作は拡張の対象外のためクローズします。`Markdown PDF: Export (pdf)` 自体で PDF が生成されない場合は、**Markdown PDF** 出力チャンネルに表示されたエラーをコメントでお知らせください。」

[#439](https://github.com/yzane/vscode-markdown-pdf/issues/439):

````markdown
Thanks for suggesting DOCX and ODT export and for offering to contribute. Markdown PDF generates HTML and uses Chromium to export PDF and images. Writing editable Word and OpenDocument files would require a separate conversion path. We plan to keep the extension focused on its current export formats, so I'm closing this request as out of scope.

For DOCX, the [Markdown Docx extension](https://github.com/toramameseven/markdown-docx) you linked is an option. [Pandoc](https://pandoc.org/MANUAL.html) supports converting Markdown to both DOCX and ODT.
````

和訳(確認用): 「DOCX と ODT へのエクスポートのご提案と、実装への協力のお申し出をありがとうございます。Markdown PDF は HTML を生成し、Chromium で PDF や画像を出力します。編集可能な Word や OpenDocument のファイルを生成するには、別の変換処理が必要です。本拡張は現在の出力形式に注力する方針のため、この要望は対象外としてクローズします。DOCX には、リンクしていただいた Markdown Docx 拡張が選択肢になります。Pandoc は Markdown から DOCX と ODT の両方への変換に対応しています。」

[#116](https://github.com/yzane/vscode-markdown-pdf/issues/116):

````markdown
Thanks for the request. The PDF header and footer templates support values such as the document title, page numbers, and export date. Reading Git history to populate the commit author, commit age, or commit hash is outside the scope of Markdown PDF, so I'm closing this request.

#367 tracks a separate request to use values from the document's YAML front matter in headers and footers. If that feature is added, it could let you display Git metadata that your own script writes to the Markdown file.
````

和訳(確認用): 「ご要望ありがとうございます。PDF のヘッダ・フッタテンプレートでは、文書タイトル、ページ番号、エクスポート日などを表示できます。Git の履歴を読み取ってコミットの作者・経過時間・ハッシュを差し込む機能は Markdown PDF の対象外のため、この要望はクローズします。文書の YAML front matter の値をヘッダ・フッタに使う機能は、別の要望 #367 で扱っています。もし追加されれば、ご自身のスクリプトで Markdown ファイルに書き込んだ Git の情報を表示できる可能性があります。」

[#273](https://github.com/yzane/vscode-markdown-pdf/issues/273):

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #273](#g-273)。以下は以前の案。

````markdown
The ` ```flow ` block is flowchart.js syntax, which is a Markdown Preview Enhanced feature; Markdown PDF supports Mermaid (` ```mermaid `) and PlantUML diagrams only. The same chart can be written in Mermaid, for example:

```mermaid
graph LR
  st([开始]) --> e([结束])
```

Closing as out of scope — if a Mermaid diagram fails to render in the exported PDF on the latest version (v2.2.0+), please leave a comment and we'll reopen.
````

和訳(確認用): 「` ```flow ` ブロックは flowchart.js の記法で、Markdown Preview Enhanced の機能です。Markdown PDF が対応しているのは Mermaid(` ```mermaid `)と PlantUML の図のみです。同じ図は Mermaid で書けます(例: 上記の `graph LR`)。スコープ外としてクローズします。最新版(v2.2.0 以降)で Mermaid の図が出力 PDF に描画されない場合は、コメントでお知らせください — こちらで再オープンします。」

[#430](https://github.com/yzane/vscode-markdown-pdf/issues/430):

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #430](#g-430)。以下は以前の案。

````markdown
Thanks for the sample. This is standard print pagination in Chromium rather than something the extension inserts: a rendered diagram (SVG) can't be split across pages, so when it doesn't fit in the space left on the current page it is moved to the next page, leaving the gap after the heading — and a diagram taller than one page is still cut at the page boundary. The `page-break-inside: avoid` wrappers in your Markdown make the gap larger, so remove them. To keep the heading and diagram together, limit the diagram to the page height with a custom stylesheet via `markdown-pdf.styles`, e.g. `.mermaid svg { max-height: 22cm; }`, or split the flowchart into smaller diagrams. Closing as expected print behavior — if the blank area remains with a diagram that fits on one page on the latest version (v2.2.0+), please leave a comment and we'll reopen.
````

和訳(確認用): 「サンプルをありがとうございます。これは拡張が挿入しているものではなく、Chromium の標準的な印刷時のページ分割です。描画された図(SVG)はページをまたいで分割できないため、現在のページの残りに収まらないと次のページへ送られ、見出しの後に空白が残ります。また1ページより高い図は、結局ページ境界で切られます。Markdown 内の `page-break-inside: avoid` のラッパーは空白をさらに大きくするので、外してください。見出しと図を同じページに収めるには、`markdown-pdf.styles` のカスタムスタイルシートで図をページの高さ以内に制限する(例: `.mermaid svg { max-height: 22cm; }`)か、フローチャートを小さな図に分割してください。印刷の仕様どおりの動作としてクローズします。最新版(v2.2.0 以降)で、1ページに収まる図でも空白が残る場合は、コメントでお知らせください — こちらで再オープンします。」(※`max-height` の効果は mermaid 風の合成 SVG で確認。実際の mermaid 出力では未確認のため、投稿前に報告者のサンプルで一度確認するのが望ましい)

#### [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) — `file://` スキームのリンクが生成されない(仕様動作・回避策は実機確認済み。2026-12-13 に D から B-4 へ移動)

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #93](#g-93)。以下は以前の案。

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
| [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309) | Use `markdown-pdf.outputDirectory` (absolute, `~`, or relative; `outputDirectoryRelativePathFile` controls the base) — answered in the thread. `${workspaceFolder}` is not expanded in this setting. A relative path such as `"_.out"` is resolved against the Markdown file's workspace folder when `markdown-pdf.outputDirectoryRelativePathFile` is `false` (the default) and the file belongs to a workspace. See the dedicated reply below |
| [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) | "File name does not get!" was shown when the extension could not find the document as a file on the local disk — typically a virtual/remote file system, or a file that was moved or deleted. Never-saved (untitled) documents get "Please save the file!" instead. Since v2.2.0 the message is explicit: "Cannot determine the file path. Virtual or remote workspaces (e.g. Azure DevOps) are not supported. Save the file to a local folder." Please update to v2.2.0 or later and export from a file saved in a local folder; if it still fails there, run `Markdown PDF: Output Diagnostics` and post the output |
| [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300) | Put the CSS in a file and register it with `markdown-pdf.styles`. `body { background-color: ... }` colors the content area only (the page margins stay white). To color the whole sheet including the margins, use `@page { background-color: #f5f0e6; }` — supported by current Chrome (v2.x uses your installed Chrome/Edge or downloads the latest Chrome). `markdown-pdf.printBackground` must stay `true` (default) |
| [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297) | On v2.x (which renders with a current Chrome) you can draw a border on every page with plain CSS in your `markdown-pdf.styles` stylesheet: `@page { border: 2px solid #000; padding: 5mm; }` — the frame follows `markdown-pdf.margin.*`, and no fixed-size `.page` wrapper is needed. The old Chromium bundled with 1.x did not support this. About the heading rendered as plain text: inside a raw HTML block, Markdown is only parsed when it is separated from the tags by blank lines |
| [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234) | Don't edit files inside the extension folder (overwritten on update); add `pre, code, .hljs { font-family: ...; font-size: ... }` via `markdown-pdf.styles` — user styles load last and win |
| [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102) | Stylesheets listed in `markdown-pdf.styles` are loaded after all built-in styles, so a rule such as `code { font-size: 10px; }` overrides the default for fenced code blocks without editing files in the extension folder (those are overwritten on update). Inline code is the exception: the default rule is `:not(pre):not(.hljs) > code { font-size: inherit; }`, so use the same selector in your CSS to change it. If your rules have no effect at all, export with `Markdown PDF: Export (html)` and check that the `<link>` to your CSS points to the right file |
| [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132) | Online (https) CSS has been supported since v1.0.1 and is loaded; the styles don't apply because `github-markdown.css` only targets descendants of `.markdown-body`, and the exported HTML has a plain `<body>`. Either use a stylesheet that targets plain elements, or wrap your document in a container block (`::: markdown-body` … `:::`), which renders `<div class="markdown-body">`. To tell task lists from normal lists: task items render as `<li><input type="checkbox" ...><label>…`, so `li:has(> input[type="checkbox"]) { list-style: none; }` selects them (v2.x uses a current Chrome, which supports `:has()`) |
| [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133) | `~/path.css` works (home expansion, unit-tested); don't wrap paths in `file://` — the setting expects plain paths |
| [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316) | What was pasted is a PDF opened as text (normal binary). If CJK characters show as boxes in a PDF viewer, install CJK fonts on the Linux host that generates the PDF (e.g. fonts-noto-cjk). See the dedicated reply below |
| [#240](https://github.com/yzane/vscode-markdown-pdf/issues/240) | Working as intended: `page.pdf()` renders with print media, so `@media print { * { color:black !important } }` legitimately overrides highlight colors — scope the rule or exclude `pre *`/`code *` |
| [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361) | `text-decoration` doesn't draw under images; use `border-bottom` on the wrapping div in the header template |
| [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) | Set `"markdown-pdf.headerTemplate": "<div></div>"` to remove the date/filename header while keeping the footer (empty string doesn't work — tracked in #405) ※2026-12-30: この骨子は使わず、[#405 の修正と返信案](#sec-405)を使う |
| [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377) | Adjustable today via `markdown-pdf.styles`, e.g. `h2 { line-height: 1.5; }` |
| [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) | Insert `<div class="page"></div>` for explicit page breaks (prefer the paired form — the self-closing `<div class="page"/>` works for PDF since v2.0.1 but is not normalized in HTML export, see #248); add `pre, table { page-break-inside: avoid; }` via `markdown-pdf.styles` for automatic control |
| [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256) | Watermarks work today with fixed-position CSS via `markdown-pdf.styles` + a `::: container` block — full worked example in the thread |
| [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) | This is standard CommonMark behavior: a single newline inside a paragraph is a soft break and is rendered as a space. Set `"markdown-pdf.breaks": true` to turn every newline into a line break (or put `breaks: true` in the document's YAML front matter for a single file); alternatively end the line with two spaces or leave a blank line |
| [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159) | Two-column output works via markdown-it-container blocks or `column-count: 2` CSS in `markdown-pdf.styles`; note inline `<style>` is sanitized by default since v2.1.0 (`gfm-allow-style` to keep it) |
| [#278](https://github.com/yzane/vscode-markdown-pdf/issues/278) | `clip.*` defines the capture rectangle for png/jpeg screenshot exports only (the descriptions now say "png and jpeg only"); it doesn't affect PDF |
| [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) | Chromium draws native checkboxes as OS widgets; add `appearance: none; -webkit-appearance: none;` in your CSS rule to make custom styles apply, then style the checked state yourself (`input[type=checkbox]:checked { … }`) since this also removes the native check mark; if you only want a different color, `accent-color: red;` recolors the native checkbox. Inspect HTML via `"markdown-pdf.type": "html"` |
| [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) | Thanks for sharing the line-number workaround; closing as an info-sharing thread. Follow [#426](https://github.com/yzane/vscode-markdown-pdf/issues/426) for discussion of built-in support. See the dedicated reply below |
| [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24) | `<img>` の `width`・`height` は v2.1.0 以降のサニタイズでも保持される。既定 CSS の `max-width`・`max-height` は `markdown-pdf.styles` で上書きできる。ぼやけの原因と修正の有無は未確認。現行版でも再現する場合は画像と最小の Markdown を依頼する。専用返信は下記 |

#### [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309) の専用返信

````markdown
As noted above, use `markdown-pdf.outputDirectory` to set the output directory for `convertOnSave`. It accepts an absolute path, a path starting with `~`, or a relative path.

`${workspaceFolder}` is not expanded in this setting. For a Markdown file in a workspace, `"markdown-pdf.outputDirectory": "_.out"` resolves to `_.out` under that file's workspace folder when `markdown-pdf.outputDirectoryRelativePathFile` is `false` (the default). If the setting is `true` or the file is outside a workspace, the path is relative to the Markdown file's directory.

Closing as answered — if this doesn't cover your case, please leave a comment and we'll reopen.
````

和訳(確認用): 「スレッドで案内されているとおり、保存時の変換先は `markdown-pdf.outputDirectory` で指定できます。絶対パス、`~` で始まるパス、相対パスを指定できます。この設定では `${workspaceFolder}` は展開されません。Markdown ファイルがワークスペース内にあり、`markdown-pdf.outputDirectoryRelativePathFile` が `false`（既定値）の場合、`"markdown-pdf.outputDirectory": "_.out"` はそのファイルが属するワークスペースフォルダーの直下の `_.out` を指します。この設定が `true` の場合や、ファイルがワークスペース外にある場合は、Markdown ファイルがあるディレクトリからの相対パスになります。回答済みとしてクローズします。これで解決しない場合はコメントでお知らせください。こちらで再オープンします。」

#### [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316) の専用返信

````markdown
What you pasted is the raw PDF data displayed as text. Open the exported file in a PDF viewer, as suggested above.

If CJK characters show as boxes in the PDF viewer, install a CJK font on the Linux host that generates the PDF (for example, the `fonts-noto-cjk` package on Debian) and export it again.

Closing as answered — if this doesn't cover your case, please leave a comment and we'll reopen.
````

和訳(確認用): 「貼り付けられた内容は、PDF のデータをテキストとして表示したものです。上のコメントのとおり、出力したファイルを PDF ビューアで開いてください。PDF ビューアで中国語・日本語・韓国語の文字が四角で表示される場合は、PDF を生成する Linux 環境に対応するフォント（Debian なら `fonts-noto-cjk` パッケージなど）を入れてから再エクスポートしてください。回答済みとしてクローズします。これで解決しない場合はコメントでお知らせください。こちらで再オープンします。」

#### [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) の専用返信

````markdown
Thanks for sharing the line-number workaround. I'm closing this as an info-sharing thread. Please follow #426 for discussion of built-in line numbering for code blocks.
````

和訳(確認用): 「行番号を表示する回避策を共有していただき、ありがとうございます。情報共有のスレッドとしてクローズします。コードブロックの行番号を組み込み機能としてサポートする件は、#426 の議論をご覧ください。」

#### [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24) の専用返信

````markdown
You can set an image's size with the `width` and `height` attributes on `<img>`. The HTML sanitizer introduced in v2.1.0 preserves both attributes. If the default `max-width: 100%` or `max-height: 100%` limits the displayed size, you can override those rules in a stylesheet configured through `markdown-pdf.styles`.

Closing as answered — if images still look blurry in PDFs exported with v2.2.0 or later, please leave a comment with a sample image and a minimal Markdown file so we can reopen and investigate.
````

和訳(確認用): 「画像のサイズは `<img>` の `width` と `height` 属性で指定できます。v2.1.0 で導入された HTML サニタイズでも、両方の属性が保持されます。既定の `max-width: 100%` や `max-height: 100%` で表示サイズが制限される場合は、`markdown-pdf.styles` に指定したスタイルシートで上書きできます。回答済みとしてクローズします。v2.2.0 以降で出力した PDF でも画像がぼやける場合は、サンプル画像と最小限の Markdown ファイルをコメントで共有してください。再オープンして調査します。」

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
| [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) | [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | You are right — verified. Until the fix, `"<div></div>"` is the correct way to hide the header. ※2026-12-30: この文面は使わず、[#405 の修正と返信案](#sec-405)を使う |
| [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) | [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | v2.1.0 の既定サニタイズは生の `<script>` タグをエスケープし、v2.2.0 ではブロックを内容ごと削除する。YAML front matter を利用する要望は #367 で追跡。専用返信は下記 |
| [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) | [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | Current behavior is as documented (`class='title'` = file name); front-matter title injection is tracked there. |
| [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) | [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) | Interim workaround: hard-code the desired text in `headerTemplate` instead of `<span class='title'>`. |
| [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) | [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | Now technically feasible: puppeteer-core 24 supports an experimental `outline` option, and community PRs #453 / #454 proposing it are open. |
| [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) | [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87) (重複クローズ先) + [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) (PDF しおりの案内先) | 報告者の添付画像は本文内目次とビューアのしおりを両方示している。本文内のリンク付き目次は Markdown All in One の GitHub モードで生成できる。専用返信は下記 |
| [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200) | [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) | Current workaround: author links as `another-file.html` in the source Markdown. |
| [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) | [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) | PDF 出力コマンドはアクティブエディタを対象とし、ファイルパス引数は受け取らない。`tasks.json` の例がある #402 へ案内。専用返信は下記 |
| [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332) | [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) | ワークスペース全体を HTML・PDF に一括出力するフォークの紹介。#99 に #332 の実装例と #402 のタスク設定例を記録して統合クローズ。専用返信は下記 |
| [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) | [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) | 公式 CLI は未提供。PDF 出力コマンドはアクティブな Markdown 文書を対象とする。専用返信は下記 |
| [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) | [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) | 公式 CLI・Docker イメージは未提供。PR #215 は未マージの CLI 試作。専用返信は下記 |
| [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) | [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) | 公式 CLI は未提供。スレッド内の Ubuntu での動作報告と CI 向けのコミュニティ製 Docker イメージの共有に謝意を伝える。専用返信は下記 |
| [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) | [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272) | PDF 出力では相対画像パスを出力元の Markdown から解決する。パスを書き換える回避策と子文書単体のプレビューへの影響は専用返信を参照 |
| [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) | [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) | (共通テンプレートは使わない。本節末尾の専用返信案を使用。※2026-12-31: 実装したため統合はやめ、実装済みとしてクローズする) |

> **2026-12-12 再検証:** 14件と集約先11件([#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87) [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272))はすべて open のまま。変更点: (1) [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) は専用返信へ(下記)。(2) [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) の「we'll go with YAML front matter」は確約に読めるため、PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) が未マージである現状に合わせて「予定の方向」に弱めた。(3) [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) にアウトライン実装 PR [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453)/[#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) の存在を追記。(4) CLI 系3件の `markdown-to-file`(npm v1.5.4、wll8 氏作)は実在するが依存が puppeteer-core 2.x / markdown-it 10 = 本拡張 1.x エンジンベースのため、その旨を明記。

> **2026-12-13 組み替え:** [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) は 2026-09-21 の継続報告が未解決のため **E-7(返信のみ・クローズしない)へ移動**。代わりに、統合先を [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) と決めた [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) を C から受け入れた(14件 → 15件)。

#### [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) の専用返信

````markdown
Duplicate of #367

A `<script>`-based approach conflicts with the default HTML sanitization. v2.1.0 escaped raw `<script>` tags in Markdown, and v2.2.0 removes block-level `<script>` elements along with their contents.

#367 tracks using YAML front matter to supply per-document metadata for PDF headers and footers. Please follow that issue for updates.
````

和訳(確認用): 「#367 の重複です。`<script>` を使う方法は、既定の HTML サニタイズと競合します。v2.1.0 では Markdown 内の生の `<script>` タグをエスケープし、v2.2.0 ではブロックレベルの `<script>` 要素を中身ごと削除します。PDF のヘッダ・フッタに文書ごとのメタデータを YAML front matter から渡す要望は #367 で追跡しています。進捗はそちらをご覧ください。」

#### [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) の専用返信

````markdown
The screenshot shows both a table of contents in the document and bookmarks in the PDF viewer's sidebar. A built-in table of contents is tracked in #87, and PDF bookmarks are tracked in #109. Closing this as a duplicate of #87.

Meanwhile, you can use Markdown All in One to generate a linked table of contents in your Markdown, then export it to PDF. Markdown PDF v2.0.0 and later generate GitHub-compatible heading IDs, so use Markdown All in One's default `github` mode for the links.
````

和訳(確認用): 「スクリーンショットには、本文内の目次と PDF ビューアのサイドバーにあるしおりの両方が写っています。組み込みの目次生成は #87、PDF のしおりは #109 で追跡しています。本件は #87 の重複としてクローズします。当面は Markdown All in One を使って Markdown 本文にリンク付きの目次を生成し、そのファイルを PDF にエクスポートできます。Markdown PDF v2.0.0 以降は GitHub 互換の見出し ID を生成するため、リンクの生成には Markdown All in One の既定の `github` モードを使ってください。」

#### [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) の専用返信

````markdown
Thanks for the suggestion. The PDF export command currently works on the active editor and does not accept file paths as arguments. #402 tracks the same request to export multiple Markdown files from a VS Code task and includes a `tasks.json` example. I’m closing this as a duplicate. Please follow #402 for updates.
````

和訳(確認用)

> ご提案ありがとうございます。現在の PDF 出力コマンドは、アクティブなエディタの文書を対象とし、ファイルパスを引数に指定することはできません。VS Code タスクから複数の Markdown ファイルを出力したいという同じ要望は、`tasks.json` の例がある #402 で追跡しています。本件は重複としてクローズします。今後の進捗は #402 をご確認ください。

#### [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332) の専用返信

````markdown
Thanks for sharing your fork. We’re gathering related work on exporting multiple Markdown files in one operation under #99. Your workspace-wide HTML and PDF export is a useful implementation reference. #402 has a related example of trying to run bulk export from a VS Code task.
````

和訳(確認用)

> フォークを共有していただき、ありがとうございます。複数の Markdown ファイルを一度にエクスポートする話題は #99 に集約しています。ワークスペース全体を HTML・PDF に変換する今回の実装は、その参考になります。関連する #402 には、VS Code タスクから一括出力を試した具体例があります。

集約先 [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) へのコメント

````markdown
Two related references for bulk export:

- #332 shares a fork that exports Markdown files across a VS Code workspace to HTML or PDF.
- #402 shows a `tasks.json` example for trying to export multiple Markdown files from a VS Code task. The current export command uses the active editor and does not accept a file path argument.
````

和訳(確認用)

> 一括出力に関する参考情報が2件あります。
>
> - #332 は、VS Code ワークスペース内の Markdown ファイルを HTML または PDF に一括出力するフォークを紹介しています。
> - #402 は、VS Code タスクから複数の Markdown ファイルの出力を試した `tasks.json` の例を示しています。現行の出力コマンドはアクティブなエディタを対象とし、ファイルパス引数には対応していません。

#### [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) の専用返信

````markdown
Markdown PDF does not currently provide a CLI. The `Markdown PDF: Export (pdf)` command runs inside VS Code and exports the active Markdown document. CLI support is tracked in #128, so I’m closing this as a duplicate. Please follow #128 for updates.
````

和訳(確認用)

> 現在、Markdown PDF は CLI を提供していません。`Markdown PDF: Export (pdf)` は VS Code 内で実行され、アクティブな Markdown 文書を出力します。CLI 対応は #128 で追跡しているため、本件は重複としてクローズします。今後の進捗は #128 をご確認ください。

2026-12-15 確認。`markdown-to-file` の公開ソースに CLI の登録があることと、作者が #128 で紹介していることを確認した。現行環境でのインストールや PDF 出力は未確認のため、返信では案内しない。

#### [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) の専用返信

````markdown
Markdown PDF currently offers no official CLI or Docker image. PR #215 is an unmerged CLI proof of concept. Closing as a duplicate of #128, which tracks CLI support for CI/CD.
````

和訳(確認用)

> 現在、Markdown PDF は公式 CLI や Docker イメージを提供していません。PR #215 は CLI の試作で、まだマージされていません。CI/CD 向けの CLI 対応は #128 で追跡しているため、本件は重複としてクローズします。

#### [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) の専用返信

````markdown
Markdown PDF currently has no official CLI. Thanks for sharing your experience with `markdown-to-file` on Ubuntu and the community Docker image for CI. I’m closing this as a duplicate of #128, where we’re tracking official CLI support.
````

和訳(確認用)

> 現在、Markdown PDF は公式 CLI を提供していません。Ubuntu での `markdown-to-file` の動作報告と、CI 向けのコミュニティ製 Docker イメージの共有をありがとうございます。公式 CLI 対応は #128 で追跡しているため、本件は重複としてクローズします。

#### [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) の専用返信

````markdown
Thanks for the clear example. When exporting `index.md` to PDF, image paths in the included Markdown are resolved relative to `index.md`. In your layout, `assets/item1.png` points to the image in the combined export, but that path can break when previewing `subfolder/item1.md` on its own. I’m closing this as a duplicate of #272, which tracks resolving image paths relative to the included file.
````

和訳(確認用)

> 分かりやすい例をありがとうございます。`index.md` を PDF に出力するとき、include された Markdown 内の画像パスは `index.md` を基準に解決されます。ご提示の構成では、`assets/item1.png` と書けば結合後の PDF で画像を参照できますが、`subfolder/item1.md` を単体でプレビューすると画像が表示されなくなる場合があります。include されたファイルを基準に画像パスを解決する件は #272 で追跡しているため、本件は重複としてクローズします。

#### [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) / [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) 専用返信案(2026-12-13 に C から移動)

> ※2026-12-31: 文書ごとの設定を `feature/front-matter-settings` で実装したため、[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) への統合をやめ、実装済みとしてクローズする文面に差し替えた。根拠・検証メモは C 節の #173 を参照。

返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する。ガイドへのリンクも `master` への反映後に有効になる):

[#82](https://github.com/yzane/vscode-markdown-pdf/issues/82):

````markdown
Thank you for the suggestion, and sorry for the long wait. This is available in version 2.3.0.

Most settings can now be written in the front matter of a document. Your example is written like this:

```yaml
---
markdown-pdf:
  headerTemplate: "<div style=\"font-size: 9px; margin-left: 1cm;\"> <span class='title'></span></div> <div style=\"font-size: 9px; margin-left: auto; margin-right: 1cm; \"> <span class='date'></span></div>"
  format: "A4"
---
```

The names are the setting names without `markdown-pdf.`. They go under `markdown-pdf:`, so that they do not clash with keys that other tools read. If a setting cannot be used, the log of the export shows the reason.

For details, see [Set options per document with front matter](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#front-matter-keys).

I am closing this issue as completed.
````

和訳(確認用): 「ご提案ありがとうございます。長くお待たせしてすみません。バージョン 2.3.0 で使えるようになりました。ほとんどの設定を、文書の front matter に書けます。いただいた例は、次のように書きます。(YAML の例)名前は、設定名から `markdown-pdf.` を除いたものです。ほかのツールが読むキーと重ならないように、`markdown-pdf:` の下に書きます。使えない設定があると、エクスポートのログに理由が記録されます。詳しくは「Set options per document with front matter」を参照してください。対応が完了したので、この issue をクローズします。」

[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147):

````markdown
Thank you for the suggestion, and sorry for the long wait. Settings for one document are available in version 2.3.0, in YAML front matter. Your example is written like this:

```yaml
---
markdown-pdf:
  format: A4
  highlight: false
  orientation: landscape
---
```

The settings go under `markdown-pdf:`, so that they do not clash with keys that other tools read. TOML front matter is not supported.

For details, see [Set options per document with front matter](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#front-matter-keys).

I am closing this issue as completed.
````

和訳(確認用): 「ご提案ありがとうございます。長くお待たせしてすみません。バージョン 2.3.0 で、文書ごとの設定を YAML front matter に書けるようになりました。いただいた例は、次のように書きます。(YAML の例)ほかのツールが読むキーと重ならないように、設定は `markdown-pdf:` の下に書きます。TOML の front matter には対応していません。詳しくは「Set options per document with front matter」を参照してください。対応が完了したので、この issue をクローズします。」

<a id="sec-b7"></a>

### B-7. 1.x で修正済み(3件)

[↑ 対応進捗(フェーズ3)に戻る](#phase-3)

| # | 修正 | 返信骨子(英語) |
|---|---|---|
| [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126) [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) | 1.4.2([#170](https://github.com/yzane/vscode-markdown-pdf/pull/170)) | The "BAD uri lacks scheme" regression came from a VS Code 1.33 `Uri.parse` behavior change and was fixed in v1.4.2 (#170); v2.0.0 replaced the resolution logic entirely with a unit-tested implementation. Note how a relative path in `markdown-pdf.styles` is resolved: with the default `"markdown-pdf.stylesRelativePathFile": false` it is relative to the workspace folder (or to the Markdown file when no folder is open); set it to `true` to resolve it relative to the Markdown file. Closing — if the latest version (v2.2.0+) still misbehaves, leave a comment with your settings and the generated `<link>` href and we'll reopen |
| [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) | 1.5.0 | Since v1.5.0, the default header uses `%%ISO-DATE%%` (renders as `YYYY-MM-DD`). `%%ISO-DATETIME%%` and `%%ISO-TIME%%` are also available. Locale configuration is a separate enhancement proposed in PRs #267 and #418. Closing this issue as the original request has been resolved. |

> **2026-12-12 再検証:** (1) [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126)/[#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) の旧文面は `stylesRelativePathFile` の意味が**逆**だった。既定は `false` = ワークスペースフォルダ基準(フォルダ未オープン時のみファイル基準)、`true` = Markdown ファイル基準(master `src/utils.ts:232-236`、`package.json:197-200`)。#126 には 1.4.2 以降も「同じ問題」コメント(2022-12/2024-01)があり、この既定の誤解が原因と推定されるため、正しい説明が重要。(2) [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) の旧文面「Locale control ... is addressed separately (adopted from PR #267)」は対応済みに読めるが、PR [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) は open・未マージで、master も `--lang=vscode.env.language` 固定のまま(計画のみ)。「計画中・未リリース」と明記した。なお `%%ISO-*%%` は `toISOString()` 由来のため UTC 基準(返信には含めていないが、日付境界の質問が来た場合の参考)。

和訳(確認用):

- #126 / #134: 「『BAD uri lacks scheme』のリグレッションは VS Code 1.33 の `Uri.parse` の挙動変更が原因で、v1.4.2(#170)で修正されました。v2.0.0 では解決ロジック全体をユニットテスト付きの実装に置き換えています。`markdown-pdf.styles` の相対パスの解決方法にご注意ください: 既定の `"markdown-pdf.stylesRelativePathFile": false` ではワークスペースフォルダ基準(フォルダを開いていない場合は Markdown ファイル基準)、`true` にすると Markdown ファイル基準で解決されます。クローズします。最新版(v2.2.0 以降)でも正しく動作しない場合は、設定内容と生成された `<link>` の href を添えてコメントしてください — 再オープンします。」
- #210: 以下の専用返信案を参照。

#### [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) 専用返信案(2026-12-26)

ロケール設定に関する実装・採用の予定は未定のため、関連する提案 PR #267 / #418 の存在のみを説明する。元の要望は v1.5.0 で解決済み。

```markdown
Since v1.5.0, the default header uses `%%ISO-DATE%%` (renders as `YYYY-MM-DD`). `%%ISO-DATETIME%%` and `%%ISO-TIME%%` are also available.

Locale configuration is a separate enhancement proposed in PRs #267 and #418.

Closing this issue as the original request has been resolved.
```

和訳(確認用):

v1.5.0以降、既定のヘッダーは `%%ISO-DATE%%`（`YYYY-MM-DD` 形式）を使用しています。`%%ISO-DATETIME%%` と `%%ISO-TIME%%` も利用できます。

ロケール設定については、PR #267 と #418 で別の機能改善として提案されています。

元の要望は解決済みであるため、本Issueをクローズします。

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

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #289](#g-289)。以下は以前の案。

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

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #431](#g-431)。以下は以前の案。

> 検証: 現行も `uri.fsPath` の実在チェックで弾く構造(仮想 FS 非対応は設計どおり)。警告文言の明示化は **v2.2.0(2026-07-28)で出荷済み**(2.1.0 までは "File name does not get!" のまま)。`capabilities.virtualWorkspaces` 未宣言(宣言すれば仮想 WS でコマンドをグレーアウト可能)。

````markdown
Virtual workspaces that don't expose a real filesystem path (like the Azure DevOps `vscode-vfs` scheme here) are currently unsupported by design: the converter needs a real file path for the temporary HTML, and a Chromium that can run on the extension host. Note this does not affect remote setups like Remote-SSH/WSL, where the extension runs on the remote host and real paths exist. As of **v2.2.0** the cryptic "File name does not get!" message has been replaced with an explicit one: "Cannot determine the file path. Virtual or remote workspaces (e.g. Azure DevOps) are not supported. Save the file to a local folder." Full virtual-workspace support (or declaring `virtualWorkspaces: false` so the commands are greyed out there) is tracked as a backlog/design item. Until then, please save the file to a local folder before exporting.
````

和訳(確認用): 「実ファイルシステムパスを提供しない仮想ワークスペース(本件の Azure DevOps の `vscode-vfs` スキームなど)は、現状設計上サポートしていません。変換には一時 HTML 用の実ファイルパスと、拡張ホスト上で実行できる Chromium が必要です。なお、拡張がリモートホスト側で動作し実パスが存在する Remote-SSH/WSL のようなリモート構成には影響しません。**v2.2.0** で、分かりにくい "File name does not get!" は明示的なメッセージ("Cannot determine the file path. Virtual or remote workspaces (e.g. Azure DevOps) are not supported. Save the file to a local folder.")に置き換えられました。仮想ワークスペースの本対応(または `virtualWorkspaces: false` を宣言してコマンドをグレーアウトすること)はバックログ/設計課題として追跡します。それまでは、エクスポート前にファイルをローカルフォルダへ保存してください。」

#### [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181) — include 記法の誤検出(クラッシュは 2.0.0 で解消、誤検出は残存)

> **2026-12-27 判定:** 現行 Markdown 変換処理で誤検出を実行確認したため、E-1 の修正対象として記録。返信せず open 維持。以下の返信案は投稿しない。

> 検証: 2.0.0 以降、include のファイル不在は例外でなく「INCLUDE ERROR」置換+警告で変換継続(`src/markdown-it-include.ts`、`extension.ts:335-339` 相当)。ただし `INCLUDE_RE = /:\[.+?\]\(\s*(.+?\..+?)\s*\)/`(`src/markdown-it-include.ts:13`)は `text:[link](url)` 形の通常リンクに依然マッチする。

````markdown
Since v2.0.0 a missing include no longer aborts the conversion: you get a warning and an inline "INCLUDE ERROR" marker instead of an ENOENT failure, so the original crash is fixed. However, the underlying false positive — a `text:[link](url)` heading being parsed as an include directive — can still occur. Tightening the include matching is a design decision (compatibility-sensitive); workaround: disable `markdown-pdf.markdown-it-include.enable`, or add a space after the colon.
````

和訳(確認用): 「v2.0.0 以降、include 先のファイルが無くても変換は中断されず、ENOENT エラーの代わりに警告+インラインの "INCLUDE ERROR" マーカーになります(元のクラッシュは修正済み)。ただし根本の誤検出 — `text:[link](url)` 形の見出しが include ディレクティブとして解釈される — は依然発生し得ます。include のマッチング厳格化は互換性に関わる設計判断です。回避策: `markdown-pdf.markdown-it-include.enable` を無効化するか、コロンの後に空白を入れてください。」

> **2026-12-30 修正:** `bugfix/include-url-links` で URL の誤検出を修正した(2.3.0 に含まれる)。上の返信案は使わず、2.3.0 のリリース後に次の返信案を投稿してクローズする(投稿とクローズはユーザーが行う)。

````markdown
Sorry for the long wait. This is fixed in version 2.3.0.

A link to a URL written right after a colon, such as `USB-IF:[Compliance](https://www.usb.org/compliance)`, is no longer taken as an include. Also, since version 2.0.0, an include whose file is not found no longer stops the export.

A link to a local Markdown, text, HTML, SVG or PlantUML file written right after a colon is still an include. To write an ordinary link there, put a space after the colon.

I am closing this issue.
````

和訳(確認用): 「長くお待たせしてすみません。バージョン 2.3.0 で修正しました。`USB-IF:[Compliance](https://www.usb.org/compliance)` のように、コロンの直後に書いた URL へのリンクは、include として扱われなくなりました。また、バージョン 2.0.0 以降は、include 先のファイルが見つからなくても書き出しは止まりません。コロンの直後に書いた、ローカルの Markdown・テキスト・HTML・SVG・PlantUML ファイルへのリンクは、これまでどおり include になります。普通のリンクにするには、コロンの後に空白を入れてください。この issue はクローズします。」

#### [#372](https://github.com/yzane/vscode-markdown-pdf/issues/372) / [#213](https://github.com/yzane/vscode-markdown-pdf/issues/213) — 生成 HTML の CSS リンクが絶対 file:// URL 化される(PR #427 `stylesInline` 待ち)

> 検証: 現行も `resolveHref` が常に絶対 `file://` へ書き換え(`src/utils.ts:234`)。[pr-triage-wave1.md](pr-triage-wave1.md) で PR [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(`stylesInline`: CSS を HTML に埋め込み自己完結化)のマージ採用が決定済みで、PR [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371)/[#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) と同様、**クローズは #427 の develop マージ後**とする。

````markdown
Confirmed: the generated HTML currently always rewrites stylesheet links to absolute `file://` URLs, so it is not portable. We are adopting a `stylesInline` option (PR #427) that inlines the CSS content into the HTML, making the output self-contained — this supersedes the path-preserving approach. Will close this once the feature ships.
````

和訳(確認用): 「確認しました。現状、生成 HTML のスタイルシートリンクは常に絶対 `file://` URL に書き換えられるため、配布可能ではありません。CSS の内容を HTML に埋め込んで自己完結化する `stylesInline` オプション(PR #427)を採用予定で、パス保持アプローチはこれで置き換えられます。この機能の出荷後にクローズします。」

#### [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103) — インラインコードの既定色 #C9AE75 のコントラスト不足

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #103](#g-103)。以下は以前の案。

> 検証: 現行も `styles/markdown-pdf.css:38-41` に `color: #C9AE75` のまま。上書き手段は確立済み(スレッド内に v2 動作確認済みスニペットあり)。既定色の変更はメンテナ判断。open 継続が妥当。
>
> ※2026-12-12: 同じ内容を設定項目として求める新規 issue [#471](https://github.com/yzane/vscode-markdown-pdf/issues/471)(2026-11、open。起票者は更新のたびに拡張同梱 CSS を手で書き換えている)が立ったため、返信に相互参照を追加。#471 側にも同じ `markdown-pdf.styles` スニペットを案内して #103 へ紐付けるとよい(#471 は本書 208 件の範囲外)。

````markdown
You can override this today without touching extension files: add a stylesheet via `markdown-pdf.styles` with `:not(pre):not(.hljs) > code { color: #A31515; }` (a v2-tested snippet is in this thread). The default `#C9AE75` does have poor print contrast; changing the default is a candidate change — keeping this open until decided. (#471 asks for the same thing as a setting — tracking both together here.)
````

和訳(確認用): 「拡張のファイルに触れずに今すぐ上書きできます。`markdown-pdf.styles` で `:not(pre):not(.hljs) > code { color: #A31515; }` の CSS を追加してください(v2 で動作確認済みのスニペットがこのスレッドにあります)。既定の `#C9AE75` は確かに印刷でコントラスト不足です。既定値の変更は候補としつつ、決定までは open のままにします。(#471 も同じ内容を設定項目として要望しています。両方をここでまとめて追跡します。)」

#### [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) — displayHeaderFooter の分割オプション

> 検証: 現状も `"<div></div>"` で片側のみ非表示は可能。[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) 修正(空文字=非表示)が入れば新オプションは不要になる見込み。設計判断として open 継続。
>
> ※2026-12-30: #405 を修正したため、下の文面は使わず、[#405 の修正と返信案](#sec-405)を使う(新しい設定を足さずに要望を満たせるので、クローズに変更)。

````markdown
Today, setting either template to `"<div></div>"` hides that side. Once #405 (empty template = hidden) is fixed, an empty string will also work — so we lean toward that fix rather than adding two new settings, to avoid config churn. Will revisit if the empty-template fix proves insufficient.
````

和訳(確認用): 「現状でも、どちらかのテンプレートに `"<div></div>"` を設定すればその側を非表示にできます。#405(空テンプレート=非表示)が修正されれば空文字でも動くようになるため、設定を増やして複雑化するよりその修正を優先する考えです。空テンプレート修正で不十分な場合は再検討します。」

#### [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263) — `{#custom-id}` カスタム見出し ID 記法

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #263](#g-263)。以下は以前の案。

> 検証: `{#id}` は Pandoc/markdown-it-attrs 拡張記法で、GitHub も VS Code プレビューも非対応。2.0.0 で「GitHub 互換スラッグ」を仕様として明示した以上、対応するなら opt-in の設計判断。

````markdown
Since v2.0.0, heading IDs intentionally follow GitHub / VS Code slug rules, and `{#custom-id}` is a Pandoc-style extension that neither supports — so it's currently rendered as text. Workaround: place `<a id="custom-id"></a>` above the heading. Whether to add markdown-it-attrs-style support as an opt-in setting is an open design decision.
````

和訳(確認用): 「v2.0.0 以降、見出し ID は意図的に GitHub / VS Code のスラッグ規則に従っています。`{#custom-id}` は Pandoc 系の拡張記法で、GitHub も VS Code も非対応のため、現状は本文として描画されます。回避策: 見出しの上に `<a id="custom-id"></a>` を置いてください。markdown-it-attrs 相当のサポートを opt-in 設定として追加するかは未決の設計判断です。」

#### [#370](https://github.com/yzane/vscode-markdown-pdf/issues/370) — 記号スキップ見出しへのアンカー(絵文字は解消、`[ ]` は残存)

> **2026-12-27 判定:** 現行 Markdown 変換処理で checkbox のケースを実行確認したため、E-1 の修正対象として記録。返信せず open 維持。以下の返信案は投稿しない。

> 検証: 絵文字ケースは 2.0.0 で解消(実測 `⬜ 1.2.3 Title`→`-123-title`)。`## [ ] Title` は checkbox プラグインが見出し内の `[ ]` も変換するため GitHub 流スラッグと不一致のまま。修正候補: 見出し内では checkbox 変換をスキップ(GitHub はリスト項目のみ checkbox 化)。

````markdown
Partially fixed in v2.0.0: the emoji case (`## ⬜ 1.2.3 Title` + `#-123-title`) now works with GitHub-compatible slugs. The `## [ ] 1.2.3 Title` case still differs: our checkbox plugin converts `[ ]` even inside headings, so the ID becomes `123-title` instead of GitHub's `--123-title`. Candidate fix (tracked): skip checkbox conversion inside headings, since GitHub only renders task-list checkboxes in list items.
````

和訳(確認用): 「v2.0.0 で部分的に修正済みです。絵文字ケース(`## ⬜ 1.2.3 Title` + `#-123-title`)は GitHub 互換スラッグで動作します。`## [ ] 1.2.3 Title` のケースはまだ異なります。checkbox プラグインが見出し内の `[ ]` も変換するため、ID が GitHub の `--123-title` ではなく `123-title` になります。修正候補(追跡中): GitHub はリスト項目のみタスクリスト化するため、見出し内では checkbox 変換をスキップすることです。」

#### [#295](https://github.com/yzane/vscode-markdown-pdf/issues/295) — エスケープ `\[ ]` の checkbox 誤変換(テキスト消失は解消、エスケープ無効は現存)

> **2026-12-27 判定:** 現行 Markdown 変換処理で報告例3種を実行確認。E-1 に修正対象として記録し #370 と併せて扱う。返信せず open 維持。以下の返信案は投稿しない。

> 検証(実行確認済み): `preceding text \[ ]` → テキスト保持で解消。ただし行頭の `\[ ]` は依然 checkbox 化される。原因は checkbox ルールが `md.core.ruler.push`(`src/markdown-it-checkbox.ts:124-127`)で `text_join` 後に走り、エスケープ由来トークンが判別不能になること。

````markdown
Partially fixed in v2.0.0: preceding text is no longer deleted, and conversion only happens at the start of a line now. However, a line-leading escaped `\[ ]` is still converted to a checkbox — confirmed on the current implementation. Root cause: the checkbox pass runs after markdown-it's `text_join` rule, so escaped brackets are indistinguishable at that point. Keeping the escape-handling part open.
````

和訳(確認用): 「v2.0.0 で部分的に修正済みです。前置テキストが消えることはなくなり、変換は行頭のみになりました。しかし、行頭のエスケープ済み `\[ ]` は依然チェックボックスに変換されます(現行実装で確認済み)。根本原因は、checkbox の処理が markdown-it の `text_join` ルールの後に走るため、その時点ではエスケープ済み括弧を区別できないことです。エスケープ処理の部分は open のままにします。」

#### [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129) — テーブルの縦罫線(仕様=VS Code プレビュー準拠)

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #129](#g-129)。以下は以前の案。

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

> 2026-12-27: v2.2.0 の変換処理で PDF 用の `#icon` が `%23icon` に変換されることを確認。HTML 用変換では保持される。`gfm-allow-style` は検証上 `<style>` を保持し、CHANGELOG の記載と実装に不一致あり。既定モードで中身ごと除去する挙動は v2.2.0。返信せず open を維持し、E-4 に記録。

#### [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) / [#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) — フォルダ一括/ファイル取り込み(include で部分対応)

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #368](#g-368)。以下は以前の案。

> 検証: `:[label](path.md)` include(1.3.0、2.0.0 で自前実装化・再帰対応)で「複数 md → 1 PDF」は手動列挙により可能。フォルダ自動走査([#368](https://github.com/yzane/vscode-markdown-pdf/issues/368))・CSV 変換/presentation([#338](https://github.com/yzane/vscode-markdown-pdf/issues/338))は未対応。

[#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) 向け:

````markdown
Partially available today: create an index.md listing `:[label](file.md)` include directives (recursive; hardened in v2.0.0) and export it as one PDF. Automatic folder enumeration is not implemented (commands operate on the active editor only). Folder-level (bulk) export is tracked under #99, so I'm closing this one in favor of it; the include approach above covers the "single merged PDF" case today.
````

和訳(確認用): 「部分的には今日でも可能です。`:[label](file.md)` の include ディレクティブを列挙した index.md を作り(再帰対応・v2.0.0 で堅牢化)、それを1つの PDF としてエクスポートしてください。フォルダの自動列挙は未実装です(コマンドはアクティブエディタのみ対象)。フォルダ単位の(一括)エクスポートは #99 で追跡しているため、本件はそちらへの統合としてクローズします。『1つの PDF に結合』のケースは、現時点では上記の include 方式で対応できます。」

> ※2026-12-12: [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) は「フォルダ内の各 md を**個別ファイル**として一括出力」の要望で、#368 の「全 md を **1つの PDF に結合**」とは共通部分がフォルダ列挙のみ。旧文面の「その部分は #99 で追跡」は重なりを言い過ぎていたため表現を修正した。結合版の要望を残したい場合は、クローズ時に #99 へ一言メモを残すか、#368 を open のままにする。

[#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) 向け:

````markdown
Markdown and HTML fragments can be imported with `:[label](file.md)` or `:[label](file.html)` include directives (recursive). The files need to be inside the workspace folder that contains your document (or in the folder of the document when it is outside the workspace); other folders can be added with the `markdown-pdf.markdown-it-include.additionalFolders` setting. CSV files cannot be included, and CSV-to-table conversion is not implemented. Presentation mode is out of scope for this extension (dedicated tools like Marp cover it).
````

和訳(確認用): 「Markdown と HTML の断片は、`:[label](file.md)` / `:[label](file.html)` の include ディレクティブで取り込めます(再帰対応)。ファイルは、文書が入っているワークスペースのフォルダの中(文書がワークスペースの外にある場合は、文書のフォルダの中)に置く必要があります。ほかのフォルダは `markdown-pdf.markdown-it-include.additionalFolders` 設定で追加できます。CSV ファイルは include できず、CSV から表への変換も実装していません。presentation モードは本拡張のスコープ外です(Marp など専用ツールの領分です)。」

> ※この返信案は、`bugfix/include-file-access` を含むバージョンのリリース後に使う。

> 2026-12-27: v2.2.0 の include 処理を実行し、Markdown/HTML の取り込みと CSV のプレーンテキスト展開を確認(PDF 生成は未検証)。CSV 等の取り込み拡張の検討対象として E-6 に記録し、返信せず open 維持。

> 2026-12-30: `bugfix/include-file-access` で、include できる種類を Markdown・テキスト・HTML・SVG・PlantUML に限定した。CSV は対象外になり(普通のリンクのまま表示される)、上の返信案を「CSV は取り込めない」に直した。2026-12-27 の記録の CSV の展開は v2.2.0 の動作。

#### [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438) — 保存せずに変換(dirty は反映済み・untitled のみ要保存)

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #438](#g-438)。以下は以前の案。

> 検証: 変換はエディタバッファ(`editor.document.getText()`)を使うため、保存済みファイルの未保存変更は既に反映される。未保存(untitled)文書のみ「Please save the file!」で拒否(出力先と相対リソース解決が元ファイルパスに依存するため)。

````markdown
If the file exists on disk, unsaved changes ARE already exported — conversion reads the editor buffer, not the file on disk. Only never-saved (untitled) documents require saving first, because the output path and relative image/include resolution derive from the source file location. If your case is an untitled document, a save-dialog-based flow would be a design change we can consider — could you confirm?
````

和訳(確認用): 「ファイルがディスク上に存在する場合、未保存の変更は既にエクスポートに反映されます(変換はディスク上のファイルではなくエディタバッファを読みます)。一度も保存していない(untitled)文書だけが先に保存を必要とします。出力先パスと相対的な画像/include の解決が元ファイルの場所に依存するためです。untitled のケースでしたら、保存ダイアログを挟むフローは検討し得る設計変更です — 該当するか確認いただけますか?」

#### [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — front matter からの設定取り込み(2026-12-31 実装)

> ※2026-12-13: 同根の [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) は本件への重複統合クローズとして **B-6 へ移動**した(返信案は B-6 の末尾)。本件が追跡先(canonical)。

> 検証: front matter で `breaks` / `emoji` / `plantumlOpenMarker` / `plantumlCloseMarker`(v1.4.2 以降)と `math.enabled` / `math.katex.macros`(v2.1.0 以降)の per-file 上書きが可能(`src/extension.ts:191-305`。master で読まれるキーはこの6つのみ)。本丸の PDF レイアウト系(`format`/`headerTemplate`/margin 等)と TOML front matter は未対応。3件は同根のため 1 本([#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) を canonical)に統合し、他はそちらへ誘導してクローズ。
>
> ※2026-12-12 訂正: 旧文面の「Partial support exists since v2.0.0」は時期が誤り。front matter の解析と `breaks`/`emoji`/PlantUML マーカーの上書きは **v1.4.2(2020、gray-matter 導入)** からあり、v2.0.0 はパーサを厳格な自前実装に置き換えただけ(`math` は v2.1.0)。また「1本の追跡 issue に統合」と言いながら番号を示していなかったため #173 を明示し、両スレッドで言及されている PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376)(front matter の header/footer テンプレート、open)にも触れた。#173 スレッドにある文書内 `<style>` の回避策は v2.1.0 以降の既定サニタイズで除去される点も注記。

> ※2026-12-31 実装: `feature/front-matter-settings`([spec](superpowers/specs/20261231-02-front-matter-settings-design.md) / [plan](superpowers/plans/20261231-02-front-matter-settings.md))で、余白・用紙・ヘッダーなど、ほとんどの設定を `markdown-pdf:` の下に書けるようにした。上の検証は実装前の記録。TOML は対象外。返信案を、実装済みとしてクローズする文面に差し替えた。PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) の返信案は [pr-triage-wave1.md](pr-triage-wave1.md) の B-6 にある。

返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する。ガイドへのリンクも `master` への反映後に有効になる):

````markdown
Thank you for the suggestion, and thanks to everyone who shared ideas here. Settings for one document are available in version 2.3.0. Write them under `markdown-pdf:` in the front matter:

```yaml
---
markdown-pdf:
  orientation: landscape
  margin:
    right: 10cm
---
```

This changes the orientation and the right margin for that document only. The other margins come from your VS Code settings. Most settings can be used, including the paper size, the header and the footer. The `<style>` examples above are no longer needed for this. With the default `markdown-pdf.sanitize` setting, `<style>` in a document is removed.

For details, see [Set options per document with front matter](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#front-matter-keys).

I am closing this issue as completed.
````

和訳(確認用): 「ご提案ありがとうございます。アイデアを寄せてくださった皆さんにも感謝します。バージョン 2.3.0 で、文書ごとの設定が使えるようになりました。front matter の `markdown-pdf:` の下に書きます。(YAML の例)この例では、その文書だけ、用紙の向きと右の余白が変わります。ほかの余白は VS Code の設定に従います。用紙の大きさ、ヘッダー、フッターなど、ほとんどの設定を使えます。上で紹介されている `<style>` の例は、この目的にはもう必要ありません。`markdown-pdf.sanitize` が既定の設定の場合、文書の中の `<style>` は取り除かれます。詳しくは「Set options per document with front matter」を参照してください。対応が完了したので、この issue をクローズします。」

#### [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) — メタデータ+脚注(2026-12-31 どちらも実装)

> ※2026-12-12 訂正: 上と同じく「since v2.0.0」を v1.4.2 に修正(CHANGELOG 1.4.2 "Avoid to display front matter #157")。
>
> ※2026-12-31 追記: 脚注は `feature/footnotes`、front matter の設定は `feature/front-matter-settings` で実装した。返信案を、両方に対応したことを伝える文面に差し替えた(脚注の文は [pr-triage-wave1.md](pr-triage-wave1.md) の B-5 が元)。

返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する。ガイドへのリンクも `master` への反映後に有効になる):

````markdown
Thank you for the suggestion, and sorry for the long wait. Both are supported in version 2.3.0:

- **Metadata:** YAML front matter is not printed. You can also use it to change settings for one document, such as the paper size, the margins and the header. See [Set options per document with front matter](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#front-matter-keys).
- **Footnotes:** write `[^1]` in the text and `[^1]: note` on its own line. See [Footnotes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/features.md#footnotes).

I am closing this issue as completed.
````

和訳(確認用): 「ご提案ありがとうございます。長くお待たせしてすみません。バージョン 2.3.0 で、どちらにも対応しています。メタデータ: YAML front matter は出力されません。用紙の大きさ、余白、ヘッダーなどの設定を、文書ごとに変えるためにも使えます。「Set options per document with front matter」を参照してください。脚注: 本文に `[^1]`、単独の行に `[^1]: note` と書きます。「Footnotes」を参照してください。対応が完了したので、この issue をクローズします。」

#### [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115) — C# 補間文字列のハイライト(hljs v11 で部分改善)

> 検証: 既定の `tomorrow.css` に `.hljs-subst` 定義なし。`markdown-pdf.highlightStyle` に `github.css` 等を指定すれば解消。既定 CSS への `.hljs-subst` 追加は小修正候補。

````markdown
Partially improved by v2.0.0 (highlight.js v11): setting `markdown-pdf.highlightStyle` to e.g. `github.css` styles `hljs-subst` (interpolated parts) correctly. The bundled default style (`tomorrow.css`) still lacks a `.hljs-subst` rule — adding one is a small candidate fix; keeping open for that.
````

和訳(確認用): 「v2.0.0(highlight.js v11)で部分的に改善しています。`markdown-pdf.highlightStyle` に `github.css` などを指定すれば `hljs-subst`(補間部分)が正しくスタイルされます。同梱の既定スタイル(`tomorrow.css`)には `.hljs-subst` ルールがまだ無く、その追加は小規模な修正候補です。その分だけ open を残します。」

#### [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248) — README の `<div class="page"/>`(PDF 側は 2.0.1 修正、HTML エクスポートと README は残)

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #248](#g-248)。以下は以前の案。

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

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #274](#g-274)。以下は以前の案。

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

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #145](#g-145)。以下は以前の案。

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
| [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58) | `:shortcode:` emoji are PNG-embedded (font-independent); raw Unicode emoji rely on Chromium's font rendering and the fonts available on the system | your OS and a sample file if raw emoji still render blank |
| [#392](https://github.com/yzane/vscode-markdown-pdf/issues/392) | The removed HTML re-serialization step could move content when inline HTML/unclosed tags were involved (same root cause as #353/#384) | a minimal markdown sample if it still reorders |
| [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) | Error -86 (EBADARCH) = an Intel-only Chromium launched on Apple Silicon; v2.x detects mac_arm and downloads the ARM64 build | the Output panel log, plus try `markdown-pdf.executablePath` pointing at your installed Chrome (a separate macOS launch failure on v2.2.0 is tracked in #461) |

#### [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58) 専用返信案(2026-12-26)

macOS での再現・解消は未確認のため、現行の Chromium での改善を断定せず、フォント依存性を説明する。

```markdown
This report predates the v2.x releases: **v2.0.0** (2026-04-13) replaced the bundled ~v80 Chromium with an installed Chrome/Edge or (as of **v2.1.0**) the latest Chrome Stable, and rewrote the HTML pipeline. `:shortcode:` emoji are PNG-embedded (font-independent); raw Unicode emoji rely on Chromium's font rendering and the fonts available on the system.

Given the age of this report, I'm closing it as presumed resolved by those releases. If you still see this on v2.2.0 or later with default settings, please leave a comment with your OS and a sample file if raw emoji still render blank — attaching the output of the `Markdown PDF: Output Diagnostics` command (added in v2.2.0) also helps — and we'll reopen and investigate.
```

和訳(確認用):

本報告はv2.x以前のものです。v2.0.0で同梱のChromium 80系をインストール済みのChrome/Edge（v2.1.0以降は最新のChrome Stableも利用可能）に置き換え、HTML処理も書き直しました。

`:shortcode:` 形式の絵文字はPNG画像として埋め込まれるため、フォントに依存しません。Unicode絵文字はChromiumのフォント描画処理とシステムで利用可能なフォントに依存します。

報告から時間が経過しているため、これらのリリースで解消したと推定し、クローズします。v2.2.0以降の既定設定でも絵文字が表示されない場合は、OSとサンプルファイルをコメントで共有してください。`Markdown PDF: Output Diagnostics` コマンドの出力も添付いただけると助かります。再オープンして調査します。

#### [#192](https://github.com/yzane/vscode-markdown-pdf/issues/192) 専用返信案(2026-12-26)

v2.2.0 と同じ Puppeteer 24.40.0 + Chrome 159 で Markdown 画像を PDF に変換し、pypdf で `/MarkInfo` の `/Marked: true`、`/StructTreeRoot` と `/Figure` の `/Alt` に代替テキストが保持されることを確認した。PDF 生成処理単体の検証であり、Section 508 全体への準拠やビューアでのホバー表示は検証していない。共通テンプレートではなく以下の専用返信案を使用する。

```markdown
The current version generates tagged PDFs by default. I verified that image alt text is preserved in the PDF structure tree using v2.2.0's rendering stack.

Whether alt text appears on hover depends on the PDF viewer. The presence of alt text alone does not guarantee Section 508 compliance.

Please upgrade to v2.2.0 or later and check the generated PDF using an accessibility checker.

Closing as resolved. If alt text is still missing from the PDF structure, please leave a comment with a sample file and we'll reopen and investigate.
```

和訳(確認用):

現行バージョンでは、既定でタグ付きPDFが生成されます。v2.2.0の描画処理を使用して、画像の代替テキストがPDFの構造ツリーに保持されることを確認しました。

マウスオーバー時に代替テキストが表示されるかどうかはPDFビューアに依存します。また、代替テキストが存在するだけでSection 508への準拠が保証されるわけではありません。

v2.2.0以降へアップデートし、アクセシビリティチェックツールで生成されたPDFを確認してください。

解決済みとしてクローズします。PDFの構造に代替テキストが含まれていない場合は、サンプルファイルを添えてコメントしてください。再オープンして調査します。

#### [#233](https://github.com/yzane/vscode-markdown-pdf/issues/233) 専用返信案(2026-12-26)

v2.2.0 と同じ Puppeteer 24.40.0 + Chrome 159 の PDF 生成処理で、Markdown 画像構文、インライン SVG、画像全体をリンクで囲む構文を比較した。pypdf でリンク注釈 `/Link` と `/URI` を確認した結果、画像として埋め込んだ SVG 内部のリンクは出力されず、インライン SVG と画像外側のリンクは保持された。PDF ビューアでの実際のクリック操作は未確認。共通テンプレートではなく以下の専用返信案を使用する。

```markdown
This depends on how the SVG is embedded.

- `![](file.svg)`: Links inside the SVG are not interactive because the SVG is treated as an image.
- Inline `<svg>`: Links inside the SVG are preserved in the PDF. I verified this using v2.2.0's rendering stack.
- `[![](file.svg)](URL)`: You can also make the entire SVG image clickable.

Closing this issue. If links inside an inline SVG are still missing on v2.2.0 or later, please leave a comment with a minimal sample and we'll reopen and investigate.
```

和訳(確認用):

これはSVGの埋め込み方法によって異なります。

- `![](file.svg)`：SVGは画像として扱われるため、内部のリンクは機能しません。
- インライン `<svg>`：SVG内部のリンクはPDFに保持されます。v2.2.0の描画処理で確認しました。
- `[![](file.svg)](URL)`：SVG画像全体をクリック可能にすることもできます。

本Issueをクローズします。v2.2.0以降でもインラインSVG内のリンクが保持されない場合は、最小限のサンプルを添えてコメントしてください。再オープンして調査します。

#### [#299](https://github.com/yzane/vscode-markdown-pdf/issues/299) 再検証・クローズ保留(2026-12-26)

Puppeteer 24.40.0 + Chrome 159 の PDF 生成処理単体で「使用者」を出力したところ、既定の sans-serif、Meiryo、Yu Gothic のいずれも PDF の ToUnicode マッピングで「用」(U+7528) が康熙部首「⽤」(U+2F64) に対応付けられた。pypdf では U+2F64、PyMuPDF では U+7528 として抽出された。起票者が報告した見た目の字形の違いは未確認で、同一の原因とは断定できない。既存の共通返信案ではクローズせず、ユーザーの判断により open を維持する。コメント未投稿。

#### [#343](https://github.com/yzane/vscode-markdown-pdf/issues/343) 専用返信案(2026-12-26)

master の画像変換・サニタイズ処理および標準 CSS と Puppeteer 24.40.0 + Chrome 159 を用い、Markdown テーブル内の Markdown 画像・インライン HTML 画像・HTML テーブル内の HTML 画像を検証した。3件ともブラウザで読み込まれ、PDF 内の画像として PyMuPDF で確認した。報告時のサンプルがないため原因および同一条件での解消は未確認。共通テンプレートより以下の専用返信案を優先する。

```markdown
I tested images in both Markdown and HTML tables using v2.2.0's rendering stack and confirmed that they are included in the exported PDF.

Please upgrade to v2.2.0 or later.

Closing as presumed resolved. If the issue persists, please leave a comment with a minimal Markdown file and the referenced images, and we'll reopen and investigate.
```

和訳(確認用):

v2.2.0の描画処理を使用してMarkdownテーブルとHTMLテーブル内の画像を検証し、PDFに正常に含まれることを確認しました。

v2.2.0以降へアップデートしてください。

解消したと推定し、クローズします。問題が継続する場合は、最小限のMarkdownファイルと参照画像を添えてコメントしてください。再オープンして調査します。

#### [#348](https://github.com/yzane/vscode-markdown-pdf/issues/348) 専用返信案(2026-12-26)

起票者の Markdown、PDF、TTF へのリンクはあるが、今回の実行環境からアクセスできず、同一フォントでの再現・解消は未確認。旧 Skia/PDF のサブセット化処理が原因との断定を避け、以下の専用返信案を使用する。

```markdown
Since the glyph renders correctly in HTML, PNG and JPEG, the issue may be related to Chromium's PDF font embedding or subsetting.

The Chromium rendering stack has been substantially updated since v2.0.0.

Closing as presumed resolved. If the issue still occurs on v2.2.0 or later, please leave a comment with the Markdown sample and TTF file, and we'll reopen and investigate.
```

和訳(確認用):

HTML、PNG、JPEGではグリフが正常に描画されるため、ChromiumのPDFフォント埋め込み処理やサブセット化処理に関連している可能性があります。

v2.0.0以降、Chromiumの描画環境は大幅に更新されています。

解消したと推定し、クローズします。v2.2.0以降でも発生する場合は、MarkdownサンプルとTTFファイルを添えてコメントしてください。再オープンして調査します。

#### [#352](https://github.com/yzane/vscode-markdown-pdf/issues/352) 専用返信案(2026-12-26)

起票者の Markdown サンプルを master のサニタイズ処理・標準 CSS・既定の PDF 設定と Puppeteer 24.40.0 + Chrome 159 で検証した。左右の float はページ1で正しく配置されることを PyMuPDF のテキスト座標で確認。`height: 100vh` の区切り線は印刷可能領域を超え、2ページ目にも線の一部が出力された。拡張機能全体の E2E ではなく PDF 生成処理単体の検証。共通テンプレートではなく以下の専用返信案を使用する。

```markdown
I tested your exact Markdown example using v2.2.0's rendering stack and confirmed that both left and right floats are rendered correctly in the exported PDF.

One thing to note: `height: 100vh` can cause an extra page when the element exceeds the printable area.

Please upgrade to v2.2.0 or later.

Closing as resolved. If the issue persists, please leave a comment and we'll reopen and investigate.
```

和訳(確認用):

提示いただいたMarkdownのサンプルをv2.2.0の描画処理で検証し、左右のfloatがPDFで正常に描画されることを確認しました。

なお、`height: 100vh` は要素が印刷可能領域を超える場合、余分なページが生成される原因となることがあります。

v2.2.0以降へアップデートしてください。

解決済みとしてクローズします。問題が継続する場合はコメントでお知らせください。再オープンして調査します。

#### [#373](https://github.com/yzane/vscode-markdown-pdf/issues/373) 専用返信案(2026-12-26)

報告の文章を再作成し、master の標準 CSS と既定 PDF 設定、Puppeteer 24.40.0 + Chrome 159 で PDF を生成した。pypdf 6.15.0 と PyMuPDF で `A Lot Of Capitalized Words Like Switzerland For Example. Where Is Robert?` を正常に抽出でき、余分な空白は再現しなかった。起票者の添付 PDF および pypdf 4.2.0 での検証は未実施であり、Chromium と pypdf のどちらの更新で解消したかは特定できない。共通テンプレートに代えて以下を使用する。

```markdown
I tested the example text from your report using v2.2.0's rendering stack (Puppeteer 24.40.0 and Chrome 159) and pypdf 6.15.0.

The text was extracted correctly without any extra spaces after capital letters.

Please upgrade Markdown PDF and pypdf to their latest versions.

Closing as resolved. If the issue persists, please leave a comment with the generated PDF and the extracted text, and we'll reopen and investigate.
```

和訳(確認用):

報告いただいた文章をv2.2.0の描画処理（Puppeteer 24.40.0、Chrome 159）とpypdf 6.15.0を使用して検証しました。

大文字の後に余分な空白が入ることなく、テキストが正常に抽出されました。

Markdown PDFとpypdfを最新版へアップデートしてください。

解決済みとしてクローズします。問題が継続する場合は、生成されたPDFと抽出されたテキストを添えてコメントしてください。再オープンして調査します。

#### [#392](https://github.com/yzane/vscode-markdown-pdf/issues/392) 専用返信案(2026-12-26)

master の画像変換・サニタイズ処理と標準 CSS、Puppeteer 24.40.0 + Chrome 159 で起票例を検証した。記載どおりの `![](some image.png)` は未エンコードの空白により画像でなくリテラルとなるため、空白を URL エンコードした実在画像への参照および HTML の `img` タグでも検証し、3パターンとも PyMuPDF で段落順が正常であることを確認した。後者2パターンは画像出力も確認済み。#353 / #384 と同一原因だったかは未確定。以下の専用返信案を使用する。

```markdown
The HTML processing pipeline was rewritten in v2.0.0, removing the HTML re-serialization step that caused related issues such as #353 and #384.

I tested your example with v2.2.0's rendering stack, including Markdown and HTML image syntax, and confirmed that the content order is preserved.

Please upgrade to v2.2.0 or later.

Closing as resolved. If the issue persists, please leave a comment with a reproducible sample and we'll reopen and investigate.
```

和訳(確認用):

v2.0.0でHTML変換処理が書き直され、#353や#384などの関連問題の原因となっていたHTML再シリアライズ処理が廃止されました。

提示いただいたサンプルについて、MarkdownとHTMLの両方の画像記法を用いてv2.2.0の描画処理で検証し、コンテンツの順序が保持されることを確認しました。

v2.2.0以降へアップデートしてください。

解決済みとしてクローズします。問題が継続する場合は、再現可能なサンプルを添えてコメントしてください。再オープンして調査します。

#### [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) 専用返信案(2026-12-26)

master のスタイルシート参照生成と標準 CSS、Puppeteer 24.40.0 + Chrome 159 を用いて起票者の外部 CSS を Windows 上で検証。通常のファイルパスでは指定された Meiryo、32pt、29px が反映され、CDP の実使用フォントと PDF の `/BaseFont` で Meiryo を確認した。起票者の OS・フォントのインストール有無は不明。なお、検証環境の `#` を含む一時ディレクトリの CSS 参照は読み込まれなかったが、font-size と line-height も反映されない別症状である。#299 の Unicode マッピング問題とは区別し、以下の専用返信案を使用する。

```markdown
I tested your CSS with v2.2.0's rendering stack on Windows and confirmed that Meiryo is correctly embedded in the exported PDF.

Please make sure Meiryo is installed in the environment where Markdown PDF runs. If the specified font is unavailable, Chromium may fall back to another font.

Please upgrade to v2.2.0 or later.

Closing as presumed resolved. If the issue persists, please leave a comment with your OS and a sample PDF, and we'll reopen and investigate.
```

和訳(確認用):

Windows環境でv2.2.0の描画処理を使用して提示いただいたCSSを検証し、Meiryoが出力PDFに正しく埋め込まれることを確認しました。

Markdown PDFが実行される環境にMeiryoがインストールされていることを確認してください。指定フォントが利用できない場合、Chromiumは別のフォントを使用することがあります。

v2.2.0以降へアップデートしてください。

解消したと推定し、クローズします。問題が継続する場合は、OSとサンプルPDFを添えてコメントしてください。再オープンして調査します。

#### [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) 専用返信案(2026-12-26)

EBADARCH は実行ファイルと CPU アーキテクチャの不整合を示す。master の `chromium-resolver.ts` が Puppeteer の `detectBrowserPlatform()` を利用し、darwin/arm64 では ARM64 用のブラウザを選択する実装を確認した。起票時の実行ファイルの種類と Apple Silicon 実機での解消は未確認。別の v2.2.0 macOS 起動エラー #461 は open。以下の専用返信案を使用する。

```markdown
Error -86 (EBADARCH) indicates an incompatible executable architecture.

Since v2.0.0, Markdown PDF uses a new Chromium resolver that supports Apple Silicon (ARM64).

Please upgrade to v2.2.0 or later. If the issue persists, try specifying your installed Chrome via `markdown-pdf.executablePath`.

Closing as presumed resolved. If the error still occurs, please leave a comment with the output of the `Markdown PDF: Output Diagnostics` command, and we'll reopen and investigate.

A separate macOS browser launch issue on v2.2.0 is reported in #461.
```

和訳(確認用):

エラー -86（EBADARCH）は、実行ファイルのアーキテクチャに互換性がないことを示しています。

v2.0.0以降、Markdown PDFはApple Silicon（ARM64）に対応した新しいChromium解決処理を使用しています。

v2.2.0以降へアップデートしてください。問題が継続する場合は、`markdown-pdf.executablePath` でインストール済みのChromeを指定してみてください。

解消したと推定し、クローズします。エラーが継続する場合は、`Markdown PDF: Output Diagnostics` コマンドの出力を添えてコメントしてください。再オープンして調査します。

なお、v2.2.0における別のmacOSブラウザ起動問題が #461 で報告されています。

<a id="sec-d2"></a>

### D-2. 個別のソフトクローズ(5件)

[↑ 対応進捗(フェーズ4)に戻る](#phase-4)

> ※2026-12-13 組み替え: 実機確認で結論が確定した [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417)(→ B-3)・[#93](https://github.com/yzane/vscode-markdown-pdf/issues/93)(→ B-4)・[#289](https://github.com/yzane/vscode-markdown-pdf/issues/289)(→ B-9)を D から B へ移した(D-2 8→5、D 全体 20→17)。3件とも v2.2.0 の実エクスポートで確認済み(master を `git archive` で取り出してビルドし、VS Code のテストランナー経由で `extension.markdown-pdf.pdf` を実行。使用ブラウザは既定解決の Chrome)。D に残る17件は、確証は無いが解消の可能性が高いもの。

#### [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425) — 有効化しているだけでフリーズ(v1.5.0 報告)

````markdown
This was reported against v1.5.0. Since v2.0.0, Chromium resolution has been rewritten to use an installed Chrome/Chromium/Edge or an existing cached browser when available.

Please upgrade to v2.2.0 or later.

Closing as presumed resolved. If the freeze still occurs, please leave a comment with the output of the `Markdown PDF: Output Diagnostics` command and describe what you were doing when it occurred. We'll reopen and investigate.
````

和訳(確認用): 「これはv1.5.0に対する報告です。v2.0.0以降、Chromiumの解決処理が書き直され、インストール済みのChrome/Chromium/Edgeやキャッシュ済みのブラウザが利用可能な場合は、それらを使用するようになりました。v2.2.0以降へアップデートしてください。解消したと推定し、クローズします。フリーズが継続する場合は、`Markdown PDF: Output Diagnostics` コマンドの出力と、フリーズ発生時に行っていた操作をコメントでお知らせください。再オープンして調査します。」

> **2026-12-26 再検証:** v1.5.0 と master の起動時処理・Chromium 解決処理を確認した。フリーズの原因は未特定のためダウンロードによる負荷との推測を除き、再発時の診断出力を依頼する文面に変更。自動ダウンロードの無効化は案内しない。

#### [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412) — 形式選択後に何も起きない(v1.x 報告)

````markdown
This was reported against the 1.x series, where a failed Chromium download could end silently. v2.0.0/2.1.0 rewrote the export pipeline and now show an explicit error when Chromium cannot be obtained, and **v2.2.0** goes further: failures report the specific reason (download blocked, auto-download disabled, no usable browser), and a `Markdown PDF: Output Diagnostics` command was added. A failed export should therefore now surface as an error notification and in the "Markdown PDF" output channel instead of ending silently, so I'm closing this. If it still does nothing on v2.2.0 or later, please run `Markdown PDF: Output Diagnostics` from the Command Palette and paste its output in a comment — we'll reopen and investigate.
````

和訳(確認用): 「これは 1.x 系への報告で、当時は Chromium のダウンロード失敗が無反応で終わることがありました。v2.0.0/2.1.0 でエクスポートパイプラインを書き直し、Chromium を取得できない場合は明示的なエラーを表示するようになりました。さらに **v2.2.0** では、失敗時に具体的な理由(ダウンロード遮断・自動ダウンロード無効・使用可能なブラウザ無し)を報告し、`Markdown PDF: Output Diagnostics` コマンドも追加されました。そのため、エクスポートの失敗は無反応で終わらず、エラー通知および『Markdown PDF』出力チャンネルに表示されるはずなので、クローズします。v2.2.0 以降でもまだ何も起きない場合は、コマンドパレットから `Markdown PDF: Output Diagnostics` を実行し、出力をコメントに貼り付けてください — 再オープンして調査します。」

> ※2026-12-12: 旧文面の「Silent failures should therefore no longer happen」は言い過ぎのため弱めた。v2.2.0 でも「Finished と出るが PDF が無い」([#451](https://github.com/yzane/vscode-markdown-pdf/issues/451))、「HTML だけ生成される」([#461](https://github.com/yzane/vscode-markdown-pdf/issues/461))という報告がある(コード上は起動失敗時にトーストが出るため、無通知経路が証明されたわけではない)。

#### [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) — スタイルシートの絶対パス(機能は実装済み・何が失敗したか不明)

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #424](#g-424)。以下は以前の案。

````markdown
Absolute paths are supported and documented — the README's `markdown-pdf.styles` examples use absolute paths, and v2.0.0's resolution logic has unit-test coverage for drive-letter / UNC / posix absolute paths. On Windows, remember to escape backslashes in settings.json (`"C:\\path\\to\\style.css"`). Since the feature itself is supported and covered by tests, I'm closing this. If it still fails on v2.2.0 or later, please leave a comment with the exact path you used, your OS, and what happened — we'll reopen and investigate.
````

和訳(確認用): 「絶対パスはサポート済みで、ドキュメントにも記載されています。README の `markdown-pdf.styles` の例は絶対パスを使っており、v2.0.0 の解決ロジックはドライブレター / UNC / posix の絶対パスをユニットテストでカバーしています。Windows では settings.json 内のバックスラッシュをエスケープしてください(`"C:\\path\\to\\style.css"`)。機能自体はサポート済みでテストにも覆われているため、クローズします。v2.2.0 以降でもまだ失敗する場合は、使用した正確なパス・OS・何が起きたかを添えてコメントしてください — 再オープンして調査します。」

#### [#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) / [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) — プレビューの拡張記法(#369 は GitHub アラート記法の可能性、#403 は別記法)

> ※2026-12-12: [#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) は 2026-11-12 に起票者自身が not planned でクローズしたため(メンテナ判断ではなく、コメントもなし)、アラート記法の追跡先は open の [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) のみとし、実装提案 PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459)(open)に言及する形へ両返信を更新した。

[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) 向け:

````markdown
Thank you for the feature request. This appears to be the same topic as #406, so I'll close this issue and keep the discussion there. If you're referring to a different syntax, please provide a Markdown example.
````

和訳(確認用): 「機能追加のご要望ありがとうございます。#406 と同じ話題と思われるため、今後はそちらで扱うこととし、この Issue はクローズします。別の記法についてのご要望であれば、Markdown の記述例をお知らせください。」

[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) 向け:

> ※2026-12-26: 添付画像で `==text==` と `!!! info Objective` を確認。GitHub アラート記法とは異なり現行コードでは未対応。実エクスポートでの再現確認は行っていない。仕様と代替方法を案内する。

````markdown
The `==text==` highlighting and `!!! info` admonition syntax shown in your screenshots are not currently supported by Markdown PDF. The `markdown-pdf.highlightStyle` setting only affects code-block syntax highlighting.

As a workaround, you can use `<mark>text</mark>` for highlighted text and standard Markdown blockquotes with custom CSS for annotation boxes.

I'm closing this issue as this is a limitation of the supported Markdown syntax rather than an export bug.
````

和訳(確認用): 「スクリーンショットにある `==text==` のハイライト記法と `!!! info` の注釈記法は、現在の Markdown PDF ではサポートされていません。`markdown-pdf.highlightStyle` はコードブロックのシンタックスハイライトにのみ適用されます。代替方法として、テキストのハイライトには `<mark>text</mark>`、注釈ボックスには標準の Markdown 引用記法とカスタム CSS を使用できます。エクスポートの不具合ではなく、対応している Markdown 記法の制約であるため、この Issue はクローズします。」

---
<a id="sec-e"></a>

## E. 残すバックログ — 未対応(47件)

[↑ 対応進捗(対応不要)に戻る](#phase-0)

### E-1. 現存バグ(コードで裏取り済み・修正候補)(6件 + C の #181/#370/#295/#115)

> いずれも本棚卸しでコード照合(必要に応じ実行/実機)により**検証基準の 2.1.0(`bd0296c`)で再現する**ことを確認済み。v2.2.0 の CHANGELOG にもこれらの修正は入っていないため、現行 v2.2.0 でも残存している。修正 issue として優先度高。

| # | 内容と根拠 | 修正候補 |
|---|---|---|
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | **出力パス破壊バグ([#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) を集約済み、2026-12-27)**: 拡張子なしの md ファイルで `path.extname()==''` となり、`filename = mdfilename.replace(ext, '.' + type)`(master `src/extension.ts:124`)が**先頭に `.pdf` を挿入**して出力/一時パスを破壊。パス途中に拡張子文字列を含むディレクトリ名でも誤置換する。代表 Issue #226 は E-7 でトリアージ対応済みだが、修正は未実施のため本節の残課題として扱う。※2026-12-30: `bugfix/output-files` で修正(上の「修正は未実施」は修正前の記述)。[返信案(リリース後)](#sec-226)。※調査メモ: issue 本文はファイル名を `fadsfa.md` と記載しているが、提示された破損パスと実装挙動は拡張子なし(`ext === ''`)の症状と一致する(当初の canonical 選定はこの実装挙動に基づくが、2026-12-27 に #226 を代表とする方針へ変更)。※2026-12-12: [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) に「`.md` ファイルでも発生」の新コメント(2026-09-21)。`exportHtml` が一時 HTML を await なしの `fs.writeFile` で書いてから `page.goto` する点(master `src/extension.ts:475-482`)が別原因の可能性あり — 修正時に併せて確認 | `path.parse` ベースで basename のみ拡張子付替え |
| [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | **空 headerTemplate が Chrome 既定ヘッダにフォールバック(canonical)**: `transformTemplate(config.headerTemplate \|\| '')`(`src/utils.ts:378`)が空文字を素通しし、Chromium printToPDF が既定ヘッダ(日時)を印字することを実機再現。README の「空にすれば隠せる」記述(README.md:584-591 付近)も誤り。[#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) は重複、[#123](https://github.com/yzane/vscode-markdown-pdf/issues/123)/[#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) にも波及 | 明示的な空設定を `'<div></div>'` に置換+README 修正。※2026-12-30: `bugfix/empty-header-footer` で修正。[#405 の修正と返信案](#sec-405) |
| [#329](https://github.com/yzane/vscode-markdown-pdf/issues/329) | **include パスの URL エンコード未デコード**: `src/markdown-it-include.ts` に `decodeURIComponent` が皆無(grep 0件)で、VS Code が挿入する `%20` 入りパスが解決不能。画像側(`src/utils.ts:163`)はデコード済みで include 側だけ欠落 | `existsSync` 失敗時に `decodeURIComponent` を試すフォールバック。※2026-12-30: `bugfix/include-file-access` では未修正(パスの解決は `src/include-access.ts` に移った) |
| [#287](https://github.com/yzane/vscode-markdown-pdf/issues/287) | **HTML エクスポート経路でリモート URL を decodeURIComponent が破壊**: HTML 出力時の `transformImageHref`(`src/utils.ts:564`)が `%2B`→`+` 等の変換をリモート URL にも適用しリンク切れを生む。デコードはローカルパス解決用でリモートには適用すべきでない。※`convertImgPath`(`:162-189`)は冒頭でデコードするもののリモート URL には元の `src` を返すため、PDF 等の経路では破壊しない — バグは HTML 出力経路に限定 | HTML 経路でもリモート URL(http/https)はデコードをスキップ |
| [#301](https://github.com/yzane/vscode-markdown-pdf/issues/301) | **設定説明の typo**: `package.json:891` に `"Oppening delimiter used for the plantuml parser."` が現存 | 1行修正(修正後 B クローズ) |
| [#163](https://github.com/yzane/vscode-markdown-pdf/issues/163) | **タスクリストにリストの黒丸が併存**: `- [x]` が `<ul><li><input...>` になり、`li` へのクラス付与も `list-style` 抑制 CSS も無いため bullet が表示される(GitHub/VS Code プレビューは非表示)。実行確認済み | checkbox プラグインで `task-list-item` クラス付与+既定 CSS に `list-style-type: none` |
| [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181) (C から修正対象として参照) | **include 記法の誤検出**: 2026-12-27、master (v2.2.0) の Markdown 変換処理で報告例 `USB-IF:[Compliance](https://www.usb.org/compliance)` が `INCLUDE ERROR` に置換されることを再現。コロン直後の空白または include 無効化で正常。PDF 全体の実エクスポートは未実施。 | 正常リンクを include と誤認しないよう判定を修正。PR #351 は未マージ。既存 include 構文の互換性と回帰テストを確認。※2026-12-30: `bugfix/include-url-links` で修正([pr-triage-wave1.md](pr-triage-wave1.md) の B-2)。リリース後にクローズ |
| [#370](https://github.com/yzane/vscode-markdown-pdf/issues/370) (C から修正対象として参照) | **見出し内 checkbox 誤変換による ID 不一致**: 2026-12-27、master (v2.2.0) の Markdown 変換処理で `## [ ] 1.2.3 Title` が `id="123-title"` を生成しリンク先の `#--123-title` と不一致になることを再現。checkbox プラグインを外すと `--123-title` となる。絵文字 `⬜` のケースは期待どおり `-123-title`。PDF 全体の実エクスポートは未実施。 | 見出し内で checkbox 変換をスキップし、見出し ID と既存の checkbox 記法の回帰テストを追加 |
| [#295](https://github.com/yzane/vscode-markdown-pdf/issues/295) (C から修正対象として参照) | **エスケープされた checkbox 記法の誤変換**: 2026-12-27、master (v2.2.0) の Markdown 変換処理で行頭の `\[ ]`、`\[ \]`、`\[&nbsp;\]` がすべて checkbox に変換されることを再現。前置テキストの消失は解消済み。checkbox 処理が `text_join` 後のためエスケープ由来トークンを判別できない。 | エスケープ情報を保持する処理位置・判定を検討し、#370 と併せて checkbox プラグインの回帰テストを追加 |
| [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115) (C から修正対象として参照) | **C# 補間文字列の色指定不足**: 2026-12-27、highlight.js 11.11.1 の C# 変換で `{name}` 等に `hljs-subst` が付くこと、v2.2.0 の既定 `styles/tomorrow.css` には同クラスの色指定がないこと、`github.css` にはあることを確認。ブラウザ描画は未検証。 | 既定 CSS に `.hljs-subst` の適切な色指定を追加して補間部分が文字列色を継承しないようにする |

<a id="sec-405"></a>

#### [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) の修正と返信案(関連: [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123))

- **原因:** Chromium は空のテンプレートを「指定なし」とみなし、既定のヘッダー(日時とタイトル)やフッター(ファイルの URL とページ番号)を出力する。フッターの URL は変換用の一時 HTML のフルパスなので、`footerTemplate` を空にすると、フォルダー名やユーザー名が PDF に印字されていた。
- **2026-12-30 修正:** `bugfix/empty-header-footer` で修正し、`develop` にマージ済み。`buildPdfOptions`(`src/utils.ts`)が空文字列の代わりに `<div></div>` を渡すようにした。Chrome 159 で、ヘッダーだけ、フッターだけ、両方を空にした PDF を確認した。
- **影響:** 出力が変わるのは、テンプレートを空文字列にしている場合だけ。`"<div></div>"` や空白1文字による従来の回避策は、これまでどおり使える。隠しても余白(`markdown-pdf.margin.*`)は変わらない。
- **ガイド:** `headers-footers.md` と `options.md` の説明を空文字列に戻した。2.2.0 以前向けの回避策は、最新版に更新すれば済むため書かない(2026-12-30 決定)。
- **2027-01-01:** 4件とも返信・クローズ確認済み。

返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する。ガイドへのリンクも `master` への反映後に有効になる):

[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405):

````markdown
Thank you for the report. This is fixed in version 2.3.0.

Your setting was correct. The browser that creates the PDF treats an empty template as "not set" and prints its own default header instead. Now an empty string hides the header, and the footer stays as it is:

```json
"markdown-pdf.headerTemplate": ""
```

`"markdown-pdf.footerTemplate": ""` hides the footer in the same way.

I am closing this issue as completed.
````

和訳(確認用): 「ご報告ありがとうございます。バージョン 2.3.0 で修正しました。設定は正しく書かれていました。PDF を作成するブラウザーが、空のテンプレートを「指定なし」とみなし、代わりに既定のヘッダーを出力していました。今後は、空文字列を指定するとヘッダーが消え、フッターはそのまま残ります。`"markdown-pdf.footerTemplate": ""` で、同じようにフッターを消せます。対応が完了したので、この issue をクローズします。」

[#385](https://github.com/yzane/vscode-markdown-pdf/issues/385):

````markdown
Thank you for pointing this out. You were right: the documentation said that an empty string hides the header, but it did not work. The same was true for the footer.

This is fixed in version 2.3.0, so both now work as documented. `"<div></div>"` also keeps working, so you do not need to change your settings.

I am closing this issue as completed. The same problem was also reported in #405.
````

和訳(確認用): 「ご指摘ありがとうございます。おっしゃるとおり、ドキュメントには空文字列でヘッダーを消せると書かれていましたが、実際には消えませんでした。フッターも同じでした。バージョン 2.3.0 で修正し、どちらもドキュメントのとおりに動くようになりました。`"<div></div>"` も引き続き使えるので、設定を変える必要はありません。対応が完了したので、この issue をクローズします。同じ問題は #405 でも報告されていました。」

[#331](https://github.com/yzane/vscode-markdown-pdf/issues/331):

````markdown
To remove the date and the file name, set the header template to an empty string. The footer with the page numbers stays:

```json
"markdown-pdf.headerTemplate": ""
```

This works in version 2.3.0 and later, so please update the extension if you are on an earlier version.

For details, see [Hide only the header or only the footer](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#hide-header-or-footer).

I am closing this issue as answered. If this does not work for you, please leave a comment.
````

和訳(確認用): 「日付とファイル名を消すには、ヘッダーのテンプレートに空文字列を指定してください。ページ番号のあるフッターは残ります。バージョン 2.3.0 以降で使えるので、それより前のバージョンをお使いの場合は拡張機能を更新してください。詳しくは「Hide only the header or only the footer」を参照してください。回答済みとしてクローズします。うまくいかない場合はコメントでお知らせください。」

[#123](https://github.com/yzane/vscode-markdown-pdf/issues/123):

````markdown
Thank you for the suggestion, and sorry for the late reply.

You can now hide the header or the footer separately by setting its template to an empty string. This hides the header and keeps the footer:

```json
"markdown-pdf.headerTemplate": ""
```

This works in version 2.3.0 and later. The `"<div></div>"` you are using also keeps working.

Since this covers what the two options would do, I decided not to add them, and I am closing this issue. For details, see [Hide only the header or only the footer](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#hide-header-or-footer).
````

和訳(確認用): 「ご提案ありがとうございます。返信が遅くなり申し訳ありません。テンプレートに空文字列を指定すると、ヘッダーとフッターを別々に消せるようになりました。上の例では、ヘッダーを消してフッターを残します。バージョン 2.3.0 以降で使えます。お使いの `"<div></div>"` も引き続き使えます。2つのオプションで行いたいことはこれでできるため、オプションは追加せず、この issue をクローズします。詳しくは「Hide only the header or only the footer」を参照してください。」

### E-2. 実装候補として有望(低コスト・高価値)(10件)

| # | 内容 | 実装メモ |
|---|---|---|
| [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) / [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | PDF アウトライン(しおり)生成。[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) が PDF ブックマーク系 canonical([#391](https://github.com/yzane/vscode-markdown-pdf/issues/391)/[#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) の集約先)。※2026-12-12: 同一要望の新規 issue [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) と実装 PR [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453)/[#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) が open(いずれも本書の範囲外) | 現行 puppeteer-core ^24.40 は `page.pdf({ outline: true })`(experimental)対応済み。`buildPdfOptions`(`src/utils.ts:368-388`)に 1 オプション+設定露出のみ |
| [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | front matter → ヘッダ/フッタ/タイトル変数展開の canonical([#193](https://github.com/yzane/vscode-markdown-pdf/issues/193)/[#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) の集約先) | Wave 1 PR 棚卸しで PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) 採用済み(計画 B-6。※2026-12-30: front matter の対応設定を増やすときにまとめて対応することにし、それまで保留。※2026-12-31: 設定としての指定は `feature/front-matter-settings` で実装した。値の差し込みは含まないため、本件は open のまま)。`parseFrontMatter` 基盤は 2.0.0 で実装済み |
| [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) | title から `.md` 拡張子を除去([#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) の集約先)。現行は `path.basename(uri.fsPath)` 固定 | `path.parse().name` 化+front matter `title` 優先([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)/[#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) と併せて設計) |
| [#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) | 生成 HTML の `<title>` を front matter で指定 | 同上(title 系でまとめて対応) |
| [#261](https://github.com/yzane/vscode-markdown-pdf/issues/261) | PDF プロパティ(Title/Subject/Author/Keywords)。Chromium は `document.title`→`/Title` のみ(実機確認) | /Title は title 系対応で改善。他フィールドは pdf-lib 等の後処理が必要=設計判断 |
| [#108](https://github.com/yzane/vscode-markdown-pdf/issues/108) | 定義リスト(markdown-it-deflist) | 公式プラグイン追加のみ |
| [#229](https://github.com/yzane/vscode-markdown-pdf/issues/229) | 脚注(markdown-it-footnote)。[#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) の脚注分の集約先 | 公式プラグイン追加のみ。2.3.0 で対応し、2027-01-01 に返信・クローズ確認済み |
| [#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) / [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) | GitHub アラート記法(`> [!NOTE]`)。完全に同一要望のため 1 本に統合推奨(賛同コメントあり・需要高)。[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)(D)は同じ話題として集約済み。#403 は別記法と確認。※2026-12-12: #364 は 2026-11-12 に起票者自身が not planned でクローズ済み → 追跡先は open の #406 のみ。実装提案 PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) が open | markdown-it-github-alerts 等で実装可能 |

### E-3. リンク/パス変換系(4件)

- **[#219](https://github.com/yzane/vscode-markdown-pdf/issues/219)**(canonical)— リンク拡張子の書き換えオプション(`.md`→`.html`/`.pdf`)。[#200](https://github.com/yzane/vscode-markdown-pdf/issues/200)(B-6 で重複クローズ)と [#142](https://github.com/yzane/vscode-markdown-pdf/issues/142) の実質的救済策。現行コードは `<a href>` に一切手を入れていない(`src/extension.ts:207-215` の renderer 差し替えは img のみ)。
- **[#142](https://github.com/yzane/vscode-markdown-pdf/issues/142)** — 相対リンクの絶対 file:// 化は Chromium print-to-PDF の上流バグ(crbug 931511)。拡張側での直接修正は不能で、[#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) が唯一の緩和策候補。
- **[#379](https://github.com/yzane/vscode-markdown-pdf/issues/379)** — 相対リンクへの URL プレフィックス付加オプション(PR 協力の申し出あり)。適用対象(a/img)の設計要検討。
- **[#311](https://github.com/yzane/vscode-markdown-pdf/issues/311)** — include 済みファイルへのリンクを文書内アンカーに変換。ニッチな要望。

### E-4. 画像系(6件 + C の #169)

- **[#272](https://github.com/yzane/vscode-markdown-pdf/issues/272)**(canonical)— include された子文書内の相対画像パスがリベースされない(`src/markdown-it-include.ts` はテキスト展開のみ。画像は親文書基準で解決)。[#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) は B-6 で重複クローズ。
- **[#393](https://github.com/yzane/vscode-markdown-pdf/issues/393)** — 大きい画像がページ境界で分断。既定 CSS への `img { break-inside: avoid }` 追加+FAQ 記載を検討([#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) の空白ページと表裏の関係で、1件にまとめて設計可)。
- **[#390](https://github.com/yzane/vscode-markdown-pdf/issues/390)** — `![](url =WxH)` サイズ記法(markdown-it-imsize)。非標準構文の採否は設計判断。HTML `<img width>` は sanitize 後も有効で回避可。[#303](https://github.com/yzane/vscode-markdown-pdf/issues/303)(imsize 対応)と同件のため統合推奨。
- **[#303](https://github.com/yzane/vscode-markdown-pdf/issues/303)** — markdown-it-imsize 対応([#390](https://github.com/yzane/vscode-markdown-pdf/issues/390) と統合)。
- **[#236](https://github.com/yzane/vscode-markdown-pdf/issues/236)** — HTML 出力の画像 base64 埋め込みオプション。フォントは既に data URI 埋め込み実装があり技術的下地あり。[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(stylesInline)と合わせ「自己完結 HTML」路線で設計可。

  **2026-12-29 実装:** `feature/embed-images` で `markdown-pdf.embedImages` を実装した(2027-01-01 返信・クローズ確認済み)。返信案(2.3.0 のリリース後に、文面の承認を得てから返信とクローズを一度に行う):

  ````markdown
  Thank you for the suggestion. This is available in version 2.3.0.

  When `markdown-pdf.embedImages` is set to `true`, local images written in Markdown syntax or with an `img` tag are embedded in the exported HTML file as base64. This covers both cases you describe: sending the HTML file to someone, and exporting it to another folder with `markdown-pdf.outputDirectory`.

  Images on the web stay links. If you also use your own stylesheets, the new `markdown-pdf.stylesInline` option embeds the local ones listed in `markdown-pdf.styles`.

  I am closing this issue as completed.
  ````

  和訳(確認用): 「ご提案ありがとうございます。バージョン 2.3.0 で使えるようになりました。`markdown-pdf.embedImages` を `true` にすると、Markdown の画像記法か `img` タグで書いたローカル画像が、Base64 で HTML ファイルに埋め込まれます。HTML を人に送る場合と、`markdown-pdf.outputDirectory` で別のフォルダに出力する場合の、どちらにも対応します。Web 上の画像はリンクのままです。独自のスタイルシートを使っている場合は、新しい `markdown-pdf.stylesInline` で、`markdown-pdf.styles` に指定したローカルのスタイルシートも埋め込めます。対応が完了したので、この issue をクローズします。」
- **[#90](https://github.com/yzane/vscode-markdown-pdf/issues/90)** — `/` 始まりパスのワークスペースルート基準解決(VS Code プレビュー互換)。`resolveHref` に類似分岐が既にあり実装容易。対応の候補(対応するかは別途検討)。詳細は [Wave 3](issue-triage-wave3.md#sec-90)。

- **[#169](https://github.com/yzane/vscode-markdown-pdf/issues/169)** — PDF 用画像パス変換で `image.png#icon` が `image.png%23icon` になり、フラグメントとして扱えないことを v2.2.0 の変換処理で確認(HTML 出力用変換では保持、PDF 生成自体は未検証)。実ファイル名中の `#` との互換性を考慮して修正方法を検討する。

### E-5. 一括出力/CLI/自動化(3件・いずれも canonical)

- **[#99](https://github.com/yzane/vscode-markdown-pdf/issues/99)** — フォルダ/プロジェクト一括エクスポート([#332](https://github.com/yzane/vscode-markdown-pdf/issues/332)/[#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) の集約先)。**一部に対応(2027-01-01、[右クリックメニューの設計](superpowers/specs/20261231-06-context-menu-design.md)、未リリース):** エクスプローラーで複数の Markdown ファイルを選び、右クリックからまとめて書き出せる。フォルダを指定した書き出しは未対応なので、open のまま残す。
- **[#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)** — CLI 対応([#165](https://github.com/yzane/vscode-markdown-pdf/issues/165)/[#253](https://github.com/yzane/vscode-markdown-pdf/issues/253)/[#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) の集約先)。変換パイプラインが vscode API に密結合のため大規模な分離リファクタが必要。
- **[#402](https://github.com/yzane/vscode-markdown-pdf/issues/402)** — コマンドへの URI 引数対応([#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) の集約先)。ハンドラが引数を無視することをコードで確認済み(`src/extension.ts:58-63`)。CLI 化より小規模で実現可能な独立機能。2027-01-01 から、エクスプローラーのメニューが渡す選択の一覧(`vscode.Uri` の配列)は受け取る(未リリース)。タスクやキー割り当てから渡す文字列のパスには、引き続き対応していない。

### E-6. その他の機能要望・改善検討(15件 + C の #338/#269/#441)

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
| [#398](https://github.com/yzane/vscode-markdown-pdf/issues/398) | 出力形式ごとの highlightStyle(設定スキーマ拡張で可能)。 2026-12-31: 設定は追加せず、既存の `markdown-pdf.styles` での書き方をガイドに追加。返信案は [pr-triage-wave1.md](pr-triage-wave1.md) の B-8 |
| [#426](https://github.com/yzane/vscode-markdown-pdf/issues/426) | コードブロックの行番号(パッチ提案は 1.x の template 直改造ベースで 2.x には直接適用不可。オプトイン設定として再設計要。[#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) の後継) |
| [#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) | ファイル取り込みの拡張要望。Markdown/HTML 取り込みは v2.2.0 の include 処理で確認済み、CSV は v2.2.0 ではテキストとして取り込めたが、`bugfix/include-file-access` で include の対象外になった(表変換も未対応)。プレゼンテーション機能は対象外。 |
| [#269](https://github.com/yzane/vscode-markdown-pdf/issues/269) | VS Code on the Web 対応。現行は Node.js のファイルアクセスとローカル Chromium に依存。HTML のみの対応も含め設計検討対象(対応予定は未定)。 |
| [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441) | 企業プロキシ環境での Chromium ダウンロード。最新版確認の `fetch` でプロキシが明示的に指定されていない点を改善検討(拡張ホストによる処理は未検証)。企業プロキシ実環境での再現・解消は未確認。設定方法は R11 に記載する。 |
| [#359](https://github.com/yzane/vscode-markdown-pdf/issues/359) | GitHub Discussions の有効化(コード外・オーナー判断) |
| [#440](https://github.com/yzane/vscode-markdown-pdf/issues/440) | Marketplace パブリッシャのドメイン検証(コード外・オーナー任意判断) |

<a id="sec-e7"></a>

### E-7. 棚卸し後の継続報告あり・要調査(3件)— 2026-08-08 追加

[↑ 対応進捗(フェーズ5)に戻る](#phase-5)

> 2026-07-13 の検証時点ではクローズ候補(A-1 / D-1 / B-6)だったが、その後スレッドに**再発・継続の報告**が付いたもの。v2.2.0 の CHANGELOG に該当する修正は無く、コードでの再現裏取りもできていない(= E-1 とは性質が異なる)ため、クローズせず**継続調査**として残す。返信は「解消済み」と断定せず、切り分けに必要な情報を求める形にする。

| # | 継続報告の内容 | 対応判断の根拠 |
|---|---|---|
| [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) | 2026-07-20 のコメントで、macOS 26.5.2 / VS Code 2.129.1 でも「拡張は active になっているのにコマンドが出ない」「既知の回避策も効かない」と再発報告 | 当初は「VS Code 1.31(2019)で解消」としていたが、この報告はそれを否定する。v2.2.0 CHANGELOG に該当修正なし。`package.json` のコマンドパレット表示は現在も export 系 6 コマンドすべてが `"when": "resourceLangId == markdown"` 条件付き(`extension.markdown-pdf.diagnostics` のみ無条件)で、Markdown 以外にフォーカスがあると出ない構造は残っている |
| [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) | 2026-07-27 のコメントで、「emoji を除くと生成 PDF が >4MB から <700KB(ある文書では 200KB)まで減った」「`:balloon` も動かなかった」と継続報告 | 当初は D-1(新しい PDF backend のフォントサブセットで解消見込み)としていたが、この報告はそれを否定する。v2.2.0 CHANGELOG に emoji / フォントサブセット関連の修正なし。なお報告中の `:balloon` は短縮記法として不正で、正しくは前後をコロンで挟む `:balloon:`(※2026-12-12 訂正: `balloon` は同梱データに存在するため「データセット未収録」の可能性は無い。記法ミスか `markdown-pdf.emoji` 無効かを返信で確認する) |
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | 2026-09-21 のコメントで、「`.md` ファイルでも発生し続ける」と継続報告(一時 HTML 書き込みの await と `os.tmpdir()` 利用の提案付き)。※2026-12-13 に B-6 から移動 | 当初は [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408)(拡張子の誤置換バグ)への重複クローズ予定だったが、通常の `.md` ファイルでの失敗は #408 では説明できない。master の `exportHtml` は一時 HTML を await なしの `fs.writeFile` で書いてから `page.goto` しており(`src/extension.ts:475-482`)、これが別原因の可能性がある(未検証)。なお旧文面の「このスレッドで根本原因確認済み(拡張子なし)」は不正確で、拡張子なしを報告したのは報告者本人ではなく第三者(2022-08-12)。報告者のパス(`…/Requirements.pdf/TechRphRequirements_tmp.html`)は別変種か同名フォルダの可能性があり断定できない。※2026-12-30: `bugfix/output-files` で修正。一時 HTML の書き込みも待つようにした。情報は求めず、リリース後に返信してクローズする([返信案(リリース後)](#sec-226)) |

> **2026-12-12 再検証:** 両 issue とも上記コメント(#113: 2026-07-20、#135: 2026-07-27)以降の新規コメントなし・open のまま。修正点: (1) [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) — コメント主は VS Code を「v2.129.1」と書いており(2.x は存在せず誤記と思われる)拡張の版数も未記載のため、VS Code の正確な版数も尋ねる。また旧文面は「プレビューの webview にフォーカスがあるとコマンドが隠れる」と断定していたが、現行 VS Code では逆に「一覧には出るが `No active Editor!` で失敗する」という報告([#456](https://github.com/yzane/vscode-markdown-pdf/issues/456)、修正 PR [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) open)があるため、断定を外して #456 を案内。なお `when` 条件付きは「export 5種+settings」の6コマンドで、返信文面への影響はなし。(2) [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) — 旧文面は「`:balloon:` が描画されなければ同梱絵文字データセットの不足(#258)」としていたが、`balloon` は同梱データに存在する(master `data/emoji.json:155`、`emoji-images/pngs/balloon.png`)。上の表の「絵文字データセット未収録の可能性」も誤りで、可能性は記法ミス(閉じコロン欠落)か `markdown-pdf.emoji` 無効のいずれか。最終段落を差し替えた。

#### [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) 返信案(クローズしない)

> ※2027-01-01: 返信文は書き直した。投稿に使う文面は [G 節の #113](#g-113)。以下は以前の案。

> **2026-12-31 追記:** 文中の [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) は `bugfix/export-from-preview` で修正した(未リリース)。リリース後に投稿するときは、2. の括弧書き「If the Markdown *preview* tab has focus, …」と、和訳の同じ部分を除く。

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

#### [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) 返信案(検証後クローズ)

> **2026-12-27 対応方針変更:** 公開済み v2.2.0、Windows 11、VS Code 1.151.1、Chrome 159.0.8154.113 で実エクスポートを検証。既定フォントでは絵文字なし 25,193 bytes、Unicode 絵文字1個 57,778 bytes、短縮記法1個 30,188 bytes、20段落の絵文字なし 30,985 bytes、Unicode 20個(9種類) 377,622 bytes、短縮記法20個 92,630 bytes。Noto Color Emoji をインストールし、各絵文字にインラインでフォントを明示した比較では Segoe UI Emoji 1個 58,088 bytes / 20個 382,661 bytes、Noto Color Emoji 1個 28,976 bytes / 20個 90,542 bytes。20個の PDF の Form XObject は Segoe UI Emoji 195 個、Noto Color Emoji 10 個。Chrome 単体でも再現し、CDP で Noto Color Emoji の使用を確認した。フォント全体の埋め込みは確認されず、数 MB の増加も今回の環境では再現せず。外部 CSS での切り替えは確認できなかったので、インライン指定の結果を採用。起票者と同一バージョンのフォント・環境までは未確認。現行での検証結果を伝えてクローズする。

````markdown
I tested this with Markdown PDF v2.2.0, Chrome 159, and Noto Color Emoji on Windows 11.

The generated PDF was approximately 29 KB with one Unicode emoji and 91 KB with 20 emoji (9 distinct characters).

Although emoji can increase the PDF size depending on the font and Chromium's rendering behavior, I could not reproduce the reported multi-megabyte increase in the current version.

I'm therefore closing this issue.
````

和訳(確認用): 「Windows 11 上で Markdown PDF v2.2.0、Chrome 159、Noto Color Emoji を使用して検証しました。生成された PDF は、Unicode 絵文字1個の場合で約29 KB、20個（9種類）の場合で約91 KBでした。フォントや Chromium の描画処理によって PDF サイズが増加することはありますが、現行バージョンでは報告されている数MB単位の増加は再現しませんでした。そのため、この Issue はクローズします。」

<a id="sec-226"></a>

#### [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) 返信案(リリース後)

> **2026-12-27 実エクスポート検証・集約先変更:** 公開済み v2.2.0 / Windows 11 / VS Code 1.151.1 / Chrome 159.0.8154.113 で `control.md` は PDF 出力成功、拡張子なしの `no-extension` (Markdown 言語モード) と `notes.md/test.md` は出力失敗。前者は `.pdf` がフルパス先頭に挿入され、後者は `notes.pdf/test.md` に誤変換され、いずれも一時 HTML 書き込み時の `ENOENT` と Chromium の `net::ERR_FILE_NOT_FOUND` をログで確認した。`mdfilename.replace(ext, '.' + type)` が原因。通常の `.md` での一時 HTML 書き込み競合は未再現。#226 は起票が古くコメント4件(うち #408 と同一報告および一時 HTML 処理の提案)、#408 はコメントなしのため、#226 を代表 Issue として open 維持し #408 を重複クローズする方針に変更した。

> ユーザー判断により #226 への返信は不要。代表 Issue として現状を維持し、#408 は個別承認を得て重複クローズ済み。

> 返信なし・open 維持は、修正の前の判断。リリース後に返信してクローズする。

- **2026-12-30 修正:** `bugfix/output-files` で修正。

返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する。投稿者に確認や再テストは頼まない):

````markdown
Sorry for the long wait. Two cases of this error are fixed in v2.3.0:

- the Markdown file has no extension
- the name of a parent folder contains the extension of the file, as in `notes.md/test.md`

In both cases the extension built a wrong path for the output and temporary files. The export now also waits until the temporary HTML file is written before the browser opens it. The temporary file stays next to the Markdown file, because relative links and images are resolved from there.
````

和訳(確認用): 「長くお待たせしてすみません。このエラーのうち、次の2つの場合を v2.3.0 で修正しました。(1) Markdown ファイルに拡張子がない場合、(2) `notes.md/test.md` のように、親フォルダの名前にファイルの拡張子が含まれる場合。どちらも、出力ファイルと一時ファイルのパスを誤って作っていました。また、一時 HTML の書き込みが終わるのを待ってから、ブラウザで開くようにしました。相対リンクと画像はそこから解決されるため、一時ファイルは引き続き Markdown の隣に作ります。」

#### [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) 返信案(#226 へ重複統合)

````markdown
This is the same issue as #226, so I'll close this as a duplicate and keep the discussion there.
````

和訳(確認用): 「#226 と同じ問題のため、重複としてクローズし、今後はそちらで扱います。」

### 重複統合マップ(Wave 2 全体)

- 出力パス破壊・一時 HTML 処理: **[#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)**(アンカー) ← [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408)(2026-12-27 方針変更。パス誤生成は実機確認済み、一時 HTML 書き込み競合は未再現。2026-12-30: `bugfix/output-files` で修正)
- 空テンプレート: **[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405)**(アンカー)← [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385)(関連: [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331))
- front matter 変数: **[#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)**(アンカー)← [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396)(関連: per-file 設定 [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147)/[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) → [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) を canonical 推奨)。※2026-12-13: [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) は [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) への重複統合として B-6 でクローズ、[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) は C で open 維持。※2026-12-31: `feature/front-matter-settings` で実装したため、統合はせず、3件ともリリース後に返信してクローズする
- title 改善: **[#209](https://github.com/yzane/vscode-markdown-pdf/issues/209)**(アンカー)← [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158)(関連: [#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) [#261](https://github.com/yzane/vscode-markdown-pdf/issues/261))
- PDF しおり: **[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)**(アンカー)← [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378)(2026-12-31 に重複へ変更。返信案は [Wave 3](issue-triage-wave3.md))
- リンク拡張子変換: **[#219](https://github.com/yzane/vscode-markdown-pdf/issues/219)**(アンカー)← [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200)(関連: [#142](https://github.com/yzane/vscode-markdown-pdf/issues/142))
- include 画像パス: **[#272](https://github.com/yzane/vscode-markdown-pdf/issues/272)**(アンカー)← [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220)
- 一括エクスポート: **[#99](https://github.com/yzane/vscode-markdown-pdf/issues/99)**(アンカー)← [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332)(フォークを実装例として参照し、統合クローズ)/ [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368)(C 判定: include による部分解消を説明したうえで #99 へ統合クローズ。C 節参照)。VS Code タスクからの起動とファイル指定は [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) を参照。
- CLI: **[#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)**(アンカー)← [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304)
- タスク/引数: **[#402](https://github.com/yzane/vscode-markdown-pdf/issues/402)**(アンカー)← [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143)
- GitHub アラート記法: **[#406](https://github.com/yzane/vscode-markdown-pdf/issues/406)**(アンカー。[#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) は 2026-11-12 に起票者が not planned でクローズ済み。実装提案 PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) open。[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) は同じ話題として集約済み。#403 は別記法のため対象外)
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
| R1 | ヘッダだけ/フッタだけを隠す方法。空文字 `""` では Chrome 既定のヘッダ(日時・タイトル)が出てしまう。現時点で効くのは `"<div></div>"`(Chrome 158 で確認済み) | `markdown-pdf.displayHeaderFooter` の説明が「To hide the header: `"markdown-pdf.headerTemplate": ""`」と案内しており**誤り**。[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) の修正までは `"<div></div>"` を案内すべき。※2026-12-30: #405 を修正し、ガイドの説明も空文字列に直した。残りはリリース後の返信だけ([返信案](#sec-405)) | [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123)([#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) は E-1) |
| R2 | front matter で文書ごとに上書きできるキーの一覧(`breaks` / `emoji` / `plantumlOpenMarker` / `plantumlCloseMarker` / `math.enabled` / `math.katex.macros` の6つのみ)。PDF レイアウト系は未対応 | ※2026-12-31: `feature/front-matter-settings` でほとんどの設定に対応し、ガイドの説明も書き直した。以下は当時の記録。一覧が無い。さらに FAQ「Why is my front matter no longer parsed?」の例が `"markdown-pdf": displayHeaderFooter: true` で、**効かない設定が効くように読める** | [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) |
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
| R15 | `guide/en/features.md` / `guide/ja/features.md` の Heading IDs 節(`heading-ids`) | `{#custom-id}` 記法は未対応。任意アンカーの回避策として見出し直前に `<a id="custom-id"></a>` を置き、`[link](#custom-id)` で参照する例を追記。現行 Markdown 変換処理で HTML の ID とリンクの生成を確認済み。公開前に実エクスポートで PDF 内リンクの動作も確認する。README は既存ガイドリンクを維持。（2026-12-29: `feature/triage-documentation` で追記。実エクスポートした PDF でリンク先が見出しのページになることを確認済み。アンカーは `features.md#custom-heading-id`） | [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263) |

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

1. 「headerTemplate を空にすればヘッダを隠せる」記述の誤り(→ [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) 修正とセット)※2026-12-30: 修正に合わせて、ガイドの説明を空文字列に戻した
2. ヘッダ/フッタ内の画像は base64 data URI のみ可、外部 URL/ファイル不可の FAQ 追記([#59](https://github.com/yzane/vscode-markdown-pdf/issues/59)/[#140](https://github.com/yzane/vscode-markdown-pdf/issues/140)/[#191](https://github.com/yzane/vscode-markdown-pdf/issues/191))
3. `<div class="page"/>` 表記を `<div class="page"></div>` に統一([#248](https://github.com/yzane/vscode-markdown-pdf/issues/248))
4. `template/template.html` の `<html>` に `lang` 属性が無い(CJK フォントフォールバック再発予防。[#299](https://github.com/yzane/vscode-markdown-pdf/issues/299)/[#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) 関連)

---
<a id="sec-f"></a>

## F. 棚卸しの後に対応した issue(2件)

### F-1. [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) / [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) — Windows で Edge が `Code: 0` で起動に失敗する

- **症状:** `Failed to launch the browser process: Code: 0` で変換に失敗し、stderr は空。失敗のたびに `msedge.exe` が数個残る。
- **原因:** VS Code が互換レイヤー付きで動いていると、環境変数 `__COMPAT_LAYER`(報告では `DetectorsAppHealth`)が、起動するブラウザにも引き継がれる。Edge はこの変数があると自分を起動し直し、最初のプロセスは終了コード 0 で終わる。Puppeteer は最初のプロセスを見ているため、起動に失敗したと判断する。起動し直した Edge には `--edge-skip-compat-layer-relaunch` が付き、そのまま残る。
- **変数の出どころ:** `DetectorsAppHealth` は Windows の互換性データベース(`sysmain.sdb`)に名前があり、ユーザーの環境変数にもシステムの環境変数にもない。VS Code の更新の後に付くという報告がある([microsoft/vscode#296237](https://github.com/microsoft/vscode/issues/296237))。Microsoft の公式な説明は見つからず、付く条件は特定できていない。
- **手元での確認(2026-12-30、Windows 11 26300、puppeteer-core 24.40.0):**

  | `__COMPAT_LAYER` | Edge 159 | Chrome 159 |
  |---|---|---|
  | なし | 成功 | 成功 |
  | `DetectorsAppHealth` | 失敗(3回とも) | 成功 |
  | `Installer` / `RunAsInvoker` / `HighDpiAware` / `WIN7RTM` / `DetectorsAppHealth RunAsInvoker` | 失敗 | 成功 |

- **修正:** Windows では、`__COMPAT_LAYER` を除いた環境変数をブラウザに渡す([browser-env.ts](../src/browser-env.ts))。VS Code 自身の環境変数と、Windows 以外の動作は変えない。
- **#473 の提案との違い:** 報告者の案は `Detectors*` だけを除き、`RunAsInvoker` などユーザーが選んだレイヤーは残す。しかし Edge 159 は試したどのレイヤーでも起動に失敗したため、変数ごと除く。
- **起動引数を使わない理由:** `--edge-skip-compat-layer-relaunch` を渡しても起動するが、公式の説明がない引数で、将来なくなる可能性がある。
- **#451 について:** 症状(`Code: 0`、stderr が空、Edge が残る、Chrome for Testing なら成功する)は #473 と一致する。報告者は「起動済みの Edge に処理が引き渡される」と説明しているが、Puppeteer は毎回新しい一時プロファイルで起動するため、普段使いの Edge には引き渡されないはずである。#473 の報告者も、ほかの Edge が動いていても変数がなければ成功することを確認している。ただし #451 には環境変数の情報がなく、同じ原因とは確定できない。
- **対象外:** VS Code を管理者として実行した場合、Edge と Chrome は権限を下げるために起動し直すという報告がある([tt-a1i/archify#790](https://github.com/tt-a1i/archify/issues/790))。手元では確認しておらず、この修正では変わらない。

[#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) の返信(2026-12-30 投稿済み。クローズはリリース後):

````markdown
Thank you for the detailed report. The A/B test and the script made this easy to confirm. I reproduced it with Edge 159: the launch fails with `Code: 0` when `__COMPAT_LAYER` is set and works when it is removed. Chrome 159 started normally in the same test.

I have fixed this for the next release, so there is no need to open a PR. Thank you for offering one.

The fix differs from your plan in one point. It removes the whole variable from the browser's environment, not only the `Detectors*` layers. In my tests Edge also exited with `RunAsInvoker` and other layers, so keeping them would leave the same failure. The environment of VS Code itself is not changed.

Until the release, you can set `markdown-pdf.executablePath` to Google Chrome. I will close this issue when the release is out.
````

和訳(確認用): 「詳しい報告をありがとうございます。A/B テストとスクリプトのおかげで、すぐに確認できました。Edge 159 で再現し、`__COMPAT_LAYER` があると `Code: 0` で起動に失敗し、取り除くと起動することを確認しました。同じテストで、Chrome 159 は正常に起動しました。次のリリースに向けて修正したので、PR を作っていただく必要はありません。お申し出に感謝します。修正は、ご提案と1点だけ異なります。`Detectors*` のレイヤーだけでなく、変数ごとブラウザの環境変数から取り除きます。手元のテストでは `RunAsInvoker` などのレイヤーでも Edge が終了したため、残すと同じ失敗が起きるからです。VS Code 自身の環境変数は変えません。リリースまでは、`markdown-pdf.executablePath` に Google Chrome を設定すると回避できます。リリースしたら、この issue をクローズします。」

[#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) の返信案(2.3.0 のリリース後に、ユーザーが投稿してクローズする。2026-12-31 差し替え: 数か月前の報告のため、報告者に確認を依頼しない文面にした):

````markdown
Thank you for the report and for sharing the workaround.

This is probably the same problem as #473. When Windows starts VS Code with a compatibility layer, Edge inherits the `__COMPAT_LAYER` environment variable, starts itself again, and the first process exits with code 0. That matches what you saw: `Code: 0`, an empty stderr and leftover `msedge.exe` processes. In my tests Chrome started normally in the same situation, which would explain why Chrome for Testing works.

I don't think a running Edge is the cause, because each export already starts the browser with a new temporary profile.

The fix for #473 is included in version 2.3.0, so updating the extension should solve this. I am closing this issue.
````

和訳(確認用): 「報告と回避方法の共有をありがとうございます。おそらく #473 と同じ問題です。Windows が互換レイヤー付きで VS Code を起動すると、Edge は環境変数 `__COMPAT_LAYER` を引き継いで自分を起動し直し、最初のプロセスは終了コード 0 で終わります。`Code: 0`、空の stderr、残った `msedge.exe` という症状と一致します。手元のテストでは同じ条件でも Chrome は正常に起動したので、Chrome for Testing で成功することも説明できます。起動済みの Edge が原因ではないと考えています。変換のたびに、新しい一時プロファイルでブラウザを起動しているためです。#473 の修正はバージョン 2.3.0 に含まれているので、拡張機能を更新すれば解決するはずです。この issue はクローズします。」

---
<a id="sec-g"></a>

## G. ガイド公開後の返信(39件)

[↑ 対応進捗に戻る](#対応進捗)

> 【README待ち】の39件の返信文。2.3.0 でガイドが公開されたため、2027-01-01 に書き直した。**B〜E の各節にある同じ issue の返信案は使わず、この節の文面を使う。** 上から1件ずつユーザーに渡し、投稿とクローズはユーザーが行う。
>
> 2.3.0 と Chrome 159 の実エクスポートで確認した内容: CSS recipes の各例、ヘッダ・フッタの画像・配置・下線・リンク・日付、スタイルシートのパス(相対・`~`・絶対)、改ページ、図の高さの制限、`breaks`、include による結合、`.txt` の変換、`file:` リンク、Mermaid の文字付きノードとガントチャート、`@page :first` が効かないこと。リンク先のアンカーは、`master` を GitHub が描画した HTML にあることを確認した。

### ヘッダ・フッタの画像

<a id="g-59"></a>
#### [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59)(クローズ)

求められていること: ヘッダ・フッタに画像を入れても PDF に表示されない

````markdown
Thank you for the report, and thanks to everyone who shared the Base64 workaround.

Chromium, which creates the PDF, does not load images from URLs or file paths in headers and footers. An image embedded in the template as Base64 text does work.

The guide now shows how to convert an image and where to paste it: [Styles and images in PDF headers and footers](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-styles-and-images).

I am closing this issue because this is a limitation of Chromium.
````

和訳(確認用): 「報告と、Base64 を使う方法の共有をありがとうございます。PDF を作る Chromium は、ヘッダ・フッタの中では URL やファイルパスの画像を読み込みません。Base64 の文字列としてテンプレートに埋め込んだ画像は表示されます。画像の変換方法と貼り付ける場所をガイドに載せました。Chromium の制約のため、この issue はクローズします。」

<a id="g-140"></a>
#### [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140)(クローズ)

求められていること: headerTemplate で小さい画像を使えるか、どう設定するか

````markdown
Yes, an image works in `markdown-pdf.headerTemplate` when you embed it as Base64 text. File paths and URLs do not work, because Chromium does not load them in headers and footers.

The steps and an example setting are now in the guide: [Styles and images in PDF headers and footers](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-styles-and-images).

I am closing this issue as answered.
````

和訳(確認用): 「はい。画像を Base64 の文字列として埋め込めば、`markdown-pdf.headerTemplate` で使えます。ファイルパスと URL は、Chromium がヘッダ・フッタの中で読み込まないため使えません。手順と設定例をガイドに載せました。回答済みとしてクローズします。」

<a id="g-191"></a>
#### [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191)(クローズ)

求められていること: ヘッダに http:// の画像を入れる例がほしい

````markdown
An image from an `http://` address cannot be used in a header or footer, because Chromium does not load it there. Download the image and embed it in the template as Base64 text instead.

The steps and an example setting are now in the guide: [Styles and images in PDF headers and footers](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-styles-and-images).

I am closing this issue as answered.
````

和訳(確認用): 「`http://` の画像は、Chromium が読み込まないため、ヘッダ・フッタでは使えません。代わりに、画像をダウンロードし、Base64 の文字列としてテンプレートに埋め込んでください。手順と設定例をガイドに載せました。回答済みとしてクローズします。」

### ヘッダ・フッタのスタイルとリンク

<a id="g-75"></a>
#### [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75)(クローズ)

求められていること: スタイルシートの CSS がヘッダ・フッタに効かない。コメントでは、フォントと日付の形式も変えたいという声

````markdown
Stylesheets do not apply to headers and footers, because Chromium renders them separately from the document. Write the CSS in the template itself. For example, `font-family: sans-serif` in a `style` attribute changes the font. See [Styles and images in PDF headers and footers](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-styles-and-images).

The date format can be set since version 2.3.0. For example, `%%LOCAL-DATE:DD/MM/YYYY%%` prints `01/01/2027`. See [Header and footer recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-recipes).

I am closing this issue because the stylesheet part is a limitation of Chromium.
````

和訳(確認用): 「Chromium はヘッダ・フッタを本文とは別に描画するため、スタイルシートは適用されません。CSS はテンプレート自体に書いてください。たとえば `style` 属性に `font-family: sans-serif` と書くと、フォントが変わります。日付の形式は 2.3.0 から指定できます。たとえば `%%LOCAL-DATE:DD/MM/YYYY%%` は `01/01/2027` と表示されます。スタイルシートの件は Chromium の制約のため、この issue はクローズします。」

<a id="g-208"></a>
#### [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208)(クローズ)

求められていること: ヘッダの左・中央・右に文字を並べたいが、崩れる

````markdown
This layout works when the outer `div` is a flex container with `width: 100%`:

```html
<div style="display: flex; width: 100%; padding: 0 1cm; box-sizing: border-box; font-size: 9px;">
  <span style="flex: 1;">1</span>
  <span style="flex: 1; text-align: center;">2</span>
  <span style="flex: 1; text-align: right;">3</span>
</div>
```

See [Header and footer recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-recipes) for a complete `settings.json` example.

I am closing this issue as answered.
````

和訳(確認用): 「外側の `div` を `width: 100%` の flex コンテナにすると、この配置になります(例を掲載)。`settings.json` の設定例はガイドにあります。回答済みとしてクローズします。」

<a id="g-361"></a>
#### [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361)(クローズ)

求められていること: ヘッダの画像の下に線を引きたい

````markdown
`text-decoration: underline` does not draw a line under an image. Put a `border-bottom` on the outer `div` instead:

```html
<div style="margin: 0 1cm; width: calc(100% - 2cm); padding-bottom: 2px; border-bottom: 1px solid #000;">...</div>
```

See "A line under an image" in [Header and footer recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-recipes) for a complete example.

I am closing this issue as answered.
````

和訳(確認用): 「`text-decoration: underline` では、画像の下に線は引かれません。代わりに、外側の `div` に `border-bottom` を付けてください(例を掲載)。設定例の全体はガイドにあります。回答済みとしてクローズします。」

<a id="g-171"></a>
#### [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171)(クローズ)

求められていること: ヘッダに「文書内の場所へ戻る」リンクを置きたい

````markdown
A link in a header or footer works only when it goes to a full URL, such as `https://example.com/`. A link to a place in the document, such as `#` or `#section`, does not work there, because Chromium does not turn it into a PDF link.

This is now described in the guide: [Header and footer recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-recipes).

I am closing this issue because this is a limitation of Chromium.
````

和訳(確認用): 「ヘッダ・フッタのリンクは、`https://example.com/` のような完全な URL の場合だけ動作します。`#` や `#section` のような文書内へのリンクは、Chromium が PDF のリンクに変換しないため動作しません。この説明をガイドに載せました。Chromium の制約のため、この issue はクローズします。」

### スタイルシートのパス

<a id="g-126"></a>
#### [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126)(クローズ)

求められていること: 相対パスで指定した CSS が効かない

````markdown
This was fixed in version 1.4.2. I checked your settings with version 2.3.0, and a CSS file next to the Markdown file is now applied.

If a relative path still does not work, note that by default it starts from the folder opened in VS Code, not from the folder of the Markdown file. To start from the Markdown file, set `"markdown-pdf.stylesRelativePathFile": true`. See [Paths in markdown-pdf.styles](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#styles-path).

I am closing this issue as completed.
````

和訳(確認用): 「これは 1.4.2 で修正済みです。同じ設定を 2.3.0 で確認し、Markdown ファイルの隣にある CSS が適用されました。まだ相対パスが効かない場合、既定では Markdown ファイルのフォルダではなく、VS Code で開いたフォルダが基準になる点にご注意ください。Markdown ファイルを基準にするには `"markdown-pdf.stylesRelativePathFile": true` を設定します。完了としてクローズします。」

<a id="g-134"></a>
#### [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134)(クローズ)

求められていること: `markdown-pdf.styles` が「BAD uri lacks scheme」のエラーで効かない

````markdown
This error was fixed in version 1.4.2, and relative paths in `markdown-pdf.styles` work in version 2.3.0.

For a stylesheet such as `docs/markdown.css`, next to the Markdown file, use one of these:

- `"markdown-pdf.styles": ["docs/markdown.css"]`. By default, the path starts from the folder opened in VS Code.
- `"markdown-pdf.styles": ["markdown.css"]` with `"markdown-pdf.stylesRelativePathFile": true`. The path then starts from the folder of the Markdown file.

See [Paths in markdown-pdf.styles](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#styles-path) for details. I am closing this issue as completed.
````

和訳(確認用): 「このエラーは 1.4.2 で修正済みで、2.3.0 では `markdown-pdf.styles` の相対パスが使えます。Markdown ファイルの隣にある `docs/markdown.css` なら、次のどちらかで指定します。(1) `["docs/markdown.css"]`。既定では、VS Code で開いたフォルダが基準です。(2) `["markdown.css"]` と `"markdown-pdf.stylesRelativePathFile": true`。この場合は Markdown ファイルのフォルダが基準です。完了としてクローズします。」

<a id="g-133"></a>
#### [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133)(クローズ)

求められていること: `~/.vscode/github-markdown.css` を指定するとエラーになり、CSS が効かない

````markdown
This error was fixed in version 1.4.2, and a path that starts with `~`, such as `~/.vscode/github-markdown.css`, works in version 2.3.0. See [Paths in markdown-pdf.styles](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#styles-path).

If your file is the well-known github-markdown.css, it also needs a wrapper around the document. See "Using github-markdown.css" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes).

I am closing this issue as completed.
````

和訳(確認用): 「このエラーは 1.4.2 で修正済みで、2.3.0 では `~/.vscode/github-markdown.css` のように `~` で始まるパスが使えます。お使いのファイルが、広く使われている github-markdown.css であれば、文書全体を囲む指定も必要です。「CSS recipes」の「Using github-markdown.css」をご覧ください。完了としてクローズします。」

<a id="g-424"></a>
#### [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424)(クローズ)

求められていること: スタイルシートを絶対パスでも指定できるようにしてほしい

````markdown
Absolute paths are supported in `markdown-pdf.styles`. On Windows, write each `\` as `\\` in settings.json:

```json
{
  "markdown-pdf.styles": ["C:\\Users\\<USERNAME>\\Documents\\markdown-pdf.css"]
}
```

A path that starts with `~` (your home directory) also works. See [Paths in markdown-pdf.styles](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#styles-path).

I am closing this issue because the feature is already available.
````

和訳(確認用): 「`markdown-pdf.styles` は絶対パスに対応しています。Windows では、settings.json の中で `\` を `\\` と書きます(例を掲載)。`~`(ホームディレクトリ)で始まるパスも使えます。すでに使える機能のため、この issue はクローズします。」

### 見た目の変更(CSS)

<a id="g-132"></a>
#### [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132)(クローズ)

求められていること: オンラインの github-markdown.css を指定しても、プレビューと同じ見た目にならない。タスクリストと普通のリストも区別したい

````markdown
The stylesheet is loaded, but github-markdown.css styles only elements inside an element with the class `markdown-body`. Wrap the whole document in a container block:

```markdown
::: markdown-body
# Title

Your document.
:::
```

To style only task lists, use the selector `li:has(> input[type="checkbox"])`.

See "Using github-markdown.css" and "Checkboxes" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes). I am closing this issue as answered.
````

和訳(確認用): 「スタイルシートは読み込まれていますが、github-markdown.css は `markdown-body` クラスの要素の中だけに効きます。文書全体をコンテナで囲んでください(例を掲載)。タスクリストだけにスタイルを付けるには、`li:has(> input[type="checkbox"])` というセレクタを使います。回答済みとしてクローズします。」

<a id="g-234"></a>
#### [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234)(クローズ)

求められていること: PDF のコードのフォントと文字サイズを変えられない

````markdown
You can change both in your own CSS file, set in `markdown-pdf.styles`. For code blocks:

```css
pre code {
  font-family: "Courier New", monospace;
  font-size: 12px;
}
```

There is no need to edit the files in the extension folder. They are replaced when the extension is updated.

See "Code font and size" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes), which also covers inline code. I am closing this issue as answered.
````

和訳(確認用): 「どちらも、`markdown-pdf.styles` に指定した自分の CSS ファイルで変更できます(コードブロックの例を掲載)。拡張機能のフォルダにあるファイルを編集する必要はありません。拡張機能の更新で置き換わります。インラインコードの指定もガイドにあります。回答済みとしてクローズします。」

<a id="g-102"></a>
#### [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102)(クローズ)

求められていること: `markdown-pdf.styles` の CSS でコードの文字サイズを上書きできない

````markdown
This works in version 2.3.0 with these rules in the CSS file set in `markdown-pdf.styles`:

```css
/* Code blocks */
pre code {
  font-size: 10px;
}

/* Inline code */
:not(pre):not(.hljs) > code {
  font-size: 10px;
}
```

For inline code, use the longer selector as shown. The extension's own CSS already sets the size of inline code with that selector, and in CSS it takes priority over a plain `code` rule. See "Code font and size" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes).

I am closing this issue as answered.
````

和訳(確認用): 「2.3.0 では、`markdown-pdf.styles` に指定した CSS ファイルに次の規則を書けば変更できます(例を掲載)。インラインコードには、例のとおり長いほうのセレクタを使ってください。拡張機能に入っている CSS が、すでにこのセレクタでインラインコードの文字サイズを指定していて、CSS では単なる `code` の規則より優先されるためです。回答済みとしてクローズします。」

<a id="g-300"></a>
#### [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300)(クローズ)

求められていること: PDF 全体の背景色を CSS で変えたい

````markdown
Add this to your CSS file and set the file in `markdown-pdf.styles`:

```css
@page {
  background-color: #f5f0e6;
}
```

It colors the whole page, including the margins. See "Background color of the whole page" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes).

I am closing this issue as answered.
````

和訳(確認用): 「CSS ファイルに次の規則を書き、そのファイルを `markdown-pdf.styles` に指定してください(例を掲載)。余白も含めて、ページ全体に色が付きます。回答済みとしてクローズします。」

<a id="g-297"></a>
#### [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297)(クローズ)

求められていること: ページの枠線を付けたい。今の方法では見出しが枠の外に出る

````markdown
You can now draw a border on every page with this CSS, without the `.page` wrapper. The headings stay inside the border:

```css
@page {
  border: 2px solid #000;
  padding: 5mm;
}
```

See "Border on every page" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes).

I am closing this issue as answered.
````

和訳(確認用): 「今は、`.page` で囲まなくても、次の CSS で全ページに枠線を付けられます。見出しも枠線の中に収まります(例を掲載)。回答済みとしてクローズします。」

<a id="g-377"></a>
#### [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377)(クローズ)

求められていること: 見出しの行間が狭い。調整する方法がなければ機能として追加してほしい

````markdown
Yes, you can adjust it. Add this to your CSS file and set the file in `markdown-pdf.styles`:

```css
h2 {
  line-height: 1.5;
}
```

See "Heading line spacing" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes). I am closing this issue as answered.
````

和訳(確認用): 「はい、調整できます。CSS ファイルに次の規則を書き、そのファイルを `markdown-pdf.styles` に指定してください(例を掲載)。回答済みとしてクローズします。」

<a id="g-129"></a>
#### [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129)(クローズ)

求められていること: 表に縦線が出ない

````markdown
The default style draws only horizontal lines, like VS Code's Markdown preview. To draw all cell borders, as on GitHub, add this to your CSS file and set the file in `markdown-pdf.styles`:

```css
table > thead > tr > th,
table > tbody > tr > td,
table > tbody > tr + tr > td {
  border: 1px solid #d0d7de;
}
```

See "Vertical lines in tables" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes). I am closing this issue as answered.
````

和訳(確認用): 「既定のスタイルは、VS Code の Markdown プレビューと同じく横線だけを引きます。GitHub のようにすべての罫線を引くには、CSS ファイルに次の規則を書き、そのファイルを `markdown-pdf.styles` に指定してください(例を掲載)。回答済みとしてクローズします。」

<a id="g-32"></a>
#### [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32)(クローズ)

求められていること: チェックボックスに CSS が効かない。生成された HTML も見たい

````markdown
The browser draws checkboxes in its own style, so most CSS has no effect on them. Add `appearance: none` first:

```css
input[type="checkbox"] {
  appearance: none;
  width: 1em;
  height: 1em;
  border: 1px solid #555;
}

input[type="checkbox"]:checked {
  background-color: #555;
}
```

See "Checkboxes" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes). To see the generated HTML, run `Markdown PDF: Export (html)`.

I am closing this issue as answered.
````

和訳(確認用): 「チェックボックスはブラウザが独自の見た目で描くため、ほとんどの CSS が効きません。先に `appearance: none` を指定してください(例を掲載)。生成された HTML は `Markdown PDF: Export (html)` で確認できます。回答済みとしてクローズします。」

<a id="g-256"></a>
#### [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256)(クローズ)

求められていること: すべてのページに透かしや背景画像を入れられるか

````markdown
Yes. Put the text or the image in a container block and give the block `position: fixed` in your CSS. It is then printed on every page.

The Markdown and CSS to copy, with a text as the example, are under "Watermark" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes).

I am closing this issue as answered.
````

和訳(確認用): 「はい。文字や画像をコンテナに入れ、CSS で `position: fixed` を指定すると、すべてのページに印刷されます。そのまま使える Markdown と CSS(文字の例)を、ガイドの「Watermark」に載せました。回答済みとしてクローズします。」

<a id="g-159"></a>
#### [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159)(クローズ)

求められていること: 2段組の文書を PDF に出力したい

````markdown
Two columns work in PDF. Wrap the text in a container block:

```markdown
::: two-columns
Text to show in two columns.
:::
```

Then add this to your CSS file and set the file in `markdown-pdf.styles`:

```css
.two-columns {
  column-count: 2;
  column-gap: 2em;
}
```

See "Two columns" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes). I am closing this issue as answered.
````

和訳(確認用): 「PDF でも2段組にできます。文章をコンテナで囲み、CSS ファイルに次の規則を書いて、そのファイルを `markdown-pdf.styles` に指定してください(例を掲載)。回答済みとしてクローズします。」

### 改ページ

<a id="g-407"></a>
#### [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407)(クローズ)

求められていること: 長い文書のページが変な位置で切れる。改ページの記号はあるか

````markdown
Yes. To start a new page, put this on a line of its own:

```html
<div class="page"></div>
```

To keep code blocks and tables from being split across pages, add this to your CSS file and set the file in `markdown-pdf.styles`:

```css
pre, table {
  page-break-inside: avoid;
}
```

See [Page Break](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#page-break) and [Keep blocks from splitting across pages](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#avoid-page-splits). I am closing this issue as answered.
````

和訳(確認用): 「あります。新しいページを始めるには、1行だけで次のように書きます(例を掲載)。コードブロックや表がページの境目で分かれないようにするには、CSS ファイルに次の規則を書き、そのファイルを `markdown-pdf.styles` に指定してください(例を掲載)。回答済みとしてクローズします。」

<a id="g-430"></a>
#### [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430)(クローズ)

求められていること: 1ページより大きい Mermaid の図の前に、空白のページができる

````markdown
Thank you for the files. The browser that creates the PDF treats a diagram as one image, and moves it to the next page when it does not fit in the space left on the page. That is where the blank area comes from. The text in the diagram is small for the same reason: the whole diagram is scaled to the width of the column, and yours is wide because it shifts to the right as it goes down.

Splitting the diagram into several smaller ones solves both. Each one is scaled to the width of the column on its own, so it is larger, and it stays next to the text in your table:

1. Split the diagram into `mermaid` blocks that are each shorter than a page. The first one has to fit in the space below the heading. Repeat the `%%{init: ...}%%` and `classDef` lines in every block.
2. Change the two `width: 50%` to `width: 35%` for the text and `width: 65%` for the diagrams.
3. Remove every `page-break-inside: avoid`.
4. Write the `</td>`, `</tr>` and `</table>` after the diagrams without indentation. Otherwise they are printed as code.

I tried this with your file in version 2.3.0, without any extra CSS. I used eight blocks. After the first one, they start at these boxes:

- `300-NO-MATCH-ON-TRAN`
- `310-MASTER-ADD`
- `Clear Fields`
- `88-ADD-SYSTEM?`
- `Save Status to WX-TEMP-STAT`
- `Set 88-READ-VALIDSRT-FILE-FLAG = ON`
- `Set 88-NOT-EQUAL-TRANS-FLAG = ON`

The first diagram starts right below the heading, next to the text, and each of the others is on its own page. The diagrams are longer than the text, so the last four pages show only diagrams.

I am closing this issue as answered.
````

和訳(確認用): 「ファイルの提供をありがとうございます。PDF を作るブラウザは、図を1枚の画像として扱い、ページの残りに収まらないと次のページへ送ります。空白はこのためにできます。図の文字が小さいのも同じ理由です。図全体が列の幅に合わせて縮められ、いただいた図は下へ行くほど右にずれるので、全体の幅が広くなっています。図をいくつかに分けると、両方とも解決します。図ごとに列の幅に合わせられるので大きくなり、表の中で文章の横に並んだままになります。(1) 図を、それぞれ1ページより短い `mermaid` ブロックに分けます。最初の図は、見出しの下の残りに収まる大きさにします。`%%{init: ...}%%` と `classDef` の行は、すべてのブロックに書きます。(2) 2つある `width: 50%` を、文章の列は `width: 35%`、図の列は `width: 65%` に変えます。(3) `page-break-inside: avoid` をすべて外します。(4) 図の後の `</td>`、`</tr>`、`</table>` は字下げせずに書きます。字下げすると、コードとして印刷されます。いただいたファイルを使い、追加の CSS なしで、2.3.0 で試しました。8つに分け、2つ目からは次の箱で始めました(一覧を掲載)。最初の図は見出しのすぐ下、文章の横から始まり、残りの図は1ページに1つずつ入ります。図のほうが文章より長いので、最後の4ページは図だけになります。回答済みとしてクローズします。」

<a id="g-248"></a>
#### [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248)(クローズ)

求められていること: README の `<div class="page"/>` は正しくない HTML なので、`<div class="page"></div>` に直してほしい

````markdown
Thank you for the clear explanation. The README and the guide now use `<div class="page"></div>`. The guide also explains that the self-closing form causes the problem you found in HTML output. See [Page Break](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#page-break).

I am closing this issue as completed.
````

和訳(確認用): 「分かりやすい説明をありがとうございます。README とガイドの書き方を `<div class="page"></div>` に直しました。自己終了形式では、HTML 出力でご指摘の問題が起きることも、ガイドで説明しています。完了としてクローズします。」

### 使い方

<a id="g-96"></a>
#### [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96)(クローズ)

求められていること: 複数の Markdown ファイルから1つの PDF を作れるか

````markdown
Yes. Create a Markdown file that includes the other files, and export that file:

```markdown
:[Chapter 1](chapter1.md)

:[Chapter 2](chapter2.md)
```

See "Combine several Markdown files into one PDF" in [Usage tips](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#usage-tips). I am closing this issue as answered.
````

和訳(確認用): 「はい。ほかのファイルを取り込む Markdown ファイルを作り、そのファイルを書き出してください(例を掲載)。回答済みとしてクローズします。」

<a id="g-98"></a>
#### [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98)(クローズ)

求められていること: `.txt` など `.md` 以外のファイルも変換したい

````markdown
Yes. The extension checks the language mode, not the file extension, so the export commands appear for a `.txt` file once its language mode is Markdown. To open all `.txt` files as Markdown, add this to settings.json:

```json
{
  "files.associations": {
    "*.txt": "markdown"
  }
}
```

See "Export files that do not end in .md" in [Usage tips](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#usage-tips). I am closing this issue as answered.
````

和訳(確認用): 「できます。この拡張機能は、ファイルの拡張子ではなく言語モードで判定します。そのため、`.txt` ファイルでも、言語モードを Markdown にすれば書き出しのコマンドが表示されます。すべての `.txt` ファイルを Markdown として開くには、settings.json に次の設定を追加してください(例を掲載)。回答済みとしてクローズします。」

<a id="g-91"></a>
#### [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91)(クローズ)

求められていること: 「File name does not get!」と出て PDF を書き出せない

````markdown
This message appeared when the Markdown file was not found on the local disk, for example because it was in a virtual workspace, or had been moved or deleted. Since version 2.2.0, the message explains this.

Save the file to a local folder, and export it from there. See "Save the file to a local folder first" in [Usage tips](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#usage-tips).

I am closing this issue as answered.
````

和訳(確認用): 「このメッセージは、Markdown ファイルがローカルディスクに見つからないときに出ていました。たとえば、仮想ワークスペースにある場合や、移動・削除された場合です。2.2.0 からは、メッセージでそのことを説明しています。ファイルをローカルのフォルダに保存し、そこから書き出してください。回答済みとしてクローズします。」

<a id="g-257"></a>
#### [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257)(クローズ)

求められていること: Markdown で改行した箇所が、PDF では改行されない

````markdown
In Markdown, a single line break inside a paragraph is shown as a space. To keep every line break, set this in settings.json:

```json
{
  "markdown-pdf.breaks": true
}
```

To change it for one document only, write `breaks: true` in its front matter. See [Set options per document with front matter](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#front-matter-keys).

I am closing this issue as answered.
````

和訳(確認用): 「Markdown では、段落の中の1つの改行は空白として表示されます。改行をすべてそのまま反映するには、settings.json で次のように設定してください(例を掲載)。1つの文書だけで変えるには、front matter に `breaks: true` と書きます。回答済みとしてクローズします。」

### 図とリンク

<a id="g-289"></a>
#### [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289)(クローズ)

求められていること: Mermaid で文字付きのノードを使うと、PDF で構文エラーになる

````markdown
This works now. I exported your example with version 2.3.0, and both nodes and the arrow are drawn in the PDF.

By default, the latest version of Mermaid is used. If you set a URL with a version number in `markdown-pdf.mermaidServer`, update that number. See [Mermaid version and supported diagrams](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/features.md#mermaid-version).

I am closing this issue as completed.
````

和訳(確認用): 「現在は動作します。ご提示の例を 2.3.0 で書き出し、2つのノードと矢印が PDF に描画されることを確認しました。既定では最新の Mermaid が使われます。`markdown-pdf.mermaidServer` にバージョン番号入りの URL を設定している場合は、その番号を更新してください。完了としてクローズします。」

<a id="g-273"></a>
#### [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273)(クローズ)

求められていること: flowchart.js の `flow` の図が変換されない。コメントでは、ガントチャートもエラーになるという報告

````markdown
Markdown PDF draws Mermaid and PlantUML diagrams only. The `flow` syntax comes from flowchart.js and is not supported. The same kind of chart can be written as a Mermaid `flowchart`.

Mermaid Gantt charts, mentioned in the comment above, are drawn correctly in the PDF with version 2.3.0.

See [Mermaid version and supported diagrams](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/features.md#mermaid-version). I am closing this issue because support for flowchart.js is out of scope for this extension.
````

和訳(確認用): 「Markdown PDF が描画する図は、Mermaid と PlantUML だけです。`flow` は flowchart.js の記法で、対応していません。同じような図は、Mermaid の `flowchart` で書けます。上のコメントにある Mermaid のガントチャートは、2.3.0 で PDF に正しく描画されます。flowchart.js への対応はこの拡張機能の対象外のため、この issue はクローズします。」

<a id="g-93"></a>
#### [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93)(クローズ)

求められていること: `file://` のリンクが PDF でリンクにならない

````markdown
This extension converts Markdown to HTML with a library called markdown-it. For security, markdown-it does not accept `file:` links in Markdown syntax, so they stay plain text. Write the link in HTML instead, and it becomes a link in the PDF:

```html
<a href="file:///C:/temp/sample.html">file</a>
```

Whether the link opens depends on the PDF viewer. See "Links to local files" in [Tips for raw HTML](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/troubleshooting.md#raw-html-tips).

I am closing this issue because this is how markdown-it is designed.
````

和訳(確認用): 「この拡張機能は、markdown-it というライブラリで Markdown を HTML に変換します。markdown-it は、安全のために Markdown 記法の `file:` リンクを受け付けないので、普通の文字のまま残ります。代わりに HTML でリンクを書くと、PDF でもリンクになります(例を掲載)。リンクを開けるかどうかは PDF ビューアによります。markdown-it の仕様のため、この issue はクローズします。」

### 返信だけして open のまま残すもの

<a id="g-145"></a>
#### [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145)(open のまま)

求められていること: 1ページ目だけヘッダ・フッタをなしにしたい

````markdown
This is possible with CSS instead of the header and footer settings. Chromium prints `markdown-pdf.headerTemplate` and `markdown-pdf.footerTemplate` on every page, and changing the margin with `@page :first`, as shared above, does not hide them in current Chrome.

1. Set `"markdown-pdf.displayHeaderFooter": false`.
2. Write the header and footer in a CSS file, and add the file to `markdown-pdf.styles`:

```css
@page {
  @top-left {
    content: "My document";
    font: 9px sans-serif;
  }
  @bottom-center {
    content: counter(page) " / " counter(pages);
    font: 9px sans-serif;
  }
}
@page :first {
  @top-left { content: none; }
  @bottom-center { content: none; }
}
```

I tried this with version 2.3.0: the first page has no header or footer, and the page number on the second page is 2. The text of the header has to be written in the CSS. The file name and the date cannot be filled in automatically, as they can in the templates.

I am leaving this issue open as a feature request for the header and footer settings.
````

和訳(確認用): 「ヘッダ・フッタの設定の代わりに、CSS を使えばできます。Chromium は `markdown-pdf.headerTemplate` と `markdown-pdf.footerTemplate` を全ページに印刷します。上で共有された `@page :first` で余白を変える方法でも、現在の Chrome では消えません。(1) `"markdown-pdf.displayHeaderFooter": false` を設定します。(2) CSS ファイルにヘッダとフッタを書き、そのファイルを `markdown-pdf.styles` に追加します(例を掲載)。2.3.0 で試したところ、1ページ目にはヘッダもフッタもなく、2ページ目のページ番号は2になりました。ヘッダの文字は CSS に直接書く必要があります。テンプレートと違い、ファイル名や日付を自動で入れることはできません。ヘッダ・フッタの設定への機能の要望として、この issue は open のままにします。」

<a id="g-431"></a>
#### [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431)(open のまま)

求められていること: Azure DevOps の仮想ワークスペースのファイルを変換できない

````markdown
Thank you for the report. You are right: virtual workspaces, such as Azure Repos, are not supported, and this has not changed in version 2.3.0. The export needs a file on the local disk.

Since version 2.2.0, the message says this instead of "File name does not get!".

I am leaving this issue open as a request for virtual workspace support.
````

和訳(確認用): 「報告をありがとうございます。ご指摘のとおり、Azure Repos などの仮想ワークスペースには対応しておらず、2.3.0 でも変わっていません。書き出しには、ローカルディスク上のファイルが必要です。2.2.0 からは、「File name does not get!」の代わりに、そのことを伝えるメッセージが出ます。仮想ワークスペースへの対応の要望として、この issue は open のままにします。」

<a id="g-438"></a>
#### [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438)(open のまま)

求められていること: 保存しなくても PDF に変換できるようにしてほしい(本文なし)

````markdown
Unsaved changes are already included in the export, as long as the file has been saved once. You do not need to save the file again before each export.

Only a new file that has never been saved cannot be exported. If that is what you need, could you tell me how you would use it? For example, do you want to turn pasted text into a PDF without keeping a Markdown file?
````

和訳(確認用): 「一度でも保存したファイルなら、保存していない変更も書き出しに反映されます。書き出すたびに保存し直す必要はありません。書き出せないのは、一度も保存していない新しいファイルだけです。それが必要な場合は、どのように使いたいかを教えていただけますか。たとえば、貼り付けた文章を、Markdown ファイルを残さずに PDF にしたいのでしょうか。」

<a id="g-263"></a>
#### [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263)(クローズ)

求められていること: 見出しに `{#sd-1}` と書いて ID を指定したい

````markdown
The `{#sd-1}` syntax is not supported. For now, you can put an anchor right before the heading and link to it with `#sd-1`:

```markdown
<a id="sd-1"></a>

## Sequence Diagram
```

See [Link to a heading with an ID of your choice](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/features.md#custom-heading-id).

I am closing this issue because the anchor above lets you link to the heading with your own ID.
````

和訳(確認用): 「`{#sd-1}` の記法には対応していません。今のところは、見出しの直前にアンカーを置くと、`#sd-1` でリンクできます(例を掲載)。上のアンカーを使えば、決めた ID で見出しにリンクできるので、この issue はクローズします。」

<a id="g-103"></a>
#### [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103)(open のまま)

求められていること: インラインコードの文字色が薄くて読みにくい

````markdown
The default color has not changed in version 2.3.0. You can change it without editing the extension's files. Add this to your CSS file and set the file in `markdown-pdf.styles`:

```css
:not(pre):not(.hljs) > code {
  color: #A31515;
}
```

See "Inline code color" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes).

I am leaving this issue open for the default color itself.
````

和訳(確認用): 「既定の色は 2.3.0 でも変わっていません。拡張機能のファイルを編集しなくても、色を変更できます。CSS ファイルに次の規則を書き、そのファイルを `markdown-pdf.styles` に指定してください(例を掲載)。既定の色そのものについては、この issue を open のままにします。」

<a id="g-274"></a>
#### [#274](https://github.com/yzane/vscode-markdown-pdf/issues/274)(open のまま)

求められていること: `<kbd>` タグが、プレビューではキーの形になるのに、PDF と HTML では普通の文字になる

````markdown
The `<kbd>` tags are kept in the output, but the default style has no rule for them, so they look like plain text. For now, you can add a rule to your own CSS file and set the file in `markdown-pdf.styles`. The CSS to copy is under "Keyboard keys" in [CSS recipes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/styling.md#css-recipes).

I am leaving this issue open as a request for a default style.
````

和訳(確認用): 「`<kbd>` タグは出力に残りますが、既定のスタイルに指定がないため、普通の文字に見えます。今のところは、自分の CSS ファイルに規則を書き、そのファイルを `markdown-pdf.styles` に指定してください。そのまま使える CSS を、ガイドの「Keyboard keys」に載せました。既定のスタイルを追加する要望として、この issue は open のままにします。」

<a id="g-113"></a>
#### [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113)(open のまま)

求められていること: Markdown PDF のコマンドがコマンドパレットに出てこない

````markdown
The export commands appear only while the active tab is a Markdown file, that is, when the language mode in the status bar is "Markdown". They do not appear while a preview opened to the side is active. See "The commands do not appear in the Command Palette" in [Usage tips](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#usage-tips).

In version 2.3.0, you can also right-click a Markdown file in the Explorer and export it from the **Markdown PDF** menu, without the Command Palette.

I am leaving this issue open, because the latest report may have another cause.
````

和訳(確認用): 「書き出しのコマンドは、Markdown ファイルのタブがアクティブなとき、つまりステータスバーの言語モードが「Markdown」のときだけ表示されます。横に開いたプレビューがアクティブなときは表示されません。2.3.0 では、エクスプローラーで Markdown ファイルを右クリックし、**Markdown PDF** メニューから書き出すこともできます。最新の報告は別の原因の可能性があるため、この issue は open のままにします。」

<a id="g-368"></a>
#### [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368)(open のまま)

求められていること: フォルダ内のすべての Markdown を1つの PDF に書き出したい

````markdown
There is no command yet that exports all the files in a folder to one PDF. For now, you can create a Markdown file that includes each file, and export that file:

```markdown
:[Chapter 1](chapter1.md)

:[Chapter 2](chapter2.md)
```

See "Combine several Markdown files into one PDF" in [Usage tips](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#usage-tips).

I am leaving this issue open as a feature request.
````

和訳(確認用): 「フォルダ内のファイルをすべて1つの PDF に書き出すコマンドは、まだありません。今のところは、各ファイルを取り込む Markdown ファイルを作り、そのファイルを書き出してください(例を掲載)。機能の要望として、この issue は open のままにします。」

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
| [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) | PDF の注釈(コメント)が無効になっており、セキュリティ設定の方法を知りたい。添付画像の確認記録では "No Security"。 |
| [#336](https://github.com/yzane/vscode-markdown-pdf/issues/336) | macOS(Apple Silicon)で spawn Unknown system error -86。 |
| [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344) | 印刷アイコンから印刷しても出力されない(本拡張に印刷アイコンはなく、提供元は未特定)。 |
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
| [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) | プレビューで見えるハイライトテキストと注釈ボックスが PDF に出ない(`==text==` と `!!! info`、現行未対応)。 |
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
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | 一時 HTML が誤ったパスで見つからず ERR_FILE_NOT_FOUND。パス誤生成の共通症状を実機確認し、[#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) の集約先に変更。※2026-12-30: `bugfix/output-files` で修正。リリース後に返信してクローズする。 |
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
| [#398](https://github.com/yzane/vscode-markdown-pdf/issues/398) | 出力形式ごと(PDF はライト・HTML はダーク等)に highlightStyle を切り替えたい。 2026-12-31: 設定は追加せず、既存の `markdown-pdf.styles` での書き方をガイドに追加。返信案は [pr-triage-wave1.md](pr-triage-wave1.md) の B-8 |
| [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) | tasks.json からエクスポートコマンドに引数(ファイルパス)を渡して一括実行したい。 |
| [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | headerTemplate を空にしてもヘッダが消えず、逆に Chrome 既定ヘッダが出る。 |
| [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) | GitHub 対応のハイライト/アラートボックス記法の対応。 |
| [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) | 拡張子なしファイルで一時 HTML パスが壊れ ENOENT になる。#226 へ集約済み。 |
| [#426](https://github.com/yzane/vscode-markdown-pdf/issues/426) | コードブロックへの実用的な行番号表示(パッチ提案・本体取り込み要望)。 |
| [#440](https://github.com/yzane/vscode-markdown-pdf/issues/440) | Marketplace の yzane パブリッシャにドメインを設定し DNS 検証する提案。 |

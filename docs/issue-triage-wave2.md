# オープンIssue棚卸し — Wave 2(2026-07-13)

リリース済みの現行コードと CHANGELOG に照合した、オープン GitHub issue の検証付き棚卸しの第2弾。
初回検証(2026-07-13)の基準は当時のリリース版 **2.1.0(コミット `bd0296c`)**、2026-08-08 の追記時点の基準は **v2.2.0(コミット `37bee5a`)**。
[Wave 1](issue-triage-wave1.md)(58件)で未検証だった残り全件を対象とする。

- 英語の返信ブロックは GitHub に投稿するための本文。
- 「和訳(確認用)」は投稿前に意味を確認するための参考訳(投稿はしない)。
- 返信本文はコードフェンスで囲み、生 Markdown としてコピーできるようにしている(リッチコピペによるリンク二重化を防ぐため)。

**Wave 2 = 208件を検証(未検証 0件)。** 今すぐクローズ(完全解消): **7** / stale クローズ(未再現・情報不足): **17** / 返信付きクローズ: **95** / 部分解消・要判断: **23** / 解消見込み・ソフトクローズ: **20** / 残すバックログ: **46**。

> 手法メモ: Wave 1 と同一。各 issue を本文+全コメントまで読み、リリース済みコード + CHANGELOG.md と照合して判定した。GitHub の open/closed 状態だけでは判断していない。多くは 1.x〜2.0 期に修正済みなのに未クローズのままだった。

> **検証上の注意(Wave 2 固有):** 検証に使った worktree(`feature/issue-triage-wave2`)の作業ツリーには当時未リリースの develop 変更(diagnostics/logger、エラー通知ヒント等)が含まれるため、「リリース済みで解消」の判定は初回検証時のリリース版 = **コミット `bd0296c`(タグ 2.1.0)** を `git show bd0296c:...` で参照して根拠にしている。本文中の `file:line` 引用も特記なき限りこの `bd0296c` 基準(可動参照の `master` ブランチは現在 2.2.0 を指すため、固定コミットとは同一視しないこと)。当時 develop にしかなかった修正は「解消済み」とせず C/D で扱った(例: [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) の警告文言改善 — これは後述のとおり v2.2.0 で出荷済み)。

> **2026-08-08 追記(v2.2.0 反映):** v2.2.0(CHANGELOG 見出し: 2026/07/28)がリリースされ、上記の「develop 未リリース」前提が一部成立しなくなった。**現在の基準リリースは v2.2.0**(master = コミット `37bee5a`、`package.json` version 2.2.0)。本書の反映点: (1) [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)/[#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) を B-1(旧ブラウザ起因の一般クローズ)から新設の B-8(v2.2.0 の直接修正)へ移動、(2) [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431) の警告文言改善を出荷済みに更新、(3) D 節を v2.2.0 基準に更新し、`Markdown PDF: Output Diagnostics` コマンド(v2.2.0 新設)の案内を追加、(4) D 節を「再確認依頼→返答待ち→クローズ」から「説明付きクローズ+再発時コメント依頼(ソフトクローズ)」へ方針変更し、全ドラフトの「reopen してください」表現を「コメントでお知らせください(こちらで再オープン)」に統一(メンテナがクローズした issue は報告者では再オープン不可のため)。判定根拠の `file:line` 引用は引き続き `bd0296c`(初回検証時点 = 2.1.0)基準。

> **2026-08-08 追記(棚卸し後の継続報告):** [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113)(2026-07-20 コメント)と [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135)(2026-07-27 コメント)に、7/13 の検証以降あらたな再発/継続報告が付いた。いずれも v2.2.0 CHANGELOG に該当する修正は無く「解消済み」と断定できないため、[#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) を A-1 から、[#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) を D-1 から外し、新設の **E-7(棚卸し後の継続報告あり・要調査)** へ移した(A-1 8→7件、D 21→20件、E 44→46件)。なお 7/13 以降に立った新規 issue([#442](https://github.com/yzane/vscode-markdown-pdf/issues/442)/[#445](https://github.com/yzane/vscode-markdown-pdf/issues/445)/[#446](https://github.com/yzane/vscode-markdown-pdf/issues/446))は、本書が対象とする 2026-07-13 スナップショットの範囲外のため 208件には含めない。

---

## 対応進捗

> 対応を実行したらチェックを入れ、末尾に完了日を追記する(例: `…(2026-08-08 クローズ確認済み)`)。**実行フェーズ順**(全208件)。次の対象は、現在のフェーズの詳細表を上から確認したときの最初の未チェック項目とする。返信文面は各セクションのドラフトを使用し、投稿は生 Markdown で行う。E-1〜E-6 の44件はバックログとして open のまま維持するため対応不要。E-7 の2件のみ「返信のみ・クローズしない」のアクションあり(フェーズ5)。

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

### フェーズ1: 即クローズ(A-1・7件。返信は任意)

- [x] [#12](https://github.com/yzane/vscode-markdown-pdf/issues/12)(2026-08-09 クローズ確認済み)
- [x] [#218](https://github.com/yzane/vscode-markdown-pdf/issues/218)(2026-08-10 クローズ確認済み)
- [x] [#69](https://github.com/yzane/vscode-markdown-pdf/issues/69)(2026-08-10 クローズ確認済み)
- [x] [#387](https://github.com/yzane/vscode-markdown-pdf/issues/387)(2026-08-10 クローズ確認済み)
- [x] [#149](https://github.com/yzane/vscode-markdown-pdf/issues/149)(2026-08-10 クローズ確認済み)
- [x] [#164](https://github.com/yzane/vscode-markdown-pdf/issues/164)(2026-08-10 クローズ確認済み)
- [x] [#211](https://github.com/yzane/vscode-markdown-pdf/issues/211)(2026-08-10 クローズ確認済み)

### フェーズ2: stale クローズ(A-2・17件・共通雛形)

- [ ] [#435](https://github.com/yzane/vscode-markdown-pdf/issues/435)
- [ ] [#375](https://github.com/yzane/vscode-markdown-pdf/issues/375)
- [ ] [#321](https://github.com/yzane/vscode-markdown-pdf/issues/321)
- [ ] [#284](https://github.com/yzane/vscode-markdown-pdf/issues/284)
- [ ] [#243](https://github.com/yzane/vscode-markdown-pdf/issues/243)
- [ ] [#206](https://github.com/yzane/vscode-markdown-pdf/issues/206)
- [ ] [#105](https://github.com/yzane/vscode-markdown-pdf/issues/105)
- [ ] [#350](https://github.com/yzane/vscode-markdown-pdf/issues/350)
- [ ] [#330](https://github.com/yzane/vscode-markdown-pdf/issues/330)
- [ ] [#216](https://github.com/yzane/vscode-markdown-pdf/issues/216) — 「設定値を修正すれば解決」の一言を添える
- [ ] [#202](https://github.com/yzane/vscode-markdown-pdf/issues/202)
- [ ] [#118](https://github.com/yzane/vscode-markdown-pdf/issues/118)
- [ ] [#114](https://github.com/yzane/vscode-markdown-pdf/issues/114)
- [ ] [#307](https://github.com/yzane/vscode-markdown-pdf/issues/307) — 専用の一言(PDF をテキストエディタで開いただけ)
- [ ] [#101](https://github.com/yzane/vscode-markdown-pdf/issues/101)
- [ ] [#270](https://github.com/yzane/vscode-markdown-pdf/issues/270)
- [ ] [#28](https://github.com/yzane/vscode-markdown-pdf/issues/28)

### フェーズ3: 返信付きクローズ(B・95件)

B-1 旧同梱 Chromium 起因(25件・共通テンプレ+{CAUSE}表):

- [ ] [#81](https://github.com/yzane/vscode-markdown-pdf/issues/81)
- [ ] [#106](https://github.com/yzane/vscode-markdown-pdf/issues/106)
- [ ] [#107](https://github.com/yzane/vscode-markdown-pdf/issues/107)
- [ ] [#117](https://github.com/yzane/vscode-markdown-pdf/issues/117)
- [ ] [#154](https://github.com/yzane/vscode-markdown-pdf/issues/154)
- [ ] [#161](https://github.com/yzane/vscode-markdown-pdf/issues/161)
- [ ] [#180](https://github.com/yzane/vscode-markdown-pdf/issues/180)
- [ ] [#185](https://github.com/yzane/vscode-markdown-pdf/issues/185)
- [ ] [#189](https://github.com/yzane/vscode-markdown-pdf/issues/189)
- [ ] [#222](https://github.com/yzane/vscode-markdown-pdf/issues/222)
- [ ] [#239](https://github.com/yzane/vscode-markdown-pdf/issues/239)
- [ ] [#249](https://github.com/yzane/vscode-markdown-pdf/issues/249)
- [ ] [#262](https://github.com/yzane/vscode-markdown-pdf/issues/262)
- [ ] [#271](https://github.com/yzane/vscode-markdown-pdf/issues/271)
- [ ] [#291](https://github.com/yzane/vscode-markdown-pdf/issues/291)
- [ ] [#292](https://github.com/yzane/vscode-markdown-pdf/issues/292)
- [ ] [#336](https://github.com/yzane/vscode-markdown-pdf/issues/336)
- [ ] [#347](https://github.com/yzane/vscode-markdown-pdf/issues/347)
- [ ] [#349](https://github.com/yzane/vscode-markdown-pdf/issues/349)
- [ ] [#356](https://github.com/yzane/vscode-markdown-pdf/issues/356)
- [ ] [#357](https://github.com/yzane/vscode-markdown-pdf/issues/357)
- [ ] [#362](https://github.com/yzane/vscode-markdown-pdf/issues/362)
- [ ] [#363](https://github.com/yzane/vscode-markdown-pdf/issues/363)
- [ ] [#383](https://github.com/yzane/vscode-markdown-pdf/issues/383)
- [ ] [#194](https://github.com/yzane/vscode-markdown-pdf/issues/194)

B-2 2.0.0 のパイプライン/プラグイン刷新で解消(9件):

- [ ] [#182](https://github.com/yzane/vscode-markdown-pdf/issues/182)
- [ ] [#196](https://github.com/yzane/vscode-markdown-pdf/issues/196)
- [ ] [#203](https://github.com/yzane/vscode-markdown-pdf/issues/203)
- [ ] [#281](https://github.com/yzane/vscode-markdown-pdf/issues/281)
- [ ] [#296](https://github.com/yzane/vscode-markdown-pdf/issues/296)
- [ ] [#310](https://github.com/yzane/vscode-markdown-pdf/issues/310)
- [ ] [#323](https://github.com/yzane/vscode-markdown-pdf/issues/323)
- [ ] [#353](https://github.com/yzane/vscode-markdown-pdf/issues/353)
- [ ] [#384](https://github.com/yzane/vscode-markdown-pdf/issues/384) — PR [#399](https://github.com/yzane/vscode-markdown-pdf/pull/399) のクローズと連動([pr-triage-wave1.md](pr-triage-wave1.md) 参照)

B-3 2.1.0 の新機能で解消(2件):

- [x] [#326](https://github.com/yzane/vscode-markdown-pdf/issues/326)(2026-12-12 クローズ確認済み)
- [x] [#354](https://github.com/yzane/vscode-markdown-pdf/issues/354)(2026-12-12 クローズ確認済み)

B-4 上流仕様・スコープ外(15件):

- [ ] [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) — ヘッダ/フッタ隔離コンテキスト(共通テンプレ+{SPECIFIC})
- [ ] [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) — 同上
- [ ] [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) — 同上
- [ ] [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) — 同上
- [ ] [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) — 同上
- [ ] [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) — 同上
- [ ] [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) — 同上
- [ ] [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) — サンプル返信あり
- [ ] [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152)
- [ ] [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335)
- [ ] [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344)
- [ ] [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439)
- [ ] [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116)
- [ ] [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273)
- [ ] [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430)

B-5 使い方回答・既存機能で対応可能(25件・骨子表+共通の締め):

- [ ] [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96)
- [ ] [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98)
- [ ] [#130](https://github.com/yzane/vscode-markdown-pdf/issues/130)
- [ ] [#201](https://github.com/yzane/vscode-markdown-pdf/issues/201)
- [ ] [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309)
- [ ] [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91)
- [ ] [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300)
- [ ] [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297)
- [ ] [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234)
- [ ] [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102)
- [ ] [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132)
- [ ] [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133)
- [ ] [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316)
- [ ] [#240](https://github.com/yzane/vscode-markdown-pdf/issues/240)
- [ ] [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361)
- [ ] [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331)
- [ ] [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377)
- [ ] [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407)
- [ ] [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256)
- [ ] [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257)
- [ ] [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159)
- [ ] [#278](https://github.com/yzane/vscode-markdown-pdf/issues/278)
- [ ] [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32)
- [ ] [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146)
- [ ] [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24)

B-6 重複統合クローズ(14件・共通テンプレ。→ は集約先):

- [ ] [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) → [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408)
- [ ] [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) → [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405)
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

B-7 1.x で修正済み(3件):

- [ ] [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126)
- [ ] [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134)
- [ ] [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210)

B-8 2.2.0 の修正で解消(2件):

- [ ] [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)
- [ ] [#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) — 冒頭に `Same fix as #374:` を付ける

### フェーズ4: ソフトクローズ(D・20件)

D-1 共通テンプレート+{CAUSE}/{ASK}表(14件):

- [ ] [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58)
- [ ] [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93)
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
- [ ] [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417)
- [ ] [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423)

D-2 個別(6件):

- [ ] [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425)
- [ ] [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412)
- [ ] [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424)
- [ ] [#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)
- [ ] [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403)
- [ ] [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289)

### フェーズ5: 継続報告への返信(E-7・2件 — 返信のみ、クローズしない)

- [ ] [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) — 返信案あり(クローズしない)
- [ ] [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) — 返信案あり(クローズしない)

### フェーズ6: 要判断(C・23件 — クローズは任意。方針決定後に返信)

- [ ] [#431](https://github.com/yzane/vscode-markdown-pdf/issues/431)
- [ ] [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181)
- [ ] [#372](https://github.com/yzane/vscode-markdown-pdf/issues/372) — 返信は #213 と共通(PR #427 マージ待ち)
- [ ] [#213](https://github.com/yzane/vscode-markdown-pdf/issues/213) — 同上
- [ ] [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103)
- [ ] [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123)
- [ ] [#263](https://github.com/yzane/vscode-markdown-pdf/issues/263)
- [ ] [#370](https://github.com/yzane/vscode-markdown-pdf/issues/370)
- [ ] [#295](https://github.com/yzane/vscode-markdown-pdf/issues/295)
- [ ] [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129)
- [ ] [#169](https://github.com/yzane/vscode-markdown-pdf/issues/169)
- [ ] [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368) — 返信は #338 と共通
- [ ] [#338](https://github.com/yzane/vscode-markdown-pdf/issues/338) — 同上
- [ ] [#438](https://github.com/yzane/vscode-markdown-pdf/issues/438)
- [ ] [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) — 返信は #147/#173 と共通
- [ ] [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) — 同上
- [ ] [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — 同上
- [ ] [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131)
- [ ] [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115)
- [ ] [#248](https://github.com/yzane/vscode-markdown-pdf/issues/248)
- [ ] [#269](https://github.com/yzane/vscode-markdown-pdf/issues/269)
- [ ] [#274](https://github.com/yzane/vscode-markdown-pdf/issues/274)
- [ ] [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441)

### 対応不要(E-1〜E-6・44件 — バックログとして open 維持)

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
- ヘッダ/フッタテンプレートは Chromium が隔離コンテキストで描画するため、ページ CSS 不達・外部リソース読込不可・リンク不可。**base64 data URI 画像のみ可**(現行 Chromium で実機確認済み)。
- 一部判定は机上照合に加えて実挙動で確認した: markdown-it 14 でのテーブル描画([#323](https://github.com/yzane/vscode-markdown-pdf/issues/323)/[#310](https://github.com/yzane/vscode-markdown-pdf/issues/310))、checkbox 自前実装([#12](https://github.com/yzane/vscode-markdown-pdf/issues/12)/[#218](https://github.com/yzane/vscode-markdown-pdf/issues/218)/[#295](https://github.com/yzane/vscode-markdown-pdf/issues/295))、現行 Chromium でのヘッダ/フッタ/ページ番号/空テンプレート挙動([#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) 系)。

---
## A. 今すぐクローズ可

### A-1. リリース済みバージョン等で完全解消(7件・返信は任意)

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

### A-2. stale クローズ — 未再現・情報不足(17件・専用コメント)

> 修正バージョンは存在しない(または特定できない)。「修正済み」の雛形(v{VERSION})は**使わない**こと。

コピー用:

```
#435  #375  #321  #284  #243  #206  #105  #350  #330  #216  #202  #118  #114  #307  #101  #270  #28
```

| # | 状況 |
|---|---|
| [#435](https://github.com/yzane/vscode-markdown-pdf/issues/435) | 画像のみで再現情報ゼロ。owner が 2026-05-25 に情報提供を依頼済みだが約7週間無応答(needs-info) |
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

- [#307](https://github.com/yzane/vscode-markdown-pdf/issues/307) 用の一言: `What you pasted is the normal internal structure of a PDF opened in a text editor — please open the file with a PDF viewer. Closing as answered.`(和訳: 「貼られた内容は PDF をテキストエディタで開いたときの正常な内部構造です。PDF ビューアで開いてください。回答済みとしてクローズします。」)
- [#216](https://github.com/yzane/vscode-markdown-pdf/issues/216) は「設定値を修正すれば解決(スレッド内で案内済み)」の一言を添える。

---
## B. 返信付きでクローズ(95件)

> 件数が多いため、根本原因別のサブグループごとに共通テンプレート+差し込み表の形式にしている。投稿時はテンプレートの `{CAUSE}` を各 issue の差し込み行で置き換える。

### B-1. 旧同梱 Chromium(Chrome 80)起因 — 2.0.0/2.1.0 のブラウザ刷新で解消(25件)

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

### B-2. 2.0.0 のパイプライン/プラグイン刷新で解消(9件)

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

### B-3. 2.1.0 の新機能で解消(2件)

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

### B-4. 上流仕様・スコープ外 — 説明付きクローズ(15件)

#### ヘッダ/フッタの隔離コンテキスト制約(7件: [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208))

共通返信テンプレート:

````markdown
This is an upstream Chromium limitation, not something the extension controls: header/footer templates are rendered in an isolated context — page stylesheets don't apply, network/file resources can't load, and links are not clickable. Only inline `style="..."` attributes and base64 data-URI images work there (we verified this against the current Chrome build).

{SPECIFIC}

Closing as an upstream constraint. Documenting this in the README FAQ is a candidate improvement.
````

和訳(確認用): 「これは上流(Chromium)の制約で、拡張側で制御できるものではありません。ヘッダ/フッタテンプレートは隔離されたコンテキストで描画されるため、ページのスタイルシートは適用されず、ネットワーク/ファイルのリソースは読み込めず、リンクもクリックできません。使えるのはインラインの `style="..."` 属性と base64 data URI 画像のみです(現行の Chrome ビルドで実機確認済み)。{SPECIFIC}。上流の制約としてクローズします。README FAQ への記載は改善候補とします。」

`{SPECIFIC}` 差し込み(英語):

| # | {SPECIFIC} |
|---|---|
| [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) [#140](https://github.com/yzane/vscode-markdown-pdf/issues/140) [#191](https://github.com/yzane/vscode-markdown-pdf/issues/191) | Workaround: embed the image as a base64 data URI — `<img src="data:image/png;base64,..."/>` — confirmed working |
| [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) | Style headers/footers with inline `style` attributes inside the templates, as the default templates do; always set `font-size` explicitly (it defaults to tiny) |
| [#171](https://github.com/yzane/vscode-markdown-pdf/issues/171) | Links in header/footer are rendered as plain text; there is no way to make them clickable |
| [#208](https://github.com/yzane/vscode-markdown-pdf/issues/208) | Use inline styles only; `display:flex` with `width:100%` on the outer div is the most reliable layout basis |
| [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) | Per-page header switching isn't supported, but the confirmed workaround is `@page :first { margin-top: 0; margin-bottom: 0; }` via `markdown-pdf.styles` so the first page has no header/footer area |

#### その他の上流仕様/スコープ外(8件)

| # | 判定理由と返信骨子 |
|---|---|
| [#324](https://github.com/yzane/vscode-markdown-pdf/issues/324) | クローズ済み [#100](https://github.com/yzane/vscode-markdown-pdf/issues/100) の重複。素の Chrome の Print to PDF でも再現=上流問題(可変フォント×macOS プレビューア)。既定 CSS は解決策の system font stack 適用済み |
| [#152](https://github.com/yzane/vscode-markdown-pdf/issues/152) | 他のリーダーでは動作すると報告者自身が確認済み=リンク注釈は正しく生成されており、Kindle アプリの PDF ビューア側の制限 |
| [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) | Chromium の printToPDF は PDF 暗号化/権限設定を非サポート。qpdf/pdftk/Acrobat での後処理を案内 |
| [#344](https://github.com/yzane/vscode-markdown-pdf/issues/344) | 本拡張は印刷アイコン/印刷コマンドを提供していない(エクスポートコマンドのみ)。他拡張の機能 |
| [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439) | docx 変換は Chromium 印刷ベースの本拡張のスコープ外。報告者自身も専用拡張(markdown-docx)で自己完結済み |
| [#116](https://github.com/yzane/vscode-markdown-pdf/issues/116) | git 統合はスコープ外(wontfix)。front matter 変数([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367))が入れば運用で代替可能 |
| [#273](https://github.com/yzane/vscode-markdown-pdf/issues/273) | ` ```flow ` は Markdown Preview Enhanced 独自機能(flowchart.js)。本拡張は mermaid/PlantUML のみで、mermaid の `graph LR` で代替可能 |
| [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) | ユーザー自身の HTML 内 `page-break-inside: avoid` +1ページ超の図が原因(分割禁止ブロックは次ページへ送られ直前が空白になる)。印刷 CSS の仕様どおり |

サンプル返信([#324](https://github.com/yzane/vscode-markdown-pdf/issues/324)。他は表の骨子から同様に作成):

````markdown
Duplicate of #100 (closed): reversed copy on macOS Preview/Pages was traced to specific (variable) fonts, and it reproduces even with Chrome's own Print to PDF, so it is upstream of this extension. The current default stylesheet already uses the system font stack that was confirmed as the fix in #100, and v2.x generates PDFs with a modern Chrome. Closing as duplicate/upstream — if it recurs on the latest version (v2.2.0+), try a non-variable font via `markdown-pdf.styles` and check with a viewer other than Preview/Pages.
````

和訳(確認用): 「クローズ済みの [#100](https://github.com/yzane/vscode-markdown-pdf/issues/100) の重複です。macOS のプレビュー/Pages でのコピー逆順は特定の(可変)フォントが原因と判明しており、Chrome 自身の Print to PDF でも再現するため、本拡張の上流の問題です。現行の既定スタイルシートは #100 で解決策と確認された system font stack を既に使用しており、v2.x は最新の Chrome で PDF を生成します。重複/上流としてクローズします。最新版(v2.2.0 以降)でも再発する場合は、`markdown-pdf.styles` で非可変フォントを試し、プレビュー/Pages 以外のビューアで確認してください。」

### B-5. 使い方回答・既存機能で対応可能(25件)

> いずれも「拡張のバグではない」or「既存の設定/機能で実現できる」もの。返信は下表の骨子(英語)をそのまま短文化して投稿する。共通の締め: `Closing as answered — if this doesn't cover your case, please leave a comment and we'll reopen.`(和訳: 「回答済みとしてクローズします。これで解決しない場合はコメントでお知らせください — こちらで再オープンします。」)

| # | 返信骨子(英語) |
|---|---|
| [#96](https://github.com/yzane/vscode-markdown-pdf/issues/96) | Yes — since v1.3.0, create a parent document with `:[label](chapter1.md)` include directives and export it as a single PDF (recursive; hardened in v2.0.0) |
| [#98](https://github.com/yzane/vscode-markdown-pdf/issues/98) | The extension keys off the VS Code language mode, not the extension: add `"files.associations": { "*.txt": "markdown" }` and the export commands work for .txt |
| [#130](https://github.com/yzane/vscode-markdown-pdf/issues/130) | `Markdown PDF: Export (pdf)` exports directly; `Export (settings.json)` doesn't open settings — it exports using the `markdown-pdf.type` formats |
| [#201](https://github.com/yzane/vscode-markdown-pdf/issues/201) | convertOnSave uses `markdown-pdf.type`, which accepts an array: `["pdf","html","png"]` or `["html"]` |
| [#309](https://github.com/yzane/vscode-markdown-pdf/issues/309) | Use `markdown-pdf.outputDirectory` (absolute, `~`, or relative; `outputDirectoryRelativePathFile` controls the base) — answered in the thread |
| [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) | "File name does not get!" means the document has no file on disk; current versions show an explicit "Please save the file!" for untitled documents — save the .md first |
| [#300](https://github.com/yzane/vscode-markdown-pdf/issues/300) | Add CSS via `markdown-pdf.styles` with `html, body { background-color: ... }`; `printBackground` is true by default. Margins are outside the body — set margins to 0 and use body padding to color the full sheet |
| [#297](https://github.com/yzane/vscode-markdown-pdf/issues/297) | Chromium print doesn't support `@page` borders; a fixed-size `.page` container div with a border is the practical way. Inside raw HTML, Markdown is parsed only when surrounded by blank lines |
| [#234](https://github.com/yzane/vscode-markdown-pdf/issues/234) | Don't edit files inside the extension folder (overwritten on update); add `pre, code, .hljs { font-family: ...; font-size: ... }` via `markdown-pdf.styles` — user styles load last and win |
| [#102](https://github.com/yzane/vscode-markdown-pdf/issues/102) | Specificity issue: in v2 user stylesheets are appended after all defaults, so matching selectors (`code, pre code, .hljs`) win |
| [#132](https://github.com/yzane/vscode-markdown-pdf/issues/132) | Online https CSS is supported since v1.0.1 and loads fine; `github-markdown.css` only styles `.markdown-body` descendants, which this extension's HTML doesn't have — use a stylesheet targeting plain elements |
| [#133](https://github.com/yzane/vscode-markdown-pdf/issues/133) | `~/path.css` works (home expansion, unit-tested); don't wrap paths in `file://` — the setting expects plain paths |
| [#316](https://github.com/yzane/vscode-markdown-pdf/issues/316) | What was pasted is a PDF opened as text (normal binary). If glyphs show as boxes in a viewer, install CJK fonts on the Linux host (e.g. fonts-noto-cjk) |
| [#240](https://github.com/yzane/vscode-markdown-pdf/issues/240) | Working as intended: `page.pdf()` renders with print media, so `@media print { * { color:black !important } }` legitimately overrides highlight colors — scope the rule or exclude `pre *`/`code *` |
| [#361](https://github.com/yzane/vscode-markdown-pdf/issues/361) | `text-decoration` doesn't draw under images; use `border-bottom` on the wrapping div in the header template |
| [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) | Set `"markdown-pdf.headerTemplate": "<div></div>"` to remove the date/filename header while keeping the footer (empty string doesn't work — tracked in #405) |
| [#377](https://github.com/yzane/vscode-markdown-pdf/issues/377) | Adjustable today via `markdown-pdf.styles`, e.g. `h2 { line-height: 1.5; }` |
| [#407](https://github.com/yzane/vscode-markdown-pdf/issues/407) | Insert `<div class="page"></div>` for explicit page breaks (prefer the paired form — the self-closing `<div class="page"/>` works for PDF since v2.0.1 but is not normalized in HTML export, see #248); add `pre, table { page-break-inside: avoid; }` via `markdown-pdf.styles` for automatic control |
| [#256](https://github.com/yzane/vscode-markdown-pdf/issues/256) | Watermarks work today with fixed-position CSS via `markdown-pdf.styles` + a `::: container` block — full worked example in the thread |
| [#257](https://github.com/yzane/vscode-markdown-pdf/issues/257) | CommonMark behavior: single newlines are soft breaks. Set `markdown-pdf.breaks: true` (or `breaks: true` in front matter since v2.0.0) |
| [#159](https://github.com/yzane/vscode-markdown-pdf/issues/159) | Two-column output works via markdown-it-container blocks or `column-count: 2` CSS in `markdown-pdf.styles`; note inline `<style>` is sanitized by default since v2.1.0 (`gfm-allow-style` to keep it) |
| [#278](https://github.com/yzane/vscode-markdown-pdf/issues/278) | `clip.*` defines the capture rectangle for png/jpeg screenshot exports only (the descriptions now say "png and jpeg only"); it doesn't affect PDF |
| [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) | Chromium draws native checkboxes as OS widgets; add `appearance: none; -webkit-appearance: none;` in your CSS rule to make custom styles apply. Inspect HTML via `"markdown-pdf.type": "html"` |
| [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) | Thanks for sharing the line-number workaround; closing as an info-sharing thread (a built-in option is noted as a potential enhancement) |
| [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24) | `<img width/height>` works and survives the v2.1.0 sanitizer; blurry output was the old Chromium (gone since v2.0.0, see also `markdown-pdf.scale`); override the default `img { max-width:100% }` via `markdown-pdf.styles` if needed |

### B-6. 重複統合クローズ(14件)

共通返信テンプレート:

````markdown
Consolidating: this is the same request / root cause as #{N}. {EXTRA} Closing as a duplicate — please follow #{N} for updates.
````

和訳(確認用): 「統合します。本件は #{N} と同一の要望/根本原因です。{EXTRA} 重複としてクローズします。以後は #{N} を参照してください。」

| # | 集約先 {N} | {EXTRA}(英語・任意) |
|---|---|---|
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) | Root cause confirmed in this thread: the source file had no `.md` extension. Workaround: add the extension. |
| [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) | [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | You are right — verified. Until the fix, `"<div></div>"` is the correct way to hide the header. |
| [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) | [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | A `<script>`-based mechanism conflicts with the sanitization enabled by default since v2.1.0; we'll go with YAML front matter instead. |
| [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) | [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | Current behavior is as documented (`class='title'` = file name); front-matter title injection is tracked there. |
| [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) | [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) | Interim workaround: hard-code the desired text in `headerTemplate` instead of `<span class='title'>`. |
| [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) | [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | Now technically feasible: puppeteer-core 24 supports an experimental `outline` option. |
| [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) | [#87](https://github.com/yzane/vscode-markdown-pdf/issues/87) + [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | Meanwhile: generate a TOC with "Markdown All in One" — since v2.0.0 its anchors match our heading IDs and work in the PDF. |
| [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200) | [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) | Current workaround: author links as `another-file.html` in the source Markdown. |
| [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143) | [#402](https://github.com/yzane/vscode-markdown-pdf/issues/402) | Confirmed: the commands take no arguments and act on the active editor only. |
| [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332) | [#99](https://github.com/yzane/vscode-markdown-pdf/issues/99) | Thanks for sharing your fork — noted there as a reference implementation. |
| [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304) [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) | [#128](https://github.com/yzane/vscode-markdown-pdf/issues/128) | No official CLI (the extension requires the VS Code editor context); the community tool `markdown-to-file` (npm) is an alternative for pipelines. |
| [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220) | [#272](https://github.com/yzane/vscode-markdown-pdf/issues/272) | Same root cause: included files' relative image paths resolve against the top-level document. Workaround: write image paths relative to the root document you export. |

### B-7. 1.x で修正済み(3件)

| # | 修正 | 返信骨子(英語) |
|---|---|---|
| [#126](https://github.com/yzane/vscode-markdown-pdf/issues/126) [#134](https://github.com/yzane/vscode-markdown-pdf/issues/134) | 1.4.2([#170](https://github.com/yzane/vscode-markdown-pdf/pull/170)) | The "BAD uri lacks scheme" regression came from a VS Code 1.33 `Uri.parse` behavior change and was fixed in v1.4.2; v2.0.0 replaced the resolution logic entirely with a unit-tested implementation (file-relative by default, workspace-relative with `stylesRelativePathFile: false`). Closing — if the latest version (v2.2.0+) still misbehaves, leave a comment with your settings and the generated `<link>` href and we'll reopen |
| [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) | 1.5.0 | Since v1.5.0 the default header uses `%%ISO-DATE%%` (renders as `YYYY-MM-DD`); `%%ISO-DATETIME%%` / `%%ISO-TIME%%` are also available. Locale control for `<span class='date'>` is addressed separately (adopted from PR #267) |

### B-8. 2.2.0 の修正で解消(2件)— 2026-08-08 追加

> 当初は B-1(旧ブラウザ起因)で一般クローズする予定だったが、v2.2.0(2026-07-28)に [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374) を明示参照する直接修正(ブラウザ終了のタイムアウト化+一時 HTML の確実な削除)が入ったため、より強い「修正済み」クローズに切り替える。

コピー用:

```
#374  #293
```

共通返信([#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)/[#293](https://github.com/yzane/vscode-markdown-pdf/issues/293) 両方に使用。#293 には冒頭に `Same fix as #374:` を付ける):

````markdown
Fixed in **v2.2.0** (2026-07-28): the "Exporting (pdf) ..." notification no longer stays open indefinitely — browser shutdown after the PDF is written is now bounded by a timeout, and the temporary HTML file is reliably removed. (The underlying hang came from the old browser stack, which was already replaced in v2.0.0/v2.1.0; v2.2.0 closes the remaining shutdown-stall path.)

Please upgrade to v2.2.0 or later. Closing as resolved — if it still occurs on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「**v2.2.0**(2026-07-28)で修正済みです。『Exporting (pdf) ...』通知が消えないままになることはなくなりました — PDF 書き出し後のブラウザ終了はタイムアウトで打ち切られ、一時 HTML ファイルも確実に削除されます。(根本のハングは旧ブラウザスタック由来で、v2.0.0/v2.1.0 で既に置き換え済みです。v2.2.0 は残っていた終了処理の停滞経路を塞ぎました。)v2.2.0 以降へアップデートしてください。解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。」

---
## C. 部分解消 / 設計判断 — 返信内容に注意、クローズは任意(23件)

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

````markdown
You can override this today without touching extension files: add a stylesheet via `markdown-pdf.styles` with `:not(pre):not(.hljs) > code { color: #A31515; }` (a v2-tested snippet is in this thread). The default `#C9AE75` does have poor print contrast; changing the default is a candidate change — keeping this open until decided.
````

和訳(確認用): 「拡張のファイルに触れずに今すぐ上書きできます。`markdown-pdf.styles` で `:not(pre):not(.hljs) > code { color: #A31515; }` の CSS を追加してください(v2 で動作確認済みのスニペットがこのスレッドにあります)。既定の `#C9AE75` は確かに印刷でコントラスト不足です。既定値の変更は候補としつつ、決定までは open のままにします。」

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
Partially available today: create an index.md listing `:[label](file.md)` include directives (recursive; hardened in v2.0.0) and export it as one PDF. Automatic folder enumeration is not implemented (commands operate on the active editor only) — that part is tracked under #99, so I'm closing this one in favor of #99 with the include workaround above.
````

和訳(確認用): 「部分的には今日でも可能です。`:[label](file.md)` の include ディレクティブを列挙した index.md を作り(再帰対応・v2.0.0 で堅牢化)、それを1つの PDF としてエクスポートしてください。フォルダの自動列挙は未実装で(コマンドはアクティブエディタのみ対象)、その部分は #99 で追跡します。したがって本件は上記 include 回避策を添えて #99 への統合としてクローズします。」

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

#### [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) / [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) / [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) — front matter からの設定取り込み(一部のみ対応)

> 検証: 2.0.0 以降、front matter で `breaks` / `emoji` / PlantUML マーカー / `math` 系の per-file 上書きが可能(`src/extension.ts:191-305`)。本丸の PDF レイアウト系(`format`/`headerTemplate`/margin 等)と TOML front matter は未対応。3件は同根のため 1 本([#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) を canonical 推奨)に統合し、他はそちらへ誘導してクローズも可。

````markdown
Partial support exists since v2.0.0: YAML front matter is parsed with a built-in parser (and hidden from output), and `breaks`, `emoji`, PlantUML markers, and `math` options can be overridden per document. Extending this to PDF layout settings (format, margins, header/footer templates — and for #147: TOML front matter) is not implemented yet. Consolidating the per-document-settings request into one tracking issue.
````

和訳(確認用): 「v2.0.0 以降、部分的に対応しています。YAML front matter は組み込みパーサで解析され(出力からは除去)、`breaks`、`emoji`、PlantUML マーカー、`math` 系オプションを文書ごとに上書きできます。PDF レイアウト設定(format、マージン、ヘッダ/フッタテンプレート。#147 については TOML front matter も)への拡張は未実装です。文書単位設定の要望は1本の追跡 issue に統合します。」

#### [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) — メタデータ+脚注(メタデータのみ対応)

````markdown
Front matter (metadata) is parsed and stripped from the output since v2.0.0, with several per-document options supported. Footnote support (`markdown-it-footnote`) is still on the backlog — consolidating that half with #229.
````

和訳(確認用): 「front matter(メタデータ)は v2.0.0 以降、解析され出力から除去されるようになり、いくつかの文書単位オプションに対応しています。脚注対応(`markdown-it-footnote`)は引き続きバックログで、その部分は #229 に統合します。」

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
`<kbd>` tags pass through the v2.1.0 sanitizer (GFM denylist) and appear in the output — what's missing is default styling, so they render as plain text. Workaround today: add kbd CSS via `markdown-pdf.styles` (see the snippet in this thread). Candidate small fix (kept open): ship a default `kbd` rule in the bundled CSS matching VS Code's preview.
````

和訳(確認用): 「`<kbd>` タグは v2.1.0 のサニタイザ(GFM の denylist)を通過して出力されます。足りないのは既定のスタイルで、そのため素のテキストとして描画されます。現状の回避策: `markdown-pdf.styles` で kbd 用 CSS を追加してください(このスレッドにスニペットがあります)。小規模な修正候補(open 継続): VS Code プレビューに合わせた既定の `kbd` ルールを同梱 CSS に追加することです。」

#### [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441) — 企業プロキシ下の Chromium ダウンロード(2.x で大部分解消・残課題あり)

> 検証: 2.x の実ダウンロードは `@puppeteer/browsers` 経由で `HTTPS_PROXY`/`HTTP_PROXY`/`NO_PROXY` を尊重(内部で proxy-agent 使用)。一方、拡張自身の最新版チェック(`fetchLatestStableBuildId`: `src/chromium-resolver.ts:143-166`、`fetch` 本体は `:112-123`)はプロキシ環境変数を見ない(失敗時はキャッシュ/ピン留めビルドへフォールバックするため致命ではない)。`NODE_EXTRA_CA_CERTS` は VS Code 起動時の環境に依存し拡張側で制御不能。

````markdown
Since v2.0.0 the actual Chromium download goes through `@puppeteer/browsers`, which honors `HTTPS_PROXY` / `HTTP_PROXY` / `NO_PROXY` via proxy-agent — which extension version are you on? Known remaining gap: the extension's own "latest Chrome version" check does not use the proxy yet (it falls back gracefully to a cached/pinned build), which we'll track as a hardening item. `NODE_EXTRA_CA_CERTS` must be set in the environment VS Code is launched from — the extension can't inject it. Supported workarounds (available since v2.1.0): `markdown-pdf.chromium.autoDownload: false` with a system Chrome/Edge, or `markdown-pdf.executablePath`.
````

和訳(確認用): 「v2.0.0 以降、実際の Chromium ダウンロードは `@puppeteer/browsers` 経由で行われ、proxy-agent により `HTTPS_PROXY` / `HTTP_PROXY` / `NO_PROXY` を尊重します — お使いの拡張バージョンはいくつですか? 既知の残課題として、拡張自身の『最新 Chrome バージョン確認』はまだプロキシを使いません(失敗時はキャッシュ/固定ビルドへ安全にフォールバックします)。これは堅牢化タスクとして追跡します。`NODE_EXTRA_CA_CERTS` は VS Code を起動する環境側で設定する必要があり、拡張からは注入できません。公式回避策(v2.1.0 以降で利用可能): `markdown-pdf.chromium.autoDownload: false` +システムの Chrome/Edge、または `markdown-pdf.executablePath` です。」

---
## D. 解消見込み — ソフトクローズ(20件)

> 解消の可能性が高いが確証が取れないもの。**説明付きでクローズし、再発時の窓口(コメント)を明示する(ソフトクローズ)**。
>
> **2026-08-08 方針変更:** 当初は「再確認依頼 → 返答待ち → クローズ」の 2 段階としていたが、報告からの経過年数を踏まえ返答は見込めないため、ソフトクローズに切り替えた(基準バージョンも v2.2.0 に更新)。メンテナがクローズした issue は報告者には再オープンできないため、文面は「reopen してください」ではなく「コメントでお知らせください(こちらで再オープンします)」とする。

### D-1. 旧 Chromium / 旧パイプライン起因の可能性大 — 共通テンプレートでソフトクローズ(14件)

> ※2026-08-08: [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) は 2026-07-27 に継続報告が付いたため E-7 へ移動(15件 → 14件)。

コピー用:

```
#58  #93  #192  #233  #299  #325  #343  #348  #352  #373  #392  #394  #417  #423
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
| [#394](https://github.com/yzane/vscode-markdown-pdf/issues/394) [#299](https://github.com/yzane/vscode-markdown-pdf/issues/299) | The old Chromium fell back to a Chinese font for CJK glyphs (Han unification) — your font-family CSS was loading fine | your OS and whether the font (e.g. Meiryo) exists on the converting machine |
| [#352](https://github.com/yzane/vscode-markdown-pdf/issues/352) | Floats + `100vh` columns paginate poorly in the old print engine | a minimal HTML/markdown sample |
| [#348](https://github.com/yzane/vscode-markdown-pdf/issues/348) | The glyph renders in PNG/HTML, pointing at the old Skia/PDF m80 font subsetter | the TTF (it may also be a font-table issue in the FontForge output) |
| [#343](https://github.com/yzane/vscode-markdown-pdf/issues/343) | v1.5.0's image-src rewriting had known gaps; v2.0.0 rewrote it (quoted attributes, raw-text contexts) | a minimal .md that reproduces the empty table |
| [#233](https://github.com/yzane/vscode-markdown-pdf/issues/233) | How is the SVG embedded — `![](file.svg)` (links can never be clickable there) or inline `<svg>`? Chromium's link handling also changed | a minimal sample with inline `<svg>` |
| [#192](https://github.com/yzane/vscode-markdown-pdf/issues/192) | The current stack generates tagged (accessible) PDFs by default, embedding alt text in the structure tree | the result of an accessibility checker (e.g. Acrobat) — hover tooltips are viewer-dependent |
| [#325](https://github.com/yzane/vscode-markdown-pdf/issues/325) | Same text-layer family as #194/#363, which were traced to Chromium 80 | the viewer used (Preview/Pages vs Acrobat) |
| [#373](https://github.com/yzane/vscode-markdown-pdf/issues/373) | Kerning offsets emitted by the old Chromium are interpreted as spaces by pypdf | your pypdf version and a regenerated sample |
| [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58) | `:shortcode:` emoji are PNG-embedded (font-independent); raw Unicode emoji rely on Chromium's emoji font rendering, much improved in current builds | your OS and a sample file if raw emoji still render blank |
| [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) | Link annotations are produced by Chromium's print-to-PDF; behavior for `file://`/`mailto:` may have changed since 2018 | the result — we'll close as an upstream limitation if it still reproduces |
| [#392](https://github.com/yzane/vscode-markdown-pdf/issues/392) | The removed HTML re-serialization step could move content when inline HTML/unclosed tags were involved (same root cause as #353/#384) | a minimal markdown sample if it still reorders |
| [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417) | There is no page/size limit in the extension and the PDF timeout is disabled; truncation matches the old pipeline's behavior | the result with your attached main.md on v2.2.0 (we can also run it on our side) |
| [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) | Error -86 (EBADARCH) = an Intel-only Chromium launched on Apple Silicon; v2.x detects mac_arm and downloads the ARM64 build | the Output panel log, plus try `markdown-pdf.executablePath` pointing at your installed Chrome |

### D-2. 個別のソフトクローズ(6件)

#### [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425) — 有効化しているだけでフリーズ(v1.5.0 報告)

````markdown
The report is against v1.5.0, where opening any markdown file activated the extension and could trigger a background download of the old pinned Chromium — a likely load source on a low-memory machine. The extension still activates on markdown files, but since v2.0.0 the Chromium resolution was rewritten: an installed Chrome/Chromium/Edge (or an already-cached download) is used, so the download is skipped whenever one is available. Given the age of this report, I'm closing it as presumed resolved. If the freeze still occurs on v2.2.0 or later, please leave a comment — running extension bisect again and telling us what you were doing when it froze would help — and we'll reopen and investigate.
````

和訳(確認用): 「この報告は v1.5.0 に対するものです。当時は markdown ファイルを開くだけで拡張が activate され、バックグラウンドで旧固定 Chromium のダウンロードが走ることがあり、メモリの少ないマシンでは負荷源になり得ました。markdown ファイルでの activate 自体は現在もありますが、v2.0.0 以降は Chromium の解決が書き直され、インストール済みの Chrome/Chromium/Edge(またはキャッシュ済みダウンロード)があればダウンロードはスキップされます。報告から時間が経っているため、解消見込みとしてクローズします。v2.2.0 以降でもフリーズが再発する場合はコメントでお知らせください — extension bisect を再実行し、フリーズ時に何をしていたか教えていただけると助かります — 再オープンして調査します。」

#### [#412](https://github.com/yzane/vscode-markdown-pdf/issues/412) — 形式選択後に何も起きない(v1.x 報告)

````markdown
This was reported against the 1.x series, where a failed Chromium download could end silently. v2.0.0/2.1.0 rewrote the export pipeline and now show an explicit error when Chromium cannot be obtained, and **v2.2.0** goes further: failures report the specific reason (download blocked, auto-download disabled, no usable browser), and a `Markdown PDF: Output Diagnostics` command was added. Silent failures should therefore no longer happen, so I'm closing this. If it still does nothing on v2.2.0 or later, please run `Markdown PDF: Output Diagnostics` from the Command Palette and paste its output in a comment — we'll reopen and investigate.
````

和訳(確認用): 「これは 1.x 系への報告で、当時は Chromium のダウンロード失敗が無反応で終わることがありました。v2.0.0/2.1.0 でエクスポートパイプラインを書き直し、Chromium を取得できない場合は明示的なエラーを表示するようになりました。さらに **v2.2.0** では、失敗時に具体的な理由(ダウンロード遮断・自動ダウンロード無効・使用可能なブラウザ無し)を報告し、`Markdown PDF: Output Diagnostics` コマンドも追加されました。したがって無反応な失敗はもう起きないはずなので、クローズします。v2.2.0 以降でもまだ何も起きない場合は、コマンドパレットから `Markdown PDF: Output Diagnostics` を実行し、出力をコメントに貼り付けてください — 再オープンして調査します。」

#### [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) — スタイルシートの絶対パス(機能は実装済み・何が失敗したか不明)

````markdown
Absolute paths are supported and documented — the README's `markdown-pdf.styles` examples use absolute paths, and v2.0.0's resolution logic has unit-test coverage for drive-letter / UNC / posix absolute paths. On Windows, remember to escape backslashes in settings.json (`"C:\\path\\to\\style.css"`). Since the feature itself is supported and covered by tests, I'm closing this. If it still fails on v2.2.0 or later, please leave a comment with the exact path you used, your OS, and what happened — we'll reopen and investigate.
````

和訳(確認用): 「絶対パスはサポート済みで、ドキュメントにも記載されています。README の `markdown-pdf.styles` の例は絶対パスを使っており、v2.0.0 の解決ロジックはドライブレター / UNC / posix の絶対パスをユニットテストでカバーしています。Windows では settings.json 内のバックスラッシュをエスケープしてください(`"C:\\path\\to\\style.css"`)。機能自体はサポート済みでテストにも覆われているため、クローズします。v2.2.0 以降でもまだ失敗する場合は、使用した正確なパス・OS・何が起きたかを添えてコメントしてください — 再オープンして調査します。」

#### [#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) / [#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) — スクリーンショットのみで対象記法が不明(GitHub アラート記法の可能性)

[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369) 向け:

````markdown
Without the exact markdown text (not just screenshots) we can't tell which syntax is involved, so I'm closing this for now. If it's the GitHub alert syntax (`> [!NOTE]` etc.), that's a known gap tracked in #364 / #406. If you still see the difference on v2.2.0 or later — the v2.x releases changed the rendering pipeline significantly — please leave a comment with the exact markdown text and we'll reopen and investigate.
````

和訳(確認用): 「Markdown の原文(スクリーンショットではなく)が無いとどの記法が対象か特定できないため、いったんクローズします。GitHub アラート記法(`> [!NOTE]` 等)であれば、#364 / #406 で追跡中の既知の未対応です。v2.2.0 以降 — v2.x でレンダリングパイプラインが大きく変わっています — でも差異が出る場合は、Markdown の原文を添えてコメントしてください。再オープンして調査します。」

[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) 向け:

````markdown
Note that `markdown-pdf.highlightStyle` only affects code-block syntax highlighting — VS Code's preview may render extra syntax contributed by other extensions (e.g. Markdown All in One), which doesn't apply to this extension's export. Without the exact markdown text (not just screenshots) of the highlighted text and annotation boxes we can't tell which syntax is involved, so I'm closing this for now. If it's the GitHub alert syntax (`> [!NOTE]` etc.), that's a known gap tracked in #364 / #406. If you still see the difference on v2.2.0 or later — the v2.x releases changed the rendering pipeline significantly — please leave a comment with the exact markdown text and we'll reopen and investigate.
````

和訳(確認用): 「なお `markdown-pdf.highlightStyle` はコードブロックのシンタックスハイライトにのみ作用します。VS Code のプレビューは他拡張(Markdown All in One 等)が寄与する追加記法を描画することがあり、それは本拡張のエクスポートには適用されません。ハイライトテキストと注釈ボックスの Markdown 原文(スクリーンショットではなく)が無いとどの記法が対象か特定できないため、いったんクローズします。GitHub アラート記法(`> [!NOTE]` 等)であれば、#364 / #406 で追跡中の既知の未対応です。v2.2.0 以降 — v2.x でレンダリングパイプラインが大きく変わっています — でも差異が出る場合は、Markdown の原文を添えてコメントしてください。再オープンして調査します。」

#### [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289) — mermaid のテキスト付きノードで Syntax error(mermaid 9.1.3 時代)

````markdown
The reported syntax is valid mermaid, and the fence content is passed through verbatim in current versions. The default `mermaidServer` now serves a much newer mermaid (v11.x) than the 9.1.3 in this report, so I'm closing this as presumed resolved. If it still fails on v2.2.0 or later, please leave a comment with the result — we'll reopen and fold it into the ongoing mermaid rendering backlog.
````

和訳(確認用): 「報告された記法は正当な mermaid で、現行バージョンではフェンスの内容はそのまま渡されます。既定の `mermaidServer` は、この報告当時の 9.1.3 よりはるかに新しい mermaid(v11 系)を配信しているため、解消見込みとしてクローズします。v2.2.0 以降でもまだ失敗する場合は、結果を添えてコメントしてください — 再オープンし、進行中の mermaid レンダリングのバックログに統合します。」

---
## E. 残すバックログ — 未対応(46件)

### E-1. 現存バグ(コードで裏取り済み・修正候補)(6件)

> いずれも本棚卸しでコード照合(必要に応じ実行/実機)により**検証基準の 2.1.0(`bd0296c`)で再現する**ことを確認済み。v2.2.0 の CHANGELOG にもこれらの修正は入っていないため、現行 v2.2.0 でも残存している。修正 issue として優先度高。

| # | 内容と根拠 | 修正候補 |
|---|---|---|
| [#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) | **出力パス破壊バグ(canonical)**: 拡張子なしの md ファイルで `path.extname()==''` となり、`filename = mdfilename.replace(ext, '.' + type)`(master `src/extension.ts:124`)が**先頭に `.pdf` を挿入**して出力/一時パスを破壊。パス途中に拡張子文字列を含むディレクトリ名でも誤置換する。[#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) と同根(B-6 で重複クローズ)。※調査メモ: issue 本文はファイル名を `fadsfa.md` と記載しているが、提示された破損パスと実装挙動は拡張子なし(`ext === ''`)の症状と一致する(canonical 選定はこの実装挙動に基づく) | `path.parse` ベースで basename のみ拡張子付替え |
| [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) | **空 headerTemplate が Chrome 既定ヘッダにフォールバック(canonical)**: `transformTemplate(config.headerTemplate \|\| '')`(`src/utils.ts:378`)が空文字を素通しし、Chromium printToPDF が既定ヘッダ(日時)を印字することを実機再現。README の「空にすれば隠せる」記述(README.md:584-591 付近)も誤り。[#385](https://github.com/yzane/vscode-markdown-pdf/issues/385) は重複、[#123](https://github.com/yzane/vscode-markdown-pdf/issues/123)/[#331](https://github.com/yzane/vscode-markdown-pdf/issues/331) にも波及 | 明示的な空設定を `'<div></div>'` に置換+README 修正 |
| [#329](https://github.com/yzane/vscode-markdown-pdf/issues/329) | **include パスの URL エンコード未デコード**: `src/markdown-it-include.ts` に `decodeURIComponent` が皆無(grep 0件)で、VS Code が挿入する `%20` 入りパスが解決不能。画像側(`src/utils.ts:163`)はデコード済みで include 側だけ欠落 | `existsSync` 失敗時に `decodeURIComponent` を試すフォールバック |
| [#287](https://github.com/yzane/vscode-markdown-pdf/issues/287) | **HTML エクスポート経路でリモート URL を decodeURIComponent が破壊**: HTML 出力時の `transformImageHref`(`src/utils.ts:564`)が `%2B`→`+` 等の変換をリモート URL にも適用しリンク切れを生む。デコードはローカルパス解決用でリモートには適用すべきでない。※`convertImgPath`(`:162-189`)は冒頭でデコードするもののリモート URL には元の `src` を返すため、PDF 等の経路では破壊しない — バグは HTML 出力経路に限定 | HTML 経路でもリモート URL(http/https)はデコードをスキップ |
| [#301](https://github.com/yzane/vscode-markdown-pdf/issues/301) | **設定説明の typo**: `package.json:891` に `"Oppening delimiter used for the plantuml parser."` が現存 | 1行修正(修正後 B クローズ) |
| [#163](https://github.com/yzane/vscode-markdown-pdf/issues/163) | **タスクリストにリストの黒丸が併存**: `- [x]` が `<ul><li><input...>` になり、`li` へのクラス付与も `list-style` 抑制 CSS も無いため bullet が表示される(GitHub/VS Code プレビューは非表示)。実行確認済み | checkbox プラグインで `task-list-item` クラス付与+既定 CSS に `list-style-type: none` |

### E-2. 実装候補として有望(低コスト・高価値)(10件)

| # | 内容 | 実装メモ |
|---|---|---|
| [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) / [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) | PDF アウトライン(しおり)生成。[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) が PDF ブックマーク系 canonical([#391](https://github.com/yzane/vscode-markdown-pdf/issues/391)/[#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) の集約先) | 現行 puppeteer-core ^24.40 は `page.pdf({ outline: true })`(experimental)対応済み。`buildPdfOptions`(`src/utils.ts:368-388`)に 1 オプション+設定露出のみ |
| [#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) | front matter → ヘッダ/フッタ/タイトル変数展開の canonical([#193](https://github.com/yzane/vscode-markdown-pdf/issues/193)/[#396](https://github.com/yzane/vscode-markdown-pdf/issues/396) の集約先) | Wave 1 PR 棚卸しで PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) 採用済み(計画 B-6)。`parseFrontMatter` 基盤は 2.0.0 で実装済み |
| [#209](https://github.com/yzane/vscode-markdown-pdf/issues/209) | title から `.md` 拡張子を除去([#158](https://github.com/yzane/vscode-markdown-pdf/issues/158) の集約先)。現行は `path.basename(uri.fsPath)` 固定 | `path.parse().name` 化+front matter `title` 優先([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)/[#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) と併せて設計) |
| [#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) | 生成 HTML の `<title>` を front matter で指定 | 同上(title 系でまとめて対応) |
| [#261](https://github.com/yzane/vscode-markdown-pdf/issues/261) | PDF プロパティ(Title/Subject/Author/Keywords)。Chromium は `document.title`→`/Title` のみ(実機確認) | /Title は title 系対応で改善。他フィールドは pdf-lib 等の後処理が必要=設計判断 |
| [#108](https://github.com/yzane/vscode-markdown-pdf/issues/108) | 定義リスト(markdown-it-deflist) | 公式プラグイン追加のみ |
| [#229](https://github.com/yzane/vscode-markdown-pdf/issues/229) | 脚注(markdown-it-footnote)。[#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) の脚注分の集約先 | 公式プラグイン追加のみ |
| [#364](https://github.com/yzane/vscode-markdown-pdf/issues/364) / [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) | GitHub アラート記法(`> [!NOTE]`)。完全に同一要望のため 1 本に統合推奨(賛同コメントあり・需要高)。[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)/[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403)(D)も同件の可能性 | markdown-it-github-alerts 等で実装可能 |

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

### E-7. 棚卸し後の継続報告あり・要調査(2件)— 2026-08-08 追加

> 2026-07-13 の検証時点ではクローズ候補(A-1 / D-1)だったが、その後スレッドに**再発・継続の報告**が付いたもの。v2.2.0 の CHANGELOG に該当する修正は無く、コードでの再現裏取りもできていない(= E-1 とは性質が異なる)ため、クローズせず**継続調査**として残す。返信は「解消済み」と断定せず、切り分けに必要な情報を求める形にする。

| # | 継続報告の内容 | 未クローズとする根拠 |
|---|---|---|
| [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) | 2026-07-20 のコメントで、macOS 26.5.2 / VS Code 2.129.1 でも「拡張は active になっているのにコマンドが出ない」「既知の回避策も効かない」と再発報告 | 当初は「VS Code 1.31(2019)で解消」としていたが、この報告はそれを否定する。v2.2.0 CHANGELOG に該当修正なし。`package.json` のコマンドパレット表示は現在も export 系 6 コマンドすべてが `"when": "resourceLangId == markdown"` 条件付き(`extension.markdown-pdf.diagnostics` のみ無条件)で、Markdown 以外にフォーカスがあると出ない構造は残っている |
| [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) | 2026-07-27 のコメントで、「emoji を除くと生成 PDF が >4MB から <700KB(ある文書では 200KB)まで減った」「`:balloon` も動かなかった」と継続報告 | 当初は D-1(新しい PDF backend のフォントサブセットで解消見込み)としていたが、この報告はそれを否定する。v2.2.0 CHANGELOG に emoji / フォントサブセット関連の修正なし。なお報告中の `:balloon` は短縮記法として不正で、正しくは前後をコロンで挟む `:balloon:`(記法ミスの可能性と、絵文字データセット未収録の可能性の両方があるため、返信で確認する) |

#### [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) 返信案(クローズしない)

````markdown
Thanks for the update — reopening this line of investigation rather than treating the old VS Code 1.31 fix as the end of the story, since you're seeing it on a current build.

To narrow this down, could you share:

1. The exact **Markdown PDF extension version** (Extensions view → Markdown PDF → the version next to the name).
2. Whether the **active editor is a Markdown file** when you open the Command Palette. The export commands (`Markdown PDF: Export (pdf)` etc.) are contributed with `"when": "resourceLangId == markdown"`, so they are intentionally hidden unless a Markdown document has focus — a `.txt`/`.mdx`/untitled file, a diff view, a webview preview, or a Settings tab focused instead will hide them. If the file is Markdown but the language mode shows something else, please tell us what the status-bar language indicator says.
3. On **v2.2.0 or later**, the output of `Markdown PDF: Output Diagnostics` from the Command Palette. That command is contributed **without** a `when` clause, so it is visible even when the export commands are filtered out — if you can run it but not the export commands, that itself confirms the language-mode filter is what's hiding them.
4. Whether the commands appear in the **editor context menu** (right-click inside a Markdown editor), which uses the same condition.
5. Any errors in **Help → Toggle Developer Tools → Console** and in the "Markdown PDF" output channel.

With that we can tell whether this is the `resourceLangId` filter behaving as designed in your setup, or an actual activation/registration failure.
````

和訳(確認用): 「ご報告ありがとうございます。現行ビルドで発生しているとのことなので、古い VS Code 1.31 の修正で決着したものとは扱わず、調査を再開します。切り分けのため、以下を教えてください。(1) Markdown PDF 拡張の正確なバージョン(拡張ビューの Markdown PDF に表示される版数)。(2) コマンドパレットを開いたとき、**アクティブなエディタが Markdown ファイルかどうか**。エクスポート系コマンド(`Markdown PDF: Export (pdf)` 等)は `"when": "resourceLangId == markdown"` 条件付きで登録されているため、Markdown 文書にフォーカスが無い場合(`.txt`/`.mdx`/未保存ファイル、差分ビュー、プレビューの webview、設定タブなど)は意図的に非表示になります。ファイルは Markdown なのに言語モードが別になっている場合は、ステータスバーの言語表示を教えてください。(3) **v2.2.0 以降**であれば、コマンドパレットからの `Markdown PDF: Output Diagnostics` の出力。このコマンドは `when` 条件なしで登録されているため、エクスポート系が絞り込まれていても表示されます。これが実行できてエクスポート系だけ出ないのであれば、言語モードのフィルタが原因だと確定できます。(4) Markdown エディタ上での**右クリックのコンテキストメニュー**にコマンドが出るかどうか(同じ条件を使っています)。(5) **ヘルプ → 開発者ツールの切り替え → コンソール**および「Markdown PDF」出力チャンネルのエラー。これらが分かれば、設定どおりの `resourceLangId` フィルタなのか、実際の activate/登録の失敗なのかを判別できます。」

#### [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) 返信案(クローズしない)

````markdown
Thanks for the follow-up — a 4MB+ → <700KB (200KB in one document) difference purely from removing emoji is a concrete signal, so we'll keep this open and investigate rather than assume the newer browser stack fixed it.

A few things that would help:

1. Your **Markdown PDF extension version** and **OS / OS version** (emoji glyphs come from an OS-provided color font, so the embedded font differs per platform).
2. A **minimal reproduction** — the smallest .md that still shows the size jump, plus the two resulting PDF sizes (with and without emoji).
3. Whether the emoji in question are **raw Unicode emoji** (🎈 typed directly) or **`:shortcode:` form**. The two take different paths: shortcodes are substituted with small PNG images, while raw Unicode emoji are rendered by the browser using the system color-emoji font, which is what can get embedded into the PDF.
4. On **v2.2.0 or later**, the output of `Markdown PDF: Output Diagnostics` from the Command Palette (it reports the Chromium build actually used and where it came from).

On `:balloon` — note that shortcodes need a **closing colon** as well: `:balloon:`. Could you confirm whether `:balloon:` (with both colons) renders for you? If it does, the earlier failure was the shorthand form; if it doesn't, it's a gap in the bundled emoji dataset, which is tracked separately in #258.
````

和訳(確認用): 「追加のご報告ありがとうございます。絵文字を外すだけで 4MB 超 → 700KB 未満(ある文書では 200KB)という差は具体的な手がかりなので、新しいブラウザスタックで直ったとは決めつけず、open のまま調査します。以下をいただけると助かります。(1) **Markdown PDF 拡張のバージョン**と **OS / OS バージョン**(絵文字の字形は OS 提供のカラーフォント由来のため、埋め込まれるフォントはプラットフォームごとに異なります)。(2) **最小再現** — サイズ増加が再現する最小の .md と、絵文字あり/なしそれぞれの PDF サイズ。(3) 対象の絵文字が **生の Unicode 絵文字**(🎈 を直接入力)なのか **`:shortcode:` 形式**なのか。両者は経路が異なり、shortcode は小さな PNG 画像に置換されるのに対し、生の Unicode 絵文字はブラウザがシステムのカラー絵文字フォントで描画するため、そのフォントが PDF に埋め込まれ得ます。(4) **v2.2.0 以降**であれば、コマンドパレットからの `Markdown PDF: Output Diagnostics` の出力(実際に使用された Chromium のビルドと入手元が分かります)。なお `:balloon` について — 短縮記法は**閉じるコロンも必要**で、正しくは `:balloon:` です。両側にコロンを付けた `:balloon:` なら描画されるかご確認いただけますか? 描画されるなら先の失敗は記法の問題で、されないなら同梱の絵文字データセットの不足(#258 で別途追跡中)です。」

### 重複統合マップ(Wave 2 全体)

- 出力パス破壊: **[#408](https://github.com/yzane/vscode-markdown-pdf/issues/408)**(アンカー)← [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)
- 空テンプレート: **[#405](https://github.com/yzane/vscode-markdown-pdf/issues/405)**(アンカー)← [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385)(関連: [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) [#331](https://github.com/yzane/vscode-markdown-pdf/issues/331))
- front matter 変数: **[#367](https://github.com/yzane/vscode-markdown-pdf/issues/367)**(アンカー)← [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396)(関連: per-file 設定 [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)/[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147)/[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) → [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) を canonical 推奨)
- title 改善: **[#209](https://github.com/yzane/vscode-markdown-pdf/issues/209)**(アンカー)← [#158](https://github.com/yzane/vscode-markdown-pdf/issues/158)(関連: [#382](https://github.com/yzane/vscode-markdown-pdf/issues/382) [#261](https://github.com/yzane/vscode-markdown-pdf/issues/261))
- PDF しおり: **[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)**(アンカー)← [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70)(実装は [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) と同件)
- リンク拡張子変換: **[#219](https://github.com/yzane/vscode-markdown-pdf/issues/219)**(アンカー)← [#200](https://github.com/yzane/vscode-markdown-pdf/issues/200)(関連: [#142](https://github.com/yzane/vscode-markdown-pdf/issues/142))
- include 画像パス: **[#272](https://github.com/yzane/vscode-markdown-pdf/issues/272)**(アンカー)← [#220](https://github.com/yzane/vscode-markdown-pdf/issues/220)
- 一括エクスポート: **[#99](https://github.com/yzane/vscode-markdown-pdf/issues/99)**(アンカー)← [#332](https://github.com/yzane/vscode-markdown-pdf/issues/332)(重複クローズ)/ [#368](https://github.com/yzane/vscode-markdown-pdf/issues/368)(C 判定: include による部分解消を説明したうえで #99 へ統合クローズ。C 節参照)
- CLI: **[#128](https://github.com/yzane/vscode-markdown-pdf/issues/128)**(アンカー)← [#165](https://github.com/yzane/vscode-markdown-pdf/issues/165) [#253](https://github.com/yzane/vscode-markdown-pdf/issues/253) [#304](https://github.com/yzane/vscode-markdown-pdf/issues/304)
- タスク/引数: **[#402](https://github.com/yzane/vscode-markdown-pdf/issues/402)**(アンカー)← [#143](https://github.com/yzane/vscode-markdown-pdf/issues/143)
- GitHub アラート記法: **[#364](https://github.com/yzane/vscode-markdown-pdf/issues/364)** ⇔ [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406)(統合推奨。[#369](https://github.com/yzane/vscode-markdown-pdf/issues/369)/[#403](https://github.com/yzane/vscode-markdown-pdf/issues/403) も同件の可能性 → D で確認中)
- 画像サイズ記法: **[#390](https://github.com/yzane/vscode-markdown-pdf/issues/390)** ⇔ [#303](https://github.com/yzane/vscode-markdown-pdf/issues/303)(統合推奨)
- 脚注: **[#229](https://github.com/yzane/vscode-markdown-pdf/issues/229)**(アンカー)← [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) の脚注分
- 旧 Chromium ハング通知: **[#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)** ⇔ [#293](https://github.com/yzane/vscode-markdown-pdf/issues/293)(どちらも B-8 でクローズ — v2.2.0 の直接修正)
- KaTeX 数式: [#354](https://github.com/yzane/vscode-markdown-pdf/issues/354) は Wave 1 の数式クラスタ(B-1)と同根(2.1.0 で解消)

### ドキュメント課題(本棚卸しで判明した README 修正候補)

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

### B. 返信付きクローズ(95件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#24](https://github.com/yzane/vscode-markdown-pdf/issues/24) | 変換結果の画像サイズを変えたい(HTML width 指定時に PDF でぼやける)。 |
| [#32](https://github.com/yzane/vscode-markdown-pdf/issues/32) | PDF 内のチェックボックスを CSS でスタイルできない。 |
| [#59](https://github.com/yzane/vscode-markdown-pdf/issues/59) | ヘッダ/フッタに画像(外部 URL)が出力されない。 |
| [#70](https://github.com/yzane/vscode-markdown-pdf/issues/70) | 生成 PDF に目次(ナビゲーション)がない。 |
| [#75](https://github.com/yzane/vscode-markdown-pdf/issues/75) | スタイルシートの CSS がヘッダ/フッタに適用されない。 |
| [#81](https://github.com/yzane/vscode-markdown-pdf/issues/81) | 外部 URL 画像入り md で PDF 生成がハングする。 |
| [#91](https://github.com/yzane/vscode-markdown-pdf/issues/91) | 「File name does not get!」警告だけ出てエクスポート失敗。 |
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
| [#145](https://github.com/yzane/vscode-markdown-pdf/issues/145) | 1ページ目だけヘッダ/フッタなし(表紙)にしたい。 |
| [#146](https://github.com/yzane/vscode-markdown-pdf/issues/146) | コードブロックに行番号を付ける手順の共有(Tips 投稿)。 |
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
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | 一時 HTML が誤ったパスで見つからず ERR_FILE_NOT_FOUND([#408](https://github.com/yzane/vscode-markdown-pdf/issues/408) と同根)。 |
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
| [#335](https://github.com/yzane/vscode-markdown-pdf/issues/335) | 生成 PDF にセキュリティ(権限)設定を付けたい。 |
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
| [#430](https://github.com/yzane/vscode-markdown-pdf/issues/430) | 大きな図の前に空白ページが挿入される(ユーザー CSS の page-break-inside 起因)。 |
| [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439) | docx/odt 変換機能の追加予定を尋ねる(質問)。 |

### C. 部分解消・要判断(23件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) | front matter から拡張の設定(headerTemplate, format 等)を読み取ってほしい。 |
| [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103) | インラインコードの既定色(#C9AE75)が薄すぎて印刷で読めない。 |
| [#115](https://github.com/yzane/vscode-markdown-pdf/issues/115) | C# 補間文字列(hljs-subst)がハイライトされない。 |
| [#123](https://github.com/yzane/vscode-markdown-pdf/issues/123) | displayHeaderFooter をヘッダ/フッタ別のオプションに分割してほしい。 |
| [#129](https://github.com/yzane/vscode-markdown-pdf/issues/129) | 既定スタイルのテーブルに縦罫線が出ない(GitHub 風にしたい)。 |
| [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) | メタデータ(front matter)と脚注のサポート。 |
| [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) | YAML/TOML front matter への対応予定は?(質問) |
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

### D. 解消見込み・ソフトクローズ(20件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#58](https://github.com/yzane/vscode-markdown-pdf/issues/58) | macOS で生 Unicode 絵文字が PDF で空白/白色になる。 |
| [#93](https://github.com/yzane/vscode-markdown-pdf/issues/93) | file:// / ftp / mailto 等のスキームのリンクが PDF でクリック不能。 |
| [#192](https://github.com/yzane/vscode-markdown-pdf/issues/192) | PDF で画像の alt テキストが保持されない(508 準拠のアクセシビリティ)。 |
| [#233](https://github.com/yzane/vscode-markdown-pdf/issues/233) | リンク付き SVG を PDF 化するとリンクがクリック不可。 |
| [#289](https://github.com/yzane/vscode-markdown-pdf/issues/289) | mermaid のテキスト付きノード(`a[Driver] --> Car`)が Syntax error になる。 |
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
| [#417](https://github.com/yzane/vscode-markdown-pdf/issues/417) | 大きな md の変換で PDF が 56 ページ・内容半分で切れる。 |
| [#423](https://github.com/yzane/vscode-markdown-pdf/issues/423) | Apple Silicon(M5)で unknown system error -86 により変換失敗。 |
| [#424](https://github.com/yzane/vscode-markdown-pdf/issues/424) | markdown-pdf.styles で絶対パスを使えるようにしてほしい(実装済みだが失敗報告)。 |
| [#425](https://github.com/yzane/vscode-markdown-pdf/issues/425) | 拡張を有効にしているだけで VS Code がフリーズする(bisect で特定)。 |

### E. 残すバックログ(46件)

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

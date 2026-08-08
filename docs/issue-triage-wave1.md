# オープンIssue棚卸し — Wave 1(2026-06-24)

リリース済みの現行コード(2.2.0)と CHANGELOG に照合した、オープン GitHub issue の検証付き棚卸し。
目的: 新規作業の優先順位付けの前に、既に解消済みの issue を特定してクローズできるようにする。

- 英語の返信ブロックは GitHub に投稿するための本文。
- 「和訳(確認用)」は投稿前に意味を確認するための参考訳(投稿はしない)。
- 返信本文はコードフェンスで囲み、生 Markdown としてコピーできるようにしている(リッチコピペによるリンク二重化を防ぐため)。

**Wave 1 = 58件を検証。** 今すぐクローズ(完全解消): **11** / stale クローズ(未再現): **1** / 返信付きクローズ(完全解消): **18** / 重複クローズ(解消済みではない): **1** / 部分解消・要判断: **3** / 解消見込み・ソフトクローズ: **7** / 残すバックログ: **17**(うち Mermaid 12)。※2026-07-13 に [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)/[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) を E(バックログ)→ D へ移動 — #342 は追試で再現せず、#204 は未追試のまま(スニペット無し・PlantUML も対象)D 節へ。※2026-08-08 に v2.2.0(2026-07-28 リリース)を反映 — 照合基準を v2.2.0 に更新し、D 節の返信文も v2.2.0 基準に、[#302](https://github.com/yzane/vscode-markdown-pdf/issues/302) は「Output Diagnostics」コマンド出荷済みを前提に作成。同日、D 節を「再確認依頼→返答待ち」から「説明付きクローズ+再発時コメント依頼(ソフトクローズ)」へ方針変更し、全ドラフトの「reopen してください」表現を「コメントでお知らせください(こちらで再オープン)」に統一(メンテナがクローズした issue は報告者では再オープン不可のため)。同日、[#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) を B「完全解消」から分離 — 実体は open のままの [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複であり、**解消済みではなく重複としてクローズする**(議論は #429 で継続)。

> ※ [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)(CVE XSS)は Wave 1 の58件には**含まれない**(クラスタ対象外。別途検証済み)。整合のため本書末尾に「番外」として掲載する。

> 手法メモ: 直前のパスは、リリース済みコードを確認せず GitHub の open/closed 状態だけを使ったため、既に修正済みの issue を候補として誤って挙げていた。本棚卸しは各 issue をコード + CHANGELOG と照合している。多くは数年前(1.0.x–1.4.x)に修正済みなのに未クローズのままだった。

---

## 対応進捗

> 対応を実行したらチェックを入れ、末尾に完了日を追記する(例: `…(2026-08-08 クローズ確認済み)`)。**実行フェーズ順**(58件+番外 [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411))。次の対象 = 最初の未チェック項目。返信文面は各セクションのドラフトを使用し、投稿は生 Markdown で行う。E 節の17件はバックログとして open のまま維持するため対応不要。

### フェーズ1: 即クローズ(A-1・11件。返信は任意 — 使う場合は `v{VERSION}` 雛形)

- [ ] [#30](https://github.com/yzane/vscode-markdown-pdf/issues/30)
- [ ] [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68)
- [ ] [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72)
- [ ] [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92)
- [ ] [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97)
- [ ] [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124)
- [ ] [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148)
- [ ] [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160)
- [ ] [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162)
- [ ] [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178)
- [ ] [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389)

### フェーズ2: stale クローズ(A-2・1件)

- [ ] [#264](https://github.com/yzane/vscode-markdown-pdf/issues/264) — stale 専用コメントでクローズ

### フェーズ3: 返信付きクローズ(B・19件)

B-1 数式クラスタ(15件・共通返信):

- [ ] [#21](https://github.com/yzane/vscode-markdown-pdf/issues/21)
- [ ] [#120](https://github.com/yzane/vscode-markdown-pdf/issues/120)
- [ ] [#167](https://github.com/yzane/vscode-markdown-pdf/issues/167)
- [ ] [#179](https://github.com/yzane/vscode-markdown-pdf/issues/179)
- [ ] [#199](https://github.com/yzane/vscode-markdown-pdf/issues/199)
- [ ] [#205](https://github.com/yzane/vscode-markdown-pdf/issues/205)
- [ ] [#212](https://github.com/yzane/vscode-markdown-pdf/issues/212)
- [ ] [#221](https://github.com/yzane/vscode-markdown-pdf/issues/221)
- [ ] [#237](https://github.com/yzane/vscode-markdown-pdf/issues/237)
- [ ] [#276](https://github.com/yzane/vscode-markdown-pdf/issues/276)
- [ ] [#322](https://github.com/yzane/vscode-markdown-pdf/issues/322)
- [ ] [#333](https://github.com/yzane/vscode-markdown-pdf/issues/333)
- [ ] [#355](https://github.com/yzane/vscode-markdown-pdf/issues/355)
- [ ] [#395](https://github.com/yzane/vscode-markdown-pdf/issues/395)
- [ ] [#419](https://github.com/yzane/vscode-markdown-pdf/issues/419)

B-2 個別返信(3件):

- [ ] [#341](https://github.com/yzane/vscode-markdown-pdf/issues/341)
- [ ] [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67)
- [ ] [#125](https://github.com/yzane/vscode-markdown-pdf/issues/125)

B-3 重複クローズ(1件):

- [ ] [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) — [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複としてクローズ(解消済みとしない)

### フェーズ4: ソフトクローズ(D・7件)

- [ ] [#302](https://github.com/yzane/vscode-markdown-pdf/issues/302) — 診断コマンド案内付き
- [ ] [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422)
- [ ] [#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) — 返信は #318 と共通(投稿直前に既定 URL の外部状態を再確認)
- [ ] [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) — 同上
- [ ] [#366](https://github.com/yzane/vscode-markdown-pdf/issues/366)
- [ ] [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)
- [ ] [#204](https://github.com/yzane/vscode-markdown-pdf/issues/204)

### フェーズ5: 番外(1件)

- [ ] [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) — v2.1.0 サニタイズ対応済みとして返信+クローズ

### フェーズ6: 要判断(C・3件 — クローズは任意。方針決定後に返信)

- [ ] [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) — 限定明記でクローズ or open 維持
- [ ] [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) — open 維持(機能要望化)or superseded クローズ
- [ ] [#190](https://github.com/yzane/vscode-markdown-pdf/issues/190) — partial/by-design を明記してクローズ or open 維持

### 対応不要(E・17件 — バックログとして open 維持)

[#227](https://github.com/yzane/vscode-markdown-pdf/issues/227) [#241](https://github.com/yzane/vscode-markdown-pdf/issues/241) [#245](https://github.com/yzane/vscode-markdown-pdf/issues/245) [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) [#421](https://github.com/yzane/vscode-markdown-pdf/issues/421) [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) [#244](https://github.com/yzane/vscode-markdown-pdf/issues/244) [#268](https://github.com/yzane/vscode-markdown-pdf/issues/268) [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290) [#306](https://github.com/yzane/vscode-markdown-pdf/issues/306) [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) [#320](https://github.com/yzane/vscode-markdown-pdf/issues/320) [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) [#433](https://github.com/yzane/vscode-markdown-pdf/issues/433) — アクションなし(方針が決まったら本書を更新。#421 のコメント投稿は任意)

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

### A-1. リリース済みバージョンで完全解消(11件・返信は任意)

コピー用:

```
#30  #68  #72  #92  #97  #124  #148  #160  #162  #178  #389
```

| # | 修正バージョン | 概要 |
|---|---|---|
| [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68) | 1.0.3 | マルチルートワークスペースでの相対CSSパス解決 |
| [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72) | 1.1.0 | `markdown-it-container` 対応 |
| [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92) / [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162) / [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389) | 2.1.0 | ` ```plantuml ` フェンスブロック対応 |
| [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97) / [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) | 1.4.3 | `--no-sandbox` 起動で "No usable sandbox" 解消 |
| [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124) / [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148) | 1.4.4 | フォント問題(`\`→¥ / 韓国語) |
| [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178) | 1.4.3 | include 正規表現の誤マッチ(python `(1,0,0,0)`) |
| [#30](https://github.com/yzane/vscode-markdown-pdf/issues/30) | 1.4.0 | Mermaid 対応(初期FR) |

任意のクローズコメント雛形:

````markdown
This was fixed in **v{VERSION}**. Closing as resolved — if it still occurs on the latest version, please leave a comment and we'll reopen. Thanks for the report!
````

和訳(確認用): 「本件は **v{VERSION}** で修正済みです。解決済みとしてクローズします。最新版でも発生する場合はコメントでお知らせください — こちらで再オープンします。ご報告ありがとうございました!」

### A-2. stale クローズ — 未再現・情報不足(1件・専用コメント)

> 修正バージョンは存在しない。「修正済み」の雛形(v{VERSION})は**使わない**こと。

- **[#264](https://github.com/yzane/vscode-markdown-pdf/issues/264)** — 2021-10-07 作成。「インストール後に VS Code の全パネル/ウィンドウが消える」。本拡張にパネル表示を操作するコードパスは無く、再現情報も無い。解消の根拠となるリリースは特定できないため、stale/未再現としてクローズする。

````markdown
Closing as stale: this was reported in 2021 and we couldn't reproduce it — the extension doesn't contain any code path that hides or modifies VS Code panels/windows, so the behavior was most likely caused by something else in the environment at the time. If you still see this on a current version, please open a new issue with reproduction steps.
````

和訳(確認用): 「stale としてクローズします。本件は2021年の報告で、再現できませんでした。本拡張には VS Code のパネル/ウィンドウを非表示にしたり変更したりするコードパスは存在しないため、当時の環境の別要因による可能性が高いです。現行バージョンでも発生する場合は、再現手順を添えて新しい issue を作成してください。」

---

## B. 返信付きでクローズ(完全解消 18件 + 重複クローズ 1件)

> B-1/B-2 の18件は**完全解消**。B-3 の1件([#434](https://github.com/yzane/vscode-markdown-pdf/issues/434))は解消済みではなく、**open のままの [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複**としてクローズする。

### B-1. 数式クラスタ(15件 — すべて 2.1.0 の KaTeX で解消)

コピー用:

```
#21  #120  #167  #179  #199  #205  #212  #221  #237  #276  #322  #333  #355  #395  #419
```

共通返信テンプレート:

````markdown
Math/LaTeX rendering is built in as of **v2.1.0** (2026-05-24): `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and ```math fenced blocks are rendered with KaTeX — the same engine VS Code's built-in Markdown preview uses — controlled by `markdown-pdf.math.enabled` (default `true`). See the README "Math" section.

Please upgrade to v2.1.0 or later. Closing as resolved — if a specific expression still doesn't render on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「数式/LaTeX のレンダリングは **v2.1.0**(2026-05-24)で標準搭載されました。`$...$`、`$$...$$`、`\(...\)`、`\[...\]`、および ```math フェンスブロックが KaTeX(VS Code 組み込みの Markdown プレビューと同じエンジン)でレンダリングされます。`markdown-pdf.math.enabled`(デフォルト `true`)で制御します。README の「Math」セクションを参照してください。v2.1.0 以降へアップデートしてください。解決済みとしてクローズします。特定の式が最新版でもレンダリングされない場合はコメントでお知らせください — こちらで再オープンします。」

### B-2. 個別返信(完全解消・3件)

#### [#341](https://github.com/yzane/vscode-markdown-pdf/issues/341) — 古い Chromium(報告者: yhatt)

````markdown
Thank you for raising this. The default auto-install of an outdated Chromium has been addressed across **v2.0.0** and **v2.1.0**.

- **v2.0.0** (2026-04-13): Chromium handling moved to a built-in resolver that **prefers an already-installed Chrome / Chromium / Edge**, falling back to an automatic download only when none is found. The old pinned Chromium 80 build is no longer installed.
- **v2.1.0** (2026-05-24): when a download is needed, the **latest Chrome Stable** is fetched (via the Chrome for Testing API) instead of a long-pinned build id. The new `markdown-pdf.chromium.autoDownload` setting (default `true`) lets you opt out of any download and rely solely on a system browser or `markdown-pdf.executablePath`. Older cached builds are cleaned up automatically.

This implements both remedies you suggested. Closing as resolved — thanks again.
````

和訳(確認用): 「ご指摘ありがとうございます。古い Chromium がデフォルトで自動インストールされる問題は、**v2.0.0** および **v2.1.0** にかけて対応済みです。
- **v2.0.0**(2026-04-13): Chromium の扱いを内蔵リゾルバに移行し、インストール済みの Chrome / Chromium / Edge を優先、見つからない場合のみ自動ダウンロードにフォールバックします。従来の固定された Chromium 80 ビルドはインストールされなくなりました。
- **v2.1.0**(2026-05-24): ダウンロードが必要な場合、長期間固定されたビルドIDではなく最新の Chrome Stable を(Chrome for Testing API 経由で)取得します。新設の `markdown-pdf.chromium.autoDownload` 設定(デフォルト `true`)で、ダウンロードを一切行わずシステムのブラウザまたは `markdown-pdf.executablePath` のみに依存することも選べます。古いキャッシュ済みビルドは自動的に削除されます。
ご提案いただいた2つの対策を両方実装しています。解決済みとしてクローズします。改めてありがとうございました。」

#### [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67) — `markdown-pdf.styles` でのオンライン(https)CSS(1.0.1で対応済み・注記あり)

````markdown
Online (`https://`) stylesheets in `markdown-pdf.styles` have been supported since v1.0.1 — such URLs are emitted as `<link rel="stylesheet">` and applied to the output.

Note: if a remote stylesheet pulls fonts from a CDN, those can fail to apply in the PDF due to Chromium's lazy loading of `@font-face` during print (as the mdss maintainer noted) — outside this extension's control. Workaround: inline the CSS/fonts, or use a locally downloaded stylesheet.

Closing as the feature works — if a stylesheet itself isn't applied on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「`markdown-pdf.styles` でのオンライン(`https://`)スタイルシートは v1.0.1 以降サポートされています。これらの URL は `<link rel="stylesheet">` として出力に適用されます。注意: リモートのスタイルシートが CDN からフォントを読み込む場合、印刷時の Chromium による `@font-face` の遅延読み込みのため PDF に適用されないことがあります(mdss の作者も指摘)。これは本拡張の制御外です。回避策: CSS/フォントをインライン化するか、ローカルにダウンロードしたスタイルシートを使用してください。機能自体は動作しているためクローズします。最新版でスタイルシート自体が適用されない場合はコメントでお知らせください — こちらで再オープンします。」

#### [#125](https://github.com/yzane/vscode-markdown-pdf/issues/125) — ARM64 起動失敗(2.0.0で解決)

````markdown
Resolved as of **v2.0.0**: the new Chromium resolver prefers an already-installed system Chrome/Chromium/Edge before any download, so ARM/other-arch users no longer hit a bundled-binary mismatch. Your workaround (pointing to a system Chromium) is now the default behavior, and `markdown-pdf.executablePath` remains available. Closing — if launch still fails on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「**v2.0.0** で解決済みです。新しい Chromium リゾルバは、ダウンロードの前にインストール済みのシステム Chrome/Chromium/Edge を優先するため、ARM/他アーキテクチャのユーザーが同梱バイナリの不一致に遭遇しなくなりました。あなたの回避策(システム Chromium を指定)が標準動作になり、`markdown-pdf.executablePath` も引き続き利用可能です。クローズします。最新版でも起動に失敗する場合はコメントでお知らせください — こちらで再オープンします。」

### B-3. 重複クローズ(1件 — 解消済みではない)

#### [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) — Antigravity 2.0([#429](https://github.com/yzane/vscode-markdown-pdf/issues/429)の重複)

> 注意: **完全解消ではない**。同じ Antigravity 2.0 でのインストール問題は [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) で追跡中(E 節のバックログとして open のまま)。#434 は重複整理としてクローズし、議論・調査は #429 に集約する。

````markdown
This is the same Antigravity 2.0 installation problem as #429, which is still open and where we're tracking it. Closing this one as a duplicate to keep the discussion in one place — please continue the discussion (and add any details such as the Antigravity version and the installation error) on #429.
````

和訳(確認用): 「本件は [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) と同じ Antigravity 2.0 でのインストール問題です。#429 は現在も open で、そちらで追跡しています。議論を1か所にまとめるため、本 issue は重複としてクローズします。議論の継続や詳細情報(Antigravity のバージョン、インストール時のエラー等)の追記は [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) にお願いします。」

---

## C. 部分解消 / 設計判断 — 返信内容に注意、クローズは任意(3件)

> いずれも「元の報告の一部のみ解消」または「設計上の仕様」であり、**完全解決ではない**。クローズする場合は下記のとおり限定を明記する。要望として open のまま残す選択も妥当。

#### [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) — WSL "No usable sandbox"(中核は1.4.3で修正、環境依存の残あり)

````markdown
The original failure (`No usable sandbox!`) is resolved: the extension launches Chromium with `--no-sandbox --disable-setuid-sandbox` (since v1.4.3), bypassing that fatal error in WSL/containers.

The later reports here about missing shared libraries (`libnss3`, `libgtk-3`, `libXcursor`, …) are environment-level — the host needs those packages (Debian/Ubuntu: `sudo apt-get install -y libnss3 libgbm1 libgtk-3-0 libasound2`). Closing as the reported sandbox error is fixed; please open a new issue if a system-library problem persists on the latest version.
````

和訳(確認用): 「元の不具合(`No usable sandbox!`)は解決済みです。本拡張は v1.4.3 以降 Chromium を `--no-sandbox --disable-setuid-sandbox` で起動し、WSL/コンテナでのこの致命的エラーを回避します。このスレッドで後から報告された共有ライブラリ不足(`libnss3`、`libgtk-3`、`libXcursor` 等)は環境側の問題で、ホストにそれらのパッケージが必要です(Debian/Ubuntu: `sudo apt-get install -y libnss3 libgbm1 libgtk-3-0 libasound2`)。報告された sandbox エラーは修正済みのためクローズします。最新版でシステムライブラリの問題が続く場合は新しい issue を作成してください。」

#### [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) — Mermaid 無効化オプション(サイズ問題は緩和、ただし無効化/オフラインは未対応)

> 検証: `package.json` の Mermaid 設定は `markdown-pdf.mermaidServer` のみで**無効化トグルは存在しない**。`template/template.html` の `mermaid.initialize(...)` と外部スクリプト `<script src=…>`([utils.ts:495](../src/utils.ts#L495))は**無条件で常時注入**される。よって元要望(Mermaid を無効化する選択肢)は未実装。

````markdown
The size concern behind this request is mitigated: mermaid is now loaded from an external URL via `<script src>` (the `markdown-pdf.mermaidServer` setting) instead of an inlined bundle, so the generated HTML is no longer bloated.

However, the literal request — an option to disable mermaid — is not implemented: there is no on/off toggle, and the mermaid `<script>` loader plus `mermaid.initialize(...)` are injected unconditionally (only the script URL is configurable). Offline use is therefore not addressed either.

Options: keep this open as a feature request for a real `markdown-pdf.mermaid.enabled` toggle, or close it as superseded if the original size motivation is considered sufficient. Not closing as fully resolved.
````

和訳(確認用): 「この要望の背景にあるサイズ問題は緩和されています。mermaid はインライン化されたバンドルではなく `<script src>`(`markdown-pdf.mermaidServer` 設定)で外部 URL から読み込まれるため、生成 HTML は肥大化しません。ただし、文字どおりの要望(mermaid を無効化するオプション)は未実装です。ON/OFF トグルは無く、mermaid の `<script>` ローダと `mermaid.initialize(...)` は無条件に注入されます(設定できるのはスクリプト URL のみ)。したがってオフライン利用も未対応です。対応案: 真の `markdown-pdf.mermaid.enabled` トグルを求める機能要望として open のまま残すか、当初のサイズ動機が満たされたとみなして superseded としてクローズするか。完全解決としてはクローズしない。」

#### [#190](https://github.com/yzane/vscode-markdown-pdf/issues/190) — PlantUML ガント図(fence で描画可・裸の @startgantt は設計上未対応)

> 検証: 自動検出されるのは `markdown-pdf.plantumlOpenMarker`/`plantumlCloseMarker`(既定 `@startuml`/`@enduml`)のみ。裸の `@startgantt`/`@endgantt` は既定では検出されない。2.1.0 の ` ```plantuml ` フェンスが実用解。

````markdown
A Gantt chart renders when wrapped in a ```plantuml fenced code block (added in v2.1.0): the whole fence body is sent to the PlantUML server, which renders `@startgantt … @endgantt`.

But the original report — bare `@startgantt`/`@endgantt` not being recognized — is unsupported by design: only the configured `markdown-pdf.plantumlOpenMarker`/`plantumlCloseMarker` (default `@startuml`/`@enduml`) are auto-detected. So this is a partial / by-design outcome, not a full fix.

If closing, please frame it as: fenced ```plantuml now supports gantt; bare non-`@startuml` markers remain unsupported by design (use a ```plantuml fence, or set `plantumlOpenMarker`/`plantumlCloseMarker`).
````

和訳(確認用): 「ガント図は ` ```plantuml ` フェンスコードブロックで囲めばレンダリングされます(v2.1.0 で追加)。フェンス本文全体が PlantUML サーバに送られ、`@startgantt … @endgantt` が描画されます。ただし元の報告(裸の `@startgantt`/`@endgantt` が認識されない)は設計上未対応です。自動検出されるのは設定された `markdown-pdf.plantumlOpenMarker`/`plantumlCloseMarker`(既定 `@startuml`/`@enduml`)のみです。したがって完全修正ではなく partial/設計判断です。クローズする場合は「` ```plantuml ` フェンスでガントに対応。裸の非 `@startuml` マーカーは設計上未対応(` ```plantuml ` フェンスを使うか `plantumlOpenMarker`/`plantumlCloseMarker` を設定)」と明記してください。」

---

## D. 解消見込み — ソフトクローズ(7件)

> **2026-08-08 方針変更:** 当初は「再確認依頼 → 返答待ち → クローズ」の 2 段階としていたが、報告からの経過年数を踏まえ返答は見込めないため、**「説明付きでクローズし、再発時の窓口(コメント)を明示する」ソフトクローズ**に切り替えた。メンテナがクローズした issue は報告者には再オープンできないため、文面は「reopen してください」ではなく「コメントでお知らせください(こちらで再オープンします)」とする。

- **[#302](https://github.com/yzane/vscode-markdown-pdf/issues/302)** — VS Code Insiders で「Installing Chromium」がハング。2.0/2.1 のリゾルバ(システムブラウザ優先 + 最新ダウンロード + フォールバック)で実質解消の可能性が高い。可視化(「Markdown PDF」出力チャネル+「Output Diagnostics」コマンド)は **v2.2.0(2026-07-28)で出荷済み**(2026-08-08 更新。旧記載「develop で未リリース」の条件が成立)。確度 ~60% のため「fixed」とは断定せず、下記返信でソフトクローズする(再発時は診断コマンド出力を添えたコメントを依頼し、来たら再オープンして調査)。

  ````markdown
  This report predates the v2.x releases, which replaced the Chromium handling that hung here: **v2.0.0** (2026-04-13) prefers an already-installed Chrome / Chromium / Edge (no download happens in that case), **v2.1.0** (2026-05-24) downloads the latest Chrome Stable only as a fallback, and **v2.2.0** (2026-07-28) added a "Markdown PDF" output channel plus a `Markdown PDF: Output Diagnostics` command, so a stuck resolution is no longer invisible.

  Given the age of this report, I'm closing it as presumed resolved. If it still hangs on v2.2.0 or later, please run `Markdown PDF: Output Diagnostics` from the Command Palette and paste its output in a comment — we'll reopen and investigate.
  ````

  和訳(確認用): 「本報告は v2.x より前のものです。ここでハングしていた Chromium の扱いは置き換えられました。**v2.0.0**(2026-04-13)ではインストール済みの Chrome / Chromium / Edge を優先します(その場合ダウンロード自体が発生しません)。**v2.1.0**(2026-05-24)ではフォールバック時のみ最新の Chrome Stable をダウンロードします。**v2.2.0**(2026-07-28)では「Markdown PDF」出力チャネルと `Markdown PDF: Output Diagnostics` コマンドが追加され、解決処理が固まっても見えないままにはなりません。報告から時間が経っているため、解消見込みとしてクローズします。v2.2.0 以降でもハングする場合は、コマンドパレットから `Markdown PDF: Output Diagnostics` を実行し、出力をコメントに貼り付けてください — 再オープンして調査します。」

- **[#422](https://github.com/yzane/vscode-markdown-pdf/issues/422)** — Mermaid が生コードのまま出力される(報告時 v1.5.0)。`markdown-pdf.executablePath` に実ブラウザを指定すると**決定論的に直る**という報告で、原因は自動DLされた旧 Chromium(80系)が最新 mermaid を実行できないことである**可能性が高い**(スレッドで確認できるのはブラウザ変更との相関まで。因果は未検証)。[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) の描画レース疑い(非決定的。2026-07-13 の単発追試では再現せず — 本節の #342 の項参照)とは**別メカニズム**。v2.0.0 でシステムブラウザ優先が既定化、v2.1.0 で自動DL自体も最新 Chrome Stable になったため、報告時の前提は解消済みの見込み。解消見込みとしてソフトクローズし、再発時はコメントで報告してもらう。付随する README 改善提案(`executablePath` 設定の案内追記)は v2.0.0 以降は前提が変わっており、そのままでは適用しない。

  ````markdown
  Thanks for the detailed report and the documentation proposal. The most likely cause here is the outdated auto-downloaded Chromium (a pinned v80-era build) failing to run recent mermaid — which would explain why pointing `markdown-pdf.executablePath` at a real browser fixed it deterministically.

  This premise has changed since then:

  - **v2.0.0**: the extension now prefers an already-installed Chrome / Chromium / Edge by default — your workaround is the default behavior now.
  - **v2.1.0**: when a download is still needed, the latest Chrome Stable is fetched instead of the old pinned build.

  I'm closing this as presumed resolved by that premise change. If mermaid still exports as raw code on v2.2.0 or later with default settings (no `executablePath`), please leave a comment and we'll reopen and investigate. Note the proposed README addition no longer applies as written, since `executablePath` is no longer required for this case.
  ````

  和訳(確認用): 「詳細な報告とドキュメント改善のご提案ありがとうございます。本件の最も可能性が高い原因は、自動ダウンロードされる古い Chromium(80系の固定ビルド)が最新の mermaid を実行できないことです。そう考えると、`markdown-pdf.executablePath` に実ブラウザを指定すると決定論的に直っていたことの説明がつきます。この前提はその後変わりました。**v2.0.0** ではインストール済みの Chrome / Chromium / Edge をデフォルトで優先します(あなたの回避策が標準動作になりました)。**v2.1.0** では、ダウンロードが必要な場合も古い固定ビルドではなく最新の Chrome Stable を取得します。この前提変更により解消見込みとしてクローズします。v2.2.0 以降・デフォルト設定(`executablePath` 未設定)でも mermaid が生コードのままエクスポートされる場合は、コメントでお知らせください — 再オープンして調査します。なお、ご提案の README 追記は前提が変わるためそのままでは適用されません。」

- **[#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) / [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318)** — 既定の `markdown-pdf.mermaidServer` URL(`https://unpkg.com/mermaid/dist/mermaid.min.js`)が解決しない(mermaid 10.0.0 リリース時に `dist/mermaid.min.js` の配信が止まった)。**2026-07-13 再検証(当時): この URL は `mermaid@11.16.0/dist/mermaid.min.js` へリダイレクトされ HTTP 200 で取得でき、中身も非 ESM(IIFE、末尾で `globalThis.mermaid` を定義)のため、現行の `<script src>` + `mermaid.initialize` 注入([utils.ts:495](../src/utils.ts#L495) + [template.html](../template/template.html))で動作する形式**。報告当時(mermaid 10.0.0 時点)の障害は実在したが、URL 上の障害は外部側で解消済みの見込み。**→ 2026-07-13 追記: 既定設定(この URL)での Mermaid 入り実エクスポート成功を自前確認済み** — v2.1.0 ベースの現行開発ビルドで PDF/PNG/JPEG とも描画成功(検証環境・手順は D 節 #342 の項)。**→ 2026-08-08 再確認(URL とバンドル形式のみ。エクスポートの再実行はしていない): 既定 URL は 302 で `/mermaid@11.16.1/dist/mermaid.min.js` へリダイレクトされ最終 HTTP 200、取得したバンドルに `globalThis.mermaid` を含み ESM の export ブロックは含まれない** — 配信されるパッチバージョンは 11.16.0 → 11.16.1 と動いたが、**「Mermaid 11 系の従来型(非 ESM)ブラウザバンドル」という前提は維持**されている。自前確認が取れているため、下記返信で「外部側で解消」としてソフトクローズし、再発時はコメントで報告してもらう。なお「バージョン無固定 URL のため配信内容が時間で変わり、将来また壊れうる」点は現在の障害ではなく**再発防止・安定性の課題**として E 節の修正 (b) で扱う。※外部 URL の状態は変動するため(実際 1か月弱でパッチバージョンが変わった)、**返信文にはパッチバージョンを書かず**「Mermaid 11 系の非 ESM バンドル」と記述し、投稿直前にも URL の状態を再確認すること。

  ````markdown
  Re-checked the default `markdown-pdf.mermaidServer` URL (`https://unpkg.com/mermaid/dist/mermaid.min.js`): it resolves again — it redirects to a Mermaid 11 build of `dist/mermaid.min.js` (HTTP 200), and that file is a classic (non-ESM) browser bundle that defines a global `mermaid`. So the outage reported here — which was real when mermaid 10.0.0 stopped shipping that bundle — appears to be resolved on the CDN side.

  We also verified an actual export with default settings renders mermaid correctly on the current build, so I'm closing this as resolved externally. If mermaid still fails to load on v2.2.0 or later with default settings, please leave a comment and we'll reopen. Note the default URL is version-unpinned, so what it serves changes over time — pinning a version (or supporting ESM loading) is tracked separately as a hardening task.
  ````

  和訳(確認用): 「既定の `markdown-pdf.mermaidServer` URL(`https://unpkg.com/mermaid/dist/mermaid.min.js`)を再確認しました。再び解決します — `dist/mermaid.min.js` の Mermaid 11 系ビルドへリダイレクトされ(HTTP 200)、そのファイルはグローバル `mermaid` を定義する従来型(非 ESM)ブラウザバンドルです。したがって、本 issue で報告された障害 — mermaid 10.0.0 がこのバンドルの配信をやめた当時は実在しました — は CDN 側で解消しているように見えます。既定設定での実エクスポートで mermaid が正しく描画されることも現行ビルドで確認済みのため、外部側での解消としてクローズします。v2.2.0 以降・既定設定でも mermaid の読み込みに失敗する場合は、コメントでお知らせください — 再オープンします。なお既定 URL はバージョン無固定のため、配信内容は時間で変わります — バージョン固定(または ESM 読み込み対応)は別途、堅牢化タスクとして追跡します。」

- **[#366](https://github.com/yzane/vscode-markdown-pdf/issues/366)** — invisible links(`~~~`)入りの Mermaid 図が、一時 HTML では描画されるのに JPEG エクスポートでは生テキストになる(報告条件を issue 本文で確認済み: **Markdown PDF v1.5.0・mermaid 10.9.0 固定指定**(jsDelivr / unpkg 両方で発生))。**旧 Chromium 起因の可能性が高い**: v1.5.0 のエクスポートは同梱の旧 Chromium 80 で実行される一方、一時 HTML はシステムの新しいブラウザで表示され得る。mermaid 10.5 前後以降は Chromium 80 に無い機能(`structuredClone` 等)を使うとされるため(PR #365 の投稿者分析 “after and around version 10.5” に基づく — [pr-triage-wave1.md](pr-triage-wave1.md) の #365 の項)、「HTML は OK・エクスポートのみ失敗」という分裂と、バージョン固定でも発生した事実の両方を説明できる。当初は E 節で「描画レース((a))適用後に再検証」と分類していたが、**実装先行ではなく v2.1.0 の既定設定・現行ブラウザでの再現確認を先に行う**: 再現しなければ旧 Chromium 起因の解消済み候補としてクローズへ、再現した場合のみ描画完了待ち不足(E 節 修正 (a))を有力仮説として検証する。**→ 2026-07-13 再現確認を実施し、再現せず**: issue 本文記載の再現コード(init ディレクティブ+`~~~` invisible links 入り flowchart)をそのまま既定設定(mermaid は検証時 11.16.0)で JPEG/PDF エクスポートし、いずれも図が正しく描画されることを目視確認(3ノードとも classDef の色付きで描画。生テキスト化なし。PDF は pdftotext のテキスト抽出でも生コード非含有を確認)。さらに **報告と同一の `mermaidServer` 固定指定(`https://cdn.jsdelivr.net/npm/mermaid@10.9.0/dist/mermaid.min.js`)でも再追試し、同じく JPEG/PDF とも描画成功**(一時 HTML で 10.9.0 の読み込みを確認)— つまり「新しいブラウザ + mermaid 10.9.0」は動作し、報告時と異なる変数はブラウザのみに絞り込めた。検証環境・手順は下記 #342 の項と同一。**現行既定構成では再現しない**ことは確定。**旧 Chromium 起因説と整合するが、因果の確定ではない**(確定には Chromium 80 + mermaid 10.9.0 での失敗再現、または当時のコンソールエラーが必要)。判定は下記返信でソフトクローズとして確定(再発時はコメント依頼)。

  ````markdown
  Thanks for the detailed report — the fact that the temporary HTML rendered correctly while only the JPEG export showed raw text is a useful clue. On v1.5.0, the export ran in the bundled, outdated Chromium 80, which lacks features (e.g. `structuredClone`) used by recent mermaid versions (around 10.5 and later) — while the temporary HTML opens in your (newer) system browser. That would explain exactly this HTML-ok/export-broken split, even with mermaid pinned to 10.9.0.

  This premise has changed since then: as of **v2.0.0** the extension prefers an already-installed Chrome/Chromium/Edge, and as of **v2.1.0** any fallback download fetches the latest Chrome Stable. We re-tested your exact snippet on a current development build based on v2.1.0 with a current browser — both with the default `mermaidServer` and with it pinned to `mermaid@10.9.0` as in your setup — and the diagram exports correctly to JPEG and PDF in both cases.

  Since it no longer reproduces on the current stack — including with your exact mermaid@10.9.0 pin — I'm closing this as presumed resolved. If it still fails on v2.2.0 or later, please leave a comment with the output of the `Markdown PDF: Output Diagnostics` command (added in v2.2.0 — it collects the settings and browser info) — we'll reopen and investigate further.
  ````

  和訳(確認用): 「詳細な報告ありがとうございます — 一時 HTML では正しく描画されるのに JPEG エクスポートだけ生テキストになるという事実は有用な手がかりです。v1.5.0 ではエクスポートは同梱の古い Chromium 80 で実行されており、これは最近の mermaid(10.5 前後以降)が使う機能(`structuredClone` 等)を欠いています — 一方、一時 HTML はお使いの(より新しい)システムブラウザで開かれます。これなら、mermaid を 10.9.0 に固定していても「HTML は OK・エクスポートは壊れる」という分裂がちょうど説明できます。この前提はその後変わりました。**v2.0.0** 以降はインストール済みの Chrome/Chromium/Edge を優先し、**v2.1.0** 以降はフォールバックのダウンロードも最新の Chrome Stable を取得します。v2.1.0 ベースの現行開発ビルド+現行ブラウザで、あなたのスニペットそのままを再テストしました — 既定の `mermaidServer` と、あなたの設定と同じ `mermaid@10.9.0` 固定の両方で、JPEG/PDF とも図が正しくエクスポートされます。あなたの mermaid@10.9.0 固定を含め現行スタックでは再現しないため、解消見込みとしてクローズします。v2.2.0 以降でもまだ失敗する場合は、`Markdown PDF: Output Diagnostics` コマンド(v2.2.0 で追加 — 設定とブラウザ情報を集めてくれます)の出力を添えてコメントしてください — 再オープンしてさらに調査します。」

- **[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)** — Mermaid が PDF に描画されず生コードのまま出力される(全 issue 中最多リアクション)。当初は E 節で「描画レース疑い・v2.1.0 での再現確認が前提」のバックログとして保持していたが、**2026-07-13 に再現確認を実施し、再現せず**。#342 記載の再現コード(` ```mermaid ` フェンスの `graph TD`)をそのまま現行コード・既定設定で PDF/PNG エクスポートしたところ、いずれも図が正しく描画され、PDF のテキスト抽出(pdftotext)にも生コード(`graph TD`/`A-->B;`)は含まれなかった。よって**現時点で残存バグとして能動的に修正着手する再現証拠がなく、ソフトクローズ方針(本節)へ移動**した([pr-triage-wave1.md](pr-triage-wave1.md) の #365 の方針と同一)。`waitUntil:'networkidle0'` 直後に `page.pdf()` を呼び Mermaid の描画完了を明示的に待たない構造は現行コードにも残っており(`src/extension.ts:585` 付近)、**断続的なレースの可能性を単発の非再現で反証したわけではない**。描画完了待ちの実装は「再現証拠がないため保留(優先度下げ)」とし、再検討の条件を記録する: (i) 反復試験(同一入力の多数回エクスポート)での間欠失敗、(ii) 低速回線・CDN コールドキャッシュ・大きな図での失敗報告、(iii) 別 OS/ブラウザでの失敗報告、のいずれかが出た場合に `.mermaid[data-processed]` 等による描画完了確認の追加を再検討する。

  検証環境・手順(2026-07-13): `feature/issue-triage-wave1` ブランチのビルド(**v2.1.0 ベースの現行開発ビルド** — tag 2.1.0 に develop の未リリース修正を加えたもので、Marketplace 配布版そのものではない)を `@vscode/test-cli` の拡張開発ホスト(実 VS Code 1.127.0 / Windows 11)で起動し、`extension.markdown-pdf.pdf`/`png`/`jpeg` コマンドで実エクスポート。設定は新規プロファイルの既定値(変更は workspace trust 無効化と、一時 HTML 保持用の `markdown-pdf.debug: true` のみ。#366 の再追試のみ `mermaidServer` を 10.9.0 に固定)。Chromium はリゾルバがシステム Chrome 150.0.7871.114 を選択。`mermaidServer` は既定 URL(検証時は mermaid 11.16.0 へリダイレクト。unpkg 302 → HTTP 200 を同日再確認)。判定は PNG/JPEG の目視+PDF の pdftotext テキスト抽出。**限界**: Marketplace 配布版ではなく開発ビルド+拡張開発ホストでの実行、単一 Windows 環境のみ、各入力とも単発実行(反復なし)のため間欠障害は検出できない、既定 URL が配信する mermaid バージョンは時間で変動する。

  ````markdown
  Thanks everyone for the reports and the patience. We re-tested this on a current development build based on v2.1.0, with default settings: exporting the exact snippet from this issue (a ```mermaid fenced `graph TD` block) to PDF and PNG renders the diagram correctly in both — no raw Mermaid code in the output.

  What changed since most of these reports: on v1.x the export ran in the bundled, outdated Chromium 80, which cannot run recent Mermaid versions. As of **v2.0.0** the extension prefers an installed Chrome/Chromium/Edge, and as of **v2.1.0** any fallback download fetches the latest Chrome Stable.

  Since it no longer reproduces on the current stack, I'm closing this. If you still see raw Mermaid code in your export on the Marketplace v2.2.0 or later with default settings, please leave a comment with the output of the `Markdown PDF: Output Diagnostics` command (added in v2.2.0 — it collects your extension version, settings, and browser info) — we'll reopen and investigate further.
  ````

  和訳(確認用): 「ご報告ありがとうございます。v2.1.0 ベースの現行開発ビルド・既定設定で再検証しました。本 issue 記載のスニペット(` ```mermaid ` フェンスの `graph TD`)を PDF と PNG にエクスポートしたところ、いずれも図が正しく描画され、出力に生の Mermaid コードは含まれません。多くの報告の時点から変わった点: v1.x ではエクスポートは同梱の古い Chromium 80 で実行され、これは最近の Mermaid を実行できません。**v2.0.0** 以降はインストール済みの Chrome/Chromium/Edge を優先し、**v2.1.0** 以降はフォールバックのダウンロードも最新の Chrome Stable を取得します。現行スタックでは再現しないため、クローズします。Marketplace 版 v2.2.0 以降・既定設定でもエクスポートに生の Mermaid コードが残る場合は、`Markdown PDF: Output Diagnostics` コマンド(v2.2.0 で追加 — 拡張バージョン・設定・ブラウザ情報を集めてくれます)の出力を添えてコメントしてください — 再オープンしてさらに調査します。」

- **[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204)** — HTML では Mermaid も PlantUML も描画されるが、PDF/JPG/PNG では**両方とも**生コードのまま(報告時 v1.4.4・VS Code 1.46.1。**再現スニペットなし**)。症状は #342 と重なるが、**PlantUML も対象である点と再現コードが無い点で #342 の追試結果をそのまま適用できない**(2026-07-13 の追試は #342 の Mermaid スニペットのみで、#204 固有の検証は未実施)。旧同梱 Chromium 80 時代の報告であり前提は #342 と同様に変わっているため、**解消見込みとしてソフトクローズし、再発時は最小スニペットを添えたコメントを依頼**する(#342 の結果を根拠にした「fixed」断定はしない)。

  ````markdown
  Thanks for the report. This was filed against v1.4.4, where exports ran in the bundled, outdated Chromium 80 — that premise has changed: as of **v2.0.0** the extension prefers an installed Chrome/Chromium/Edge, and as of **v2.1.0** any fallback download fetches the latest Chrome Stable. A related Mermaid case (#342) no longer reproduces on a current development build based on v2.1.0.

  Given the age of the report and the changed premise, I'm closing this as presumed resolved. If Mermaid or PlantUML still exports as raw code on the Marketplace v2.2.0 or later with default settings, please leave a comment with a minimal snippet, your OS, and the extension version — we'll reopen and investigate.
  ````

  和訳(確認用): 「ご報告ありがとうございます。本件は v1.4.4 — エクスポートが同梱の古い Chromium 80 で実行されていた時代 — に対する報告で、この前提は変わりました。**v2.0.0** 以降はインストール済みの Chrome/Chromium/Edge を優先し、**v2.1.0** 以降はフォールバックのダウンロードも最新の Chrome Stable を取得します。関連する Mermaid のケース(#342)は、v2.1.0 ベースの現行開発ビルドでは再現しません。報告からの経過年数と前提の変化を踏まえ、解消見込みとしてクローズします。Marketplace 版 v2.2.0 以降・既定設定でも Mermaid または PlantUML が生コードのままエクスポートされる場合は、最小のスニペット・OS・拡張バージョンを添えてコメントしてください — 再オープンして調査します。」

---

## E. 残すバックログ — 未対応(17件)

- **PlantUML サーバ側機能**: [#241](https://github.com/yzane/vscode-markdown-pdf/issues/241)(`!include`)、[#245](https://github.com/yzane/vscode-markdown-pdf/issues/245)(`newpage` 複数ページ)— リモートの PlantUML サーバ依存で、クライアント側未実装。
- **外部IDE**: [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429)(Antigravity インストール失敗)— 本リポジトリ外。**未解決のため open のまま残す**。同一問題の [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) は重複として本 issue に集約(B-3 参照)。
- **誤分類**: [#227](https://github.com/yzane/vscode-markdown-pdf/issues/227)(行頭の `<3` → 絵文字。数式と無関係 → 別途トリアージ要、おそらく仕様/WONTFIX)。
- **docs**: [#421](https://github.com/yzane/vscode-markdown-pdf/issues/421)(README の Mermaid スクリーンショットが旧バージョンで撮影され、最新 mermaid の実出力と差異)— 指摘は妥当。**README 更新(および/またはバージョン固定)の docs タスクとして open のまま追跡**するのが自然。コメントするなら下記。

  ````markdown
  You're right — this is documentation drift: the README's mermaid screenshots were captured with an older mermaid version, while `markdown-pdf.mermaidServer` defaults to the latest mermaid, so live output differs. Keeping this open as a docs task to refresh the README screenshots (and/or pin a mermaid version). Thanks for the precise diagnosis.
  ````

  和訳(確認用): 「ご指摘のとおり、これはドキュメントの陳腐化です。README の mermaid スクリーンショットは古い mermaid バージョンで撮影されたもので、`markdown-pdf.mermaidServer` は最新の mermaid を既定とするため、実際の出力が異なります。README スクリーンショットの更新(および/またはバージョン固定)の docs タスクとして open のまま残します。正確な診断をありがとうございます。」

- **Mermaid(12件 — 未解決)**:

  ```
  #176  #195  #244  #268  #290  #306  #315  #320  #337  #397  #414  #433
  ```

  > ※ [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422) は当初ここ(描画レースの重複)に分類していたが、実ブラウザ指定で解消することから旧 Chromium 起因の可能性が高く、2.0/2.1 で報告時の前提が変わったため、**セクション D へ移動**した。[#312](https://github.com/yzane/vscode-markdown-pdf/issues/312)/[#318](https://github.com/yzane/vscode-markdown-pdf/issues/318)(既定 URL 切れ)も、2026-07-13 の再検証で既定 URL が復活し非 ESM バンドル(mermaid 11.16.0)を配信していることを確認したため、**セクション D へ移動**した。[#366](https://github.com/yzane/vscode-markdown-pdf/issues/366)(invisible links)も、報告条件(v1.5.0 = 旧 Chromium 80 でのエクスポート・mermaid 10.9.0 は「10.5 前後以降」に該当)が旧 Chromium 起因説と整合するため、**実装先行の再検証をやめてセクション D へ移動**した(2026-07-13 の再現確認で描画成功も確認済み — D 節参照)。[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)/[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204)(PDF に生コード)も**セクション D(解消見込み・ソフトクローズ)へ移動**した — #342 は **2026-07-13 に v2.1.0 ベースの現行開発ビルド・既定設定で再現確認を実施し、再現せず**(PDF/PNG とも描画成功)。#204 は再現スニペットが無く PlantUML も対象のため**未追試のまま**だが、旧 Chromium 80 時代の報告で前提が変わっているため、**説明付きで直接ソフトクローズし、再発時は最小スニペットを添えたコメントを依頼する**(#342 の結果を根拠にした「fixed」断定はしない。検証環境・手順は D 節の #342 の項)。

  重複統合マップ:
  - PDFに生コード(旧・描画レース疑い): **[#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)**(アンカー)— **2026-07-13 の追試で再現せず、セクション D へ移動済み**(上記注記)。[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) は症状が重なるが**スニペット無し・PlantUML も対象のため未追試のままセクション D へ移動済み**(#342 の結果で連動クローズしない)。[#366](https://github.com/yzane/vscode-markdown-pdf/issues/366) は症状が似るが旧 Chromium 起因の可能性が高く**セクション D へ移動済み**(同上)
  - バージョン依存の syntax error(原因未確定): [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290)(HTML エクスポートは成功・PDF のみ失敗), [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337)(同一 10.4.0 でも jsDelivr 指定では成功する報告あり)
  - `<<>>` アノテーション: **[#176](https://github.com/yzane/vscode-markdown-pdf/issues/176)**(アンカー)← [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195), [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315)。[#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) は同系統の症状だが v9/v10/v11 すべてで失敗(バージョン起因でない。原因候補は `namespace` + アノテーション)のため**独立課題として個別調査**(下記)
  - 既定URL切れ: [#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) ← [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) — **2026-07-13 再検証で外部解消を確認し、セクション D へ移動済み**
  - 幅/レイアウト: [#268](https://github.com/yzane/vscode-markdown-pdf/issues/268), [#306](https://github.com/yzane/vscode-markdown-pdf/issues/306) / ELK: [#433](https://github.com/yzane/vscode-markdown-pdf/issues/433) / 設定: [#244](https://github.com/yzane/vscode-markdown-pdf/issues/244)

  **根本原因の分析(2系統。確度に注意 — 12件全体の解決策ではなく、対象は下記のとおり):**
  1. 図の描画完了前に PDF 化している疑い(**対象だった [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)/[#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) はセクション D へ移動済み**)— `exportPdf()` が `waitUntil: 'networkidle0'` の直後に `page.pdf()`/`screenshot()` を呼び、Mermaid の描画完了を明示的に待っていないのは**コード構造上の事実**(`src/extension.ts:585`)であり、この構造は現行コードにも残っている。2026-07-13 の v2.1.0 ベース開発ビルド・既定設定での実エクスポート(#342 記載の再現ケース、単発実行)では PDF/PNG とも描画に成功したが、**単発の非再現は断続的なレースの反証にはならない**。よって仮説を棄却するのではなく、**能動的な実装(描画完了待ちの追加)を裏付けとなる再現証拠がないため保留(優先度下げ)**とする。再検討条件は D 節 #342 の項に記録(反復試験での間欠失敗/低速回線・CDN 遅延・大きな図/別 OS・ブラウザでの失敗報告)。
  2. `markdown-pdf.mermaidServer` の既定がバージョン無固定(`https://unpkg.com/mermaid/dist/mermaid.min.js`)— 配信される mermaid のメジャーバージョンが時間とともに変わるため、既定挙動が非決定的になる。mermaid 10.0.0 時点では `dist/mermaid.min.js` の配信が止まり URL 切れが実際に起きた([#312](https://github.com/yzane/vscode-markdown-pdf/issues/312)/[#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) — 現在は復旧し非 ESM バンドルを配信、D 節参照)。つまり**現在進行中の障害ではなく再発防止・安定性の課題**であり、[#290](https://github.com/yzane/vscode-markdown-pdf/issues/290)/[#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) のような「配信元・時期によって挙動が変わる」報告の背景要因でもある。

  含意される修正: (a) 描画完了待ちの追加は **#342 の再現確認(2026-07-13)で再現証拠が得られなかったため保留・優先度下げ**(D 節 #342 の項の再検討条件を満たす報告が出たら再開)。当面着手するのは (b) `mermaidServer` のバージョン固定または ESM 読み込み対応(現在の障害修正ではなく安定化として実施)のみ。**ただし (b) で12件すべてが解決するわけではない:**
  - **原因未確定・(b) 適用後に再検証**: [#290](https://github.com/yzane/vscode-markdown-pdf/issues/290), [#337](https://github.com/yzane/vscode-markdown-pdf/issues/337) — バージョン依存の syntax error だが、無固定 URL との因果は確定できない。#290 は HTML エクスポート(Puppeteer 不使用)では成功し PDF のみ失敗(旧同梱 Chromium との相互作用の疑い)、#337 は同一 10.4.0 でも jsDelivr 指定では成功する報告があり「mermaid 10.4.0 の非互換」では説明できない。
  - **(b) 適用後に再検証**: [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176)/[#195](https://github.com/yzane/vscode-markdown-pdf/issues/195)/[#315](https://github.com/yzane/vscode-markdown-pdf/issues/315)(アノテーション)、[#320](https://github.com/yzane/vscode-markdown-pdf/issues/320)(`<br>`)— 旧 mermaid のバグ/仕様の可能性が高い(既定 URL が現在 mermaid 11 系を配信しているため、(b) 適用前でも現行既定での再検証に意味がある)。
  - **独立課題(個別対応が必要)**: [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397)(`namespace` + `<<Abstract>>`/`<<Interface>>` — v9/v10/v11 すべてで失敗しバージョン起因でないため、(b) では解消しない見込み)、[#244](https://github.com/yzane/vscode-markdown-pdf/issues/244)(設定注入)、[#268](https://github.com/yzane/vscode-markdown-pdf/issues/268)/[#306](https://github.com/yzane/vscode-markdown-pdf/issues/306)(幅・レイアウト)、[#414](https://github.com/yzane/vscode-markdown-pdf/issues/414)(HTML エクスポートの `<` エスケープ)、[#433](https://github.com/yzane/vscode-markdown-pdf/issues/433)(ELK 対応)。

---

## 番外 — [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)(Wave 1 の58件対象外・別途検証済み)

> [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) は数式/Chromium/Mermaid/CHANGELOG いずれのクラスタにも入らず、58件には**含めない**。本セッションで個別検証した結果のみ参考掲載。

#### [#411](https://github.com/yzane/vscode-markdown-pdf/issues/411) — CVE-2024-7739 XSS

````markdown
Thank you for the report, and thanks to @yunejae12 for the detailed analysis.

This has been addressed in **v2.1.0** (2026-05-24). Raw HTML in Markdown is now sanitized by default, following the [GFM Disallowed Raw HTML extension](https://github.github.com/gfm/#disallowed-raw-html-extension-) — the same GFM-based approach discussed above. With the default `markdown-pdf.sanitize: "gfm"`, `<script>` / `<iframe>` / `<style>` etc. are neutralized, `on*` handler attributes are stripped, and `javascript:` URLs are removed. The setting also offers `"gfm-allow-style"` / `"none"` (the latter restores pre-2.1.0 behavior, for trusted content only).

Please upgrade to v2.1.0 or later. Closing as resolved — if it still reproduces on the latest version, please leave a comment and we'll reopen.
````

和訳(確認用): 「ご報告ありがとうございます。また、詳細な分析をくださった @yunejae12 さんにも感謝します。本件は **v2.1.0**(2026-05-24)で対応済みです。Markdown 内の生 HTML は、GFM の Disallowed Raw HTML 拡張に従い、デフォルトでサニタイズされます(上で議論された GFM ベースの方式と同一)。デフォルトの `markdown-pdf.sanitize: "gfm"` では、`<script>` / `<iframe>` / `<style>` 等が無害化され、`on*` ハンドラ属性が除去され、`javascript:` URL が除去されます。設定は `"gfm-allow-style"` / `"none"` も選べます(`"none"` は v2.1.0 以前の挙動に戻すもので、信頼できるコンテンツでのみ使用)。v2.1.0 以降へアップデートしてください。解決済みとしてクローズします。最新版でも再現する場合はコメントでお知らせください — こちらで再オープンします。」

---

## 付録: 各 issue の依頼内容(日本語要約)

> 各 issue の報告/要望の中身を1行で要約(出典: 各 issue 本文+コメントの検証結果)。判定・返信文は上の A〜E / 番外を参照。

### A. 今すぐクローズ(A-1: 完全解消 11件 / A-2: stale 1件)

| # | 依頼内容(報告/要望) |
|---|---|
| [#30](https://github.com/yzane/vscode-markdown-pdf/issues/30) | Mermaid 図のレンダリングをサポートしてほしい(初期の機能要望)。 |
| [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68) | マルチルートワークスペースで `markdown-pdf.styles` の相対パスが解決されない。 |
| [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72) | markdown-it-container(`::: 名前` 記法)をサポートしてほしい。 |
| [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92) | コードブロックに埋め込んだ PlantUML が図として描画されない。 |
| [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97) | CentOS7 等で「Failed to launch chrome!(No usable sandbox)」となり起動できない。 |
| [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124) | Meiryo フォントの影響でバックスラッシュ `\` が円記号 `¥` で表示される。 |
| [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148) | 韓国語(한글)が PDF で正しく印刷されない。 |
| [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160) | WSL で「Failed to launch chrome(No usable sandbox)」となり変換できない。 |
| [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162) | 3連バッククォートのコードブロック内に書いた PlantUML を PDF が無視する。 |
| [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178) | Python コード中の `(1,0,0,0)` が include のファイルパスと誤認識されエラーになる。 |
| [#264](https://github.com/yzane/vscode-markdown-pdf/issues/264) | インストール後に VS Code の全パネル/ウィンドウが消える。 |
| [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389) | 言語指定 plantuml のコードブロックの後に `@startuml` を書くとコードブロック扱いで描画されない。 |

### B. 返信付きクローズ(B-1/B-2: 完全解消 18件 / B-3: 重複クローズ 1件)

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
| [#341](https://github.com/yzane/vscode-markdown-pdf/issues/341) | 初期セットアップで入る Chromium が古く(80系)セキュリティ懸念。最新化と自動DL無効化の要望。 |
| [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67) | `markdown-pdf.styles` にオンライン(https)CSS を指定できるようにしてほしい。 |
| [#125](https://github.com/yzane/vscode-markdown-pdf/issues/125) | ARM64 環境で「Unterminated quoted string」等により Chromium が起動できない。 |
| [#434](https://github.com/yzane/vscode-markdown-pdf/issues/434) | Antigravity 2.0 で拡張がインストールできない/互換性がない(**B-3: 完全解消ではなく、open のままの [#429](https://github.com/yzane/vscode-markdown-pdf/issues/429) の重複としてクローズ。議論は #429 で継続**)。 |

### C. 部分解消・要判断

| # | 依頼内容(報告/要望) |
|---|---|
| [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166) | WSL で PDF エクスポートできない(No usable sandbox。スレッド後半で共有ライブラリ不足の報告も)。 |
| [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175) | mermaid.js 読み込みで HTML が 1MB 超になるため、mermaid を無効化するオプションが欲しい。 |
| [#190](https://github.com/yzane/vscode-markdown-pdf/issues/190) | PlantUML のガントチャート(`@startgantt`)を Markdown に挿入したいが描画されない。 |

### D. 解消見込み・ソフトクローズ

| # | 依頼内容(報告/要望) |
|---|---|
| [#302](https://github.com/yzane/vscode-markdown-pdf/issues/302) | VS Code Insiders で「Installing Chromium」がハングして進まない。 |
| [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422) | 自動DL Chromium だと mermaid が誤描画され、実 Chrome を指定すると直る(README 注意喚起の提案)。 |
| [#312](https://github.com/yzane/vscode-markdown-pdf/issues/312) | 既定の mermaidServer URL が解決しなくなった(mermaid 10.0.0 の ESM 化)。 |
| [#318](https://github.com/yzane/vscode-markdown-pdf/issues/318) | Mermaid Server が「not found」になる(既定 URL の消失)。 |
| [#366](https://github.com/yzane/vscode-markdown-pdf/issues/366) | invisible links(`~~~`)入りの Mermaid 図が、一時 HTML では描画されるのにエクスポート(JPEG)では生テキストになる(v1.5.0・mermaid 10.9.0 固定指定でも発生)。 |
| [#204](https://github.com/yzane/vscode-markdown-pdf/issues/204) | Mermaid と PlantUML が HTML では表示されるが PDF/JPG/PNG では生ソースのまま(スニペット無しのため未追試。Mermaid/PlantUML 両方についてソフトクローズへ → E から移動)。 |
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
| [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) | classDiagram の `<<join>>` アノテーションが欠け `</join>` と表示される。 |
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

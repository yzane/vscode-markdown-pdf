# オープン Pull Request 棚卸し — Wave 1(2026-06-27)

リリース済みコードと CHANGELOG に照合した、オープン GitHub PR の検証付き棚卸し(2026-06-27 作成。当時のリリース版 = 2.1.0)。**2026-08-08 に現行リリース v2.2.0(CHANGELOG 見出し: 2026/07/28)へ再照合済み** — v2.2.0 の変更(include スキャナ修正 #443/#444、HTML 生成失敗時のエクスポート中止、通知/ログ/診断整備 #436/#437、ダイアログ自動 dismiss、#374 の終了タイムアウト)は本書のクローズ判定・採用判定を変えない(A 群の各機能は 2.1.0 までに実装済みのまま。B 群の各機能は 2.2.0 の `package.json`/CHANGELOG にも存在せず未実装のままであることを確認)。**本文中の「現行コード」は現行リリース v2.2.0 を指す**。ただし「v2.1.0 ベースの現行開発ビルド」と明示した過去の実機検証(2026-07-13)の記述は、当時のビルドを指す。
姉妹文書: [issue-triage-wave1.md](issue-triage-wave1.md)(issue 側の棚卸し)。続きは [pr-triage-wave2.md](pr-triage-wave2.md)(2026-06-28 以降の新着)。

**大前提:** 2.0.0 で拡張全体を **TypeScript に全面書き直し**した(旧 `extension.js` は削除済み)。**そのまま採用できるのは [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) のみ**(現行 TS 対象・GitHub 上 mergeable(base `master`/`CLEAN`)。ただし GitFlow 上 master へ直接マージはしないため **develop へのリターゲット/リベースを依頼してマージする** — B-1)。**他の35件は、それぞれの理由によりそのまま採用しない**: 大半は旧 `extension.js` への patch でマージ不能。`template/template.html` のみを変更する [#314](https://github.com/yzane/vscode-markdown-pdf/pull/314)/[#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) は同ファイルが現存し GitHub 上も MERGEABLE だが、廃止済み CDN 依存+組み込み KaTeX との重複により**方式が陳腐化**(マージ不能ではなく不採用)。[#432](https://github.com/yzane/vscode-markdown-pdf/pull/432) は現行 TS 対象だが 2.1.0 の出荷実装と衝突し(`CONFLICTING`)内容も包含済み、[#413](https://github.com/yzane/vscode-markdown-pdf/pull/413) は README のみの変更で前提が陳腐化、[#215](https://github.com/yzane/vscode-markdown-pdf/pull/215) は新規ファイル追加が主体でスコープ外。判断は「PR の patch をマージできるか」ではなく、「**PR が要求していた機能/修正が、現行コードに既にあるか**」で行う。

- 英語の返信ブロックは GitHub(PR)に投稿するための本文。PR 投稿者(コントリビューター)への礼を含める。
- 「和訳(確認用)」は投稿前に意味を確認するための参考訳(投稿はしない)。
- 返信本文はコードフェンスで囲み、生 Markdown としてコピーできるようにしている(リッチコピペによるリンク二重化を防ぐため)。

**全36件を検証。** クローズ(実装済み/不要): **25**(うち [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319)/[#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) は [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) の develop マージ後にクローズする条件付き) / 採用候補: **9件のPR(=8機能)** — [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) のみリターゲット依頼→マージ、7PRは現行 TS で再実装、[#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) はスコープ変更採用(PR の md エクスポート自体は不採用で、根底の要望を `embedImages` で対応。B-7 参照) / バックログ・保留: **2**。

| 区分 | 件数 | PR |
|---|---|---|
| **A. クローズ**(うち [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319)/[#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) は [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) マージ後の条件付き) | 25 | 数式7 + dependabot12 + 個別6 |
| **B. 採用候補([#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) はマージ、7PRは再実装、[#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) はスコープ変更採用)** | 9 | [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) [#351](https://github.com/yzane/vscode-markdown-pdf/pull/351) [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) [#286](https://github.com/yzane/vscode-markdown-pdf/pull/286) [#250](https://github.com/yzane/vscode-markdown-pdf/pull/250) [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) [#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) |
| **C. バックログ・保留** | 2 | [#110](https://github.com/yzane/vscode-markdown-pdf/pull/110) [#215](https://github.com/yzane/vscode-markdown-pdf/pull/215) |

**2026-12-30 変更:** [#286](https://github.com/yzane/vscode-markdown-pdf/pull/286) は採用候補から**不採用**に変更した(理由は B-4)。上の件数と区分は変更前のまま。

## 対応進捗

**2026-12-27 トリアージ方針確定:** 全36件のうち23件はクローズ済み。残り13件は open 維持（採用候補9件・条件付きクローズ2件・保留2件）。採用・実装・返信・クローズの実行チェックは完了するまで未チェックのままとし、本トリアージの完了とは区別する。

> 対応を実行したらチェックを入れ、末尾に完了日を追記する(例: `…(2026-08-08 クローズ確認済み)`)。**実行フェーズ順**に並べてある(全36 PR)。次の対象 = 最初の未チェック項目(フェーズ 3 は #427 マージまでスキップ)。返信文面は各セクションのドラフトを使用し、投稿は生 Markdown で行う。チェック基準 — A 群: 返信投稿+未マージのままクローズされたことを確認 / B 群: 本文で定めた採用対応(マージ/再実装/スコープ変更)の完了。

### フェーズ1: 即時クローズ可(返信+クローズ、23件)

数式クラスタ(A-1。返信は対象ファイル別 3 系統+#432 専用):

- [x] [#36](https://github.com/yzane/vscode-markdown-pdf/pull/36) — 返信 (i) でクローズ(2026-08-08 クローズ確認済み)
- [x] [#198](https://github.com/yzane/vscode-markdown-pdf/pull/198) — 返信 (i) でクローズ(2026-08-08 クローズ確認済み)
- [x] [#400](https://github.com/yzane/vscode-markdown-pdf/pull/400) — 返信 (i) でクローズ(2026-08-08 クローズ確認済み)
- [x] [#314](https://github.com/yzane/vscode-markdown-pdf/pull/314) — 返信 (ii) でクローズ(2026-08-08 クローズ確認済み)
- [x] [#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) — 返信 (ii) でクローズ(2026-08-08 クローズ確認済み)
- [x] [#386](https://github.com/yzane/vscode-markdown-pdf/pull/386) — 返信 (iii) でクローズ(2026-08-08 クローズ確認済み)
- [x] [#432](https://github.com/yzane/vscode-markdown-pdf/pull/432) — 専用返信でクローズ(2026-08-08 クローズ確認済み)

dependabot(A-2。(a) は依存名を差し替え、(b) は共通):

- [x] [#228](https://github.com/yzane/vscode-markdown-pdf/pull/228) — 返信 (a)(`highlight.js` / `^11.11`)(2026-08-08 クローズ確認済み)
- [x] [#275](https://github.com/yzane/vscode-markdown-pdf/pull/275) — 返信 (a)(`markdown-it` / `^14.1`)(2026-08-08 クローズ確認済み)
- [x] [#246](https://github.com/yzane/vscode-markdown-pdf/pull/246) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#251](https://github.com/yzane/vscode-markdown-pdf/pull/251) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#252](https://github.com/yzane/vscode-markdown-pdf/pull/252) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#254](https://github.com/yzane/vscode-markdown-pdf/pull/254) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#255](https://github.com/yzane/vscode-markdown-pdf/pull/255) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#280](https://github.com/yzane/vscode-markdown-pdf/pull/280) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#285](https://github.com/yzane/vscode-markdown-pdf/pull/285) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#298](https://github.com/yzane/vscode-markdown-pdf/pull/298) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#305](https://github.com/yzane/vscode-markdown-pdf/pull/305) — 返信 (b)(2026-08-08 クローズ確認済み)
- [x] [#308](https://github.com/yzane/vscode-markdown-pdf/pull/308) — 返信 (b)(2026-08-08 クローズ確認済み)

個別クローズ(A-3 のうち即時分):

- [x] [#294](https://github.com/yzane/vscode-markdown-pdf/pull/294) — 返信してクローズ(2026-08-08 クローズ確認済み)
- [x] [#365](https://github.com/yzane/vscode-markdown-pdf/pull/365) — 返信してクローズ(2026-08-08 クローズ確認済み)
- [x] [#399](https://github.com/yzane/vscode-markdown-pdf/pull/399) — 返信してクローズ(issue [#384](https://github.com/yzane/vscode-markdown-pdf/issues/384) も併せてクローズ、2026-08-08 両方のクローズ確認済み)
- [x] [#413](https://github.com/yzane/vscode-markdown-pdf/pull/413) — 返信してクローズ(2026-08-08 クローズ確認済み)

**2026-12-27 再確認:** 残り13件（#427 / #319 / #371 / #351 / #267 / #418 / #286 / #250 / #376 / #358 / #409 / #110 / #215）はすべて GitHub 上で open。実装・マージは未実施。

**2026-12-29 更新:** #427 を `develop` に取り込み、#319 をクローズした。open は残り12件(#427 は次のリリースで `master` に入るまで open)。その後 #358 をクローズし、残り11件。

### フェーズ2: #427 の採用フロー(B-1)

- [x] ~~[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) — 投稿者に develop へのリターゲット/リベースを依頼(投稿)~~ 実施しない(2026-12-29 方針変更。下記参照)
- [x] [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) — レビュー → develop マージ(手動取り込み、2026-12-29 マージ・プッシュ済み `974c861`)
- [x] [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) — 返信を投稿(B-1 の返信文。クローズはしない)(2026-12-29 投稿確認済み)

**2026-12-29 方針変更:** 投稿者への依頼は行わず、投稿者のコミットを残したまま手元で取り込む方法に決定(`feature/styles-inline-import`)。手元の `develop` が公開側より先行しており、投稿者からは競合が見えないため。必須修正 3 点に加え、BOM 付き CSS・UTF-8 以外の CSS・読み込めない CSS の扱いも修正した。`develop` へは 2026-12-29 にマージ・プッシュ済み(`974c861`)。

### フェーズ3: #427 マージ後の条件付きクローズ(A-3 残り 2件)

**2026-12-29 訂正:** [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) は「#427 の後にクローズ」を保留とする。理由は A-3 の #371 の項を参照。

- [x] [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) — 返信してクローズ(2026-12-29 クローズ確認済み)
- [ ] [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) — **保留**。HTML 出力の相対リンク化の結論が出てから返信・クローズを判断

### フェーズ4: B 群実装 → 実装完了後に返信+クローズ(7PR+#358)

> 実装は spec/plan(`feature/pr-wave1-b-specs` の docs/superpowers/、B-1/B-3/B-7/B-8 分)に従う。クローズ返信は実装が次リリースに入る段階で投稿。

- [x] [#351](https://github.com/yzane/vscode-markdown-pdf/pull/351)(B-2: include URL 除外)— 実装済み(2026-12-30、`bugfix/include-url-links`)→ 返信+クローズ(返信案は B-2) (2027-01-01 返信・クローズ確認済み)
- [x] [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267)(B-3: ヘッダー・フッターの日時の形式 `%%LOCAL-DATE%%` などで対応。#418 と共通)— 実装済み(2026-12-30、`feature/local-date`)→ 返信+クローズ(返信案は B-3) (2027-01-01 返信・クローズ確認済み)
- [x] [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418)(B-3: 実装は #267 と共通)— 実装済み(2026-12-30)→ 返信+クローズ(返信案は B-3) (2027-01-01 返信・クローズ確認済み)
- [x] [#286](https://github.com/yzane/vscode-markdown-pdf/pull/286)(B-4: Chromium 追加引数)— **不採用**(2026-12-30 決定。実装なし)→ 返信+クローズ(返信案は B-4) (2026-12-30 投稿・クローズ確認済み)
- [x] [#250](https://github.com/yzane/vscode-markdown-pdf/pull/250)(B-5: footnote)— 実装済み、`develop` へマージ済み(2026-12-31、`feature/footnotes`)→ 返信+クローズ(返信案は B-5) (2027-01-01 返信・クローズ確認済み)
- [x] [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376)(B-6: front-matter ヘッダ/フッタ)— 実装済み(2026-12-31、`feature/front-matter-settings`。front matter で使える設定全般とまとめて対応)→ リリース後に返信+クローズ(返信案は B-6。投稿したのは短くした文面) (2027-01-01 返信・クローズ確認済み)
- [x] [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358)(B-7: embedImages・スコープ変更採用)— 実装済み(2026-12-29、`feature/embed-images`)→ Markdown の書き出しは採用しないことだけを伝えて返信+クローズ(返信案は B-7。HTML / PDF には触れない) (2026-12-29 投稿・クローズ確認済み)
- [x] [#409](https://github.com/yzane/vscode-markdown-pdf/pull/409)(B-8: フォーマット別ハイライト)— **不採用**(2026-12-31 決定。既存の設定での書き方をガイドに追加)→ 返信+クローズ(返信案は B-8。[#398](https://github.com/yzane/vscode-markdown-pdf/issues/398) も返信・クローズ済み) (2026-12-31 投稿・クローズ確認済み)

### 対応不要(C. バックログ・保留 2件)

- [#110](https://github.com/yzane/vscode-markdown-pdf/pull/110) / [#215](https://github.com/yzane/vscode-markdown-pdf/pull/215) — open のまま保留(アクションなし。方針が決まったら本書を更新)

---

## 選定方法 — クラスタ分類

オープン PR 全36件をテーマで6クラスタに分け、各クラスタを現行 `src/*.ts` と照合検証した。

| クラスタ | 件数 | PR | 検証観点 |
|---|---|---|---|
| 1. 数式(Math/MathJax/KaTeX) | 7 | [#36](https://github.com/yzane/vscode-markdown-pdf/pull/36) [#198](https://github.com/yzane/vscode-markdown-pdf/pull/198) [#314](https://github.com/yzane/vscode-markdown-pdf/pull/314) [#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) [#386](https://github.com/yzane/vscode-markdown-pdf/pull/386) [#400](https://github.com/yzane/vscode-markdown-pdf/pull/400) [#432](https://github.com/yzane/vscode-markdown-pdf/pull/432) | 2.1.0 の KaTeX が全デリミタ+オフラインを既にカバーするか |
| 2. dependabot 依存バンプ | 12 | [#228](https://github.com/yzane/vscode-markdown-pdf/pull/228) [#246](https://github.com/yzane/vscode-markdown-pdf/pull/246) [#251](https://github.com/yzane/vscode-markdown-pdf/pull/251) [#252](https://github.com/yzane/vscode-markdown-pdf/pull/252) [#254](https://github.com/yzane/vscode-markdown-pdf/pull/254) [#255](https://github.com/yzane/vscode-markdown-pdf/pull/255) [#275](https://github.com/yzane/vscode-markdown-pdf/pull/275) [#280](https://github.com/yzane/vscode-markdown-pdf/pull/280) [#285](https://github.com/yzane/vscode-markdown-pdf/pull/285) [#298](https://github.com/yzane/vscode-markdown-pdf/pull/298) [#305](https://github.com/yzane/vscode-markdown-pdf/pull/305) [#308](https://github.com/yzane/vscode-markdown-pdf/pull/308) | 旧依存ツリーへのバンプ。書き直しで依存総入れ替え済か |
| 3. スタイル/出力 | 5 | [#110](https://github.com/yzane/vscode-markdown-pdf/pull/110) [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) [#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) | CSS インライン化/出力パス/ハイライトの現行実装と照合 |
| 4. PlantUML/include | 2 | [#294](https://github.com/yzane/vscode-markdown-pdf/pull/294) [#351](https://github.com/yzane/vscode-markdown-pdf/pull/351) | ```plantuml フェンス・include URL 除外の現状 |
| 5. Chromium/Puppeteer/ロケール | 5 | [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) [#286](https://github.com/yzane/vscode-markdown-pdf/pull/286) [#365](https://github.com/yzane/vscode-markdown-pdf/pull/365) [#413](https://github.com/yzane/vscode-markdown-pdf/pull/413) [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) | chromium-resolver で解消済か/言語・引数設定の有無 |
| 6. 機能追加 | 5 | [#215](https://github.com/yzane/vscode-markdown-pdf/pull/215) [#250](https://github.com/yzane/vscode-markdown-pdf/pull/250) [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) [#399](https://github.com/yzane/vscode-markdown-pdf/pull/399) | footnote/front-matter/画像base64/CLI/HTML=PDF整合 |

合計 7 + 12 + 5 + 2 + 5 + 5 = **36件**。

---

## A. クローズ — 実装済み/不要(25件。うち [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319)/[#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) のみ即時ではなく [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) の develop マージ後にクローズ)

### A-1. 数式クラスタ(7件 — すべて 2.1.0 の KaTeX で実装済み)

コピー用:

```
#36  #198  #314  #340  #386  #400  #432
```

**検証結果:** 現行の数式パイプライン([extension.ts](../src/extension.ts) で `@vscode/markdown-it-katex` + 自前プラグイン)は、**4種の数式デリミタに加え ` ```math ` フェンスを完全オフライン**でカバー済み:

- インライン `$...$` / ディスプレイ `$$...$$` — `@vscode/markdown-it-katex`(`enableBareBlocks`)
- ブラケット `\(...\)` / `\[...\]` — 自前 [markdown-it-math-brackets.ts](../src/markdown-it-math-brackets.ts)
- ` ```math ` フェンス — 自前 [markdown-it-math-fence.ts](../src/markdown-it-math-fence.ts)
- オフライン描画 — KaTeX `renderToString`、フォントは `styles/katex/fonts/*.woff2` を**ローカル同梱し base64 data URI でインライン化**([utils.ts](../src/utils.ts))
- 設定 `markdown-pdf.math.enabled`(既定 `true`)、`markdown-pdf.math.katex.macros`、front-matter 上書き

各 PR の位置づけ:
- **MathJax 系([#36](https://github.com/yzane/vscode-markdown-pdf/pull/36) [#198](https://github.com/yzane/vscode-markdown-pdf/pull/198) [#314](https://github.com/yzane/vscode-markdown-pdf/pull/314) [#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) [#400](https://github.com/yzane/vscode-markdown-pdf/pull/400))**: CDN/インターネット依存または非 VS Code エンジン。[#314](https://github.com/yzane/vscode-markdown-pdf/pull/314)/[#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) は既に消滅した `http://cdn.mathjax.org` を使用。機能的に陳腐化。
- **KaTeX 系([#386](https://github.com/yzane/vscode-markdown-pdf/pull/386) [#432](https://github.com/yzane/vscode-markdown-pdf/pull/432))**: 出荷した設計の**先行プロトタイプ**。[#386](https://github.com/yzane/vscode-markdown-pdf/pull/386) は `@vscode/markdown-it-katex` 採用をまさに提案(現行が採用。patch は JS 時代の `extension.js`(同 PR 内で `src/` へ再配置)対象)、[#432](https://github.com/yzane/vscode-markdown-pdf/pull/432) は **現行 TS(v2.0.1 の `src/extension.ts`/`src/utils.ts`)対象**で KaTeX フォント同梱までほぼ同設計(現在は 2.1.0 の出荷実装と `CONFLICTING`)。現行はこれらに加えブラケット/フェンス/マクロまで上回る。**残存価値ゼロ**。

数式系のクローズ返信は**対象ファイル別に3系統+#432専用**(2026-08-08 修正: [#314](https://github.com/yzane/vscode-markdown-pdf/pull/314)/[#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) の変更対象は `template/template.html` のみ(GitHub API で確認)であり、旧 `extension.js` 対象と述べる旧・共通返信は両 PR には事実誤認だった):

**(i) [#36](https://github.com/yzane/vscode-markdown-pdf/pull/36) / [#198](https://github.com/yzane/vscode-markdown-pdf/pull/198) / [#400](https://github.com/yzane/vscode-markdown-pdf/pull/400) — 旧 `extension.js` 対象:**

````markdown
Thank you for this contribution! Built-in math rendering shipped in **v2.1.0** (2026-05-24): it renders `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and ```math fenced blocks with **KaTeX** — the same engine VS Code's built-in Markdown preview uses — fully **offline** (fonts are bundled and inlined, no CDN/internet needed), controlled by `markdown-pdf.math.enabled` (default `true`).

Since this PR targets the pre-v2.0 `extension.js` (the extension was rewritten in TypeScript in v2.0.0), it can no longer be merged, and the feature it requested is now built in. Closing as implemented — thank you for helping point the way.
````

和訳(確認用): 「コントリビューションありがとうございます。数式レンダリングは **v2.1.0**(2026-05-24)で標準搭載されました。`$...$`、`$$...$$`、`\(...\)`、`\[...\]`、および ```math フェンスを **KaTeX**(VS Code 組み込みプレビューと同じエンジン)で**完全オフライン**(フォント同梱・インライン化、CDN/インターネット不要)で描画します。`markdown-pdf.math.enabled`(既定 `true`)で制御します。本 PR は v2.0 以前の `extension.js` を対象にしており(2.0.0 で TypeScript に全面書き直し)、もはやマージできず、要望された機能は標準搭載済みです。実装済みとしてクローズします。道筋を示してくださり感謝します。」

**(ii) [#314](https://github.com/yzane/vscode-markdown-pdf/pull/314) / [#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) — `template/template.html` のみ変更(2026-08-08 再確認: 両 PR とも GitHub 上 MERGEABLE/CLEAN・同ファイルは現行コードにも現存するため「マージ不能」とは書かない。廃止 CDN 依存+組み込み KaTeX との重複による方式陳腐化でクローズする):** 第1段落は (i) と共通、第2段落のみ差し替え:

````markdown
Thank you for this contribution! Built-in math rendering shipped in **v2.1.0** (2026-05-24): it renders `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and ```math fenced blocks with **KaTeX** — the same engine VS Code's built-in Markdown preview uses — fully **offline** (fonts are bundled and inlined, no CDN/internet needed), controlled by `markdown-pdf.math.enabled` (default `true`).

This PR adds MathJax through the HTML template and relies on the retired `cdn.mathjax.org` endpoint, so while the patch may still apply technically, the approach is no longer appropriate now that fully offline KaTeX is built in and covers the requested math support. Closing as superseded — thank you for the contribution.
````

和訳(確認用): 「(第1段落は (i) と同じ)本 PR は HTML テンプレート経由で MathJax を追加するもので、廃止済みの `cdn.mathjax.org` エンドポイントに依存しています。patch 自体は技術的にはまだ当たる可能性がありますが、完全オフラインの KaTeX が標準搭載され要望の数式サポートをカバーした今、この方式はもはや適切ではありません。置き換え済みとしてクローズします。コントリビューションに感謝します。」

**(iii) [#386](https://github.com/yzane/vscode-markdown-pdf/pull/386) — 旧 JavaScript コードベース対象(同 PR 内で `src/` へ再配置)+ 先行提案への謝意:** 第1段落は (i) と共通、第2段落のみ差し替え:

````markdown
Thank you for this contribution! Built-in math rendering shipped in **v2.1.0** (2026-05-24): it renders `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and ```math fenced blocks with **KaTeX** — the same engine VS Code's built-in Markdown preview uses — fully **offline** (fonts are bundled and inlined, no CDN/internet needed), controlled by `markdown-pdf.math.enabled` (default `true`).

Since this PR targets the pre-v2.0 JavaScript codebase (the extension was rewritten in TypeScript in v2.0.0), it can no longer be merged as written, and the feature it requested is now built in. This PR proposed adopting `@vscode/markdown-it-katex` well before we shipped exactly that — thank you for pointing the way. Closing as implemented.
````

和訳(確認用): 「(第1段落は (i) と同じ)本 PR は v2.0 以前の JavaScript コードベースを対象にしており(2.0.0 で TypeScript に全面書き直し)、このままではマージできず、要望された機能は標準搭載済みです。本 PR は、私たちが最終的に出荷したのとまさに同じ `@vscode/markdown-it-katex` の採用をいち早く提案していました — 道筋を示してくださり感謝します。実装済みとしてクローズします。」

[#432](https://github.com/yzane/vscode-markdown-pdf/pull/432) 専用のクローズ返信(共通返信の「pre-v2.0 `extension.js` 対象」は #432 には事実誤認のため使用禁止):

````markdown
Thank you for this contribution — this PR was a forward-looking implementation on the v2.0 TypeScript codebase, and its design (KaTeX rendering with locally bundled fonts) is remarkably close to what we ended up shipping. Built-in math rendering shipped in **v2.1.0** (2026-05-24): it renders `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and ```math fenced blocks with **KaTeX**, fully **offline** (fonts are bundled and inlined), with macro support via `markdown-pdf.math.katex.macros`, controlled by `markdown-pdf.math.enabled` (default `true`).

The shipped implementation covers everything this PR proposed and has since diverged from it at the code level, so I'm closing this as implemented. Proposals like this one directly shaped the design we shipped — thank you for pointing the way.
````

和訳(確認用): 「コントリビューションありがとうございます。本 PR は v2.0 の TypeScript コードベースに対する先行実装で、その設計(ローカル同梱フォントによる KaTeX レンダリング)は最終的に出荷したものと非常に近いものでした。数式レンダリングは **v2.1.0**(2026-05-24)で標準搭載されました。`$...$`、`$$...$$`、`\(...\)`、`\[...\]`、および ```math フェンスを **KaTeX** で**完全オフライン**(フォント同梱・インライン化)で描画し、`markdown-pdf.math.katex.macros` によるマクロにも対応、`markdown-pdf.math.enabled`(既定 `true`)で制御します。出荷実装は本 PR の提案内容をすべて包含しており、コードレベルでは既に乖離しているため、実装済みとしてクローズします。本 PR のような提案が出荷した設計を直接形作りました。道筋を示してくださり感謝します。」

### A-2. dependabot 依存バンプ(12件 — 全依存を書き直しで総入れ替え済み)

コピー用:

```
#228  #246  #251  #252  #254  #255  #275  #280  #285  #298  #305  #308
```

**検証結果:** いずれも**旧依存ツリー**へのバンプ。`package-lock.json` も書き直しで再生成済み。バンプ先のバージョンが**いずれも現行より古い**ため全件 obsolete だが、2系統に分かれる:

- **(a) 現行も直接依存だが、現行が遥かに新しい:** `highlight.js`([#228](https://github.com/yzane/vscode-markdown-pdf/pull/228) が `→10`、現行 `^11.11.1`)・`markdown-it`([#275](https://github.com/yzane/vscode-markdown-pdf/pull/275) が `→12`、現行 `^14.1.1`)。**直接依存からは消えていない**点に注意(返信文を (a) 用にする)。
- **(b) 現行の直接依存に存在しない(旧 `puppeteer 2.x` 時代の推移的依存等):** `y18n`([#246](https://github.com/yzane/vscode-markdown-pdf/pull/246))・`underscore`([#251](https://github.com/yzane/vscode-markdown-pdf/pull/251))・`lodash`([#252](https://github.com/yzane/vscode-markdown-pdf/pull/252))・`ws`([#254](https://github.com/yzane/vscode-markdown-pdf/pull/254))・`glob-parent`([#255](https://github.com/yzane/vscode-markdown-pdf/pull/255))・`ajv`([#280](https://github.com/yzane/vscode-markdown-pdf/pull/280))・`ansi-regex`([#285](https://github.com/yzane/vscode-markdown-pdf/pull/285))・`d3-color/d3`([#298](https://github.com/yzane/vscode-markdown-pdf/pull/298))・`qs`([#305](https://github.com/yzane/vscode-markdown-pdf/pull/305))・`flat/mocha`([#308](https://github.com/yzane/vscode-markdown-pdf/pull/308))。

dependabot 用クローズ返信(GitHub の場合 `@dependabot close` コメントが確実):

返信 (a) — 対象依存を**その PR に関係する1つだけ**記載する(`<dependency>`/`<current version>` を差し替え: #228 は `` `highlight.js` `` / `` `^11.11` ``、#275 は `` `markdown-it` `` / `` `^14.1` ``):

````markdown
This bump is obsolete: the extension was rewritten in TypeScript in **v2.0.0**, regenerating the lockfile, and `<dependency>` has since moved well past the version this PR targets (now `<current version>`). Closing as superseded.

@dependabot close
````

和訳(確認用): 「このバンプは陳腐化しています。**v2.0.0** で TypeScript に全面書き直ししロックファイルを再生成しており、`<dependency>` は本 PR の対象バージョンを大きく上回っています(現行 `<current version>`)。置き換え済みとしてクローズします。」

返信 (b) — それ以外の10件(消滅した推移的依存等):

````markdown
The dependency tree this bump targets no longer exists: the extension was rewritten in TypeScript in **v2.0.0**, replacing the old toolchain (`html-pdf` / puppeteer 2.x) and regenerating the lockfile. This package is no longer a direct dependency. Closing as obsolete.

@dependabot close
````

和訳(確認用): 「このバンプが対象とする依存ツリーは既に存在しません。**v2.0.0** で TypeScript に全面書き直しし、旧ツールチェーン(`html-pdf` / puppeteer 2.x)を入れ替え、ロックファイルも再生成しました。このパッケージは直接依存ではなくなっています。陳腐化のためクローズします。」

### A-3. 個別クローズ(6件 — うち [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319)/[#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) は [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) マージ後の条件付き)

コピー用:

```
#294  #319  #371  #365  #399  #413
```

#### [#294](https://github.com/yzane/vscode-markdown-pdf/pull/294) — PlantUML 既定マーカー変更(```plantuml フェンスで解決済み)

> 検証: 2.1.0 は専用フェンスレンダラ([extension.ts](../src/extension.ts) の `md.renderer.rules.fence` 上書き)で、info 文字列が `plantuml` のフェンスを PlantUML `<img>` 化([utils.ts](../src/utils.ts) `buildPlantumlImgTag`)。`@startuml`/`@enduml` ブロックも並行して有効。**[#294](https://github.com/yzane/vscode-markdown-pdf/pull/294) のマーカー入れ替えより上位互換**(マーカー入れ替えは既定で `@startuml` 構文を無効化する副作用があった)。

````markdown
This is solved more completely in **v2.1.0**: a ```plantuml fenced code block is now rendered to a PlantUML image, while the `@startuml`/`@enduml` block syntax keeps working in parallel — so you don't have to choose between them (changing the default markers would have disabled `@startuml`). This addresses #162. Closing as superseded — thanks for the proposal!
````

和訳(確認用): 「**v2.1.0** でより完全に解決済みです。` ```plantuml ` フェンスコードブロックが PlantUML 画像として描画され、`@startuml`/`@enduml` ブロック構文も並行して動作します(既定マーカーを入れ替えると `@startuml` が無効化されてしまうため、どちらかを選ぶ必要がありません)。#162 に対応します。上位互換により置き換え済みとしてクローズします。提案ありがとうございました。」

#### [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) — CSS を `<style>` 埋め込み([#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) と同一機能 → そちらを採用)

> 検証: [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319)(`importStylesheetAsStyletag`)は旧 `extension.js`(2023年)への patch だが、機能としては [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(`stylesInline`、TypeScript + テスト付き)と完全に同一。**[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) を採用(B-1)することで [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) は置き換えられる**。

**投稿タイミング:** #427 は 2026-12-29 に `develop` へマージ・プッシュ済み(`974c861`)。返信文はそれに合わせて 2026-12-29 に書き直した。返信してクローズする。

````markdown
Thank you for proposing this, and sorry for the late reply. Embedding user stylesheets so that the exported HTML does not depend on external CSS files is a useful feature.

The extension has since been rewritten in TypeScript, so I adopted #427, which implements the same idea on the current code. It is merged into `develop`, and the option `markdown-pdf.stylesInline` will be included in the next release.

Closing this PR in favor of #427. Thank you again for the idea.
````

和訳(確認用): 「ご提案ありがとうございます。返信が遅くなり申し訳ありません。出力した HTML が外部の CSS ファイルに依存しないよう、ユーザーの CSS を埋め込むのは便利な機能です。その後、拡張機能を TypeScript で書き直したため、同じ機能を現在のコードで実装した #427 を採用しました。`develop` にマージ済みで、`markdown-pdf.stylesInline` 設定は次のリリースに含まれます。#427 に置き換える形で、この PR はクローズします。アイデアをありがとうございました。」

#### [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) — `stylesRelativePathFile` 改善(そのままでは使えない / 目的は [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) では一部のみ達成。2026-12-29 訂正)

> 検証: [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) は href を相対のまま残す案だが、現行 [utils.ts](../src/utils.ts) の `resolveHref` は **PDF/PNG 出力のため意図的に `file://` 絶対パスへ解決**している(Puppeteer がローカル絶対パスを要求)。[#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) の機構を入れると画像/PDF 描画が壊れる。元 issue #372 が問題にしている「`markdown-pdf.styles` の外部 CSS ファイル依存」は、href を未解決にするのではなく **CSS をインライン化する [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) で対処**する。ただし #427 が扱うのは `markdown-pdf.styles` のみで、`markdown.styles`(VS Code 側)・CSS 内の相対 `url(...)`(フォント/背景画像)・文書内画像は対象外(B-1 判断事項/B-7 参照)のため、**「完全に自己完結した HTML」の達成ではない**(2026-08-08 修正: 旧記載の「ポータブルな HTML 出力を正しく達成」は過大)。

> **2026-12-29 訂正:** 上記の「相対のまま残すと画像/PDF 描画が壊れる」は、Markdown ファイル基準の相対パスでは成り立たない。PDF/PNG/JPEG 用の一時 HTML は Markdown と同じフォルダに作られる(`generateTmpHtmlFilename`)ため、相対リンクのままでも解決できる(同じ配置の HTML を Chrome で開いて確認)。#371 の変更がそのままでは使えない本当の理由は、`outputDirectory` で HTML を別フォルダに出力するとリンクが切れること。また、#371 / [#372](https://github.com/yzane/vscode-markdown-pdf/issues/372) / [#213](https://github.com/yzane/vscode-markdown-pdf/issues/213) が求めているのは相対リンクであり、`stylesInline` は完全な代わりにはならない。HTML 出力の相対リンク化を別の変更として検討し、下の返信案はその結論が出るまで投稿しない。

**投稿タイミング:** クローズ返信の投稿は **#427 の develop マージ後**に行う(返信文は `stylesInline` を既存機能として説明しているため、マージ前に投稿すると未実装機能の案内になる)。

````markdown
Thanks for the fix. In the current code, hrefs are intentionally resolved to absolute `file://` paths because Puppeteer needs them for PDF/PNG export — leaving them relative would break image/PDF rendering. The underlying goal — an HTML output that doesn't depend on external CSS files from `markdown-pdf.styles` — is instead addressed by inlining that CSS via the new `markdown-pdf.stylesInline` option (#427). Closing as superseded by that approach.
````

和訳(確認用): 「修正ありがとうございます。現行コードでは、Puppeteer が PDF/PNG 出力時にローカル絶対パスを必要とするため、href を意図的に `file://` 絶対パスへ解決しています(相対のままだと画像/PDF 描画が壊れます)。根底の目的 — `markdown-pdf.styles` の外部 CSS ファイルに依存しない HTML 出力 — は、href を未解決にするのではなく、新設の `markdown-pdf.stylesInline`(#427)でその CSS をインライン化することで対処します。その方式による置き換えとしてクローズします。」

#### [#365](https://github.com/yzane/vscode-markdown-pdf/pull/365) — Mermaid 描画修正(Chromium 80 固定は 2.0/2.1 で解消・#342 再現ケースは v2.1.0 ベース開発ビルドで再現せず)

> 検証: [#365](https://github.com/yzane/vscode-markdown-pdf/pull/365) の根本原因(旧 Chromium 80 が `structuredClone` 等を欠き、mermaid 10.5 前後以降が壊れる — PR 投稿者の分析は “after and around version 10.5”)は **2.0/2.1 の [chromium-resolver.ts](../src/chromium-resolver.ts) が「同梱 Chromium 80 への固定依存」を解消**した: 通常はユーザー指定 or 現行のシステムブラウザ(Chrome/Chromium/Edge)、無ければ最新 Chrome Stable のダウンロードを使う。**ただし resolver は最低バージョン検査をしない**(古いシステムブラウザやキャッシュ済みビルドが使われる可能性は残る)ため、「Chromium が必ず新しい」保証ではなく「v80 固定を脱した」が正確。PR の手段(puppeteer 手動バンプ)は完全に代替済み。なお Mermaid の残存問題の可能性(描画完了前に PDF 化するレース)は issue 側 [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342) アンカーで追跡していたが、**2026-07-13 に #342 の再現ケース(` ```mermaid ` フェンスの `graph TD`)を v2.1.0 ベースの現行開発ビルド・既定設定で実行し、再現しなかった**(PDF/PNG とも図が描画され、PDF のテキスト抽出にも生コードなし。単発実行。検証環境・手順は [issue-triage-wave1.md](issue-triage-wave1.md) D節の #342 の項)。よって「残存バグ」としては扱わず、#342/#204 は説明付きソフトクローズ方針(同 D節。2026-08-08 に「再確認依頼→返答待ち」から方針変更)へ移動済み。レース仮説(`waitUntil:'networkidle0'` 直後の `page.pdf()` + `mermaidServer` 無固定)は反証されたわけではなく、**再現証拠がないため実装を保留(優先度下げ)**— 再検討条件は同 D節 #342 の項に記録。#365 の原因説明(Chromium 80 の機能不足)と整合する結果。

````markdown
The root cause this PR targets — old Chromium 80 lacking features (e.g. `structuredClone`) used by recent Mermaid versions (around 10.5 and later) — is already addressed differently in **v2.0/v2.1**: the extension no longer pins the bundled Chromium 80. The new Chromium resolver prefers a user-specified or system Chrome/Chromium/Edge, and otherwise downloads the latest Chrome Stable, so exports normally run in a current browser. The manual puppeteer bump here is therefore superseded.

Note: remaining Mermaid rendering reports are tracked separately in the open Mermaid backlog issues. If anything still fails on current versions, please include your `markdown-pdf.executablePath` setting (if any) and which browser is installed (Chrome/Chromium/Edge and its version), so we can tell browser-version issues apart from other causes. Closing this PR as superseded by the v2.0/v2.1 Chromium resolver; thank you for the detailed root-cause analysis.
````

和訳(確認用): 「本 PR が対象とする根本原因 — 旧 Chromium 80 が最近の Mermaid(10.5 前後以降)の使う機能(`structuredClone` 等)を欠く — は、**v2.0/v2.1** で別方式により対処済みです。拡張はもはや同梱 Chromium 80 に固定されません。新しい Chromium リゾルバはユーザー指定またはシステムの Chrome/Chromium/Edge を優先し、無ければ最新の Chrome Stable をダウンロードするため、エクスポートは通常、現行のブラウザで実行されます。よって本 PR の手動 puppeteer バンプは置き換え済みです。なお、Mermaid の描画に関する残りの報告は、オープンな Mermaid バックログの issue 群で別途追跡しています。現行バージョンでなお失敗する場合は、`markdown-pdf.executablePath` の設定(あれば)とインストール済みブラウザ(Chrome/Chromium/Edge とそのバージョン)を添えてください — ブラウザバージョン起因か他の原因かを切り分けられます。本 PR は v2.0/v2.1 の Chromium リゾルバによる置き換えとしてクローズします。詳細な原因分析に感謝します。」

#### [#399](https://github.com/yzane/vscode-markdown-pdf/pull/399) — Export PDF ≠ Export HTML(#384、cheerio タグ補完が原因)

> 検証: 根本原因(cheerio が DOM 再構築時に未閉じタグを補完/除去)は **現行で発生し得ない**。cheerio は `package.json`/`package-lock.json` から完全に消えている。非 html タイプ向けの html_block 書き換えは残っているが、`transformHtmlBlock`([utils.ts](../src/utils.ts))は DOM を構築しない**ストリーミング書き換え**で、`img src` 属性値の差し替えのみを行い、タグの追加/削除/自動補完を一切しないため、未閉じタグはそのまま素通しされる。なお HTML は [extension.ts](../src/extension.ts) の type ループ内でタイプごとに再生成され、画像パスは**意図的に type 別**(pdf/png/jpeg=`file://` 絶対、html=相対)— これは設計上の差異であり #384 の構造破壊とは別物。#384 は書き直しで解消済み。

````markdown
The root cause here — cheerio auto-closing/removing unclosed HTML tags in a separate PDF-side pass — can no longer occur: cheerio was removed entirely in the v2.0 TypeScript rewrite. The remaining PDF-side pass only rewrites `img src` attribute values with a streaming tag rewriter — it never builds a DOM and never adds, removes, or auto-closes tags, so the HTML structure passes through unchanged. (Image paths do intentionally differ between the HTML and PDF exports, but that's by design, not the structural corruption reported in #384.) #384 is resolved by the rewrite. Closing as fixed — thanks for the precise diagnosis.
````

和訳(確認用): 「ここでの根本原因 — cheerio が PDF 側の別パスで未閉じ HTML タグを自動補完/除去する — はもはや発生し得ません。cheerio は v2.0 の TypeScript 書き直しで完全に削除されました。残っている PDF 側のパスは、ストリーミング書き換えで `img src` 属性値を差し替えるだけです — DOM を構築せず、タグの追加/削除/自動補完も一切行わないため、HTML 構造はそのまま素通しされます。(画像パスは HTML 出力と PDF 出力で意図的に異なりますが、これは設計上のもので、#384 で報告された構造破壊ではありません。)#384 は書き直しで解決済みです。修正済みとしてクローズします。正確な診断に感謝します。」

> **確認済み(2026-07-13)**: #384 の issue 本文記載の再現 Markdown(`<div class="title">` + 空行を挟んだ見出し/段落 + `</div>`)で Export HTML / Export PDF を実行し目視確認した。Export HTML の出力と PDF 側の一時 HTML(`markdown-pdf.debug: true` で保持)が**バイト単位で完全一致**し、`<div class="title">` は見出し・段落を包んだまま正しい位置で閉じる(#384 の「div が即座に閉じられる」症状は発生しない)。PDF/PNG の描画も内容・順序とも正常。検証は `feature/issue-triage-wave1` ブランチのビルド(v2.1.0 ベースの現行開発ビルド — Marketplace 配布版そのものではない)を `@vscode/test-cli` の拡張開発ホスト(実 VS Code 1.127.0 / Windows 11 / システム Chrome 150)で起動し、既定設定(+`markdown-pdf.debug` のみ)で実施。issue #384 も併せてクローズしてよい。※今回の再現例は画像を含まないため一時 HTML が完全一致した。画像を含む場合は `img src` の解決方式が type 別に異なる(設計上の差異)。

#### [#413](https://github.com/yzane/vscode-markdown-pdf/pull/413) — ARM Mac 向け README 注記(前提が陳腐化)

> 検証: 注記の前提(「拡張は Puppeteer v2.1.1 = 旧 x86_64 Chromium を使うため ARM Mac では Rosetta 必須」)は **v2.x では誤り**。現行は `puppeteer-core` + [chromium-resolver.ts](../src/chromium-resolver.ts) で、システムブラウザ優先 or プラットフォーム検出した**ネイティブ arm64 の最新 Chrome Stable** を取得するため Rosetta 不要。注記をマージすると誤情報になる。

````markdown
Thanks for the doc contribution. The premise no longer holds in v2.x: the extension no longer bundles an x86_64 Chromium via Puppeteer 2.1.1. As of v2.0 it uses `puppeteer-core` + a Chromium resolver that prefers a system browser and otherwise downloads the latest Chrome Stable for the detected platform (native arm64 on Apple Silicon), so Rosetta isn't required. Adding this note would be misleading now, so closing. (Pointing `markdown-pdf.executablePath` at a native browser is still supported as general behavior.)
````

和訳(確認用): 「ドキュメントへの貢献ありがとうございます。前提が v2.x では成り立ちません。本拡張は Puppeteer 2.1.1 経由で x86_64 Chromium を同梱しなくなりました。v2.0 以降は `puppeteer-core` + Chromium リゾルバを用い、システムブラウザを優先し、無ければ検出したプラットフォーム向けの最新 Chrome Stable(Apple Silicon ではネイティブ arm64)をダウンロードするため、Rosetta は不要です。この注記を加えると現状では誤解を招くため、クローズします。(`markdown-pdf.executablePath` でネイティブブラウザを指す方法は一般機能として引き続きサポートしています。)」

---

## B. 採用候補(9件のPR = 8機能。#427 はマージ、7PRは再実装、#358 はスコープ変更採用 — B-7 参照)

> いずれも**現行コードに機能が存在せず、採用価値がある**もの。[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(B-1)のみ現行 TS 対象で GitHub 上も mergeable のため、**再実装ではなくリターゲット/リベース依頼→マージ**で投稿者のコミットを活かす。残り8PRのうち**7PRは**旧 JS 対象で patch がマージできないため、現行 TS で再実装する。[#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) のみ**スコープ変更採用**(PR の md エクスポート実装そのものは不採用で、根底の要望を `embedImages` で実装 — B-7)。各項目に実装面(触る関数/設定)を付す。再実装組の PR はクローズせず、実装完了時に「実装した」旨を返信してクローズする運用が自然(投稿者への敬意)。**#358 のみ例外**: 「要望どおり実装した」ではなく、「md エクスポートは不採用とし、根底の目的(自己完結1ファイル共有)を `embedImages` で満たした」旨を明示してクローズする(B-7 と spec 20260713-03 の要件)。

### B-1.(高) [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) — `stylesInline`:ユーザー CSS をインライン `<style>` で埋め込み(**マージで採用 — 再実装しない**)

- **状況:** **唯一、現行 TS(`src/extension.ts`/`src/utils.ts`)を対象に書かれており、テストも付属**。GitHub 上も mergeable(base `master`、`MERGEABLE`/`CLEAN`)。`markdown-pdf.stylesInline`(bool, 既定 false)を追加。WSL→Windows ブラウザで `file:///home/...` の `<link>` が解決できない実問題を解消。[#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) を吸収。
- **採用方法:** 投稿者に **develop へのリターゲット+リベース**を依頼し、レビュー後にマージして本人のコミットを活かす(base `master` のままの GitHub マージは GitFlow 違反のため不可)。反応が得られない場合は PR ブランチを手動で feature ブランチへ取り込み develop にマージし、その旨を返信して PR をクローズ。手動取り込みの場合はプロジェクト規則に従い、**`.worktrees/` 配下の隔離 `feature/*` worktree** で作業し、**develop へのマージ直前にユーザーへ確認を提示して明示的な承認を得る**(自動承認モードでも省略しない)。
- **リベース時のドリフト:** develop では `readStyles(uri, htmlBody)` に第2引数が追加されており、**1行の手動リベースが必要**(master 基準の生 patch は develop には当たらない)。
- **判断事項:** 本 PR は `markdown-pdf.styles` のみインライン化し、`markdown.styles`(VS Code 側)は `<link>` のまま。WSL 整合上は許容範囲だが、対象範囲を意図的に決めて doc 注記するのが望ましい。また `makeCss` はファイル内容をそのまま `<style>` 化し **CSS 内の `url(...)` を書き換えない**ため、CSS 内の相対参照フォント/背景画像は基準ディレクトリが CSS ファイルの場所からドキュメント基準に変わって壊れる。制約として doc 注記するか、`url()` の解決(絶対化 or data URI 化)を追加実装するかをレビュー時に決める。
- **テスト:** PR 同梱の `test/unit/utils.test.ts` に加え、以下の必須修正に対応するテストを追加。
- **2026-12-27 再確認:** #427 は GitHub 上で open・未マージ、base は `master`、mergeable、返信なし。現行差分は `makeCss(options.markdownPdfStyles[i])` を直接実行している。設計書 `feature/pr-wave1-b-specs:docs/superpowers/specs/20260713-01-styles-inline-decisions-design.md` に従い、(1) パス解決を通す（http/https/data は link のまま）、(2) CSS 内の `</style` によるタグ脱出を防ぐ（link へのフォールバックと warning）、(3) boolean を厳密に判定する、の3点は採用時の必須修正。対象は `markdown-pdf.styles` のみ、CSS 内の相対 `url(...)` の書き換えは別課題。
- **作業順序の注意:** ローカル `develop` は確認時点でローカルの `origin/develop` 参照より33コミット先行している。投稿者へリターゲット・リベースを依頼する場合は、Wave 1 / Wave 2 の統合と develop の公開側との同期方針を先に確認する。依頼投稿、取り込み、マージはいずれも未実施。
- **2026-12-29 取り込み完了:** `feature/styles-inline-import` で投稿者のコミットを残して取り込み、修正を加えて `develop` へマージ・プッシュした(`974c861`)。base は `master` のまま変えない(コミットがすべて `develop` に入っており、base を `develop` に変えると差分がなくなるため)。クローズはせず返信だけ行う。次のリリースで `master` に入ると、GitHub が自動でマージ済みにする見込み。

````markdown
Thank you for this PR, and for including tests. I merged your commit into `develop`, so `markdown-pdf.stylesInline` will be included in the next release.

I made a few changes on top of it:

- Relative paths and `~` are resolved in the same way as for linked stylesheets.
- Stylesheets given as a URL stay links.
- A stylesheet also stays a link if it cannot be read, is not UTF-8, or contains a closing `style` tag.
- A byte order mark at the start of the file is removed.
- The option is documented in the user guide.

The base branch is still `master`, so this PR stays open for now. GitHub should mark it as merged when the next release reaches `master`.
````

和訳(確認用): 「テスト付きの PR をありがとうございます。コミットを `develop` にマージしたので、`markdown-pdf.stylesInline` は次のリリースに含まれます。追加で次の変更をしました。相対パスと `~` はリンクのときと同じ方法で解決します。URL 指定の CSS はリンクのままです。読み込めない、UTF-8 ではない、`style` の閉じタグを含む CSS もリンクのままです。先頭の BOM は取り除きます。設定の説明をユーザーガイドに追加しました。マージ先が `master` なので、この PR はしばらく open のままです。次のリリースが `master` に入ると、GitHub でマージ済みになるはずです。」

### B-2.(高・小) [#351](https://github.com/yzane/vscode-markdown-pdf/pull/351) — include 対象から URL(http/https/ftp)を除外

- **状況:** バグは**現行も再現**(v2.2.0 でも `INCLUDE_RE` は不変)。[markdown-it-include.ts](../src/markdown-it-include.ts) の `INCLUDE_RE = /:\[.+?\]\(\s*(.+?\..+?)\s*\)/` に **URL 除外の否定先読みが無い**。`:[x](https://host/a.md)` の URL がローカルファイルパスとして解決され、`fs.existsSync` の不在判定により**本文へ `# INCLUDE ERROR: ...` が挿入され警告が表示される**(現行は `throwError: false` で動くため ENOENT 例外にはならず変換は継続する — 2026-08-08 修正: 旧記載の「`fs.readFileSync` され ENOENT 系で失敗」は v2.0.0 以降の挙動としては誤り)。issue #181 と同根。`markdown-pdf.markdown-it-include.enable`(既定 `true`)が有効な場合に発現。
- **補足:** 書き直しで `findCodeRegions` によりコード領域内の URL は保護済み。残るのは**地の文の include ディレクティブ**が URL を掴むケース。
- **実装面:** 正規表現に否定先読みを追加(大文字スキームも考慮): 例 `/:\[.+?\]\(\s*(?!(?:https?|ftp):)(.+?\..+?)\s*\)/i`。`test/` の include スペックには、`https`/`http`/`ftp` の URL 記述が**変更されず(INCLUDE ERROR が挿入されず)素の Markdown としてそのままレンダリングされること**+ローカル `./local.md` が従来どおり展開されることを検証するケースを追加(例外が起きないことの検証ではない — 現行でも例外は起きない)。
- **2026-12-30 実装:** `bugfix/include-url-links` で `INCLUDE_RE` を修正した。上の例および PR の正規表現とは次の 3 点が異なる。
  - 対象を http / https / ftp に限らず、URL スキーム全般(`mailto:` など)にした。スキームの形の判定は `src/embed-images.ts` と同じで、コロンの前が 1 文字のもの(`C:\part.md` など)は Windows のドライブとして従来どおり include する。`<https://...>` のように山括弧で囲んだ URL も対象。コロンの後に空白があるもの(`notes: draft.md`)はファイル名とみなす。
  - 否定先読みを `\s*` の前に置いた。後ろに置くと、`( https://...)` のように空白がある場合に `\s*` が後戻りして URL に一致する。
  - ラベルを最初の `](` で止めた。止めないと、`:[a](https://host/) and [b](part.md)` で URL を飛ばしたあと後ろのリンクまで一致が伸び、間の文章ごと `part.md` の内容に置き換わる。
- **互換性:** Linux / macOS で `notes:2024.md` のように URL スキームの形(英字で始まる 2 文字以上の英数字・`+`・`.`・`-`)+コロンで始まり、コロンの直後に空白がない名前のファイルは include されなくなる(Markdown としても URL になる書き方)。`./notes:2024.md` と書けば include できる。
- **対象外:** コロンの直後にローカルファイルへの通常のリンクを書いた場合(`参照:[図](fig.png)`)は include と区別できないため、これまでどおり include として扱う。回避方法(コロンの後に空白)はガイドの Include の項に書いた。
- **issue [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181):** コメントで報告された URL の誤検出(`USB-IF:[Compliance](https://www.usb.org/compliance)`)はこの修正で解消する。最初の報告(`Ljava\lang\String;`)は元の文書が示されておらず確認できない。URL ではないため include の誤検出は残りうるが、変換全体が失敗する症状は 2.0.0 で解消している。リリース後にクローズしてよい。

返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する):

````markdown
Thank you for this PR and the clear explanation, and sorry for the late reply.

You were right about the cause, and I adopted your approach: a link to a URL right after a colon is no longer treated as an include. The extension has since been rewritten in TypeScript, so I could not merge this PR as it is and made the fix in the current code instead. It also covers other URL schemes, such as `mailto:`.

The fix is included in version 2.3.0, so I am closing this PR.
````

和訳(確認用): 「PR と分かりやすい説明をありがとうございます。返信が遅くなり申し訳ありません。原因はご指摘のとおりで、ご提案の方法を採用しました。コロンの直後に書いた URL へのリンクは、include として扱われなくなります。その後、拡張機能を TypeScript で書き直したため、この PR をそのままマージすることはできず、現在のコードで修正しました。`mailto:` など、ほかの URL スキームも対象にしています。修正はバージョン 2.3.0 に含まれるので、この PR はクローズします。」

### B-3.(中) [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) + [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) — ブラウザのロケール/言語 → **ヘッダー・フッターの日時の形式で対応**

- **2026-12-30 方針変更:** `markdown-pdf.preferredLanguage` は実装しない。もとの要望(issue [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210))は PDF のヘッダー・フッターの日付の形式だけであり、ブラウザの言語を変えるとフォントや数値の書式にも影響するため。代わりに、現地の日付を好きな形式で出せる `%%LOCAL-DATE%%` / `%%LOCAL-DATE:DD/MM/YYYY%%` を追加する。既存の `%%ISO-...%%` に合わせて `%%LOCAL-TIME%%` と `%%LOCAL-DATETIME%%` も追加する。`%%ISO-...%%` と既定のヘッダーは変えない。設計は [20261230-02-local-date-design.md](superpowers/specs/20261230-02-local-date-design.md)。旧設計([20260713-02](superpowers/specs/20260713-02-browser-language-design.md))は不採用。以下の「状況」と「実装面」は方針変更前の記録。
- **状況:** **言語設定は現状なし**。launch は `args:['--lang=' + vscode.env.language, …]` を**ハードコード**([extension.ts](../src/extension.ts) launchOptions)し、`env` も未設定。[#267](https://github.com/yzane/vscode-markdown-pdf/pull/267)(env `LANG` を渡す手法、`--lang` だけだと効かない issue #210)と [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418)(言語設定追加)は**同一機能**。両 PR とも旧 JS 対象 + 細かなバグ(#267 は `process.env` 破壊的変更、#418 は `+` と `||` の優先順位バグ)があり、TS で再実装。
- **実装面:** `markdown-pdf.preferredLanguage`(string, 既定 `""`→`vscode.env.language` フォールバック)を追加。launchOptions の `--lang` 引数と **`env:{...process.env, LANG, LANGUAGE}`(不変コピー)**の両方に反映(`LANGUAGE` の設定は #267 には無い本実装での追加)。**#267 と #418 は1つの機能として一括実装**し、両方を返信クローズ。
- **2026-12-30 実装:** `feature/local-date` で実装した。`%%LOCAL-DATE%%`、`%%LOCAL-TIME%%`、`%%LOCAL-DATETIME%%` を追加し、日付と時刻は `%%LOCAL-DATE:DD/MM/YYYY%%`、`%%LOCAL-TIME:hh:mm%%` のように形式を選べる。
- **Linux での再現(2026-12-30):** Linux 版の Chrome で、`--lang` だけを `ja` や `de` にしても `class="date"` は米国式のままで、`LANG` と `LANGUAGE` も渡すと切り替わった。#267 の返信案はこの結果に基づく。

[#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) の返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する):

````markdown
Thank you for this PR and for tracking down why `--lang` has no effect on Linux. I was able to reproduce it, and the date format did change once I set `LANG` and `LANGUAGE`. Sorry for the late reply.

I decided not to change the browser language, because it also affects other things in the document, such as fonts and number formats. Instead, you can now write the date format directly in `markdown-pdf.headerTemplate` and `markdown-pdf.footerTemplate`:

- `%%LOCAL-DATE:DD.MM.YYYY%%` prints the date in your time zone, such as `30.12.2026`
- `%%LOCAL-TIME:hh:mm%%` prints the time, such as `17:05`

This works the same on every OS and does not depend on the language of VS Code.

It is included in version 2.3.0, so I am closing this PR.
````

和訳(確認用): 「この PR と、Linux で `--lang` が効かない原因の調査をありがとうございます。こちらでも再現し、`LANG` と `LANGUAGE` を設定すると日付の形式が変わることを確認しました。返信が遅くなり申し訳ありません。ブラウザの言語を変えると、フォントや数値の書式など文書のほかの部分にも影響するため、言語は変えないことにしました。代わりに、`markdown-pdf.headerTemplate` と `markdown-pdf.footerTemplate` に日付の形式を直接書けるようにしました。`%%LOCAL-DATE:DD.MM.YYYY%%` は現地の日付を `30.12.2026` のように、`%%LOCAL-TIME:hh:mm%%` は時刻を `17:05` のように出力します。どの OS でも同じように動き、VS Code の言語には左右されません。バージョン 2.3.0 に含まれるので、この PR はクローズします。」

[#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) の返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する):

````markdown
Thank you for this PR, and sorry for the late reply.

The requests I have received about the language were for the date format in the PDF header and footer. Changing the browser language also affects other things in the document, such as fonts and number formats, so I decided not to add a language setting. Instead, you can now write the date format directly in `markdown-pdf.headerTemplate` and `markdown-pdf.footerTemplate`. For example, `%%LOCAL-DATE:D.M.YYYY%%` prints the date in your time zone, such as `30.12.2026`.

It is included in version 2.3.0, so I am closing this PR. If you needed the language setting for something other than the date, please open an issue and tell me what you want to do.
````

和訳(確認用): 「この PR をありがとうございます。返信が遅くなり申し訳ありません。言語についてこれまでに受けた要望は、PDF のヘッダー・フッターの日付の形式に関するものでした。ブラウザの言語を変えると、フォントや数値の書式など文書のほかの部分にも影響するため、言語の設定は追加しないことにしました。代わりに、`markdown-pdf.headerTemplate` と `markdown-pdf.footerTemplate` に日付の形式を直接書けるようにしました。たとえば `%%LOCAL-DATE:D.M.YYYY%%` は、現地の日付を `30.12.2026` のように出力します。バージョン 2.3.0 に含まれるので、この PR はクローズします。日付以外の目的で言語の設定が必要でしたら、issue でやりたいことを教えてください。」

### B-4.(中) [#286](https://github.com/yzane/vscode-markdown-pdf/pull/286) — Chromium 追加起動引数の設定 → **不採用**

- **2026-12-30 方針変更:** 起動引数を自由に渡す設定(`markdown-pdf.chromium.args`)は追加しない。以下の「状況」と「実装面」は方針変更前の記録。
  - **必要な場面がほとんど残っていない:** PR に目的の説明と関連 issue はない。issue 全391件(コメントを含む)を検索したところ、日付の形式([#210](https://github.com/yzane/vscode-markdown-pdf/issues/210)、[#95](https://github.com/yzane/vscode-markdown-pdf/issues/95))は `%%LOCAL-DATE%%` で対応済み。`--proxy-server` を足す回避策は [#189](https://github.com/yzane/vscode-markdown-pdf/issues/189) に2件あるが、1.x の頃のもので、v2 以降に変換時のプロキシの要望は見つからなかった。
  - **保護を外す引数も渡せてしまう:** `--allow-file-access-from-files` や `--disable-web-security` を付けると、文書内のスクリプトがローカルファイルを読めるようになる(Windows の Chrome で確認。既定では読めない)。設定は、信頼済みのワークスペースからも渡せる。
  - **必要になったら用途ごとに対応する:** 変換時のプロキシなど具体的な要望が来たら、その用途の設定を検討する。
- **関連する不具合(別件):** Windows で Edge が `Code: 0` で起動に失敗する [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) は、環境変数 `__COMPAT_LAYER=DetectorsAppHealth` を渡すと Edge 159 で再現した(2026-12-30)。変数を外すと起動する。起動引数の設定ではなく、拡張機能側の修正で対応した([issue-triage-wave2.md の F-1](issue-triage-wave2.md#sec-f))。
- **状況:** ユーザーが起動引数を追加する手段が**現状なし**。`args` 配列([extension.ts](../src/extension.ts))は `--lang`/`--no-sandbox`/`--disable-setuid-sandbox` 固定。
- **実装面:** `markdown-pdf.chromium.args`(**文字列空白分割より string 配列推奨**)を追加し `args` にマージ。境界でバリデーション/サニタイズ。PR の `.split(' ')` 方式は引用符付き引数で壊れるため踏襲しない。

[#286](https://github.com/yzane/vscode-markdown-pdf/pull/286) の返信案(投稿とクローズはユーザーが行う。リリースやプッシュを待たずに投稿できる):

````markdown
Thank you for this PR, and sorry for the late reply.

I decided not to add a setting that passes arbitrary arguments to Chromium. Some arguments turn off browser protections, for example the one that stops scripts in a document from reading local files. I would rather add a specific setting for each need.

I am closing this PR. If there is an argument you still need, please open an issue and tell me which one it is and what you use it for.
````

和訳(確認用): 「この PR をありがとうございます。返信が遅くなり申し訳ありません。Chromium に任意の引数を渡す設定は、追加しないことにしました。引数の中には、文書内のスクリプトがローカルファイルを読むのを防ぐ仕組みなど、ブラウザの保護を無効にするものがあるためです。必要な用途ごとに、専用の設定を追加するほうがよいと考えています。この PR はクローズします。今も必要な引数がありましたら、issue でその引数と用途を教えてください。」

### B-5.(中) [#250](https://github.com/yzane/vscode-markdown-pdf/pull/250) — Footnote(脚注)対応

- **状況:** `markdown-it-footnote` は**依存にも `md.use(...)` チェーンにも存在しない**([extension.ts](../src/extension.ts) は checkbox/emoji/named-headers/container/plantuml/katex/math/include を登録)。真の機能欠落。
- **実装面:** 依存 `markdown-it-footnote` 追加 → `src/types/` に `.d.ts`(既存 `markdown-it-container.d.ts` の踏襲)→ プラグインチェーンに `md.use(markdownItFootnote)`。任意で `markdown-pdf.footnote` 設定 + front-matter 上書き(`emoji`/`breaks` と同パターン)。
- **2026-12-31 実装:** `feature/footnotes`([spec](superpowers/specs/20261231-01-footnotes-design.md) / [plan](superpowers/plans/20261231-01-footnotes.md))。PR と同じ `markdown-it-footnote` を使うが、次の点が異なる。
  - PR のように登録するだけでは、include したファイルと本体が同じ `[^1]` を使うと注が1つ失われる。注の検索と番号付けを拡張側で行い、ラベルをファイルごとに区別した。
  - `^[...]` は有効にしない。GitHub にない書き方で、`10^[3]` のような文が変わるため。
  - 2回目の参照も `[1]` と表示する(プラグインの標準は `[1:1]`)。
  - 設定は追加しない。常に有効。
- **確認:** 実際の VS Code で書き出した PDF に、参照から注、注から参照へのリンクが入り、表示も崩れていない。リポジトリの Markdown 186件を `develop` とこのブランチで HTML に変換して比べ、差が出たのは脚注の fixture 2件だけだった。
- **互換性:** 行頭に `[^ラベル]:` と書いた行は注になり、参照がなければ出力されない。文字のまま出すには `\[^ラベル]:` と書く(ガイドと CHANGELOG に記載)。
- **対象外:** 注を PDF の各ページの下に出すこと。Chromium の印刷機能だけではできない(spec に調査結果を記載)。
- **issue [#229](https://github.com/yzane/vscode-markdown-pdf/issues/229) / [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131):** 脚注の要望はこの実装で満たす。返信はリリース後。#131 の返信案([issue-triage-wave2.md](issue-triage-wave2.md))は、脚注をバックログとした部分を下の文に差し替える。

#250 の返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する):

````markdown
Thank you for this PR, and sorry for the very long wait. Thanks also to everyone who asked for this here.

Footnotes are supported in version 2.3.0, using the `markdown-it-footnote` plugin as you proposed. The extension has since been rewritten in TypeScript, so I could not merge this PR as it is and added the support to the current code instead. It also keeps the footnotes of included files apart, so several files can use `[^1]`.

Write `[^1]` in the text and `[^1]: note` on its own line, as on GitHub. The notes are listed at the end of the document. The inline form `^[note]` is not supported, because it would change text such as `10^[3]`.

I am closing this PR, as the support is now released.
````

和訳(確認用): 「PR をありがとうございます。長い間お待たせして申し訳ありません。ここで要望を寄せてくださった皆さんにも感謝します。バージョン 2.3.0 で脚注に対応しました。ご提案のとおり `markdown-it-footnote` プラグインを使っています。その後、拡張機能を TypeScript で書き直したため、この PR をそのままマージすることはできず、現在のコードに対応を加えました。include したファイルの脚注も区別するので、複数のファイルで `[^1]` を使えます。GitHub と同じように、本文に `[^1]`、単独の行に `[^1]: note` と書きます。注は文書の末尾に一覧で出力されます。インライン形式の `^[note]` には対応していません。`10^[3]` のような文が変わってしまうためです。対応版をリリースしたので、この PR はクローズします。」

#131 の返信案のうち、脚注の部分(リリース後):

````markdown
Footnotes (`[^1]`) are supported as of version 2.3.0. See [Footnotes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/features.md#footnotes).
````

和訳(確認用): 「脚注(`[^1]`)はバージョン 2.3.0 で対応しました。[Footnotes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/ja/features.md#footnotes) を参照してください。」(#229 にも同じ文で返信し、クローズしてよい。※2026-12-31: #131 には、front matter の設定と合わせた [issue-triage-wave2.md](issue-triage-wave2.md) の返信案を使う)

### B-6.(中・安価) [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) — front-matter からの per-document ヘッダ/フッタ

- **状況:** `headerTemplate`/`footerTemplate` は**設定からのみ**読込([extension.ts](../src/extension.ts) で `getConfiguration`)。front-matter 上書きは `breaks`/`emoji`/`plantuml*`/`math.*` で既に確立済のパターンなのに、この2キーだけ未対応。**インフラ流用で最安**。
- **実装面:** `convertMarkdownToHtml` で解析済の `matterParts` を `exportPdf` の pdfConfig 構築まで渡し、`getFrontMatterString(matterParts.data, 'headerTemplate') ?? <setting>` で解決(ヘルパー `getFrontMatterString` は既存)。
- **2026-12-30 方針変更:** ヘッダー・フッターだけを先に対応することはしない。セキュリティなどの理由で向かないものを除き、設定全般を front matter から指定できるようにするときに、まとめて対応する。PR はそれまで open のまま。空文字列でヘッダーが消えない不具合([#405](https://github.com/yzane/vscode-markdown-pdf/issues/405))は、front matter とは別に `bugfix/empty-header-footer` で修正した。
- **調査結果(2026-12-30、設計時の参考):**
  - **PR の実装:** 値が空文字列だと無視するため、「この文書だけヘッダーなし」ができない。front matter を独自の正規表現で読み直しており、編集中の内容ではなくディスク上のファイルを読む。いずれも現行の `parseFrontMatter` を使えば解消する。
  - **関連する要望:** 文書ごとの設定は [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173)。「レイアウトは共通で、題名や版だけを変えたい」という要望([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367) [#193](https://github.com/yzane/vscode-markdown-pdf/issues/193) [#396](https://github.com/yzane/vscode-markdown-pdf/issues/396))には、テンプレートの上書きよりも、front matter の値を `%%title%%` のように埋め込む方法が合う。
  - **キーの名前:** `format` や `width` のような一般的な名前は、ほかのツールも front matter で使う。そのまま読むと、既存の文書の出力が変わるおそれがある。`headerTemplate` / `footerTemplate` / `displayHeaderFooter` は重なりにくい。Markdown Extended は `puppeteer:` の下に、md-to-pdf は `pdf_options:` の下にまとめている。
  - **テンプレートの安全性(Chrome 159 で確認):** `<script>` と `onerror` / `onload` は実行されない。HTTP の画像・背景画像・iframe は通信せず、`file:` の iframe も表示されない。外部の CSS(`<link>` と `@import`)を書くと PDF の生成自体が失敗する。`javascript:` のリンクは PDF に残る。本文用のサニタイズはテンプレートに適用されない。
  - **YAML の書き方:** `headerTemplate: <div style="font-size: 9px">` のように引用符なしの1行で書くと、`: ` が原因で YAML エラーになり、変換全体が失敗する。`>-` を使えば書ける。
- **2026-12-31 実装:** `feature/front-matter-settings`([spec](superpowers/specs/20261231-02-front-matter-settings-design.md) / [plan](superpowers/plans/20261231-02-front-matter-settings.md))。46 個の設定のうち、30 個は front matter で変えられ、4 個は条件付きで使える。PR との違いは次のとおり。
  - キーは `markdown-pdf:` の下に書く。ほかのツールのキーと重ならず、書き間違いを知らせられる。
  - `headerTemplate: ""` で、その文書だけヘッダーを消せる。
  - テンプレートの HTML は、本文と同じようにサニタイズする。
  - 編集中の内容を読む。
- **対象外:** front matter の値をテンプレートに差し込むこと([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367))。
- **関連する issue:** [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) の返信案は [issue-triage-wave2.md](issue-triage-wave2.md) にある。

[#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) の返信案(投稿とクローズはユーザーが行う。2.3.0 のリリース後に投稿する。ガイドへのリンクも `master` への反映後に有効になる):

````markdown
Thank you for this PR, and sorry for the very long wait.

Your proposal is included in version 2.3.0 as part of a wider feature: most settings can now be written in the front matter, not only the header and the footer. The extension has since been rewritten in TypeScript, so I added this to the current code instead of merging this PR.

Your example is now written like this:

```yaml
---
markdown-pdf:
  headerTemplate: >-
    <div style="font-size: 9px; margin-left: 1cm;">东山项目可行性分析报告</div> <div style="font-size: 9px; margin-left: auto; margin-right: 1cm; "><img src="data:image/png;base64,II=" alt="" width=20/></div>
  footerTemplate: >-
    <div style="font-size: 9px; margin: 0 auto;"> 20240711 </div>
---
```

This differs from your PR in three ways:

- The keys go under `markdown-pdf:`, so that they do not clash with keys that other tools read.
- An empty string hides the header or the footer for that document, for example `headerTemplate: ""`.
- The HTML is sanitized in the same way as HTML in the document. For example, `<script>` is removed. The HTML in your example stays as it is.

For details, see [Change the header or footer for one document](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/headers-footers.md#header-footer-per-document).

I am closing this PR because the wider feature covers it.
````

和訳(確認用): 「PR をありがとうございます。長い間お待たせして申し訳ありません。ご提案の内容は、より広い機能の一部として、バージョン 2.3.0 に入りました。ヘッダーとフッターだけでなく、ほとんどの設定を front matter に書けるようになりました。その後、拡張機能を TypeScript で書き直したため、この PR をマージするのではなく、現在のコードに追加しました。いただいた例は、次のように書きます。(YAML の例)PR とは次の3点が異なります。(1) キーは `markdown-pdf:` の下に書きます。ほかのツールが読むキーと重ならないようにするためです。(2) `headerTemplate: ""` のように空文字列を書くと、その文書のヘッダーやフッターが消えます。(3) HTML は、文書の中の HTML と同じようにサニタイズされます。たとえば、`<script>` は取り除かれます。いただいた例の HTML は、そのまま残ります。詳しくは「Change the header or footer for one document」を参照してください。より広い機能に含まれたため、この PR はクローズします。」

### B-7.(中・任意・**スコープ変更採用**) [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) — 画像を base64 data URI で埋め込み(自己完結出力。PR の md エクスポート自体は不採用)

- **PR の実スコープ(注意):** [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) が実際に追加するのは、**Markdown ファイル自体を画像 base64 埋め込みでエクスポートする新コマンド**(`extension.markdown-pdf.mdEx`、保存ダイアログのフィルタも `.md`)。PR 本文も "one markdown, one file" と **md 共有**が目的。本項の採用は「自己完結した1ファイルで共有したい」という根底の目的を **HTML 出力への画像インライン化という形で満たす再解釈**であり、md エクスポート自体はスコープ外とする。クローズ返信ではこの読み替え(md 出力ではなく自己完結 HTML で応える)を明示すること。なお PR 実装は MIME を `image/png` 固定にするバグもあり、patch 流用は不可。
- **状況:** 画像の base64 埋め込みは**なし**。画像は pdf/png/jpeg で `file://`、html で復号した相対パスに解決([utils.ts](../src/utils.ts) `transformImageHref`→`convertImgPath`)。base64 インライン化は KaTeX フォントと絵文字のみで、**ドキュメント画像は対象外** = HTML がポータブルでない(「1ファイルで共有」要望は未対応)。
- **実装面:** 新設定(例 `markdown-pdf.embedImages` または `imageMode`)+ `transformImageHref` にローカル画像を読み `data:<mime>;base64,...` 化する変換。`buildKatexStyleTag` の read+encode イディオム + MIME マップを流用。リモート URL はスキップ、パストラバーサル防御。**PDF を肥大化させ、Chromium はローカル画像を直接読めるため、必ず opt-in**。
- **対象は2経路(要設計):** `transformImageHref` は Markdown の image トークンにしか適用されない。**raw HTML の `<img src="...">` も対象にする**必要があり、現行は html 出力時に `transformHtmlBlock` 自体が注入されない([extension.ts](../src/extension.ts) の `type !== 'html'` 分岐)ため、embedImages 有効時は html 出力でも html_block/inline の書き換えパスを通す設計にする。片経路だけだと生 `<img>` が相対参照のまま残り「自己完結した1ファイル」にならない。
- **2026-12-29 実装:** `feature/embed-images` で `markdown-pdf.embedImages` を実装した(spec/plan は 20260713-03 の改訂 7)。主な根拠は、HTML への埋め込みをそのまま要望している [#236](https://github.com/yzane/vscode-markdown-pdf/issues/236) に改めた。上の「パストラバーサル防御」はワークスペース外を拒否する形をやめ、別の共有フォルダの除外と画像の拡張子の確認に変えた(PDF 出力がワークスペース外の画像を制限していないため)。

返信案(投稿とクローズは、文面の承認を得てから行う):

````markdown
Thank you for this PR, and sorry for the late reply.

I decided not to add an export to Markdown with embedded images, so I am closing this PR. The extension converts Markdown to other formats, and I would like to keep it to that.
````

和訳(確認用): 「PR をありがとうございます。返信が遅くなり申し訳ありません。画像を埋め込んだ Markdown の書き出しは追加しないことにしたので、この PR はクローズします。この拡張機能は Markdown を他の形式に変換するものなので、その範囲にとどめたいと考えています。」

### B-8.(中・要改修) [#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) — 出力フォーマット別のコードハイライトスタイル → **不採用(ガイドで案内)**

- **2026-12-31 方針変更:** 出力形式ごとに指定する設定(`markdown-pdf.highlightStyleByFormat`)は追加しない。既存の `markdown-pdf.styles` で実現できるため、書き方をガイドに載せた(`feature/code-colors-guide`、[styling.md](../guide/ja/styling.md#code-colors-by-format))。以下の「状況」と「実装面」は方針変更前の記録。
  - **既存の設定で足りる:** スタイルシートに `@import url(...) screen;` と書くと、HTML / PNG / JPEG と PDF で配色が分かれる。VS Code からの書き出し(develop、Windows)で、HTML / PNG / JPEG が monokai、PDF が既定の明るい配色になることを確認した。`@media screen` で囲んで手元に置く書き方も確認済み。
  - **要望が少ない:** [#398](https://github.com/yzane/vscode-markdown-pdf/issues/398) と [#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) の1件ずつで、どちらもコメントやリアクションはない。用途は「PDF はライト、HTML はダーク」で、上の書き方で足りる。
  - **できないこと:** HTML と PNG / JPEG を別々の配色にはできない。要望が来たら、[20260713-04 の設計書](superpowers/specs/20260713-04-per-format-highlight-style-design.md)をもとに検討する。
  - **PR のコード:** `extension.js` が develop にないため競合する。また、出力形式を元の `.md` の拡張子で判定しており、コードを読む限り常に `default` の値になる。
- **状況:** `highlightStyle` は**単一文字列のみ**([extension.ts](../src/extension.ts) で string 読込、`package.json` の型も `["string","null"]`)。フォーマット別(pdf=ライト/html=ダーク 等)は真に未実装。妥当な需要(印刷用 PDF はライト、画面用 HTML はダーク)。
- **実装面:** PR の旧 JS は `path.extname(uri.fsPath)` で形式判定するが、現行 `readStyles(uri, htmlBody)` は**ソース `.md` の uri** を受け取り、出力 `type` は `makeHtml`→`readStyles` に渡っていない(`type` は呼び出し側のループ内には在る)。**`type` を `makeHtml`→`readStyles`→`buildStyleTags` に通す**改修 + `package.json` のスキーマ改修。スキーマは要注意: 現行 `highlightStyle` には CSS ファイル名の **`enum` が現存**するため、`type` に `object` を足すだけでは object 値が enum 違反になり設定として拒否される([#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) の patch も同じ欠陥を持つ)。**`anyOf` で「従来の string+enum 枝」と「`pdf`/`html`/`png`/`jpeg`/`default` プロパティを持つ object 枝」に分離**する。既存フォールバック(`onMissingHighlightStyle`/レガシー別名)を各フォーマット解決値にも適用。

[#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) の返信案(投稿とクローズはユーザーが行う。リリースやプッシュを待たずに投稿できる):

````markdown
Thank you for this PR, and sorry for the late reply.

I decided not to add a setting for this, because the existing `markdown-pdf.styles` setting can already do it. Leave `markdown-pdf.highlightStyle` at its default, and add this line at the top of a CSS file listed in `markdown-pdf.styles`:

```css
@import url("https://cdn.jsdelivr.net/npm/highlight.js@11/styles/monokai.min.css") screen;
```

HTML, PNG and JPEG then use the dark style, and PDF keeps the default light one. HTML, PNG and JPEG always get the same colors.

I am adding this to the user guide, and closing this PR.
````

和訳(確認用): 「この PR をありがとうございます。返信が遅くなり申し訳ありません。既存の `markdown-pdf.styles` 設定で実現できるため、このための設定は追加しないことにしました。`markdown-pdf.highlightStyle` は既定値のままにし、`markdown-pdf.styles` に指定した CSS ファイルの先頭に次の行を追加してください。(CSS)こうすると、HTML、PNG、JPEG は暗い配色になり、PDF は既定の明るい配色のままです。HTML、PNG、JPEG は常に同じ配色になります。この書き方はユーザーガイドに追加します。この PR はクローズします。」

[#398](https://github.com/yzane/vscode-markdown-pdf/issues/398) の返信案(投稿とクローズはユーザーが行う。こちらもリリースを待たずに投稿できる):

````markdown
Sorry for the late reply. You can do this with the existing `markdown-pdf.styles` setting.

Leave `markdown-pdf.highlightStyle` at its default, and add this line at the top of a CSS file listed in `markdown-pdf.styles`:

```css
@import url("https://cdn.jsdelivr.net/npm/highlight.js@11/styles/monokai.min.css") screen;
```

HTML, PNG and JPEG then use the dark style, and PDF keeps the default light one. To use another style, replace `monokai` with a name from the [list of styles](https://github.com/highlightjs/highlight.js/tree/11.11.1/src/styles).

I am adding this to the user guide, and closing this issue.
````

和訳(確認用): 「返信が遅くなり申し訳ありません。これは既存の `markdown-pdf.styles` 設定で実現できます。`markdown-pdf.highlightStyle` は既定値のままにし、`markdown-pdf.styles` に指定した CSS ファイルの先頭に次の行を追加してください。(CSS)こうすると、HTML、PNG、JPEG は暗い配色になり、PDF は既定の明るい配色のままです。別のスタイルを使うには、`monokai` をスタイルの一覧にある名前に置き換えてください。この書き方はユーザーガイドに追加します。この issue はクローズします。」

---

## C. バックログ・保留(2件)

#### [#110](https://github.com/yzane/vscode-markdown-pdf/pull/110) — `outputDirectory` でソースのサブフォルダ構造を保持

- **状況:** 機能は**真に欠落**。`resolveOutputDir`([utils.ts](../src/utils.ts))は常に `path.basename(filename)` のみ付与しフラット化。`outputDirectoryRelativePathFile` は**基点(ワークスペース root か md ファイルのディレクトリか)を切り替えるだけ**で、サブフォルダは複製しない。
- **判断:** 要望は妥当だが、旧 JS の実装は粗い(削除済 `vscode.workspace.rootPath` 依存、マルチルート非対応)。既定のフラット化挙動を変えないよう**新規 opt-in フラグでのクリーン再実装が前提**。優先度は B 群より低く保留。実装するなら `resolveOutputDir` に `path.relative(workspaceFsPath, path.dirname(resourceFsPath))` を差し込む(呼び出し側 `getOutputDir` が既に `mkdir` で親ディレクトリ自動生成)。

#### [#215](https://github.com/yzane/vscode-markdown-pdf/pull/215) — スタンドアロン CLI

- **状況:** CLI は存在せず、変換パイプライン全体が VS Code API(`vscode.workspace`/`window`/`Uri`)に密結合([extension.ts](../src/extension.ts) 全域)。PR 自身が "proof of concept" と明記。`package.json` に `bin` なし。
- **判断:** VS Code 拡張としては**スコープ外**。CLI 化は設定/レンダリングコアを `vscode` API から切り離す大規模アーキ作業で、書き直しもその方向に factoring していない。ヘッドレス変換という製品方向に舵を切る場合のみバックログ保持。

---

## 付録: 各 PR の依頼内容(日本語要約)と最終判定

> 出典: 各 PR 本文 + 差分の検証結果。判定: **CLOSE**=クローズ([#319](https://github.com/yzane/vscode-markdown-pdf/pull/319)/[#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) のみ [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) マージ後の条件付き) / **ADOPT**=採用(既存 PR のマージ、現行 TS での再実装、または根底の要望を別スコープで実装する**スコープ変更採用** — [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) のみ) / **BACKLOG**=保留。

### A. クローズ(25件)

| # | 依頼内容 | 判定理由(クラスタ) |
|---|---|---|
| [#36](https://github.com/yzane/vscode-markdown-pdf/pull/36) | MathJax 対応(要ネット接続) | 数式:2.1.0 KaTeX で実装済 |
| [#198](https://github.com/yzane/vscode-markdown-pdf/pull/198) | markdown-it-mathjax3 でオフライン数式 | 数式:同上(KaTeX を採用) |
| [#314](https://github.com/yzane/vscode-markdown-pdf/pull/314) | template に MathJax CDN 注入 | 数式:CDN 消滅・実装済 |
| [#340](https://github.com/yzane/vscode-markdown-pdf/pull/340) | template に MathJax CDN 注入 | 数式:同上 |
| [#386](https://github.com/yzane/vscode-markdown-pdf/pull/386) | `@vscode/markdown-it-katex` 採用 + esbuild | 数式:出荷設計の先行提案・実装済 |
| [#400](https://github.com/yzane/vscode-markdown-pdf/pull/400) | MathJax(jsdelivr CDN) | 数式:実装済 |
| [#432](https://github.com/yzane/vscode-markdown-pdf/pull/432) | markdown-it-texmath + KaTeX フォント同梱 | 数式:現行 TS 対象の先行実装。2.1.0 が包含・衝突(**専用返信を使用**) |
| [#228](https://github.com/yzane/vscode-markdown-pdf/pull/228) | highlight.js 9→10 | dependabot:旧依存ツリー消滅(現行11) |
| [#246](https://github.com/yzane/vscode-markdown-pdf/pull/246) | y18n 4.0.0→4.0.1 | dependabot:同上 |
| [#251](https://github.com/yzane/vscode-markdown-pdf/pull/251) | underscore 1.9.2→1.13.1 | dependabot:同上 |
| [#252](https://github.com/yzane/vscode-markdown-pdf/pull/252) | lodash 4.17.15→4.17.21 | dependabot:同上 |
| [#254](https://github.com/yzane/vscode-markdown-pdf/pull/254) | ws 6.2.1→6.2.2 | dependabot:同上 |
| [#255](https://github.com/yzane/vscode-markdown-pdf/pull/255) | glob-parent 5.1.0→5.1.2 | dependabot:同上 |
| [#275](https://github.com/yzane/vscode-markdown-pdf/pull/275) | markdown-it 10→12 | dependabot:現行14 |
| [#280](https://github.com/yzane/vscode-markdown-pdf/pull/280) | ajv 6.12.0→6.12.6 | dependabot:同上 |
| [#285](https://github.com/yzane/vscode-markdown-pdf/pull/285) | ansi-regex 3.0.0→3.0.1 | dependabot:同上 |
| [#298](https://github.com/yzane/vscode-markdown-pdf/pull/298) | d3-color/d3 バンプ | dependabot:同上 |
| [#305](https://github.com/yzane/vscode-markdown-pdf/pull/305) | qs 6.5.2→6.5.3 | dependabot:同上 |
| [#308](https://github.com/yzane/vscode-markdown-pdf/pull/308) | flat/mocha バンプ | dependabot:同上 |
| [#294](https://github.com/yzane/vscode-markdown-pdf/pull/294) | PlantUML 既定マーカー変更 | ```plantuml フェンスで上位互換解決(2.1.0) |
| [#319](https://github.com/yzane/vscode-markdown-pdf/pull/319) | CSS を `<style>` 埋め込み | [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) で採用=置き換え(クローズは #427 マージ後) |
| [#371](https://github.com/yzane/vscode-markdown-pdf/pull/371) | stylesRelativePathFile 改善 | 保留(2026-12-29 訂正)。目的は [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) では一部のみ達成。相対リンク化を別途検討 |
| [#365](https://github.com/yzane/vscode-markdown-pdf/pull/365) | Mermaid 修正(puppeteer バンプ) | Chromium 80 固定は resolver で解消。#342 再現ケースは v2.1.0 ベース開発ビルドで再現せず(2026-07-13)→ #342/#204 はソフトクローズへ |
| [#399](https://github.com/yzane/vscode-markdown-pdf/pull/399) | Export PDF≠HTML 修正(#384) | cheerio 撤去で書き直し時に解消(2026-07-13 実出力の目視で確認済み) |
| [#413](https://github.com/yzane/vscode-markdown-pdf/pull/413) | ARM Mac の Rosetta 注記 | 前提(puppeteer 2.1.1 x86)が陳腐化 |

### B. 採用候補(9件。#427 はマージ、7PRは再実装、#358 はスコープ変更採用)

| # | 依頼内容 | 採用理由・実装面 |
|---|---|---|
| [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) | `stylesInline` で CSS をインライン化 | 機能欠落。TS+テスト付・GitHub 上 mergeable。develop へのリターゲット依頼→マージで採用(B-1) |
| [#351](https://github.com/yzane/vscode-markdown-pdf/pull/351) | include 対象から URL 除外 | バグ現行も再現。正規表現1行+テスト(B-2) |
| [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) | ブラウザ言語を env で渡す(#210) | 日時の形式 `%%LOCAL-DATE%%` などで対応(B-3) |
| [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) | 言語設定の追加 | 同上(言語の設定は追加しない) |
| [#286](https://github.com/yzane/vscode-markdown-pdf/pull/286) | Chromium 追加引数の設定 | 不採用(2026-12-30 変更)。起動引数を自由に渡す設定は追加しない(B-4) |
| [#250](https://github.com/yzane/vscode-markdown-pdf/pull/250) | Footnote 対応 | プラグイン未登録。markdown-it-footnote 追加(B-5) |
| [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) | front-matter からヘッダ/フッタ | 実装済み(2026-12-31)。front matter で使える設定全般とまとめて対応(B-6) |
| [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) | Markdown を画像 base64 埋め込みでエクスポート(新コマンド) | **スコープ変更採用**: md エクスポート自体は不採用。目的(自己完結1ファイル共有)を HTML 画像埋め込み(`embedImages`)として opt-in 実装(B-7) |
| [#409](https://github.com/yzane/vscode-markdown-pdf/pull/409) | フォーマット別ハイライト | 不採用(2026-12-31 変更)。既存の `markdown-pdf.styles` での書き方をガイドに追加(B-8) |

### C. バックログ・保留(2件)

| # | 依頼内容 | 保留理由 |
|---|---|---|
| [#110](https://github.com/yzane/vscode-markdown-pdf/pull/110) | 出力にサブフォルダ構造を保持 | 機能欠落だが要クリーン再実装・優先度低 |
| [#215](https://github.com/yzane/vscode-markdown-pdf/pull/215) | スタンドアロン CLI | VS Code 拡張としてスコープ外 |

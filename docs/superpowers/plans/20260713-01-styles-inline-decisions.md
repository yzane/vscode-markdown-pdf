# PR #427 stylesInline 採用作業 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 改訂 (2026-07-13): Codex レビューを反映。spec に追加された「必須の追加修正」(欠陥 1〜3)を依頼・レビュー・手動取り込みの各経路に組み込み、PR head の検証を隔離 worktree で行う手順と、追加テストの RED→GREEN ステップを明記。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)を反映。追加テストの層分け(5 系統すべて `buildStyleTags()` の utils 層テストで完結。`=== true` 判定は spec 改訂 2 により utils 層に配置)と、c8 による実測カバレッジ確認(branch/line 80% 以上)を検証手順に追加。
>
> 改訂 3 (2026-07-13): Codex レビュー(3巡目)を反映。カバレッジ確認を「`src/utils.ts` 全体の 80%」から「c8 の uncovered 一覧で変更行・変更分岐を個別確認」へ変更(巨大な utils.ts の集計では新規分岐が既存コードに希釈されるため)。
>
> 改訂 4 (2026-07-13): Codex レビュー(4巡目)を反映。改訂 3 で誤って落とした 80% 閾値(`--check-coverage`)を復活し、変更 branch の位置確認のため `--reporter=html` を追加(閾値と変更行確認の両方を要求)。

**Goal:** [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(`markdown-pdf.stylesInline`)を、[spec 20260713-01](../specs/20260713-01-styles-inline-decisions-design.md) の 2 決定(url() は doc 注記のみ / 対象は `markdown-pdf.styles` のみ)と**必須追加修正 3 点**(パス解決欠落 / `</style>` 脱出 / boolean 境界検証)を条件に develop へ取り込む。

**Architecture:** PR の設計方針(`buildStyleTags()` オプション + `makeCss()`)は維持。追加修正は spec の「採用時に必須の追加修正」節の要件に従う: インライン枝は `resolveHrefFn` の解決結果を基点に読み、http/https/data は `<link>` へフォールバック、`</style` 検出時も `<link>` へフォールバック + warning、有効判定は `buildStyleTags()` 内の `options.stylesInline === true`(utils 層に置くことで VS Code モックなしに unit test 可能)。

**Tech Stack:** GitFlow(`develop` 統合、`.worktrees/` 隔離 worktree)、`gh` CLI、`node:test` + `tsx --test`。

---

## 対象ブランチ

- 主経路(投稿者リベース): PR ブランチのまま。develop へのリターゲット後に GitHub 上でレビュー・マージ。**PR head のローカル検証も `.worktrees/` 配下の一時 worktree(例 `.worktrees/review-pr-427`)で行い、メインツリーで checkout しない。** worktree 作成後は root `node_modules` へのジャンクション必須。
- 従経路(手動取り込み): `feature/styles-inline-import`(`develop` から分岐、`.worktrees/feature-styles-inline-import`。ジャンクション必須)。

この plan は spec の決定文書に基づく。**GitHub への投稿(リターゲット依頼コメント、マージ、クローズ返信)はすべて実施前にユーザー確認を得る。develop へのマージ確認も必須(自動承認モードでも省略しない)。**

## Task 1: 投稿者へのリターゲット+リベース+追加修正の依頼

- [ ] **Step 1:** #427 の現況(mergeable 状態、base ブランチ)を `gh pr view 427` で再確認する。
- [ ] **Step 2:** 依頼コメント文案を作成する。内容: develop への base 変更依頼、`readStyles(uri, htmlBody)` 第 2 引数ドリフトへの追随、**spec の必須追加修正 3 点**(欠陥 1: インライン枝を `resolveHrefFn` 解決結果基点にし http/https/data は `<link>` フォールバック、欠陥 2: `</style` 検出時の `<link>` フォールバック + warning、欠陥 3: `=== true` 読み取り)と**追加テスト要件 5 系統**、および 2 決定(url() 制約は doc 注記、`markdown.styles` は対象外)の共有。
- [ ] **Step 3:** ユーザー確認を得てから投稿する(コードブロックで生 Markdown を提示するプロジェクト運用に従う)。
- [ ] **Step 4:** 応答待ちの間は本 plan を中断する。応答があれば Task 2 へ、一定期間(目安 2〜4 週間、ユーザー判断)反応がなければ Task 3 へ。

## Task 2: (主経路)リベース版のレビューとマージ

- [ ] **Step 1:** リベース後の PR diff をレビューする。確認観点: `stylesInline` 既定 `false`、対象が `markdown-pdf.styles` のみ、第 2 引数ドリフト解消、**必須追加修正 3 点の充足**、**追加テスト要件 5 系統**(相対パスの文書基準/ワークスペース基準、`~` 展開、https の `<link>` フォールバック、`</style>` フォールバック + warning、非 boolean 無効)の存在。不足があれば差分レビューコメントで追修正を依頼する(投稿前にユーザー確認)。
- [ ] **Step 2:** PR head を `.worktrees/review-pr-427` の一時 worktree に fetch/checkout し(ジャンクション設置)、`npm run test:unit` / `npm run check` / `npm run build` を実行する。**カバレッジ実測**: `npx c8 --include='src/utils.ts' --check-coverage --branches 80 --lines 80 --reporter=text --reporter=html npm run test:unit` を実行し(c8 未導入なら devDependency 追加。wave 内で共有)、(1) **80% 閾値**(プロジェクト規則)を満たすこと、(2) HTML レポート(text の既定出力は未実行 branch の位置を示さないため)で **`buildStyleTags()` のインライン分岐(欠陥 1〜3 の修正行)が uncovered に残っていない**ことの両方を確認する。未達なら追修正を依頼する。
- [ ] **Step 3:** 手動確認: `stylesInline: true` で HTML export → ローカル CSS が `<style>`、https エントリが `<link>` になる。相対 `url(...)` 入り CSS で参照が壊れる(既知の制約どおり)。可能なら WSL → Windows ブラウザで動機ケースを確認。
- [ ] **Step 4:** ユーザーへマージ確認を提示し、承認後に GitHub 上でマージする(develop base)。マージ後、ローカル develop を fast-forward し、develop 上で `npm run test:unit` / `npm run check` / `npm run build` を再実行する。
- [ ] **Step 5:** 一時 worktree を削除する。

## Task 3: (従経路)手動取り込み

- [ ] **Step 1:** `git worktree add .worktrees/feature-styles-inline-import -b feature/styles-inline-import develop` で隔離 worktree を作成し、`node_modules` ジャンクションを張る。
- [ ] **Step 2:** PR ブランチを fetch し、feature ブランチへ cherry-pick またはパッチ適用する。コンフリクト・ドリフト(`readStyles` 第 2 引数)は手動解決する。
- [ ] **Step 3(RED):** spec の追加テスト要件 5 系統の失敗するテストを `test/unit/utils.test.ts` に追加する。**5 系統すべて `buildStyleTags()` の utils 層テストで完結させる**(spec の「テストの層分け」参照): パス解決の意味論(文書基準 `stylesRelativePathFile: true` / ワークスペース基準 同 `false` / `~/` 展開)は `resolveHrefFn` に `resolveHref()` ラッパーを注入して固定、`https://` エントリの `<link>` 出力(消失しない)、CSS 本文 `</style>` の `<link>` フォールバック + warning、非 boolean の `stylesInline`(例 `"false"`)で `<link>` 出力(`=== true` 判定が utils 層にあるため VS Code モック不要)。
- [ ] **Step 4(GREEN):** 欠陥 1〜3 を spec の修正要件どおり実装する(インライン枝の `resolveHrefFn` 経由読み込み + http/https/data の `<link>` フォールバック、`</style` 検出フォールバック、`=== true` 読み取り)。
- [ ] **Step 5:** `npm run test:unit` / `npm run check` / `npm run build` + **カバレッジ実測**(Task 2 Step 2 と同じコマンド: 80% 閾値 + HTML レポートで `buildStyleTags()` の変更行・変更分岐が uncovered に残っていないことを個別確認。未達なら不足分岐のテストを追加)+ Task 2 Step 3 と同じ手動確認。
- [ ] **Step 6:** ユーザーへ develop マージ確認を提示し、**承認後に develop へマージを実行し、develop 上で全検証を再実行する**。
- [ ] **Step 7:** #427 へ「手動で取り込み、レビューで見つかった問題も修正した」旨の返信文案を作成し、ユーザー確認を得て投稿・クローズする(投稿者クレジットを明記)。

## Task 4: リリース時ドキュメント要件の記録

- [ ] **Step 1:** 次期リリース作業で README / README.ja / CHANGELOG に反映すべき内容(spec のドキュメント要件: url() 制約と回避策、対象範囲が `markdown-pdf.styles` のみ、http/https の扱い)をリリース準備 spec/plan に引き継ぐ。

## 受け入れ条件(spec より)

- 2 決定と必須追加修正 3 点を条件に #427 が develop へ取り込まれている。
- PR 同梱 unit test + 追加テスト要件 5 系統(すべて `buildStyleTags()` の utils 層テスト)が通り、c8 実測で 80% 閾値を満たし、かつ HTML レポート上で変更行・変更分岐が uncovered に残っていない。
- README 注記要件が次期リリース作業へ引き継がれている。

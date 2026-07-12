# PR #427 stylesInline 採用作業 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)(`markdown-pdf.stylesInline`)を、[spec 20260713-01](../specs/20260713-01-styles-inline-decisions-design.md) の 2 決定(url() は doc 注記のみ / 対象は `markdown-pdf.styles` のみ)を前提に develop へ取り込む。

**Architecture:** 新規設計はしない。PR のコミットを活かすリターゲット+リベース経路を主、手動取り込みを従とする。コード上の唯一の適合作業は `readStyles(uri, htmlBody)` 第 2 引数ドリフトへの 1 行リベース。

**Tech Stack:** GitFlow(`develop` 統合、`.worktrees/` 隔離 worktree)、`gh` CLI、既存 unit test(PR 同梱 `test/unit/utils.test.ts`)。

---

## 対象ブランチ

- 主経路(投稿者リベース): PR ブランチのまま。develop へのリターゲット後に GitHub 上でレビュー・マージ。
- 従経路(手動取り込み): `feature/styles-inline-import`(`develop` から分岐、`.worktrees/feature-styles-inline-import`。作成後に root `node_modules` へのジャンクション必須)。

この plan は spec の決定文書に基づく。**GitHub への投稿(リターゲット依頼コメント、マージ、クローズ返信)はすべて実施前にユーザー確認を得る。develop へのマージ確認も必須(自動承認モードでも省略しない)。**

## Task 1: 投稿者へのリターゲット+リベース依頼

- [ ] **Step 1:** #427 の現況(mergeable 状態、base ブランチ)を `gh pr view 427` で再確認する。
- [ ] **Step 2:** 依頼コメント文案を作成する。内容: develop への base 変更依頼、`readStyles(uri, htmlBody)` 第 2 引数ドリフトの説明(PR 側の `readStyles` 呼び出し/定義に `htmlBody` を通す 1 行)、spec の 2 決定(url() 制約は doc 注記、`markdown.styles` は対象外)を採用条件として共有。
- [ ] **Step 3:** ユーザー確認を得てから投稿する(コードブロックで生 Markdown を提示するプロジェクト運用に従う)。
- [ ] **Step 4:** 応答待ちの間は本 plan を中断する。応答があれば Task 2 へ、一定期間(目安 2〜4 週間、ユーザー判断)反応がなければ Task 3 へ。

## Task 2: (主経路)リベース版のレビューとマージ

- [ ] **Step 1:** リベース後の PR diff をレビューする。確認観点: `stylesInline` 既定 `false`、`readStyles()` の分岐が `markdown-pdf.styles` のみ対象、`makeCss()` 利用、第 2 引数ドリフト解消、同梱 unit test の妥当性。
- [ ] **Step 2:** PR ブランチをローカルに fetch し、`npm run test:unit` / `npm run check` / `npm run build` を実行する。
- [ ] **Step 3:** 手動確認: `stylesInline: true` で HTML export → `<link>` の代わりに `<style>` が埋め込まれる。相対 `url(...)` 入り CSS で参照が壊れる(既知の制約どおり)ことを確認。
- [ ] **Step 4:** ユーザーへマージ確認を提示し、承認後に GitHub 上でマージする(develop base)。

## Task 3: (従経路)手動取り込み

- [ ] **Step 1:** `git worktree add .worktrees/feature-styles-inline-import -b feature/styles-inline-import develop` で隔離 worktree を作成し、`node_modules` ジャンクションを張る。
- [ ] **Step 2:** PR ブランチを fetch し、feature ブランチへ cherry-pick またはパッチ適用する。コンフリクト・ドリフトは `readStyles(uri, htmlBody)` の 1 行を手動解決する。
- [ ] **Step 3:** `npm run test:unit` / `npm run check` / `npm run build` + Task 2 Step 3 と同じ手動確認。
- [ ] **Step 4:** ユーザーへ develop マージ確認を提示し、承認後にマージする。
- [ ] **Step 5:** #427 へ「手動で取り込んだ」旨の返信文案を作成し、ユーザー確認を得て投稿・クローズする(投稿者クレジットを明記)。

## Task 4: リリース時ドキュメント要件の記録

- [ ] **Step 1:** 次期リリース作業で README / README.ja / CHANGELOG に反映すべき内容(spec の「ドキュメント要件」2 箇所: url() 制約と回避策、対象範囲が `markdown-pdf.styles` のみ)をリリース準備 spec/plan に引き継ぐ。

## 受け入れ条件(spec より)

- 2 決定を前提に #427 が develop へ取り込まれている。
- PR 同梱 unit test がリベース/取り込み後に通る。
- README 注記要件が次期リリース作業へ引き継がれている。

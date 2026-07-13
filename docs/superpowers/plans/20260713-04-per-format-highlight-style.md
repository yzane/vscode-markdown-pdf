# 出力フォーマット別コードハイライトスタイル Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 改訂 (2026-07-13): Codex レビューを反映。スキーマ方式が spec 側で新設定 `highlightStyleByFormat` に確定したため実装前の決定ゲートを撤去。`resolveHighlightStyle()` の包含検証(トラバーサル防止)タスクを追加し、承認後の develop マージ実行・README/CHANGELOG 引き継ぎステップを追加。

**Goal:** [spec 20260713-04](../specs/20260713-04-per-format-highlight-style-design.md) に基づき、新設定 `markdown-pdf.highlightStyleByFormat`(object)を追加して出力フォーマットごとにハイライトスタイルを適用する。既存 `markdown-pdf.highlightStyle` のスキーマ・GUI・挙動は無変更。併せて `resolveHighlightStyle()` にスタイルディレクトリ包含検証を追加する(既存にもあるトラバーサル弱点の修正)。#409 の再実装。

**Architecture:** 解決は `readStyles()` 手前の純粋関数 `resolveHighlightStyleForType(byFormat, base, type)` で行い、解決順は `byFormat[type]` → `byFormat.default` → `highlightStyle` → 組み込み既定。`buildStyleTags()` / `resolveHighlightStyle()` の単一文字列契約は不変(包含検証は `resolveHighlightStyle()` 内部の追加のみで、包含違反は不存在と同じフォールバック経路)。`type` は `makeHtml()` → `readStyles()` の明示的引数(`ctx.outputType` は診断専用のため不使用)。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、VS Code settings JSON Schema。

---

## 対象ブランチ

`feature/per-format-highlight-style`(`develop` から分岐、`.worktrees/feature-per-format-highlight-style` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- Modify: `src/utils.ts` — `resolveHighlightStyleForType()` を追加。`resolveHighlightStyle()` に包含検証を追加。
- Create: `test/unit/highlight-style-for-type.test.ts` — 解決契約を固定。
- Modify: `resolveHighlightStyle` / `buildStyleTags` の既存テストファイル — 包含検証(トラバーサル拒否・`base16/` 正当値通過)を追加。
- Modify: `src/extension.ts` — `makeHtml()` / `readStyles()` に `type` 引数を追加し、`readStyles()` 内で 2 設定から解決する。
- Modify: `package.json` — `markdown-pdf.highlightStyleByFormat` を追加(既存 `highlightStyle` は無変更)。

## Task 1: `resolveHighlightStyleForType()` を TDD で追加する

**Files:** Create `test/unit/highlight-style-for-type.test.ts` / Modify `src/utils.ts`

- [ ] **Step 1(RED):** spec のテスト戦略どおり失敗するテストを書く: `byFormat` 未設定/空 object + `base` string → `base`(従来挙動);object のフォーマット指定(pdf/html それぞれ);未指定フォーマット + `default` あり → `default`、なし + `base` あり → `base`、両方なし → `''`;フォーマット値が空文字 → 次の候補へ;`byFormat` が Array/number/boolean/null、`base` が非 string → スキップ/`''`、throw しない。
- [ ] **Step 2(GREEN):** `resolveHighlightStyleForType(byFormat: unknown, base: unknown, type: string): string` を spec の契約どおり実装する。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 2: `resolveHighlightStyle()` の包含検証を TDD で追加する

**Files:** Modify 既存 `resolveHighlightStyle`/`buildStyleTags` テスト / Modify `src/utils.ts`

- [ ] **Step 1(RED):** 失敗するテストを書く: `"../../../evil.css"`、深い `../` 連鎖、絶対パス風の値 → `tomorrow.css` フォールバック + `usedFallback: true`(存在するファイルを指していても拒否されることを、テスト用に styles ディレクトリ外へ実在ファイルを置いて確認);**正当なサブディレクトリ値 `"base16/zenburn.min.css"` → 従来どおり解決**;レガシー別名の既存テストが無修正で通る。
- [ ] **Step 2(GREEN):** spec のコード断片どおり、別名解決後・存在確認前に `path.resolve` + `path.relative` の包含判定(`buildKatexStyleTag()` と同じ式)を追加する。戻り値の形は不変。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する(既存 `buildStyleTags` テストの無修正通過 = 契約不変の確認を含む)。

## Task 3: `type` の受け渡しと `readStyles()` の解決

**Files:** Modify `src/extension.ts`

- [ ] **Step 1:** `makeHtml(data, uri, type, ctx, homeDir)` にシグネチャ変更し、`markdownPdf()` のループから `type` を渡す。
- [ ] **Step 2:** `readStyles(uri, htmlBody, type)` にシグネチャ変更し、`highlightStyleByFormat` と `highlightStyle` を読んで `utils.resolveHighlightStyleForType(byFormat, base, type)` で解決する(現行の `|| ''` は不要になる)。`buildStyleTags()` への受け渡し・`onMissingHighlightStyle` は無修正。
- [ ] **Step 3:** `npm run check` / `npm run build` で全呼び出し箇所の追随を確認する。

## Task 4: `package.json` に新設定を追加する

**Files:** Modify `package.json`

- [ ] **Step 1:** spec 記載の `markdown-pdf.highlightStyleByFormat` スキーマ(object、`pdf`/`html`/`png`/`jpeg`/`default` 各 string、`additionalProperties: false`、`default: {}`、優先順位を説明する markdownDescription)を追加する。**既存 `highlightStyle` の定義には触れない。**
- [ ] **Step 2:** `npm run check` / `npm run build` を実行する。

## Task 5: 検証と完了処理

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。新規ヘルパーと包含検証の全分岐がテストで網羅されていることをテスト一覧の突き合わせで確認する(カバレッジ計測スクリプトは未整備のためレビューで担保)。
- [ ] **Step 2:** 手動確認(Extension Host。`npm run check`/`build` は contribution schema の意味検証をしないため必須):
  - **既存 `highlightStyle` の Settings GUI ドロップダウン(513 件)が従来どおり表示・選択できる**(無変更の確認)。
  - `highlightStyleByFormat` が設定エラーにならず受理される(settings.json 記入。GUI が JSON 編集誘導になるのは object 設定として想定内)。
  - `{ "pdf": "github.css", "html": "a11y-dark.css" }` で複数フォーマット export → PDF ライト / HTML ダーク。
  - 未指定フォーマットで `default` → `highlightStyle` → 組み込み既定の順に効く。
  - 存在しないスタイル名・`../` 入りの値 → 警告 toast + `tomorrow.css` フォールバック。
- [ ] **Step 3:** ユーザーへ develop マージ確認を提示し、**承認後に develop へマージを実行し、develop 上で全検証を再実行する**。
- [ ] **Step 4:** README / README.ja / CHANGELOG の記載要件(spec の該当節: 新設定の説明・解決順・記入例・既存設定への相互参照 1 行)を次期リリース準備の spec/plan へ引き継ぐ。
- [ ] **Step 5:** #409 への返信クローズ文案(再実装した旨 + 旧 patch のスキーマ欠陥への対処の説明)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- 既存 `highlightStyle` の挙動・スキーマ・GUI が現行と一致(既存テスト無修正通過 + GUI 確認)。
- `highlightStyleByFormat` が受理され、フォーマット別に適用される。解決順が unit test で固定されている。
- レガシー別名・不存在フォールバック・警告 toast が解決後の値に適用される。
- トラバーサル値が拒否され、`base16/...` 正当値は通る(unit test で固定)。
- `npm run test:unit` / `npm run check` / `npm run build` 成功。

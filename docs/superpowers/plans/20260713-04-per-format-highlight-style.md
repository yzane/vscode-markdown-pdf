# 出力フォーマット別コードハイライトスタイル Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [spec 20260713-04](../specs/20260713-04-per-format-highlight-style-design.md) に基づき、`markdown-pdf.highlightStyle` に string(従来)と object(`pdf`/`html`/`png`/`jpeg`/`default`)の両形式を許し、出力フォーマットごとにハイライトスタイルを適用する。#409 の再実装。

**Architecture:** 設定値 → フォーマット別スタイル名の解決は `src/utils.ts` の純粋関数 `resolveHighlightStyleForType()` に置き、`buildStyleTags()` / `resolveHighlightStyle()` の単一文字列契約は変えない(既存フォールバック群が解決後の値へ自動適用される)。`type` は `makeHtml()` → `readStyles()` の明示的引数として通す(`ctx.outputType` は診断専用契約のため使わない)。スキーマは `anyOf` 二枝でトップレベル `type` を削除する(#409 patch の enum 違反欠陥の回避)。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、VS Code settings JSON Schema(`anyOf`)。

---

## 対象ブランチ

`feature/per-format-highlight-style`(`develop` から分岐、`.worktrees/feature-per-format-highlight-style` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- Modify: `src/utils.ts` — `resolveHighlightStyleForType()` を追加。
- Create: `test/unit/highlight-style-for-type.test.ts` — 解決契約を固定。
- Modify: `src/extension.ts` — `makeHtml()` / `readStyles()` に `type` 引数を追加し、`readStyles()` 内で解決ヘルパーを使う。
- Modify: `package.json` — `markdown-pdf.highlightStyle` を `anyOf` 二枝に改修(既存 enum は string 枝へ移動、維持)。

## Task 1: `resolveHighlightStyleForType()` を TDD で追加する

**Files:** Create `test/unit/highlight-style-for-type.test.ts` / Modify `src/utils.ts`

- [ ] **Step 1(RED):** spec のテスト戦略どおり失敗するテストを書く: string 透過;空文字/null/undefined → `''`;object のフォーマット指定;未指定フォーマット + `default` あり/なし;フォーマット値が空文字 → `default` へ;Array/number/boolean → `''`。
- [ ] **Step 2(GREEN):** spec の契約どおり実装する(`unknown` 入力、throw しない、未知キー無視、非空 string のみ採用)。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 2: `type` の受け渡しと `readStyles()` の解決

**Files:** Modify `src/extension.ts`

- [ ] **Step 1:** `makeHtml(data, uri, type, ctx, homeDir)` にシグネチャ変更し、`markdownPdf()` のループから `type` を渡す。
- [ ] **Step 2:** `readStyles(uri, htmlBody, type)` にシグネチャ変更し、`highlightStyle` の読み取りを `utils.resolveHighlightStyleForType(設定値, type)` に置き換える(現行の `|| ''` は不要になる)。`buildStyleTags()` への受け渡し・`onMissingHighlightStyle` は無修正。
- [ ] **Step 3:** `npm run check` / `npm run build` で全呼び出し箇所の追随を確認する。既存 `buildStyleTags` / `resolveHighlightStyle` の unit test が無修正で通ることを確認する(契約不変の検証)。

## Task 3: `package.json` スキーマの `anyOf` 化

**Files:** Modify `package.json`

- [ ] **Step 1:** `markdown-pdf.highlightStyle` を spec 記載の `anyOf` 構造に変更する: トップレベル `"type": ["string","null"]` を削除し、string 枝(既存 enum 全体と `null` を維持)と object 枝(`pdf`/`html`/`png`/`jpeg`/`default` 各 string、`additionalProperties: false`)に分ける。`default: ""` と markdownDescription(object 形式の説明を追記)は維持する。
- [ ] **Step 2:** `npm run check` / `npm run build` で JSON 妥当性を確認する。

## Task 4: 検証

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。
- [ ] **Step 2:** 手動確認(Extension Host、spec の手動確認節どおり):
  - string 設定の回帰(従来どおり適用される)。
  - **Settings GUI の表示劣化確認(判断 1 の留意点):** string 入力自体が不能になっていないか。JSON 編集への誘導は許容。入力不能レベルの劣化なら実装を中断し、spec 判断 1 の代替案 (b)(別設定 `highlightStyleByFormat` 追加)への設計変更をユーザーへ提起する。
  - object 設定 `{ "pdf": "github.css", "html": "a11y-dark.css" }` + `"all"` export → PDF ライト / HTML ダーク。
  - 未指定フォーマットで `default` が効く。
  - 存在しないスタイル名 → 警告 toast + `tomorrow.css` フォールバック。
  - settings.json の object 値が設定エラーにならない(#409 patch 欠陥の再発防止確認)。
- [ ] **Step 3:** ユーザーへ develop マージ確認を提示する(承認まで merge しない)。
- [ ] **Step 4:** #409 への返信クローズ文案(再実装した旨 + スキーマ欠陥への対処の説明)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- string 設定は現行と一致(既存テスト無修正通過)。
- object 設定がバリデーションに受理され、フォーマット別に適用される。
- 未指定は `default` → `tomorrow.css` の順にフォールバック。
- レガシー別名・不存在フォールバック・警告 toast が解決後の値に適用される。
- `npm run test:unit` / `npm run check` / `npm run build` 成功。

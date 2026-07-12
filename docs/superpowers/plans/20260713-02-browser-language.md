# ブラウザ言語設定 `markdown-pdf.preferredLanguage` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [spec 20260713-02](../specs/20260713-02-browser-language-design.md) に基づき、`markdown-pdf.preferredLanguage` 設定を追加して、解決した言語値を Chromium の `--lang` 引数と `env` の `LANG`/`LANGUAGE`(`process.env` の不変コピー)の両方に反映する。#267 + #418 の統合再実装。

**Architecture:** 言語解決(trim + 許可パターン検証 + フォールバック)と env 構築(スプレッドによる不変コピー)を `src/utils.ts` の純粋関数に置き、unit test で契約を固定する。`src/extension.ts` の `exportPdf()` は launchOptions 組み立て時にヘルパーを呼ぶだけにする。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、VS Code Extension API(`vscode.env.language`)、`puppeteer-core` launch options。

---

## 対象ブランチ

`feature/browser-language`(`develop` から分岐、`.worktrees/feature-browser-language` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- Modify: `src/utils.ts` — `resolveBrowserLocale()` / `buildBrowserEnv()` を追加。
- Create: `test/unit/browser-locale.test.ts` — 両ヘルパーの契約を固定。
- Modify: `src/extension.ts` — `exportPdf()` の launchOptions に反映。不正値時の `logger.logWarn`。
- Modify: `package.json` — `markdown-pdf.preferredLanguage` 設定スキーマ追加。

## Task 1: `resolveBrowserLocale()` を TDD で追加する

**Files:** Create `test/unit/browser-locale.test.ts` / Modify `src/utils.ts`

- [ ] **Step 1(RED):** spec のテスト戦略に列挙されたケースで失敗するテストを書く: 空・空白のみ・undefined・null → fallback + `reason: 'empty'`;`ja` / `en-US` / `ja_JP.UTF-8` / `de_DE@euro` → 採用 + `usedFallback: false`;`" ja "` → trim 採用;`ja jp` / `ja;rm` / `ja="x"` → fallback + `reason: 'invalid'`。
- [ ] **Step 2(GREEN):** `src/utils.ts` に実装する。戻り値は `{ locale: string; usedFallback: boolean; reason?: 'empty' | 'invalid' }`。許可パターンは `/^[A-Za-z0-9_.@-]+$/`。throw しない。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 2: `buildBrowserEnv()` を TDD で追加する

**Files:** Modify `test/unit/browser-locale.test.ts` / Modify `src/utils.ts`

- [ ] **Step 1(RED):** テスト追加: `LANG`/`LANGUAGE` が locale で設定される;他キー(`PATH` 等)が保持される;**入力オブジェクトが変更されない**(呼び出し前後の deep equal);入力に既存 `LANG` があっても戻り値で上書きされる。
- [ ] **Step 2(GREEN):** `{ ...processEnv, LANG: locale, LANGUAGE: locale }` を返す実装を追加する。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 3: 設定スキーマと `exportPdf()` への配線

**Files:** Modify `package.json` / Modify `src/extension.ts`

- [ ] **Step 1:** `package.json` に spec 記載のスキーマ(`type: "string"`、`default: ""`、markdownDescription)を追加する。既存設定群のアルファベット順/並び規則に合わせて挿入位置を決める。
- [ ] **Step 2:** `exportPdf()` の launchOptions 組み立てを spec のコード断片どおりに変更する: 設定読み取り → `resolveBrowserLocale(preferred, vscode.env.language)` → `reason === 'invalid'` のとき `logger.logWarn`(toast なし)→ `args` の `--lang=` 置き換え + `env: utils.buildBrowserEnv(process.env, resolved.locale)`。
- [ ] **Step 3:** `npm run check` / `npm run build` を実行する。

## Task 4: 検証

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。
- [ ] **Step 2:** 手動確認(Extension Host): 未設定で従来どおり export できる(回帰);`"ja"` 設定で言語が反映される(Linux/WSL 環境があれば issue #210 ケースを優先);不正値 `"ja jp"` で export 成功 + OutputChannel に warning。
- [ ] **Step 3:** ユーザーへ develop マージ確認を提示する(承認まで merge しない)。
- [ ] **Step 4:** 実装完了後の #267 / #418 への返信クローズ文案(読み替え・統合の説明付き)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- 設定で言語指定でき、空なら `vscode.env.language`。
- `--lang` と `LANG`/`LANGUAGE` の両方に反映。
- `process.env` 非変更が unit test で固定されている。
- 不正値は warning + フォールバックで export 継続。
- `npm run test:unit` / `npm run check` / `npm run build` 成功。

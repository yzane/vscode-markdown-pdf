# ブラウザ言語設定 `markdown-pdf.preferredLanguage` Implementation Plan

> **不採用(2026-12-30):** この設計は実装しない。要望は PDF のヘッダー・フッターの日付の形式だけであり、ブラウザの言語を変えるとフォントや数値の書式にも影響するため。代わりに `%%LOCAL-DATE%%` を追加する([20261230-02-local-date-design.md](../specs/20261230-02-local-date-design.md))。以下は当時の記録として残す。

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 改訂 (2026-07-13): Codex レビューを反映。戻り値型 `BrowserLocaleResolution` の明記、非 string 入力の RED 追加、launchOptions 組み立ての純粋関数化タスク、承認後の develop マージ実行ステップ、README/CHANGELOG 引き継ぎタスクを追加。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)を反映。カバレッジ確認を「テスト一覧の突き合わせ」から c8 による実測(branch/line 80% 以上)へ変更。
>
> 改訂 3 (2026-07-13): Codex レビュー(3巡目)を反映。`src/utils.ts` 全体の閾値では新規ヘルパー 3 つの網羅を証明できないため、c8 の uncovered 一覧で各ヘルパーの行・分岐を個別確認する手順に変更。
>
> 改訂 4 (2026-07-13): Codex レビュー(4巡目)を反映。text レポーターだけでは未実行 branch の位置を特定できないため `--reporter=html` を追加。

**Goal:** [spec 20260713-02](../specs/20260713-02-browser-language-design.md) に基づき、`markdown-pdf.preferredLanguage` 設定を追加して、解決した言語値を Chromium の `--lang` 引数と `env` の `LANG`/`LANGUAGE`(`process.env` の不変コピー)の両方に反映する。適用は pdf/png/jpeg のみ(HTML 出力は Chromium 非経由)。#267 + #418 の統合再実装。

**Architecture:** 言語解決(`resolveBrowserLocale(preferred: unknown, fallback: string): BrowserLocaleResolution`)・env 構築(`buildBrowserEnv`)・launchOptions 組み立て(`buildBrowserLaunchOptions`)を `src/utils.ts` の純粋関数に置き、`--lang` と `LANG`/`LANGUAGE` への同一値の配線まで unit test で固定する。`src/extension.ts` の `exportPdf()` はヘルパーを呼ぶだけにする。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、VS Code Extension API(`vscode.env.language`)、`puppeteer-core` launch options。

---

## 対象ブランチ

`feature/browser-language`(`develop` から分岐、`.worktrees/feature-browser-language` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- Modify: `src/utils.ts` — `BrowserLocaleResolution` 型、`resolveBrowserLocale()` / `buildBrowserEnv()` / `buildBrowserLaunchOptions()` を追加。
- Create: `test/unit/browser-locale.test.ts` — 3 ヘルパーの契約を固定。
- Modify: `src/extension.ts` — `exportPdf()` の launchOptions をヘルパー呼び出しに置換。不正値時の `logger.logWarn`(元の値は含めない)。
- Modify: `package.json` — `markdown-pdf.preferredLanguage` 設定スキーマ追加(HTML 非適用・Linux のロケールデータ依存を説明に含む)。

## Task 1: `resolveBrowserLocale()` を TDD で追加する

**Files:** Create `test/unit/browser-locale.test.ts` / Modify `src/utils.ts`

- [ ] **Step 1(RED):** spec のテスト戦略どおり失敗するテストを書く: 空文字・空白のみ → fallback + `reason: 'empty'`;**`undefined` / `null` / number / object / array(非 string)→ fallback + `reason: 'invalid'`、throw しない**;`ja` / `en-US` / `ja_JP.UTF-8` / `de_DE@euro` → 採用 + `usedFallback: false`;`" ja "` → trim 採用;`ja jp` / `ja;rm` / `ja="x"` → fallback + `reason: 'invalid'`。
- [ ] **Step 2(GREEN):** `src/utils.ts` に `BrowserLocaleResolution` 型(`{ locale: string; usedFallback: boolean; reason?: 'empty' | 'invalid' }`)と実装を追加する。引数は `preferred: unknown`。許可パターンは `/^[A-Za-z0-9_.@-]+$/`。非 string に `trim()` を呼ばず、全入力で throw しない。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 2: `buildBrowserEnv()` / `buildBrowserLaunchOptions()` を TDD で追加する

**Files:** Modify `test/unit/browser-locale.test.ts` / Modify `src/utils.ts`

- [ ] **Step 1(RED):** `buildBrowserEnv` のテスト: `LANG`/`LANGUAGE` が locale で設定される;他キー(`PATH` 等)保持;**入力オブジェクト非変更**(呼び出し前後の deep equal);既存 `LANG` の上書き。
- [ ] **Step 2(RED):** `buildBrowserLaunchOptions` のテスト: **`args[0]` の `--lang=` と `env.LANG` / `env.LANGUAGE` に同一の locale が入る**;`--no-sandbox` / `--disable-setuid-sandbox` の維持;`executablePath` の透過;入力 `processEnv` 非変更。
- [ ] **Step 3(GREEN):** 両ヘルパーを実装する(`buildBrowserLaunchOptions` は内部で `buildBrowserEnv` を使う)。
- [ ] **Step 4:** `npm run test:unit` で通過を確認する。

## Task 3: 設定スキーマと `exportPdf()` への配線

**Files:** Modify `package.json` / Modify `src/extension.ts`

- [ ] **Step 1:** `package.json` に spec 記載のスキーマ(HTML 非適用と Linux ロケールデータ依存の注記を含む markdownDescription)を追加する。既存設定群の並び規則に合わせて挿入位置を決める。
- [ ] **Step 2:** `exportPdf()` を spec のコード断片どおりに変更する: 設定読み取り → `resolveBrowserLocale(preferred, vscode.env.language)` → `reason === 'invalid'` のとき `logger.logWarn`(元の値は含めない・toast なし)→ `launchOptions = utils.buildBrowserLaunchOptions(resolution.path, resolved.locale, process.env)`。
- [ ] **Step 3:** `npm run check` / `npm run build` を実行する。

## Task 4: 検証と完了処理

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。**カバレッジ実測**: `npx c8 --include='src/utils.ts' --check-coverage --branches 80 --lines 80 --reporter=text --reporter=html npm run test:unit` を実行する(c8 は V8 カバレッジで `tsx --test` と併用可。未導入なら devDependency 追加 + `test:coverage` スクリプトを本ブランチで整備し wave 内で共有)。**`src/utils.ts` 全体の 80% は新規ヘルパー 3 つの網羅を証明しない**ため、**HTML レポート**(text の既定出力は未実行 branch の位置を示さない)で **`resolveBrowserLocale` / `buildBrowserEnv` / `buildBrowserLaunchOptions` の行・分岐が uncovered に残っていない**ことを個別に確認する。未達なら不足分岐のテストを追加してから先へ進む。
- [ ] **Step 2:** 手動確認(Extension Host): 未設定で PDF export が従来どおり(回帰);Linux/WSL 環境で `"ja"` と `"ja_JP.UTF-8"` をそれぞれ設定して反映を確認(issue #210 ケース);不正値 `"ja jp"` で export 成功 + OutputChannel warning;HTML export は設定の有無で出力不変。
- [ ] **Step 3:** ユーザーへ develop マージ確認を提示し、**承認後に develop へマージを実行し、develop 上で `npm run test:unit` / `npm run check` / `npm run build` を再実行する**。
- [ ] **Step 4:** README / README.ja / CHANGELOG の記載要件(spec の該当節)を次期リリース準備の spec/plan へ引き継ぐ。
- [ ] **Step 5:** #267 / #418 への返信クローズ文案(統合・読み替えの説明付き)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- 設定で pdf/png/jpeg の言語指定ができ、空なら `vscode.env.language`。
- `--lang` と `LANG`/`LANGUAGE` への同一値配線が unit test で固定されている。
- `process.env` 非変更・throw しない契約が unit test で固定されている。
- 非 string を含む不正値は warning + フォールバックで export 継続。
- HTML 非適用が設定説明・README 要件に明記されている。
- `npm run test:unit` / `npm run check` / `npm run build` 成功 + c8 実測で閾値を満たし、かつ新規ヘルパー 3 つの行・分岐が uncovered 一覧に残っていない。

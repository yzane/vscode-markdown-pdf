# 出力フォーマット別コードハイライトスタイル Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 改訂 (2026-07-13): Codex レビューを反映。スキーマ方式が spec 側で新設定 `highlightStyleByFormat` に確定したため実装前の決定ゲートを撤去。`resolveHighlightStyle()` の包含検証(トラバーサル防止)タスクを追加し、承認後の develop マージ実行・README/CHANGELOG 引き継ぎステップを追加。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)を反映。包含検証のテストを非 export の `resolveHighlightStyle()` 直接ではなく公開 API `buildStyleTags()` 経由に変更。包含判定を親成分単位の式に更新。「値の選択」と「存在フォールバック」の境界ケース(`{pdf:"missing.css", default:"github.css"}` → tomorrow)を unit / 手動の両方に追加。カバレッジを c8 実測(branch/line 80% 以上)に変更。
>
> 改訂 3 (2026-07-13): Codex レビュー(3巡目)を反映。`..foo.css` テストを一時 baseDir への実ファイル作成による成功側確認に強化(不存在観察では拒否と区別不能)。カバレッジ確認に uncovered 一覧での変更行・変更分岐の個別確認を追加。
>
> 改訂 4 (2026-07-13): Codex レビュー(4巡目)を反映。text レポーターだけでは未実行 branch の位置を特定できないため `--reporter=html` を追加。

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

- [ ] **Step 1(RED):** spec のテスト戦略どおり失敗するテストを書く: `byFormat` 未設定/空 object + `base` string → `base`(従来挙動);object のフォーマット指定(pdf/html それぞれ);未指定フォーマット + `default` あり → `default`、なし + `base` あり → `base`、両方なし → `''`;フォーマット値が空文字 → 次の候補へ;`byFormat` が Array/number/boolean/null、`base` が非 string → スキップ/`''`、throw しない;**値の選択は存在確認をしない**: `{ pdf: "missing.css", default: "github.css" }` + `"pdf"` → `"missing.css"`(`default` へ戻らない — 2 段階意味論の選択側)。
- [ ] **Step 2(GREEN):** `resolveHighlightStyleForType(byFormat: unknown, base: unknown, type: string): string` を spec の契約どおり実装する。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 2: `resolveHighlightStyle()` の包含検証を TDD で追加する

**Files:** Modify 既存 `resolveHighlightStyle`/`buildStyleTags` テスト / Modify `src/utils.ts`

- [ ] **Step 1(RED):** 失敗するテストを書く。**`resolveHighlightStyle()` は非 export のため export 化せず、公開 API `buildStyleTags()` 経由で検証する**(出力に tomorrow.css の内容が含まれる + `onMissingHighlightStyle` が呼ばれることを確認): `"../../../evil.css"`、深い `../` 連鎖、絶対パス風の値 → tomorrow フォールバック + コールバック呼び出し(styles ディレクトリ外の実在ファイルを指すケースでも拒否されることを、テスト用実在ファイルで確認);**親成分でない `..` 始まり名(`..foo.css`)が誤拒否されない — 一時 baseDir の `node_modules/highlight.js/styles/..foo.css` を実ファイルとして作成し、出力にその CSS の内容が含まれ、`onMissingHighlightStyle` が呼ばれないことまで確認する**(不存在 → tomorrow の観察では拒否と区別できない);**正当なサブディレクトリ値 `"base16/zenburn.min.css"` → 従来どおりそのスタイルが解決される**;レガシー別名の既存テストが無修正で通る;**選択値が不存在の統合ケース**: `resolveHighlightStyleForType({pdf:"missing.css", default:"github.css"}, '', 'pdf')` の結果を `buildStyleTags()` に渡すと tomorrow + コールバック(存在フォールバック側)。
- [ ] **Step 2(GREEN):** spec のコード断片どおり、別名解決後・存在確認前に**親成分単位の包含判定**(`relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)`)を追加する。戻り値の形は不変。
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

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。**カバレッジ実測**: `npx c8 --include='src/utils.ts' --check-coverage --branches 80 --lines 80 --reporter=text --reporter=html npm run test:unit` を実行する(c8 未導入なら devDependency 追加 + `test:coverage` スクリプトを整備し wave 内で共有)。**`src/utils.ts` 全体の 80% は新規分岐の網羅を証明しない**ため、**HTML レポート**(text の既定出力は未実行 branch の位置を示さない)で **`resolveHighlightStyleForType()` と `resolveHighlightStyle()` の変更行・変更分岐が uncovered に残っていない**ことを個別に確認する。未達なら不足分岐のテストを追加してから先へ進む。
- [ ] **Step 2:** 手動確認(Extension Host。`npm run check`/`build` は contribution schema の意味検証をしないため必須):
  - **既存 `highlightStyle` の Settings GUI ドロップダウン(513 件)が従来どおり表示・選択できる**(無変更の確認)。
  - `highlightStyleByFormat` が設定エラーにならず受理される(settings.json 記入。GUI が JSON 編集誘導になるのは object 設定として想定内)。
  - `{ "pdf": "github.css", "html": "a11y-dark.css" }` で複数フォーマット export → PDF ライト / HTML ダーク。
  - 未指定フォーマットで `default` → `highlightStyle` → 組み込み既定の順に効く。
  - 存在しないスタイル名・`../` 入りの値 → 警告 toast + `tomorrow.css` フォールバック。
  - **`{ "pdf": "missing.css", "default": "github.css" }` の pdf export が `github.css` ではなく tomorrow + 警告になる**(2 段階意味論の確認)。
- [ ] **Step 3:** ユーザーへ develop マージ確認を提示し、**承認後に develop へマージを実行し、develop 上で全検証を再実行する**。
- [ ] **Step 4:** README / README.ja / CHANGELOG の記載要件(spec の該当節: 新設定の説明・解決順・記入例・既存設定への相互参照 1 行)を次期リリース準備の spec/plan へ引き継ぐ。
- [ ] **Step 5:** #409 への返信クローズ文案(再実装した旨 + 旧 patch のスキーマ欠陥への対処の説明)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- 既存 `highlightStyle` の挙動・スキーマ・GUI が現行と一致(既存テスト無修正通過 + GUI 確認)。
- `highlightStyleByFormat` が受理され、フォーマット別に適用される。解決順が unit test で固定されている。
- レガシー別名・不存在フォールバック・警告 toast が解決後の値に適用される。
- トラバーサル値が拒否され、`base16/...` 正当値・親成分でない `..` 始まり名は通る(`buildStyleTags()` 経由の unit test で固定)。
- 不存在のフォーマット指定値が `default` へ戻らず tomorrow + 警告になる(unit test + 手動確認)。
- `npm run test:unit` / `npm run check` / `npm run build` 成功 + c8 実測で閾値を満たし、かつ変更行・変更分岐が uncovered 一覧に残っていない。

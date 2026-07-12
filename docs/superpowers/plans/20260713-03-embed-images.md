# 画像 base64 埋め込み `markdown-pdf.embedImages` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [spec 20260713-03](../specs/20260713-03-embed-images-design.md) に基づき、`markdown-pdf.embedImages`(既定 false)有効時の HTML export で、Markdown image トークンと raw HTML `<img>` の両経路のローカル画像を base64 data URI 化し、自己完結 HTML を出力する。#358 の再解釈採用。

**Architecture:** 埋め込み判定と data URI 化は `src/utils.ts` の `embedImageAsDataUri()`(throw しない、null = フォールバック)に集約する。既存 2 経路は最小変更: `transformImageHref()` に optional 第 4 引数、`transformHtmlBlock()` に optional `srcTransform` 注入。`src/extension.ts` は html + embed 時に raw HTML 変換を新規注入する。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、fixture 画像(数バイトのダミー)、既存 `logWarn`/`formatError`。

---

## 対象ブランチ

`feature/embed-images`(`develop` から分岐、`.worktrees/feature-embed-images` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- Modify: `src/utils.ts` — `IMAGE_MIME` マップ、`embedImageAsDataUri()`、`transformImageHref()` 第 4 引数、`transformHtmlBlock()` `srcTransform` 引数。
- Create: `test/unit/embed-image.test.ts` — `embedImageAsDataUri` の契約を固定。
- Create: `test/fixtures/embed-images/`(または既存 fixture 慣行に合わせた場所)— 各拡張子のダミー画像。
- Modify: 既存 transform 系 unit test — `transformImageHref` / `transformHtmlBlock` の embed ケースと回帰ケースを追加。
- Modify: `src/extension.ts` — `convertMarkdownToHtml()` の embed フラグ読み取り(`=== true`)と 2 経路への配線。
- Modify: `package.json` — `markdown-pdf.embedImages` 設定スキーマ追加。

## Task 1: `embedImageAsDataUri()` を TDD で追加する

**Files:** Create `test/unit/embed-image.test.ts` / Modify `src/utils.ts`

- [ ] **Step 1:** fixture を用意する(png/jpg/jpeg/gif/svg/webp の最小ダミーファイル。内容はマジックバイト程度でよい — MIME は拡張子で決まる仕様のため)。
- [ ] **Step 2(RED):** spec のテスト戦略どおり失敗するテストを書く: 各拡張子 → 正しい MIME の `data:` URI;`http://`/`https://`/`data:` → null;未知拡張子・拡張子なし → null;不存在ファイル → null(throw しない);相対パスの `filename` 基準解決;`file:///` URL 入力;query/fragment 付き;大文字拡張子 `.PNG`。
- [ ] **Step 3(GREEN):** `IMAGE_MIME` マップと `embedImageAsDataUri()` を spec の契約 1〜6 のとおり実装する(decode + 引用符除去 → スキーム判定 → パス解決(?/# 除去)→ MIME 判定 → read + base64、読み込み失敗は `logWarn` + null)。
- [ ] **Step 4:** `npm run test:unit` で通過を確認する。

## Task 2: `transformImageHref()` の embed 対応

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):** テスト追加: embed 有効 + html でローカル画像 → data URI;embed 有効でもリモート URL → decoded のまま;embed 有効 + 埋め込み不能(不存在)→ decoded へフォールバック;第 4 引数省略・false → 現行挙動(既存テスト無修正で通ることも確認)。
- [ ] **Step 2(GREEN):** spec のコード断片どおり optional 第 4 引数 `embedImages?: boolean` を実装する。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 3: `transformHtmlBlock()` の `srcTransform` 注入

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):** テスト追加: `srcTransform` 注入時に `<img src>` が変換関数の戻り値になる;省略時は現行 `convertImgPath` 挙動(回帰);comment / `<script>` / `<style>` / `<textarea>` 内は注入時も書き換えない。
- [ ] **Step 2(GREEN):** 第 3 引数 `srcTransform?: (src, filename) => string` を追加し、`src` 属性書き換え箇所(現行 `convertImgPath(value, filename)`)を差し替える。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 4: 設定スキーマと `convertMarkdownToHtml()` への配線

**Files:** Modify `package.json` / Modify `src/extension.ts`

- [ ] **Step 1:** `package.json` に spec 記載の `markdown-pdf.embedImages` スキーマを追加する。
- [ ] **Step 2:** `convertMarkdownToHtml()` に embed フラグ(`type === 'html' && config === true`)を追加し、image トークン経路の `transformImageHref` 呼び出しに渡す。
- [ ] **Step 3:** raw HTML 変換の注入分岐を spec の 3 分岐(非 html → 現行 / html+embed → `srcTransform` 付き / html 単独 → undefined)に変更する。embed 用 `srcTransform` は `(src, filename) => embedImageAsDataUri(src, filename) ?? src`(原文フォールバック)。
- [ ] **Step 4:** `npm run check` / `npm run build` を実行する。

## Task 5: 検証

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。
- [ ] **Step 2:** 手動確認(Extension Host、spec の手動確認節どおり): 混在参照文書の embed HTML export → 全ローカル画像が data URI + 別ディレクトリ移動後も表示;embed 無効で現行出力(回帰);embed のまま PDF export 成功(設定無視);不存在画像で export 完了 + warning。
- [ ] **Step 3:** ユーザーへ develop マージ確認を提示する(承認まで merge しない)。
- [ ] **Step 4:** #358 への返信クローズ文案(md エクスポートではなく自己完結 HTML で目的を満たす読み替えの明示)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- embed 有効 + HTML export で両経路のローカル画像が data URI 化され自己完結する。
- リモート URL・未知拡張子・読み込み不能はフォールバックし export 継続。
- embed 無効時と pdf/png/jpeg 出力は現行出力と一致(既存テスト無修正通過)。
- `npm run test:unit` / `npm run check` / `npm run build` 成功。

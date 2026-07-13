# 画像 base64 埋め込み `markdown-pdf.embedImages` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 改訂 (2026-07-13): Codex レビューを反映。セキュリティ要件(許可 root 包含・realpath・通常ファイル・サイズ上限)を Task 1 の最初の RED に組み込み、正規化系(malformed `%`・Windows パス・`%23`・fragment)のテストを追加、`srcTransform` を `string | null` 契約 + 原文スライス保持に変更、承認後の develop マージ実行・README/CHANGELOG 引き継ぎステップを追加。

**Goal:** [spec 20260713-03](../specs/20260713-03-embed-images-design.md) に基づき、`markdown-pdf.embedImages`(既定 false)有効時の HTML export で、Markdown image トークンと raw HTML `img[src]` の両経路の**ワークスペース内**ローカル画像を base64 data URI 化する。許可 root への realpath 包含・通常ファイル判定・サイズ上限(単体 10MB / 合計 100MB)を初期実装に含める。#358 の再解釈採用。

**Architecture:** 埋め込み判定と data URI 化は `src/utils.ts` の `embedImageAsDataUri(src, filename, allowedRoot, remainingBytes): EmbedImageResult | null`(throw しない、null = フォールバック)に集約する。正規化順序は「query/fragment 分離(decode 前)→ decode(URIError は catch)→ スキーム判定(Windows ドライブ/UNC をパス扱い、`file:` は `fileURLToPath`)→ 解決 → MIME → realpath 包含 → stat(isFile + サイズ)→ read」。合計サイズ budget は `extension.ts` の変換単位クロージャで追跡し、utils は純粋に保つ。`transformHtmlBlock()` の `srcTransform` は `string | null` 戻りで、`null` 時は `src` 属性の元スライスを保持する。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、fixture 画像(MIME マップ全種のダミー)、既存 `logWarn`/`formatError`。

---

## 対象ブランチ

`feature/embed-images`(`develop` から分岐、`.worktrees/feature-embed-images` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- Modify: `src/utils.ts` — `IMAGE_MIME` マップ、`EMBED_IMAGE_MAX_BYTES` / `EMBED_IMAGES_TOTAL_MAX_BYTES` 定数、`EmbedImageResult` 型、`embedImageAsDataUri()`、`transformImageHref()` 第 4 引数(`EmbedImagesContext`)、`transformHtmlBlock()` / `transformImgTag()` の `string | null` srcTransform 対応。
- Create: `test/unit/embed-image.test.ts` — `embedImageAsDataUri` の契約(セキュリティ・正規化含む)を固定。
- Create: `test/fixtures/embed-images/`(または既存 fixture 慣行に合わせた場所)— **MIME マップ全種**(png/jpg/jpeg/gif/svg/webp/bmp/avif/ico)のダミー画像。
- Modify: 既存 transform 系 unit test — embed ケースと回帰ケースを追加。
- Modify: `src/extension.ts` — embed フラグ(`=== true`)、許可 root 解決(`vscode.workspace.getWorkspaceFolder(uri)` / 文書ディレクトリ)、合計 budget クロージャ、2 経路への配線。
- Modify: `package.json` — `markdown-pdf.embedImages` 設定スキーマ追加。

## Task 1: `embedImageAsDataUri()` を TDD で追加する(セキュリティ要件を最初の RED に含める)

**Files:** Create `test/unit/embed-image.test.ts` / Create fixtures / Modify `src/utils.ts`

- [ ] **Step 1:** fixture を用意する(**MIME マップ全種**の最小ダミーファイル + サブディレクトリ・`../` 相当の配置 + `img#1.png` 相当のファイル名)。
- [ ] **Step 2(RED - セキュリティ):** 失敗するテストを先に書く:
  - **root 外参照**: `../../outside.png`、root 外絶対パス → null。
  - **シンボリックリンク脱出**: root 内の `link.png` → root 外実体 → null(symlink 作成不可の環境では skip 可)。
  - **非通常ファイル**: ディレクトリを指す参照 → null。
  - **サイズ上限**: 単体上限超 → null(上限をテストから注入可能な設計にする)。`remainingBytes` 不足 → null。
- [ ] **Step 3(RED - 正規化・基本):**
  - MIME マップ**全件**の table-driven test(正しい MIME の data URI)。
  - `http://` / `https://` / `data:` → null。未知拡張子・拡張子なし → null。不存在 → null(throw しない)。
  - **不正 `%` シーケンス(`img%zz.png`)→ null(URIError を漏らさない)**。
  - **Windows ドライブパス(`C:\...`、`C:/...`)・UNC パスがスキーム誤判定されない**(Windows 実行時)。
  - **`%23` ファイル名(`img#1.png`)が壊れない**(fragment 分離は decode 前)。query 付き(`?v=1`)は除去して解決。**fragment 付き(`sprite.svg#icon`)→ null**。
  - 相対パスの `filename` 基準解決、`file:///` URL(`fileURLToPath`)、大文字拡張子 `.PNG`。
- [ ] **Step 4(GREEN):** spec の契約 1〜9 の順序どおり実装する(query/fragment 分離 → decode(catch)→ スキーム判定 → 解決 → MIME → realpath 包含 → stat → read。戻り値 `{ dataUri, bytes } | null`)。
- [ ] **Step 5:** `npm run test:unit` で通過を確認する。

## Task 2: `transformImageHref()` の embed 対応

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):** テスト追加: `EmbedImagesContext` 指定 + html でローカル画像 → data URI + `consumeBudget(bytes)` 呼び出し;リモート URL / 埋め込み不能 → decoded フォールバック;第 4 引数省略で現行挙動(既存テスト無修正で通ることも確認)。
- [ ] **Step 2(GREEN):** spec のとおり optional 第 4 引数 `embed?: EmbedImagesContext` を実装する。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 3: `transformHtmlBlock()` の `string | null` srcTransform 対応

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):** テスト追加: `srcTransform` が string を返す → 置換;**`null` を返す → `src` 属性が原文スライスのまま保持される(単一引用符・無引用符・属性間の空白が変わらない)**;省略時は現行 `convertImgPath` 挙動(回帰);comment / `<script>` / `<style>` / `<textarea>` 内は注入時も不変。
- [ ] **Step 2(GREEN):** `srcTransform?: (src, filename) => string | null` を追加し、`transformImgTag()` を「`null` 戻りのとき属性の元スライスを出力へそのまま残す」よう変更する(既定の `convertImgPath` ラッパーは常に string を返すため既存挙動は不変)。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 4: 設定スキーマと `convertMarkdownToHtml()` への配線

**Files:** Modify `package.json` / Modify `src/extension.ts`

- [ ] **Step 1:** `package.json` に spec 記載の `markdown-pdf.embedImages` スキーマを追加する。
- [ ] **Step 2:** `convertMarkdownToHtml()` に embed フラグ(`type === 'html' && config === true`)、許可 root 解決(文書の属するワークスペースフォルダ、外なら文書ディレクトリ)、合計 budget クロージャ(`EMBED_IMAGES_TOTAL_MAX_BYTES` から減算)を追加し、`EmbedImagesContext` を組んで image トークン経路へ渡す。
- [ ] **Step 3:** raw HTML 変換の注入を 3 分岐(非 html → 現行 / html + embed → `srcTransform` 付き / html 単独 → undefined)に変更する。embed 用 `srcTransform` は成功時 `dataUri` + budget 消費、不成立時 `null`。
- [ ] **Step 4:** `npm run check` / `npm run build` を実行する。

## Task 5: 検証と完了処理

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。新規コードの全分岐(特にセキュリティ分岐)がテストで網羅されていることをテスト一覧の突き合わせで確認する(カバレッジ計測スクリプトは未整備のためレビューで担保)。
- [ ] **Step 2:** 手動確認(Extension Host、spec の手動確認節どおり): 混在参照文書の embed HTML export → ワークスペース内画像が data URI + 別ディレクトリ移動後も表示;**ワークスペース外参照がフォールバック + warning**;embed 無効で現行出力(回帰);embed のまま PDF export 成功(設定無視);不存在画像で export 完了 + warning。
- [ ] **Step 3:** ユーザーへ develop マージ確認を提示し、**承認後に develop へマージを実行し、develop 上で全検証を再実行する**。
- [ ] **Step 4:** README / README.ja / CHANGELOG の記載要件(spec の該当節: `img[src]` 限定・ワークスペース内限定・サイズ上限・セキュリティ注記)を次期リリース準備の spec/plan へ引き継ぐ。
- [ ] **Step 5:** #358 への返信クローズ文案(md エクスポートではなく自己完結 HTML で目的を満たす読み替えの明示)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- embed 有効 + HTML export で両経路のワークスペース内ローカル画像が data URI 化される(`srcset`・CSS `url()` は文書化された対象外)。
- root 外・シンボリックリンク脱出・非通常ファイル・サイズ超過・decode 失敗・リモート・未知拡張子・fragment 付きはフォールバックし、export 継続。throw しない契約が unit test で固定。
- raw HTML 経路の埋め込み不能 `<img>` は `src` 属性が原文のまま。
- embed 無効時と pdf/png/jpeg 出力は現行出力と一致(既存テスト無修正通過)。
- `npm run test:unit` / `npm run check` / `npm run build` 成功。

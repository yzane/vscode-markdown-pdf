# 画像 base64 埋め込み `markdown-pdf.embedImages` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 改訂 (2026-07-13): Codex レビュー(1巡目)反映(セキュリティ RED 先行、`string | null` srcTransform、承認後マージ実行等)。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)反映(`file:` URL 直接 `fileURLToPath`、`uri` 受け渡し + `resolveEmbedRoot`、`maxFileBytes` 注入、c8 実測)。
>
> 改訂 3 (2026-07-13): Codex レビュー(3巡目)を反映。**`installSanitizeRules()` の `html_inline` 配線タスクを新設**(現行は `html_block` のみ — Critical)。`transformImageHref()` フォールバック再 throw の RED、`realTarget` への stat/read の明記、`resolveEmbedRootPath()` の TDD タスク、新規ロジックの **`src/embed-images.ts` 分離**と `--include` 限定カバレッジを追加。
>
> 改訂 4 (2026-07-13): Codex レビュー(4巡目)を反映。カバレッジ計測を 2 コマンドに分割(`--include` はレポート対象を絞るため、新規モジュールの 80% 強制と既存 2 ファイルの変更行確認を 1 コマンドでは両立できない)。既存ファイル側は `--reporter=html` で branch 位置を確認。

**Goal:** [spec 20260713-03](../specs/20260713-03-embed-images-design.md) に基づき、`markdown-pdf.embedImages`(既定 false)有効時の HTML export で、Markdown image トークンと raw HTML `img[src]`(**`html_block` と `html_inline` の両方**)の許可 root 内ローカル画像を base64 data URI 化する。realpath 包含(親成分単位)+ `realTarget` への stat/read + サイズ上限を初期実装に含める。#358 の再解釈採用。

**Architecture:** 新規ロジックは **`src/embed-images.ts`**(`vscode` 非依存)に分離: MIME マップ・サイズ定数・`embedImageAsDataUri(src, filename, options)`・`resolveEmbedRootPath(workspaceFsPath, documentFsPath)`。正規化は 2 経路(`file:` は生 URL を直接 `fileURLToPath()` / 非 file は fragment・query 分離 → decode 1 回)。`src/markdown-it-sanitize.ts` の `installSanitizeRules()` に optional 第 5 引数 `transformInline?` を追加(後方互換)。`src/utils.ts` の `transformImageHref()` は html 分岐 decode を安全化(embed 失敗フォールバックの再 throw 防止)。合計 budget は `extension.ts` の変換単位クロージャ。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、`c8`(`--include='src/embed-images.ts'` で新規コードに限定計測)、fixture 画像(MIME マップ全種)、既存 `logWarn`/`formatError`。

---

## 対象ブランチ

`feature/embed-images`(`develop` から分岐、`.worktrees/feature-embed-images` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- **Create: `src/embed-images.ts`** — `IMAGE_MIME`、`EMBED_IMAGE_MAX_BYTES` / `EMBED_IMAGES_TOTAL_MAX_BYTES`、`EmbedImageOptions` / `EmbedImageResult` 型、`embedImageAsDataUri()`、`resolveEmbedRootPath()`。`vscode` を import しない。
- **Modify: `src/markdown-it-sanitize.ts`** — `installSanitizeRules()` に optional 第 5 引数 `transformInline?` を追加し、`html_inline` にも変換を適用可能にする(既存呼び出しは無変更で従来挙動)。
- Modify: `src/utils.ts` — `transformImageHref()` の embed 対応 + html 分岐 decode 安全化、`transformHtmlBlock()` / `transformImgTag()` の `string | null` srcTransform 対応(`EmbedImagesContext` 型もここ)。
- Create: `test/unit/embed-image.test.ts` — `embedImageAsDataUri` / `resolveEmbedRootPath` の契約を固定。
- Create: `test/fixtures/embed-images/` — MIME マップ全種のダミー画像 + `..cache/` サブディレクトリ + `img#1.png` 相当のファイル名。
- Modify: 既存 transform 系 unit test / 既存 sanitize テスト — embed ケース・block/inline 統合テスト・回帰ケース。
- Modify: `src/extension.ts` — `convertMarkdownToHtml()` への `uri` 引数追加、`resolveEmbedRoot()` 薄ラッパー、block/inline 注入分岐、合計 budget クロージャ。
- Modify: `package.json` — `markdown-pdf.embedImages` スキーマ追加。c8 devDependency + `test:coverage` スクリプト(wave 内で未導入の場合)。

## Task 0: カバレッジ計測手段の整備(wave 共通・未整備の場合のみ)

**Files:** Modify `package.json`

- [ ] **Step 1:** devDependency に `c8` を追加し、スクリプト `"test:coverage": "c8 --reporter=text --reporter=text-summary npm run test:unit"` を追加する。wave 内の他ブランチで導入済みならスキップ。
- [ ] **Step 2:** `npm run test:coverage` が既存テストで動作することを確認する。

## Task 1: `src/embed-images.ts` を TDD で作成する(セキュリティ要件を最初の RED に含める)

**Files:** Create `test/unit/embed-image.test.ts` / Create fixtures / Create `src/embed-images.ts`

- [ ] **Step 1:** fixture を用意する(MIME マップ全種の最小ダミー、root 外配置、`..cache/` サブディレクトリ + 実ファイル、`img#1.png` 相当のファイル名)。
- [ ] **Step 2(RED - セキュリティ):**
  - root 外参照(`../../outside.png`、root 外絶対パス)→ null。
  - **親成分単位の包含判定**: root 直下の `..cache/image.png` は**実ファイルを作って data URI 化に成功する**(誤拒否検出は成功側で確認)。
  - シンボリックリンク脱出(root 内 `link.png` → root 外実体)→ null(symlink 作成不可環境では skip 可)。
  - 非通常ファイル(ディレクトリ)→ null。
  - サイズ上限: `options.maxFileBytes` 注入で単体上限超 → null。`options.remainingBytes` 不足 → null。
  - **`resolveEmbedRootPath`**: workspace パス指定 → その realpath;未指定 → 文書ディレクトリの realpath;**候補が不存在 → undefined(throw しない)**。
- [ ] **Step 3(RED - 正規化・基本):**
  - MIME マップ全件の table-driven test。
  - `http://` / `https://` / `data:` → null。未知拡張子 → null。不存在 → null。
  - 不正 `%`(`img%zz.png`)→ null(URIError を漏らさない)。
  - Windows ドライブ/UNC パスのスキーム誤判定なし(Windows 実行時)。
  - `file:` URL の直接変換(`file:///...%23...png` → `#` 入りファイル名。decode 先行切り詰めの回帰)。fragment 付き `file:` URL → null。
  - 非 file パスの `%23` ファイル名が壊れない。query 除去。fragment(`sprite.svg#icon`)→ null。
  - 相対パス解決、大文字拡張子 `.PNG`。
- [ ] **Step 4(GREEN):** spec の契約 1〜8 の順序どおり実装する。**包含確認で得た `realTarget` を保持し、`statSync(realTarget)` / `readFileSync(realTarget)` に使う**(解決前パスを確認後に再利用しない — check-then-use 回避)。
- [ ] **Step 5:** `npm run test:unit` で通過を確認する。

## Task 2: `installSanitizeRules()` の inline 配線(Critical 対応)

**Files:** Modify `src/markdown-it-sanitize.ts` / Modify 既存 sanitize テスト

- [ ] **Step 1(RED - MarkdownIt 統合テスト):** MarkdownIt + `installSanitizeRules` で、段落単独の `<img src="a.png">`(= `html_block`)と行内の `text <img src="b.png"> text`(= `html_inline`)を含む Markdown をレンダリングし:
  - `transformBlock` / `transformInline` の両方に置換スタブを渡すと**両方の `src` が変換される**(現行は inline が素通しのため RED になる)。
  - `transformInline` 未指定では inline が従来どおり素通し(後方互換の固定)。
- [ ] **Step 2(GREEN):** `installSanitizeRules()` に optional 第 5 引数 `transformInline?` を追加し、`html_inline` レンダラで sanitize 後に適用する。既存の第 4 引数までの呼び出しは無変更。
- [ ] **Step 3:** `npm run test:unit` で通過(既存 sanitize テストの無修正通過を含む)。

## Task 3: `transformImageHref()` の embed 対応 + decode 安全化

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):**
  - embed 指定 + html でローカル画像 → data URI + `consumeBudget(bytes)` 呼び出し。
  - リモート URL / 埋め込み不能 → decoded フォールバック。
  - **`img%zz.png` + embed 指定 → throw せず元 href が返る**(embed が null を返した後のフォールバック再 throw の回帰テスト)。
  - **embed なしでも `img%zz.png` が throw しない**(html 分岐 decode 安全化。現行は URIError を throw するため RED になる)。
  - 第 4 引数省略で(decode 安全化を除き)現行挙動 — 既存テスト無修正で通ることも確認。
- [ ] **Step 2(GREEN):** html 分岐の decode を `try/catch`(失敗時は元 href 保持)にし、optional 第 4 引数 `embed?: EmbedImagesContext` を実装する。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 4: `transformHtmlBlock()` の `string | null` srcTransform 対応

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):** `srcTransform` が string → 置換;**null → `src` 属性の元スライス保持(単一引用符・無引用符・属性間空白が変わらない)**;省略時は現行挙動;comment / `<script>` / `<style>` / `<textarea>` 内は不変。
- [ ] **Step 2(GREEN):** `srcTransform?: (src, filename) => string | null` を追加し、`transformImgTag()` を null 戻り時に元スライスを残すよう変更する。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 5: 設定スキーマと `extension.ts` への配線

**Files:** Modify `package.json` / Modify `src/extension.ts`

- [ ] **Step 1:** `package.json` に spec 記載の `markdown-pdf.embedImages` スキーマ(ワークスペース外文書は文書ディレクトリという対象範囲文言を含む)を追加する。
- [ ] **Step 2:** `convertMarkdownToHtml()` のシグネチャに `uri: vscode.Uri` を追加し、呼び出し元から渡す。`resolveEmbedRoot(uri)` 薄ラッパー(`embedImages.resolveEmbedRootPath(getWorkspaceFolder(uri)?.uri.fsPath, uri.fsPath)`)を追加し、undefined 時は warning 1 回 + 埋め込み無効。
- [ ] **Step 3:** embed フラグ(`=== true`)→ 合計 budget クロージャ → `EmbedImagesContext` 構築 → image トークン経路へ渡す。`installSanitizeRules` の注入を spec のとおり **block と inline の両方**に配線する(非 html は現行どおり block のみ)。
- [ ] **Step 4:** `npm run check` / `npm run build` を実行する。

## Task 6: 検証と完了処理

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。
- [ ] **Step 2(カバレッジ実測):** `--include` でレポート対象が絞られるため、**2 コマンドに分けて**確認する:
  1. `npx c8 --include='src/embed-images.ts' --check-coverage --branches 80 --lines 80 npm run test:unit` — **新規モジュール単独の** branch/line 80% 以上を強制する(専用モジュールのため既存コードによる希釈がない)。
  2. `npx c8 --include='src/utils.ts' --include='src/markdown-it-sanitize.ts' --reporter=text --reporter=html npm run test:unit` — HTML レポートで既存 2 ファイルの**変更行・変更分岐が uncovered に残っていない**ことを確認する(text の既定出力は未実行 branch の位置を示さない)。
  未達なら不足分岐のテストを追加してから先へ進む。
- [ ] **Step 3:** 手動確認(Extension Host、spec の手動確認節どおり): **段落単独 `<img>` と行内 `<img>` の両方**+ Markdown 画像の混在文書で全ローカル画像が data URI 化;ワークスペース外参照フォールバック + warning;マルチルート;ワークスペース外文書;embed 無効の回帰;PDF export 成功;不存在・不正 `%` 参照で export 完了 + warning。
- [ ] **Step 4:** ユーザーへ develop マージ確認を提示し、承認後に develop へマージを実行し、develop 上で全検証を再実行する。
- [ ] **Step 5:** README / README.ja / CHANGELOG の記載要件を次期リリース準備の spec/plan へ引き継ぐ。
- [ ] **Step 6:** #358 への返信クローズ文案(自己完結 HTML への読み替え明示)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- embed 有効 + HTML export で、image トークン・raw HTML(**block/inline 両方**)の許可 root 内ローカル画像が data URI 化され、MarkdownIt 統合テストで固定されている。
- root 外・symlink 脱出・非通常ファイル・サイズ超過・decode/URL 失敗・リモート・未知拡張子・fragment はフォールバックし、**フォールバック含め throw しない**(`transformImageHref` まで通した回帰テストあり)。
- stat/read が `realTarget` に対して行われる。`resolveEmbedRootPath()` の候補選択・realpath 失敗が unit test で固定されている。
- 埋め込み不能な raw `<img>` の `src` 属性は原文のまま。embed 無効時と pdf/png/jpeg 出力は現行と一致(html 経路の decode 安全化のみ意図的変更)。
- `npm run test:unit` / `npm run check` / `npm run build` 成功 + `src/embed-images.ts` 単独で branch/line 80% 以上 + 変更行の uncovered なし。

# 画像 base64 埋め込み `markdown-pdf.embedImages` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> 改訂 (2026-07-13): Codex レビュー(1巡目)を反映(セキュリティ RED 先行、`string | null` srcTransform、承認後マージ実行等)。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)を反映。`file:` URL は decode を挟まず直接 `fileURLToPath()` へ渡す順序に訂正。`uri` の受け渡しと `resolveEmbedRoot()` を独立 Step 化(realpath 失敗 = 埋め込み無効)。サイズ上限の注入方法を `EmbedImageOptions.maxFileBytes` に確定。カバレッジを c8 実測(branch 含む 80% 以上)に変更。

**Goal:** [spec 20260713-03](../specs/20260713-03-embed-images-design.md) に基づき、`markdown-pdf.embedImages`(既定 false)有効時の HTML export で、Markdown image トークンと raw HTML `img[src]` の両経路の**ワークスペース内**ローカル画像を base64 data URI 化する。許可 root への realpath 包含(親成分単位判定)・通常ファイル判定・サイズ上限(単体 10MB / 合計 100MB)を初期実装に含める。#358 の再解釈採用。

**Architecture:** 埋め込み判定と data URI 化は `src/utils.ts` の `embedImageAsDataUri(src, filename, options: EmbedImageOptions): EmbedImageResult | null`(throw しない、null = フォールバック)に集約する。正規化は 2 経路: **`file:` URL は生文字列を直接 `fileURLToPath()` へ**(decode を挟まない — `fileURLToPath` 自身が percent decode するため、先に decode すると `%23` 入りパスが切り詰められる)、**非 file ローカルパスは「query/fragment 分離(decode 前)→ `decodeURIComponent` 1 回(URIError catch)→ 解決」**。許可 root は `extension.ts` の `resolveEmbedRoot(uri): string | undefined`(workspace フォルダ / 文書ディレクトリの realpath。失敗時 undefined = その変換の埋め込み無効)。合計サイズ budget は変換単位クロージャで追跡し、utils は純粋に保つ。`transformHtmlBlock()` の `srcTransform` は `string | null` 戻りで、`null` 時は `src` 属性の元スライスを保持する。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、`c8`(V8 カバレッジ。tsx と併用可)、fixture 画像(MIME マップ全種のダミー)、既存 `logWarn`/`formatError`。

---

## 対象ブランチ

`feature/embed-images`(`develop` から分岐、`.worktrees/feature-embed-images` に worktree 作成。作成後に root `node_modules` へのジャンクション必須)。

## ファイル構成

- Modify: `src/utils.ts` — `IMAGE_MIME` マップ、`EMBED_IMAGE_MAX_BYTES` / `EMBED_IMAGES_TOTAL_MAX_BYTES` 定数、`EmbedImageOptions` / `EmbedImageResult` 型、`embedImageAsDataUri()`、`transformImageHref()` 第 4 引数(`EmbedImagesContext`)、`transformHtmlBlock()` / `transformImgTag()` の `string | null` srcTransform 対応。
- Create: `test/unit/embed-image.test.ts` — `embedImageAsDataUri` の契約(セキュリティ・正規化含む)を固定。
- Create: `test/fixtures/embed-images/`(または既存 fixture 慣行に合わせた場所)— **MIME マップ全種**(png/jpg/jpeg/gif/svg/webp/bmp/avif/ico)のダミー画像 + `..cache/` サブディレクトリ + `img#1.png` 相当のファイル名。
- Modify: 既存 transform 系 unit test — embed ケースと回帰ケースを追加。
- Modify: `src/extension.ts` — `convertMarkdownToHtml()` への `uri` 引数追加、`resolveEmbedRoot()`、embed フラグ(`=== true`)、合計 budget クロージャ、2 経路への配線。
- Modify: `package.json` — `markdown-pdf.embedImages` 設定スキーマ追加。devDependency に `c8` を追加(wave 内で未導入の場合)+ `test:coverage` スクリプト。

## Task 0: カバレッジ計測手段の整備(wave 共通・未整備の場合のみ)

**Files:** Modify `package.json`

- [ ] **Step 1:** devDependency に `c8` を追加し、スクリプト `"test:coverage": "c8 --reporter=text --reporter=text-summary npm run test:unit"` を追加する(c8 は V8 カバレッジのため `tsx --test` とそのまま併用できる)。wave 内の他ブランチで導入済みなら本 Task はスキップ。
- [ ] **Step 2:** `npm run test:coverage` が既存テストで動作することを確認する。

## Task 1: `embedImageAsDataUri()` を TDD で追加する(セキュリティ要件を最初の RED に含める)

**Files:** Create `test/unit/embed-image.test.ts` / Create fixtures / Modify `src/utils.ts`

- [ ] **Step 1:** fixture を用意する(**MIME マップ全種**の最小ダミーファイル、root 外配置、`..cache/` サブディレクトリ、`img#1.png` 相当のファイル名)。
- [ ] **Step 2(RED - セキュリティ):** 失敗するテストを先に書く:
  - **root 外参照**: `../../outside.png`、root 外絶対パス → null。
  - **親成分単位の包含判定**: root 直下の `..cache/image.png` は**通る**(`startsWith('..')` 素朴判定の誤拒否を検出)。
  - **シンボリックリンク脱出**: root 内の `link.png` → root 外実体 → null(symlink 作成不可の環境では skip 可)。
  - **非通常ファイル**: ディレクトリを指す参照 → null。
  - **サイズ上限**: `options.maxFileBytes` に小さい値(例 16)を注入し、それを超える fixture → null。`options.remainingBytes` 不足 → null。
- [ ] **Step 3(RED - 正規化・基本):**
  - MIME マップ**全件**の table-driven test(正しい MIME の data URI)。
  - `http://` / `https://` / `data:` → null。未知拡張子・拡張子なし → null。不存在 → null(throw しない)。
  - **不正 `%` シーケンス(`img%zz.png`)→ null(URIError を漏らさない)**。
  - **Windows ドライブパス(`C:\...`、`C:/...`)・UNC パスがスキーム誤判定されない**(Windows 実行時)。
  - **`file:` URL の直接変換**: `file:///...%23...png` が `#` 入りファイル名として解決される(decode 先行だと `C:\tmp\a` 型の切り詰めが起きることへの回帰テスト)。fragment 付き `file:` URL → null。
  - **非 file パスの `%23` ファイル名(`img%231.png` → `img#1.png`)が壊れない**(fragment 分離は decode 前)。query 付き(`img.png?v=1`)は除去して解決。**fragment 付き(`sprite.svg#icon`)→ null**。
  - 相対パスの `filename` 基準解決、大文字拡張子 `.PNG`。
- [ ] **Step 4(GREEN):** spec の契約 1〜8 の順序どおり実装する(スキーム判定 → `file:` は生 URL を直接 `fileURLToPath()`(catch)/ 非 file は fragment・query 分離 → decode(catch)→ 解決 → MIME → realpath + 親成分単位包含 → stat(isFile + `maxFileBytes ?? EMBED_IMAGE_MAX_BYTES` + `remainingBytes`)→ read。戻り値 `{ dataUri, bytes } | null`)。
- [ ] **Step 5:** `npm run test:unit` で通過を確認する。

## Task 2: `transformImageHref()` の embed 対応

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):** テスト追加: `EmbedImagesContext` 指定 + html でローカル画像 → data URI + `consumeBudget(bytes)` 呼び出し;リモート URL / 埋め込み不能 → decoded フォールバック;第 4 引数省略で現行挙動(既存テスト無修正で通ることも確認)。
- [ ] **Step 2(GREEN):** spec のとおり optional 第 4 引数 `embed?: EmbedImagesContext` を実装する(`embedImageAsDataUri` へは `{ allowedRoot, remainingBytes: embed.remainingBytes() }` を渡す)。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 3: `transformHtmlBlock()` の `string | null` srcTransform 対応

**Files:** Modify 既存 transform 系 unit test / Modify `src/utils.ts`

- [ ] **Step 1(RED):** テスト追加: `srcTransform` が string を返す → 置換;**`null` を返す → `src` 属性が原文スライスのまま保持される(単一引用符・無引用符・属性間の空白が変わらない)**;省略時は現行 `convertImgPath` 挙動(回帰);comment / `<script>` / `<style>` / `<textarea>` 内は注入時も不変。
- [ ] **Step 2(GREEN):** `srcTransform?: (src, filename) => string | null` を追加し、`transformImgTag()` を「`null` 戻りのとき属性の元スライスを出力へそのまま残す」よう変更する(既定の `convertImgPath` ラッパーは常に string を返すため既存挙動は不変)。
- [ ] **Step 3:** `npm run test:unit` で通過を確認する。

## Task 4: `uri` の受け渡しと `resolveEmbedRoot()`(セキュリティ境界)

**Files:** Modify `src/extension.ts`

- [ ] **Step 1:** `convertMarkdownToHtml()` のシグネチャに `uri: vscode.Uri` を追加し、呼び出し元 `markdownPdf()` のループから `uri` を渡す(現行シグネチャは `filename/type/text/ctx/homeDir` で `uri` を持たない — spec 現状節参照)。
- [ ] **Step 2:** `resolveEmbedRoot(uri): string | undefined` を spec の契約どおり実装する: `vscode.workspace.getWorkspaceFolder(uri)` のフォルダ fsPath、無ければ `path.dirname(uri.fsPath)` を候補とし、`fs.realpathSync()` で実体化して返す。**realpath 失敗時は `undefined` を返し warning ログ**(その変換では埋め込み無効。埋め込み続行はしない)。
- [ ] **Step 3:** VS Code API 依存のため unit test は行わず、Task 6 の手動確認(マルチルート・ワークスペース外文書)で担保する。`npm run check` / `npm run build` を実行する。

## Task 5: 設定スキーマと `convertMarkdownToHtml()` への配線

**Files:** Modify `package.json` / Modify `src/extension.ts`

- [ ] **Step 1:** `package.json` に spec 記載の `markdown-pdf.embedImages` スキーマを追加する。
- [ ] **Step 2:** `convertMarkdownToHtml()` に embed フラグ(`type === 'html' && config === true`)→ `resolveEmbedRoot(uri)`(undefined なら埋め込み無効)→ 合計 budget クロージャ(`EMBED_IMAGES_TOTAL_MAX_BYTES` から減算)→ `EmbedImagesContext` 構築、を追加して image トークン経路へ渡す。
- [ ] **Step 3:** raw HTML 変換の注入を 3 分岐(非 html → 現行 / html + embed(root 解決成功)→ `srcTransform` 付き / それ以外の html → undefined)に変更する。embed 用 `srcTransform` は成功時 `dataUri` + budget 消費、不成立時 `null`。
- [ ] **Step 4:** `npm run check` / `npm run build` を実行する。

## Task 6: 検証と完了処理

- [ ] **Step 1:** `npm run test:unit` / `npm run check` / `npm run build` の全通過。
- [ ] **Step 2(カバレッジ実測):** `npx c8 --include='src/utils.ts' --check-coverage --branches 80 --lines 80 npm run test:unit` 相当で**新規埋め込みコードの branch を含む 80% 以上**を実測確認する(セキュリティ分岐を含むモジュールのため必須。未達なら不足分岐のテストを追加してから先へ進む)。
- [ ] **Step 3:** 手動確認(Extension Host、spec の手動確認節どおり): 混在参照文書の embed HTML export → ワークスペース内画像が data URI + 別ディレクトリ移動後も表示;**ワークスペース外参照がフォールバック + warning**;**マルチルートで文書の属するフォルダが root になる**;**ワークスペース外文書で文書ディレクトリが root になる**;embed 無効で現行出力(回帰);embed のまま PDF export 成功(設定無視);不存在画像で export 完了 + warning。
- [ ] **Step 4:** ユーザーへ develop マージ確認を提示し、**承認後に develop へマージを実行し、develop 上で全検証を再実行する**。
- [ ] **Step 5:** README / README.ja / CHANGELOG の記載要件(spec の該当節: `img[src]` 限定・ワークスペース内限定・サイズ上限・セキュリティ注記)を次期リリース準備の spec/plan へ引き継ぐ。
- [ ] **Step 6:** #358 への返信クローズ文案(md エクスポートではなく自己完結 HTML で目的を満たす読み替えの明示)を作成し、ユーザー確認を得る(投稿は承認後)。

## 受け入れ条件(spec より)

- embed 有効 + HTML export で両経路のワークスペース内ローカル画像が data URI 化される(`srcset`・CSS `url()` は文書化された対象外)。
- root 外・シンボリックリンク脱出・非通常ファイル・サイズ超過・decode/URL 解釈失敗・リモート・未知拡張子・fragment 付きはフォールバックし、export 継続。throw しない契約が unit test で固定。
- `file:` URL が decode を挟まず解決される(`%23` 切り詰め回帰テストあり)。`resolveEmbedRoot()` の realpath 失敗で埋め込みが無効化される。
- raw HTML 経路の埋め込み不能 `<img>` は `src` 属性が原文のまま。
- embed 無効時と pdf/png/jpeg 出力は現行出力と一致(既存テスト無修正通過)。
- `npm run test:unit` / `npm run check` / `npm run build` 成功 + 新規コードの branch 含む 80% 以上の実測カバレッジ。

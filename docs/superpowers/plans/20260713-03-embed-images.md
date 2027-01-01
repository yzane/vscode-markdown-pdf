# 画像埋め込み `markdown-pdf.embedImages` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **改訂 7 (2026-12-29):** spec の改訂 7 に合わせて全面的に書き直した。以前の版は git 履歴(`2b0707e` まで)を参照。

**Goal:** [spec 20260713-03](../specs/20260713-03-embed-images-design.md) に基づき、`markdown-pdf.embedImages`(既定 `false`)がオンの HTML 出力で、ローカル画像を Base64 で埋め込む。

**Architecture:** 分類・読み込み・容量・警告を `src/embed-images.ts` の `createImageEmbedder()` にまとめる(`vscode` 非依存)。`utils.ts` と `markdown-it-sanitize.ts` は、省略可能な引数を1つずつ追加して受け取る。`extension.ts` は書き出しごとに1つ作り、警告を通知する。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、`@vscode/test-cli`、`entities`。カバレッジは Node 標準の `--experimental-test-coverage` を使う(`c8` は追加しない。`tsx` と併用できることを確認済み)。

---

> **実施の記録 (2026-12-29):** 実装時に Superpowers のスキルを呼び出さず、タスクごとのレビューを省いた。レビューは完了後にまとめて行い(Fable 5.2 と Codex GPT-6.2 Sol を含む)、チェック欄は後から実際の結果に合わせて記入した。Task 2 のテストは `utils.test.ts` が長いため `test/unit/embed-images-transform.test.ts` に分け、Task 4 の文書は Task 3 と同じコミットに入れた。

## 前提

- **ブランチ:** `develop` から `feature/embed-images` を作り、`.worktrees/feature-embed-images` で作業する。`node_modules` はリポジトリ直下へのジャンクションを張る。サブエージェントに任せるときは、このブランチ名を渡し、切り替えないよう指示する。
- **spec / plan の置き場所:** `feature/pr-wave1-b-specs` は `develop` に未マージ。実装を始める前に、先にマージするかをユーザーに確認する(マージは要承認)。しない場合は、このブランチの worktree にある文書を参照して進める。
- 依存パッケージを加えるときは、ジャンクション先(リポジトリ直下)の `node_modules` が変わらないよう、`npm install` を worktree で実行しない。`entities@4.5.0` はすでに入っているため、`package.json` と `package-lock.json` の該当行だけを更新し、`npm ls entities` で確認する。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/embed-images.ts`(新規) | `createImageEmbedder()`、`ImageEmbedder`、上限の定数 |
| `src/markdown-it-sanitize.ts` | `transformInline?` を追加 |
| `src/utils.ts` | `transformImageHref()` と `transformHtmlBlock()` に `embedder?` を追加、decode の失敗に対応 |
| `src/extension.ts` | 設定の読み取り、3か所への受け渡し、`notifyEmbedWarnings()` |
| `package.json` / `package-lock.json` | 設定と `entities` |
| `test/unit/embed-images.test.ts`(新規) | 埋め込みの単体テスト |
| `test/unit/utils.test.ts`、`test/unit/markdown-it-sanitize.test.ts`、`test/integration/extension.test.ts` | テストの追加 |
| `guide/{en,ja}/options.md`、`usage.md`、`styling.md`、`test/fixtures/guide-published-anchors.txt`、`CHANGELOG.md` | 文書 |
| `docs/pr-triage-wave1.md`、`docs/issue-triage-wave2.md` | 返信案と進捗 |

## Task 1: `src/embed-images.ts`

テスト用のファイルは `fs.mkdtempSync()` で作り、テスト後に消す(リポジトリに画像を足さない)。

- [x] **Step 1(RED — 分類):** `embedSrc()` について次を固定する。
  - `null` で警告なし: 空文字、`https://…`、`HTTP://…`、`data:…`、`//cdn.example/a.png`。
  - `null` で警告あり: `sprite.svg#icon`、`img%FF.png`、`img%zz.png`、`file:///…#x`、存在しないファイル、`a.txt`、拡張子なし、フォルダ。
  - 埋め込む: `a.png`、`A.PNG`、`a%23b.png`(ファイル名は `a#b.png`)、`a.png?raw=true`、`it's.png`、日本語名、`images%5Ca.png`、`../outside.png`、絶対パス、`file:` URL(`%23` を含む名前も)。
  - 拡張子9種の MIME(表形式のテスト)。
- [x] **Step 2(RED — 安全性と上限):**
  - 別の共有の UNC(Windows のみ、ほかは skip): `\\192.0.2.1\share\a.png`、`%5C%5C192.0.2.1%5Cshare%5Ca.png`、`%2F%2F192.0.2.1/share/a.png`、`file://192.0.2.1/share/a.png`。`mock.method(fs, …)` で `realpathSync` / `statSync` / `readFileSync` が**0回**であることを確認する(実際に接続しないよう、呼ばれたら例外を投げるスタブにする)。
  - 文書が同じ共有にあるときは UNC の判定を通る(スタブが呼ばれることで確認。共有名の大文字小文字が違っても通る)。
  - `logo.png` → `.env` のシンボリックリンクは失敗(作れない環境は skip)。
  - `limits` を小さくして、1ファイルの上限と合計の上限を別々に確認する。上限で失敗した画像は残り容量を減らさない。
  - 警告に `src` と理由が入り、一時フォルダの絶対パスが入らない。長い `src` は切られる。
- [x] **Step 3(RED — 生 HTML 用):** `embedHtmlAttribute()` は `a&amp;b.png` を `a&b.png` として読む。`a&amp;amp;b.png` は1回だけ decode する。`checkSrcset()` は `dark.png`、`a.png 1x, https://x/b.png 2x` で警告し、`https://x/a.png 1x`、`//cdn/a.png`、`data:…` では警告しない。
- [x] **Step 4:** 失敗することを確認する: `npx tsx --test test/unit/embed-images.test.ts`
- [x] **Step 5(GREEN):** spec の「分類」「読み込み」の順序どおりに実装する。関数は分類・読み込み・組み立てに分け、それぞれ 50 行未満にする。`package.json` / `package-lock.json` に `entities` を加える。
- [x] **Step 6:** テストとカバレッジを確認する。

  ```bash
  npx tsx --test --experimental-test-coverage --test-coverage-include=src/embed-images.ts --test-coverage-lines=80 --test-coverage-branches=80 test/unit/embed-images.test.ts
  ```

- [x] **Step 7:** コミット: `feat: add image embedder for HTML output`

## Task 2: 変換処理への組み込み

- [x] **Step 1(RED — `installSanitizeRules`):** 1行だけの `<img src="a.png">` と文中の `text <img src="b.png"> text` を MarkdownIt で変換する。`transformInline` を渡すと文中も変換され、省略すると現行どおり変換されない。
- [x] **Step 2(RED — `transformImageHref`):** `embedder` があり埋め込めるとき data URI を返す。`null` のとき現行の結果を返す。`embedder` の有無にかかわらず `img%FF.png` で例外を投げず、元の `href` を返す。`pdf` では `embedder` を呼ばない。
- [x] **Step 3(RED — `transformHtmlBlock`):** `embedder` があるとき、`src` だけが置き換わる。`null` なら出力が入力と完全に一致する(引用符の種類、引用符なし、`a&amp;b.png`、空白)。`<div/>` が変わらない。コメント・`script`・`style`・`textarea` の中は変わらない。`img` と `source` の `srcset` が `checkSrcset()` に渡る。
- [x] **Step 4(GREEN):** 実装する。`utils.ts` から `embed-images.ts` は `import type` だけにする。
- [x] **Step 5:** `npm run test:unit` と `npm run check`。既存のテストは変更しない。
- [x] **Step 6:** コミット: `feat: let the HTML transforms embed images`

## Task 3: 設定と通知

- [x] **Step 1:** `package.json` に spec の設定を追加し、`guide/{en,ja}/options.md` に見出しと一覧表の行を追加する(同時でないと `guide-structure.test.ts` が失敗する)。
- [x] **Step 2(RED — 結合):** `test/integration/extension.test.ts` に追加する。既存の `stylesInline` のテストと同じく、設定は `finally` で元に戻し、作ったファイルは消す。
  - 一時的な文書 `_embed-images.md` を `fixtures` に作る: 画像記法、ブロックの `img`、文中の `img`、文書フォルダの外の画像(`../_embed-outside.png`)、存在しない画像、`https://example.com/a.png`。
  - HTML を書き出し、前の4つが `data:image/png;base64,` になり、後の2つが元のまま残ることを確認する。
  - 設定がオンのまま PDF を書き出せることを確認する。
- [x] **Step 3(GREEN):** `convertMarkdownToHtml()` で `embedder` を作って3か所に渡し、戻り値に `embedWarnings` を加える。`markdownPdf()` のループで `html` の警告を保持し、最後に `notifyEmbedWarnings()` を呼ぶ。通知の文面: `N image(s) could not be embedded in the HTML file and stay links.` と「Show Details」。
- [x] **Step 4:** `npm run check`、`npm run build`、`npm run test:unit`、`npm run test:integration`。
- [x] **Step 5:** コミット: `feat: add markdown-pdf.embedImages option`

## Task 4: 文書

- [x] **Step 1:** spec の「文書」に従い、`usage.md`(英日、`embed-images` のアンカー)、`styling.md`(英日)、`guide-published-anchors.txt`、`CHANGELOG.md` を更新する。
- [x] **Step 2:** 英日で見出し・アンカー・一覧表がそろっていることを `npm run test:unit` と目視で確認する。
- [x] **Step 3:** コミット: `docs: document embedImages`

## Task 5: 確認と完了処理

- [x] **Step 1:** 全体を確認する: `npm run test:unit`、`npm run check`、`npm run build`、`npm run test:integration`、Task 1 のカバレッジ。
- [ ] **Step 2:** 手動で確認する(spec の「テスト」の手動の項)。 **一部のみ:** 別フォルダへ移した HTML の表示は確認済み(2026-12-29)。画面の通知は未確認。
- [x] **Step 3:** コードレビューを行い、指摘に対応する。
- [x] **Step 4:** 返信案を feature ブランチの棚卸し文書に書く(英語の本文と確認用の和訳)。`develop` にしか入っていないものを、リリース済みと書かない。
  - `docs/issue-triage-wave2.md` の #236: 要望どおりの設定を追加し、次のリリースに含まれること。
  - `docs/pr-triage-wave1.md` の #358(B-7): Markdown の書き出しは採用せず、HTML への埋め込みで対応したこと。
- [x] **Step 5:** ユーザーに `develop` へのマージを確認する。承認後にマージし、`develop` 上で Step 1 をもう一度行う。プッシュは別に指示があるまで行わない。
- [x] **Step 6:** 返信の投稿はユーザーが行う(#358 は 2026-12-29、#236 は 2027-01-01 に返信・クローズ済み)。spec と棚卸し文書の進捗を更新する。

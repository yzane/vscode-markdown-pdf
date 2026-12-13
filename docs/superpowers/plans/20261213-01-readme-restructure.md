# README の再構成と利用者向けガイドの新設(第1段階)実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** README(英日)を新規ユーザー向けの紹介と最初の変換までの手順に絞り、詳細を `guide/en/` と `guide/ja/` の Markdown に分け、R1〜R14 を取り込む。

**Architecture:** 文書の移動が中心。先に「構造を検査する単体テスト」(英日の一致、リンク切れ、設定キーの掲載、旧アンカーの受け皿)を作り、そのテストを通しながら内容を移す。README の見出しに依存していたプレビュー画像の生成は、読み取り元をガイドに切り替える。

**Tech Stack:** Markdown、TypeScript、`node:test` + `assert`(`npm run test:unit` = `tsx --test test/unit/**/*.test.ts`)、`vsce`。

**Spec:** `docs/superpowers/specs/20261213-01-readme-restructure-design.md`(以下「設計書」。章番号はこの文書のもの)。設計書 8 章(GitHub Pages)は本計画の対象外。

## Global Constraints

- 作業ブランチは `feature/readme-restructure`、作業場所は `.worktrees/feature-readme-restructure`。ブランチを切り替えない。`develop` / `master` に直接コミットしない。マージはユーザーの承認後。プッシュしない。
- 基準は `develop` の `617d2ff` の `README.md` / `README.ja.md`。棚卸しブランチの README は古いので使わない。
- コミットメッセージは conventional commits(`docs:` / `test:` / `refactor:` / `chore:`)。Co-Authored-By などの帰属行は付けない。
- コードコメントは英語。
- ガイドの内容を変えるときは、英語版と日本語版を同じコミットで更新する。
- `docs/` 配下の既存ファイルは、`docs/release-process.md` と本計画・設計書を除いて変更しない。`src/extension.ts` のエラーメッセージ内の URL は変えない。
- 内容は原則そのまま移す。文章の訂正・追記は R1〜R14 と、使い方の説明の書き直し(設計書 5.2)に限る。
- 明示アンカーは `<a id="名前"></a>` の形で見出しの直前に置く。名前は英小文字・数字・ハイフンのみで、英日共通。
- 改ページの記法は `<div class="page"></div>` に統一する。
- 返信用の URL の形: `https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/<en|ja>/<ファイル名>.md#<アンカー>`。
- ガイドのファイル名(各言語8つ): `features.md` `options.md` `usage.md` `styling.md` `headers-footers.md` `chromium.md` `troubleshooting.md` `migration.md`。加えて各言語の目次 `README.md` と、言語の入口 `guide/README.md`。

## Review Focus

仕様が暗に求めているが、素朴な実装では落としやすい点。各項目のテストは、所有するタスクに入れてある。

1. **コードブロック内の記述をアンカーやリンクとして拾う。** オプションの例には HTML や Markdown の断片が多い。フェンス付きコードブロックとインラインコードの中は検査対象から外れること(Task 1)。
2. **同じ見出しが複数ある README の旧アンカー。** `### 2.2.0` や `### List` は2回出てくるので、GitHub は `220` と `220-1` のように連番を付ける。旧アンカーの一覧がこの連番を含むこと(Task 1)。
3. **日本語の見出しのアンカー。** `README.ja.md` の `## 仕様変更` などは日本語のままアンカーになる。旧アンカーの一覧と受け皿が日本語でも機能すること(Task 1、Task 5)。
4. **`ja/` や README からの画像の相対パス。** `guide/ja/*.md` からは `../images/…`、README からは `guide/images/…`。リンク検査が画像ファイルの存在も確かめること(Task 1、Task 2)。
5. **見出しにならない設定キー。** `markdown-pdf.margin.top` などは複数まとめて説明されている。掲載の検査は「見出しであること」ではなく「`options.md` にキーの文字列があること」で行うこと(Task 3)。

---

## ファイル構成

| ファイル | 役割 |
|---|---|
| `test/unit/helpers/guide-docs.ts`(新規) | Markdown からアンカーとリンクを取り出す検査用の関数 |
| `test/unit/guide-docs.test.ts`(新規) | 上記の関数のテスト |
| `test/unit/guide-structure.test.ts`(新規) | ガイドと README の構造の検査(設計書 5.8 の 1〜6) |
| `test/fixtures/readme-legacy-anchors.en.txt` / `.ja.txt`(新規) | 再構成前の README の見出しアンカー一覧(固定) |
| `test/fixtures/guide-published-anchors.txt`(新規) | 変えない約束をした明示アンカーの一覧(`ファイル名#アンカー`、1行1件、追記のみ) |
| `guide/README.md`、`guide/en/*.md`、`guide/ja/*.md`(新規) | 利用者向けガイド |
| `guide/images/`(新規。`images/` から移動) | README とガイドで共用する画像 |
| `README.md`、`README.ja.md` | 紹介に絞って書き直す |
| `src/readme-previews.ts`、`test/unit/readme-previews.test.ts`、`test/sample/update-readme-previews.ts` | 読み取り元と書き出し先の変更 |
| `.vscodeignore`、`test/unit/vscodeignore.test.ts` | `guide/**` を除外 |
| `AGENTS.md`、`docs/release-process.md`、`CHANGELOG.md` | 規約と手順の更新 |

---

### Task 1: 検査用の関数と、旧アンカーの一覧

**Files:**
- Create: `test/unit/helpers/guide-docs.ts`
- Create: `test/unit/guide-docs.test.ts`
- Create: `test/fixtures/readme-legacy-anchors.en.txt`、`test/fixtures/readme-legacy-anchors.ja.txt`

**Interfaces:**
- Consumes: `Slug(text: string): string`(`src/utils.ts`。GitHub 互換のアンカー名を作る既存の関数)
- Produces(すべて `test/unit/helpers/guide-docs.ts` から export):
  - `stripCode(markdown: string): string` — フェンス付きコードブロック(バッククォート3個以上、または `~~~`)とインラインコードを取り除いた本文を返す。改行コードは LF にそろえる。
  - `extractExplicitAnchors(markdown: string): string[]` — `<a id="…"></a>` の名前を出現順に返す。
  - `extractHeadingAnchors(markdown: string): string[]` — 見出し(`#`〜`######`)のアンカー名を出現順に返す。同じ名前の2回目以降には `-1`、`-2` … を付ける。
  - `extractLinks(markdown: string): { target: string; anchor: string | null }[]` — Markdown のリンクと画像(`[…](…)`、`![…](…)`)、および `<img src="…">` を返す。`http:` `https:` `mailto:` で始まるものは除く。`#x` だけのリンクは `target: ''`。
  - `listGuideFiles(lang: 'en' | 'ja'): string[]` — `guide/<lang>/` の `.md` ファイル名を昇順で返す。フォルダが無ければ空配列。
  - `GUIDE_ROOT: string`、`REPO_ROOT: string` — 絶対パス。

- [ ] **Step 1: 失敗するテストを書く**(`test/unit/guide-docs.test.ts`)

```ts
describe('guide-docs helpers', function () {
  it('ignores anchors and links inside fenced and inline code', function () {
    const md = [
      '<a id="real"></a>', '## Real', '[ok](options.md#styles-path)',
      '```html', '<a id="fake"></a>', '[no](missing.md)', '```',
      'Inline `<a id="fake2"></a>` and `[no](missing2.md)`.',
    ].join('\r\n');
    assert.deepStrictEqual(extractExplicitAnchors(md), ['real']);
    assert.deepStrictEqual(extractLinks(md), [{ target: 'options.md', anchor: 'styles-path' }]);
  });

  it('numbers duplicate heading anchors the way GitHub does', function () {
    const md = '## What\'s New\n### 2.2.0\n## Breaking Changes\n### 2.2.0\n### List\n### List\n';
    assert.deepStrictEqual(extractHeadingAnchors(md), ['whats-new', '220', 'breaking-changes', '220-1', 'list', 'list-1']);
  });

  it('keeps Japanese headings and option headings as anchors', function () {
    assert.deepStrictEqual(
      extractHeadingAnchors('## 仕様変更\n#### `markdown-pdf.headerTemplate`\n'),
      ['仕様変更', 'markdown-pdfheadertemplate']
    );
  });

  it('returns images and anchor-only links, and skips external URLs', function () {
    const md = '![a](../images/math.png)\n<img src="images/banner.png" alt="x">\n[top](#chromium)\n[ext](https://example.com/a.md)\n';
    assert.deepStrictEqual(extractLinks(md), [
      { target: '../images/math.png', anchor: null },
      { target: 'images/banner.png', anchor: null },
      { target: '', anchor: 'chromium' },
    ]);
  });
});
```

- [ ] **Step 2: 失敗を確かめる**

Run: `npx tsx --test test/unit/guide-docs.test.ts`
Expected: FAIL(モジュールが無い)

- [ ] **Step 3: `test/unit/helpers/guide-docs.ts` を実装する**

見出しのアンカーは `Slug()` に見出しの文字列(`#` と前後の空白を除いたもの)を渡して作る。`Slug()` の結果が上のテストの期待と違う場合は、GitHub 上の現行 README の実際のアンカー(`#whats-new`、`#markdown-pdfheadertemplate`)に合うほうを正とし、関数の中で差を吸収する。`src/utils.ts` は変えない。

- [ ] **Step 4: 通ることを確かめる**

Run: `npx tsx --test test/unit/guide-docs.test.ts`
Expected: PASS(4件)

- [ ] **Step 5: 旧アンカーの一覧を作る**

`git show 617d2ff:README.md` と `git show 617d2ff:README.ja.md` の内容に `extractHeadingAnchors` をかけ、結果を1行1件で `test/fixtures/readme-legacy-anchors.en.txt` と `.ja.txt` に保存する(その場かぎりのスクリプトでよい。スクリプトはコミットしない)。

確認: 英語版の一覧に `chromium`、`markdown-pdfhighlightstyle`、`faq`、`options`、`page-break`、`220-1` が含まれること。日本語版に `chromium` と `markdown-pdfhighlightstyle` が含まれること。

- [ ] **Step 6: コミット**

```bash
git add test/unit/helpers/guide-docs.ts test/unit/guide-docs.test.ts test/fixtures/readme-legacy-anchors.en.txt test/fixtures/readme-legacy-anchors.ja.txt
git commit -m "test: add markdown anchor and link helpers for guide checks"
```

---

### Task 2: ガイドの骨組みと構造の検査

**Files:**
- Create: `guide/README.md`、`guide/en/README.md`、`guide/ja/README.md`、`guide/en/<8ファイル>`、`guide/ja/<8ファイル>`
- Create: `test/unit/guide-structure.test.ts`、`test/fixtures/guide-published-anchors.txt`(空ファイル)
- Modify: `.vscodeignore`、`test/unit/vscodeignore.test.ts`

**Interfaces:**
- Consumes: Task 1 の関数すべて
- Produces: `test/unit/guide-structure.test.ts` の検査(以降のタスクはこれを通し続ける)。`guide-published-anchors.txt` の書式は `options.md#styles-path` のように言語を含めない。

- [ ] **Step 1: 失敗するテストを書く**(`test/unit/guide-structure.test.ts`)

```ts
const TOPIC_FILES = ['chromium.md', 'features.md', 'headers-footers.md', 'migration.md',
  'options.md', 'styling.md', 'troubleshooting.md', 'usage.md'];

describe('guide structure', function () {
  it('has the same files in en and ja', function () {
    assert.deepStrictEqual(listGuideFiles('en'), ['README.md', ...TOPIC_FILES].sort());
    assert.deepStrictEqual(listGuideFiles('ja'), listGuideFiles('en'));
  });

  it('has the same explicit anchors in en and ja for every file', function () { /* per file: sorted sets equal, no duplicates within a file */ });

  it('resolves every relative link and image in guide/ and both READMEs', function () {
    /* for each .md under guide/ plus README.md and README.ja.md:
       target file exists relative to the linking file (decode %20 etc.);
       if anchor != null and the target is a .md file, the anchor is in
       extractExplicitAnchors ∪ extractHeadingAnchors of the target */
  });

  it('keeps every published anchor in both languages', function () { /* each line of guide-published-anchors.txt exists in en and ja */ });

  it('links each page to its counterpart in the other language', function () {
    /* guide/en/X.md links to ../ja/X.md and guide/ja/X.md links to ../en/X.md */
  });
});
```

`test/unit/vscodeignore.test.ts` に、`guide/README.md` と `guide/en/options.md` がパッケージから除外されることの検査を、既存の検査と同じ書き方で足す。

- [ ] **Step 2: 失敗を確かめる**

Run: `npx tsx --test test/unit/guide-structure.test.ts test/unit/vscodeignore.test.ts`
Expected: FAIL(`guide/` が無い)

- [ ] **Step 3: 骨組みを作る**

- `guide/README.md`: 見出し `# Markdown PDF Guide` と、`en/README.md`(English)・`ja/README.md`(日本語)へのリンク。
- `guide/en/README.md` / `guide/ja/README.md`: 8ファイルへのリンクと1行ずつの説明、リポジトリ直下の README へ戻るリンク(`../../README.md` / `../../README.ja.md`)。
- 話題ごとの各ファイル: `# タイトル` と、相手言語の同名ファイルへのリンク1行だけを置く(本文は Task 3 以降)。英語は `[日本語](../ja/<同名>)`、日本語は `[English](../en/<同名>)`。
- `.vscodeignore` の「Documentation and samples」の並びに `guide/**` を足す。

- [ ] **Step 4: 通ることを確かめる**

Run: `npm run test:unit`
Expected: PASS(既存のテストを含む)

- [ ] **Step 5: コミット**

```bash
git add guide test/unit/guide-structure.test.ts test/unit/vscodeignore.test.ts test/fixtures/guide-published-anchors.txt .vscodeignore
git commit -m "docs: scaffold user guide with structure checks"
```

---

### Task 3: 内容をガイドへ移す(英日)

設計書 5.3 の表に従い、`README.md` → `guide/en/`、`README.ja.md` → `guide/ja/` へ内容を写す。この時点では README の本文は消さない(Task 5 で書き直す)。画像だけは先に移すので、README の画像パスをこのタスクで直す。

**Files:**
- Modify: `guide/en/<8ファイル>`、`guide/ja/<8ファイル>`
- Move: `images/{checkbox.png,container.png,PlantUML.png,mermaid.png,math.png,usage1.gif,usage2.gif,settings.gif}` → `guide/images/`(`git mv`)
- Modify: `README.md`、`README.ja.md`(画像パスのみ)、`test/unit/guide-structure.test.ts`

**Interfaces:**
- Consumes: Task 2 の構造検査
- Produces:
  - `guide/en/features.md` に、見出し `### Checkbox` `### Container` `### PlantUML` `### Mermaid` `### Math`(この文字列・この階層で固定。Task 4 が読む)。各節の最初のコードブロックは現行 README と同じ内容・同じ順序のまま。
  - `guide/<lang>/options.md` に、現行 README の全オプションの節。各オプションの見出しは現行と同じ `` #### `markdown-pdf.xxx` `` の形を保つ(GitHub 上のアンカー `#markdown-pdfxxx` が今と同じになる)。
  - 各話題ファイル内の節の対応は設計書 5.3 のとおり。

- [ ] **Step 1: 設定キーの掲載テストを足す**(`test/unit/guide-structure.test.ts`)

```ts
it('documents every configuration key in options.md (en and ja)', function () {
  const keys = Object.keys(require('../../package.json').contributes.configuration.properties);
  for (const lang of ['en', 'ja'] as const) {
    const text = fs.readFileSync(path.join(GUIDE_ROOT, lang, 'options.md'), 'utf-8');
    const missing = keys.filter((k) => !text.includes(k));
    assert.deepStrictEqual(missing, [], lang + ' options.md is missing keys');
  }
});
```

Run: `npx tsx --test test/unit/guide-structure.test.ts`
Expected: FAIL(43キーすべてが missing)

- [ ] **Step 2: 画像を移し、README の画像パスを直す**

`git mv` で上記8ファイルを `guide/images/` へ移す。`README.md` / `README.ja.md` の該当の `images/…` を `guide/images/…` に書き換える。`images/banner*.png|svg`、`images/icon.*` は動かさない。

- [ ] **Step 3: 英語の内容を移す**

設計書 5.3 の表のとおりに `README.md` の各節を `guide/en/` の各ファイルへ写す。そのとき:

- README 内リンク(`#markdown-pdfstyles` など)は、移動先に合わせて `options.md#markdown-pdfstyles` のような相対リンクに直す。同じファイル内なら `#…` のまま。
- 画像は `../images/…` で参照する。
- `features.md` の Checkbox / Container / PlantUML / Mermaid / Math の見出しは `###` にし、その上の分類見出し(Basic syntax extensions など)を `##` にする。
- 文章は変えない(R の訂正は Task 6 以降)。例外は `usage.md` で、現行の Usage と Extension Settings をもとに重複を整理して書く。全コマンドの一覧は1回だけ載せ、コマンドパレットとメニューのどちらからも同じコマンドが使えると説明する。自動変換、設定の変え方、診断コマンドも載せる。書く前に、コマンドの表示名(`package.json` の `contributes.commands`)、`convertOnSave` の反映に再起動が要るか(`src/` で設定を読むタイミング)、設定画面の開き方を確かめ、現行と違う点は「検証記録」に書く。ただし `<div class="page"/>` を区切りとして置いている箇所(節と節の間の改ページ用)は写さない。改ページ機能の説明として書かれている箇所はそのまま写す。
- 現行の Options 冒頭の一覧表(`### List`)は `options.md` の先頭に置き、リンクを同ファイル内のアンカーに保つ。

- [ ] **Step 4: 日本語の内容を移す**

`README.ja.md` について Step 3 と同じことを `guide/ja/` に行う。見出しの階層とファイル内の節の順序は英語版にそろえる。

- [ ] **Step 5: 通ることを確かめる**

Run: `npm run test:unit`
Expected: PASS(設定キーの掲載、リンク切れ、英日の一致を含む)

- [ ] **Step 6: 写し漏れを確かめる**

その場かぎりのスクリプトで、`git show 617d2ff:README.md` の空でない行のうち、`guide/en/*.md` のどこにも無い行を列挙する(前後の空白は無視)。`README.ja.md` と `guide/ja/*.md` についても同じ。残ってよいのは次だけ:

- 目次、What's New、Breaking Changes、バナー、冒頭の説明、Change Log / License / Sponsor / Special thanks(README に残る部分)
- リンクや画像パスを書き換えた行、見出しの階層を変えた行、区切り用の `<div class="page"/>`
- Usage と Extension Settings の行(`usage.md` で書き直したもの。コマンド名・設定名が `usage.md` にすべて出ていることは目で確かめる)

それ以外の行が出たら写し漏れなので直す。残った行の件数と内訳を、本計画の末尾「検証記録」に書く。

- [ ] **Step 7: コミット**

```bash
git add guide images README.md README.ja.md test/unit/guide-structure.test.ts docs/superpowers/plans/20261213-01-readme-restructure.md
git commit -m "docs: move feature, option, usage and FAQ details into the user guide"
```

---

### Task 4: プレビュー画像の生成元をガイドに切り替える

**Files:**
- Modify: `src/readme-previews.ts`(`extractReadmePreviewSources` の中の見出し文字列)
- Modify: `test/unit/readme-previews.test.ts`
- Modify: `test/sample/update-readme-previews.ts`

**Interfaces:**
- Consumes: Task 3 の `guide/en/features.md` の5つの見出し(`### Checkbox` など)
- Produces: `extractReadmePreviewSources(markdown)` は `guide/en/features.md` の内容を受け取る。関数名と戻り値の形は変えない。

- [ ] **Step 1: テストを変えて失敗させる**

`test/unit/readme-previews.test.ts` の `README_SNIPPET` と `extractReadmeSection` の呼び出しで、5つの見出しを `####` から `###` に変える。次のテストを足す:

```ts
it('extracts all preview sources from the real guide/en/features.md', function () {
  const markdown = fs.readFileSync(path.resolve(__dirname, '..', '..', 'guide', 'en', 'features.md'), 'utf-8');
  const sources = extractReadmePreviewSources(markdown);
  for (const key of ['plantuml', 'mermaid', 'checkbox', 'container', 'math'] as const) {
    assert.ok(sources[key].trim().length > 0, key + ' source is empty');
  }
  assert.match(sources.plantuml, /@startuml/);
});
```

Run: `npx tsx --test test/unit/readme-previews.test.ts`
Expected: FAIL(`Section not found: #### PlantUML`)

- [ ] **Step 2: 実装を変える**

- `src/readme-previews.ts`: `extractReadmePreviewSources` 内の5つの見出しを `###` に変える。
- `test/sample/update-readme-previews.ts`: 読み取り元を `guide/en/features.md`、書き出し先を `guide/images` にする(定数名は `PREVIEW_SOURCE_MD` と `IMAGES_DIR`)。

- [ ] **Step 3: 通ることを確かめる**

Run: `npm run test:unit`
Expected: PASS

`npm run update-readme-previews` は外部サーバー(PlantUML、Mermaid)と Chromium を使うので、実行できる環境なら実行し、`guide/images/` の5画像が更新され `images/` に新しいファイルが出来ないことを確かめる。実行できない場合は、その旨を「検証記録」に書く。

- [ ] **Step 4: コミット**

```bash
git add src/readme-previews.ts test/unit/readme-previews.test.ts test/sample/update-readme-previews.ts
git commit -m "refactor: read preview sources from the user guide"
```

---

### Task 5: README(英日)を紹介に絞って書き直す

**Files:**
- Modify: `README.md`、`README.ja.md`、`test/unit/guide-structure.test.ts`

**Interfaces:**
- Consumes: Task 1 の旧アンカー一覧、Task 3 のガイド
- Produces: 設計書 5.2 の構成の README。旧アンカーの受け皿。

- [ ] **Step 1: 失敗するテストを書く**(`test/unit/guide-structure.test.ts`)

```ts
describe('README', function () {
  for (const [file, fixture] of [['README.md', 'readme-legacy-anchors.en.txt'], ['README.ja.md', 'readme-legacy-anchors.ja.txt']]) {
    it(file + ' keeps every anchor the pre-restructure README had', function () {
      /* legacy anchors ⊆ extractHeadingAnchors(readme) ∪ extractExplicitAnchors(readme) */
    });
    it(file + ' has no page-break divider and stays an overview', function () {
      const text = fs.readFileSync(path.join(REPO_ROOT, file), 'utf-8');
      assert.ok(!/<div class="page"\s*\/>/.test(text));
      assert.ok(!/^#### `markdown-pdf\./m.test(text), 'option reference belongs in guide/');
    });
  }
});
```

Run: `npx tsx --test test/unit/guide-structure.test.ts`
Expected: 2つ目(`#### \`markdown-pdf.` が残っている)が FAIL。1つ目はまだ PASS。

- [ ] **Step 2: `README.md` を書き直す**

構成は設計書 5.2 のとおり(見出しは `## What's New` `## Breaking Changes` `## Features` `## Getting Started` `## Chromium` `## Documentation` `## [Change Log](CHANGELOG.md)` `## License` `## Sponsor` `## Special thanks`)。

- What's New / Breaking Changes: 現行の項目を保ち、各行末のリンクをガイドの該当節へ張り替える(Breaking Changes は `guide/en/migration.md` の該当節)。
- Features: 4つの分類(出力形式、見た目のカスタマイズ、記法の拡張、図と数式)。各機能は「1〜3行の説明、最小の例(コードブロック1つまで)、画像(あるもの)、ガイドへのリンク」。書き方の細かい規則、オプション名の羅列は書かない。
- Getting Started: 設計書 5.2 の流れで新しく書く。番号付きの4手順(インストール、Markdown を開く、コマンドパレットで `Export (pdf)`、同じフォルダに PDF が出来て初回は Chromium が自動で用意される)と `usage1.gif`。続けて「ほかの方法」(右クリックメニュー、ほかの形式、保存時の自動変換、設定の変え方)を1〜2行ずつ書き、`guide/en/usage.md` の該当節へリンクする。事実関係は Task 3 で確かめた内容に合わせる。節の先頭に、旧アンカー `usage` `command-palette` `menu` `auto-convert` `extension-settings` の受け皿(`<a id>`)を置く(日本語版は `.ja.txt` の対応するアンカー)。
- Chromium: 3〜5行の要約と `guide/en/chromium.md` へのリンク。
- Documentation: ガイドの8ファイルへのリンク一覧。先頭に旧アンカーの受け皿を置く。新しい README で見出しとして残らない旧アンカー(Getting Started に置いたものを除く)すべてについて `<a id="…"></a>` を1行に10個程度ずつ並べる。直後に「以前この README にあった詳細はガイドへ移した」という1文を置く。
- 目次、区切り用の `<div class="page"/>`、Known Issues 節は置かない(Known Issues の内容は Task 3 で `troubleshooting.md` に写してある。扱いは Task 8)。
- ガイドへのリンクは相対パス(`guide/en/options.md#…`)。
- 目安は 200〜250 行。300 行を超えたら Features を削る。

- [ ] **Step 3: `README.ja.md` を同じ構成で書き直す**

見出しは現行の日本語版の表記(`## 仕様変更`、`## 機能` など)を踏襲し、リンク先は `guide/ja/…`。旧アンカーの受け皿は `.ja.txt` の一覧から作る。

- [ ] **Step 4: 通ることを確かめる**

Run: `npm run test:unit`
Expected: PASS

確認: `README.md` と `README.ja.md` の行数が 300 以下。`#chromium` が見出しとして、`#markdown-pdfhighlightstyle` が明示アンカーとして両方にあること(旧アンカーのテストが保証する)。

- [ ] **Step 5: コミット**

```bash
git add README.md README.ja.md test/unit/guide-structure.test.ts
git commit -m "docs: rewrite README as an overview that links to the user guide"
```

---

### Task 5b: 使い方の画像を撮り直す

設計書 5.2「古い画像を撮り直す」のとおり。Task 5 のあと、どの時点で行ってもよい(ほかのタスクを止めない)。

**Files:**
- Replace: `guide/images/usage1.gif`
- Create: `guide/images/usage2.png`、`guide/images/settings.png`
- Delete: `guide/images/usage2.gif`、`guide/images/settings.gif`
- Modify: `README.md`、`README.ja.md`、`guide/{en,ja}/usage.md`(画像の参照)

- [ ] **Step 1: 撮る内容を決めて書き出す**

撮影用の Markdown は `sample/` の既存ファイルから1つ選ぶ。3つの画像それぞれについて、画面の状態と操作を箇条書きにする(「検証記録」に残す)。共通の条件: 現行の安定版 VS Code、既定の配色テーマ(ライト)、ウィンドウ幅は README で読める大きさ(横 800〜1000px 程度)、個人名やローカルのパスが写らないこと。

- `usage1.gif`: Markdown を開く → コマンドパレットを開く → `export` と入力 → `Export (pdf)` を選ぶ → 完了の通知が出るまで。10秒以内。
- `usage2.png`: エディタ上で右クリックし、Markdown PDF のコマンドが見えている状態。
- `settings.png`: 設定画面で `markdown-pdf` を検索した状態。

- [ ] **Step 2: 撮影する**

まず自動での撮影を試す(画面操作のツールが使える場合)。出来なければ、Step 1 の箇条書きをユーザーに渡して撮影を依頼し、ほかのタスクを先に進める。受け取った画像は、写ってはいけないもの(個人名、パス)が無いことを確かめる。

- [ ] **Step 3: 差し替える**

画像を置き、古い GIF 2つを `git rm` し、README とガイドの参照を新しいファイル名に直す。GIF は 1MB 以下を目安にする。

Run: `npm run test:unit`
Expected: PASS(リンク検査が新しい画像を見つける)

- [ ] **Step 4: コミット**

```bash
git add guide/images README.md README.ja.md guide/en/usage.md guide/ja/usage.md docs/superpowers/plans/20261213-01-readme-restructure.md
git commit -m "docs: refresh usage screenshots"
```

画像が揃わないままほかのタスクが終わった場合は、このタスクを未完了として残し、その旨をユーザーに報告する。

---

### Task 6: R1〜R4(誤りの訂正)

内容の出典は `git show feature/issue-triage-wave2:docs/issue-triage-wave2.md` の「README 追記候補」節(アンカー `sec-readme`)。置き場所とアンカー名は設計書 5.4 の表。

**Files:**
- Modify: `guide/{en,ja}/headers-footers.md`、`options.md`、`usage.md`、`migration.md`、`styling.md`、`features.md`、`README.md`、`README.ja.md`、`test/unit/guide-structure.test.ts`、`test/fixtures/guide-published-anchors.txt`

- [ ] **Step 1: 失敗するテストを書く**

`test/fixtures/guide-published-anchors.txt` に次を足す:

```
headers-footers.md#hide-header-or-footer
usage.md#front-matter-keys
styling.md#styles-path
styling.md#page-break
```

`test/unit/guide-structure.test.ts` に足す:

```ts
it('uses the closed form of the page-break div everywhere', function () {
  /* check the raw text (code blocks included): neither README matches /<div class="page"\s*\/>/;
     under guide/ the only allowed match is exactly one occurrence in en/styling.md and one in
     ja/styling.md (the sentence explaining why the self-closing form is discouraged) */
});
it('does not tell users to hide the header with an empty template', function () {
  /* no file under guide/ contains  "markdown-pdf.headerTemplate": ""  or  "markdown-pdf.footerTemplate": ""  */
});
```

Run: `npx tsx --test test/unit/guide-structure.test.ts`
Expected: FAIL(アンカーが無い、`<div class="page"/>` と `""` の案内が残っている)

- [ ] **Step 2: 訂正を入れる(英日を同時に)**

- **R1** `headers-footers.md` に `hide-header-or-footer` の節: ヘッダだけ/フッタだけを隠すには `"<div></div>"` を指定する。空文字 `""` では Chrome 既定のヘッダ/フッタが出る。`options.md` の `displayHeaderFooter` の説明の `""` の案内を `"<div></div>"` に直し、この節へリンクする。
- **R2** `usage.md` に `front-matter-keys` の節: front matter で文書ごとに上書きできるキーは `breaks` / `emoji` / `plantumlOpenMarker` / `plantumlCloseMarker` / `math.enabled` / `math.katex.macros` の6つだけで、PDF のレイアウト系(`displayHeaderFooter`、`margin` など)は上書きできない。`migration.md` の front matter の例を、実際に効くキー(例: `breaks: true`)を使う例に直し、この節へリンクする。
- **R3** `styling.md` に `styles-path` の節: `markdown-pdf.styles` の相対パスは、既定(`stylesRelativePathFile: false`)ではワークスペースフォルダが基準(フォルダを開いていないときだけ Markdown ファイルが基準)。`~` と絶対パスは使える。`file://` で包まない。Windows では `\\` でエスケープする。`options.md` の `stylesRelativePathFile` に既定の基準を1文で足し、この節へリンクする。
- **R4** `styling.md` の改ページの節に `page-break` のアンカーを付け、全ファイルの記法を `<div class="page"></div>` に統一する。`<div class="page"/>` は PDF では動くが HTML 出力では後続を巻き込むので勧めない、と1文で書く。

書く前に、R2 の6キーと R3 の基準が現行のコードと合っていることを `src/` で確かめる(front matter を読む箇所、`styles` のパスを解決する箇所)。違っていたらコードの挙動を正として書き、「検証記録」に差を書く。

- [ ] **Step 3: 通ることを確かめる**

Run: `npm run test:unit`
Expected: PASS

- [ ] **Step 4: コミット**

```bash
git add guide README.md README.ja.md test/unit/guide-structure.test.ts test/fixtures/guide-published-anchors.txt
git commit -m "docs: correct header hiding, front matter keys, styles path and page break guidance"
```

---

### Task 7: ヘッダ/フッタ FAQ の移送と R5〜R10(回避策とレシピ)

**Files:**
- Modify: `guide/{en,ja}/headers-footers.md`、`styling.md`、`usage.md`、`troubleshooting.md`、`features.md`、`options.md`、`test/fixtures/guide-published-anchors.txt`

- [ ] **Step 1: アンカーを一覧に足して失敗させる**

```
headers-footers.md#header-footer-styles-and-images
headers-footers.md#header-footer-recipes
styling.md#avoid-page-splits
styling.md#css-recipes
usage.md#usage-tips
troubleshooting.md#raw-html-tips
features.md#mermaid-version
```

Run: `npx tsx --test test/unit/guide-structure.test.ts`
Expected: FAIL(7件のアンカーが無い)

- [ ] **Step 2: ヘッダ/フッタ FAQ を書き写す**

`git show 5d03194 -- README.md README.ja.md` の追加分(節「Styles and images in PDF headers and footers」と、`displayHeaderFooter` の箇条書きへの1行)を `headers-footers.md`(英日)に `header-footer-styles-and-images` として写す。cherry-pick はしない。節内のリンク(`#markdown-pdfheadertemplate` など)は `options.md#…` に直す。`options.md` の `displayHeaderFooter` からこの節へリンクする。

- [ ] **Step 3: R5〜R10 を書く(英日を同時に)**

内容は棚卸し文書の R-B の表のとおり。CSS や設定の例は、そのまま貼って使える完全な形で書く。

- **R5** `header-footer-recipes`: (a) 絶対 URL のリンクは有効、文書内アンカーは不可 (b) レイアウトは外側の div に `display:flex; width:100%` (c) 画像の下線は外側 div の `border-bottom` (d) 1ページ目だけヘッダ/フッタ無しは出来ない
- **R6** `avoid-page-splits`: `pre, table { page-break-inside: avoid; }`。図や画像はページをまたいで分割されず、収まらないと次ページへ送られて空白が残る。`max-height` で収める。
- **R7** `css-recipes`: 前提(拡張フォルダ内の CSS は編集せず `markdown-pdf.styles` に自分の CSS を指定する)と、棚卸し文書に挙がっているレシピ全部。
- **R8** `usage-tips`: (a) `.md` 以外は言語モードを Markdown にする (b) コマンドは Markdown エディタにフォーカスがあるときだけ出る (c) 複数ファイルを1つの PDF にするには include を並べた親文書を変換する (d) ローカルに保存されたファイルが必要
- **R9** `raw-html-tips`: (a) 地の文のタグ名はバッククォートで囲む (b) 生 HTML ブロック内の Markdown は空行で区切る (c) Markdown 記法の `file:` リンクはリンクにならず、生 HTML の `<a href="file:///…">` なら PDF のリンクになる
- **R10** `mermaid-version`: 既定の URL は常に最新の mermaid を読み込む。固定したいときは版付きの URL を `markdown-pdf.mermaidServer` に指定する。対応する図は Mermaid と PlantUML のみ。`options.md` の `mermaidServer` からリンクする。

- [ ] **Step 4: 未確認の内容を実機で確かめる**

R6 の `.mermaid svg { max-height: … }` が実際の Mermaid の出力に効くかを、開発中の拡張機能で PDF を出して確かめる(Extension Development Host か、既存の e2e の仕組みを使う)。効けばレシピとして書き、効かなければ書かない。結果を「検証記録」に書く。確かめられなかった場合も書かない。

- [ ] **Step 5: 通ることを確かめてコミット**

Run: `npm run test:unit`
Expected: PASS

```bash
git add guide test/fixtures/guide-published-anchors.txt docs/superpowers/plans/20261213-01-readme-restructure.md
git commit -m "docs: add header/footer, styling, usage and raw HTML recipes to the user guide"
```

---

### Task 8: R11〜R14(環境・ビューア依存の注意)

**Files:**
- Modify: `guide/{en,ja}/chromium.md`、`troubleshooting.md`、`test/fixtures/guide-published-anchors.txt`

- [ ] **Step 1: アンカーを一覧に足して失敗させる**

```
chromium.md#proxy
troubleshooting.md#fonts
troubleshooting.md#pdf-viewers
```

Run: `npx tsx --test test/unit/guide-structure.test.ts`
Expected: FAIL(3件)

- [ ] **Step 2: R14 を確かめる**

現行の Known Issues(「オンライン CSS は PDF で問題が起きる」、#67)が今も事実かを確かめる。`markdown-pdf.styles` に https の CSS(例: 公開 CDN 上の任意のスタイルシート)を指定して PDF を出し、スタイルが適用されるかを見る。

- 適用される → Task 3 で `troubleshooting.md` に写した Known Issues の記述を削る。
- 適用されない、または崩れる → 記述を現状に合わせて直し、`online-css` のアンカーを付けて一覧に足す。
- 確かめられない → 記述は現行のまま残し、`online-css` のアンカーを付けて一覧に足す。

結果を「検証記録」に書く。

- [ ] **Step 3: R11〜R13 を書く(英日を同時に)**

- **R11** `chromium.md` の `proxy`: 既存の `http.proxy` の説明に加え、`NODE_EXTRA_CA_CERTS` は VS Code を起動する環境側で設定する必要があること、`markdown-pdf.chromium.autoDownload: false` にしてシステムのブラウザを使う回避策。
- **R12** `troubleshooting.md` の `fonts`: Linux で CJK が豆腐になるときは CJK フォントを入れる。macOS のプレビュー/Pages でコピーが逆順になるときは非可変フォントを指定する。
- **R13** `troubleshooting.md` の `pdf-viewers`: PDF のリンクや注釈が効くかはビューアに依存する。

- [ ] **Step 4: 通ることを確かめてコミット**

Run: `npm run test:unit`
Expected: PASS

```bash
git add guide test/fixtures/guide-published-anchors.txt docs/superpowers/plans/20261213-01-readme-restructure.md
git commit -m "docs: add proxy, font and viewer notes to the user guide"
```

---

### Task 9: 規約・手順の更新と最終確認

**Files:**
- Modify: `AGENTS.md`、`docs/release-process.md`、`CHANGELOG.md`、本計画の「検証記録」

- [ ] **Step 1: `AGENTS.md` を更新する**

- Release Notes の節: `## What's New` の各行のリンク先を「`guide/` の該当節」に、`## Breaking Changes` のリンク先を「`guide/<lang>/migration.md` の該当節」に改める。
- 新しい節 `# User Guide` を足す。内容:
  - `guide/` は利用者向け、`docs/` は開発用。
  - 詳細は README ではなくガイドに書き、README からリンクする。README は紹介にとどめる。
  - `guide/en/` と `guide/ja/` は同じファイル名・同じ明示アンカーで、同じコミットで更新する。
  - `master` に載ったファイル名と明示アンカーは改名も削除もしない。節を移すときは元の位置にアンカーと移動先へのリンクを残す。issue への返信からリンクする節を足したら `test/fixtures/guide-published-anchors.txt` に追記する。
  - 返信用の URL の形(Global Constraints のもの)。
  - README の旧アンカーの受け皿(Documentation 節の `<a id>`)は消さない。

- [ ] **Step 2: `docs/release-process.md` を更新する**

README の画像 URL の確認手順(`raw/HEAD` の箇所)を、`images/banner.png` に加えて `guide/images/…` も確かめる形に直す。パッケージ内の README で、ガイドへのリンクが `https://github.com/yzane/vscode-markdown-pdf/blob/HEAD/guide/…` になっていることを確かめる手順を足す。

- [ ] **Step 3: `CHANGELOG.md` に1行足す**

次のリリースの見出しがまだ無ければ、既存の書き方に合わせて未リリースの節を作り、`### Changes` に「README を概要に絞り、詳細を利用者向けガイド(`guide/`)に移した」旨を1行で書く。未リリースの節の書き方が過去の履歴から決められない場合は、足さずにユーザーへ確認する。

- [ ] **Step 4: パッケージで確かめる(設計書 5.9 の 1)**

Run: `npx @vscode/vsce package --out .tmp-readme-check.vsix`(`vsce` が入っていなければ、この `npx` でのダウンロードが必要になる。ダウンロードの前にユーザーの承認を得る)

パッケージ内の `extension/readme.md` を取り出して確かめる:

- ガイドへのリンクが `…/blob/HEAD/guide/en/…` になっている。
- `guide/images/` の画像が `…/raw/HEAD/guide/images/…` になっている。
- パッケージの一覧に `guide/` のファイルが無い。

確認後、`.tmp-readme-check.vsix` を消す。結果を「検証記録」に書く。

- [ ] **Step 5: 全体の確認**

Run: `npm run test:unit`、プロジェクトに lint のスクリプトがあればそれも実行
Expected: すべて PASS

設計書 7 章の完了の条件を1つずつ確かめる。GitHub 上で明示アンカー付きの URL が該当の節に届くこと(設計書 5.9 の 2)は、プッシュしないかぎり確かめられないので、「`develop` へのマージ後に確認する」と「検証記録」に残す。

- [ ] **Step 6: コミット**

```bash
git add AGENTS.md docs/release-process.md CHANGELOG.md docs/superpowers/plans/20261213-01-readme-restructure.md
git commit -m "docs: record user guide conventions and release checks"
```

- [ ] **Step 7: 引き継ぎ**

セッション間の共有フォルダの `readme-restructure-handover.md` を、確定したファイル名とアンカーの一覧(`guide-published-anchors.txt` の内容)に更新する。`develop` へのマージは、ユーザーに確認メッセージを出して承認を得てから行う。

---

## 検証記録

(実装中に追記する)

- Task 3 使い方の事実確認(コマンド名、自動変換の再起動、設定画面):
  - コマンドの表示名(`package.json` の `contributes.commands`)は `Markdown PDF: Export (settings.json)` / `(pdf)` / `(html)` / `(png)` / `(jpeg)` / `(all: pdf, html, png, jpeg)` と `Markdown PDF: Output Diagnostics`。現行 README の `markdown-pdf: Export (...)`(小文字・ハイフン)は古い表記で、今の表示名と違う。`usage.md` は今の表示名で書いた。
  - メニュー: `contributes.menus` の `editor/context` にあるのはエクスポートの6コマンドだけで、`Output Diagnostics` はコマンドパレット(`commandPalette`)にしか無い。`usage.md` にその旨を書いた。`Export (settings.json)` は `markdown-pdf.type` の形式(未設定なら pdf)で出力する(`src/utils.ts` の `resolveExportTypes`)。
  - `convertOnSave`: `src/extension.ts` の `activate()` で1回だけ読み、真なら `onDidSaveTextDocument` を登録する。設定変更を監視する処理は無いので、反映には VS Code の再起動が要る(現行の記述どおり)。保存時は `markdownPdf('settings', true)` なので `markdown-pdf.type` の形式で出力される。
  - 設定画面: VS Code の公式文書(code.visualstudio.com/docs/configure/settings)で、**File > Preferences > Settings**、`Ctrl+,`(macOS は `Cmd+,`)、`Preferences: Open User Settings (JSON)` / `Preferences: Open Workspace Settings (JSON)` を確認。現行 README の「Default Settings からコピーして settings.json に貼る」手順は古い設定画面のもので、今は設定エディタで `markdown-pdf` を検索する。日本語のメニュー名は VS Code 日本語言語パック(microsoft/vscode-loc の main.i18n.json)で「ファイル > 基本設定 > 設定」を確認。
  - 文書に無かった設定キー: `markdown-pdf.StatusbarMessageTimeout`(number、既定 10000、`src/extension.ts` でステータスバーのメッセージ表示時間に使用)は現行 README に節が無く、設定キーの掲載テストが通らないため、`options.md`(英日)の Configuration options に節と一覧表の行を足した。
- Task 3 Step 6 写し漏れの確認:
  - 英語: `git show 617d2ff:README.md` の空でない行のうち `guide/en/*.md` に無い行は151行。内訳: バナーと冒頭の説明 6、目次 16、What's New 10、Breaking Changes 17、Change Log / License / Sponsor / Special thanks 17、話題ファイルの題に置き換えた節見出し(Features / Chromium / Usage / Options / FAQ)5、見出しの階層を変えた行 24(Features 13、FAQ 11)、リンクや画像パスを書き換えた行 28(Features 19、Chromium 2、Options 3(うち1行は Task 2 のアンカー修正)、FAQ 4)、Usage と Extension Settings を書き直した行 28。それ以外は無し。
  - 日本語: `README.ja.md` と `guide/ja/*.md` で150行。内訳: バナーと冒頭の説明 5、目次 16、What's New 10、仕様変更 17、Change Log / License / Sponsor / Special thanks 17、節見出し(機能 / Chromium / 使い方 / オプション / FAQ)5、見出しの階層 24、リンクや画像パス 28、使い方と拡張機能 設定 28。それ以外は無し。
  - 区切り用の `<div class="page"/>`(英日とも3行)は写していない。`styling.md` の改ページの説明のコードブロックに同じ文字列があるため、行の比較では残りに出ない。
  - `usage.md` に全コマンド名(7つ)と `convertOnSave` / `convertOnSaveExclude` / `markdown-pdf.type` が出ていることを目で確認した。
- Task 4 プレビュー生成の実行: `npm run update-readme-previews` は無人で実行でき、成功した(1 passing、約10秒)。5画像が `guide/images/` に書き出され、`images/` に新しいファイルは出来なかった。ただし再生成した画像は現行のものと見た目が違った(PlantUML は 160px 前後に切り詰めた画像が 800x600 の余白付きになり、checkbox は 1841 → 4185 バイトなど)。現行の画像は手で切り詰めたものと見られるため、再生成した画像はコミットせず `git checkout` で戻した。
- Task 5b 撮影の内容と方法(自動 / ユーザー):
- Task 6 R2 / R3 とコードの照合:
  - R2: `src/extension.ts` の `convertMarkdownToHtml()` が `utils.parseFrontMatter()`(js-yaml)の結果から読むキーは、トップレベルの `breaks` / `emoji`(boolean)、`plantumlOpenMarker` / `plantumlCloseMarker`(string)、`math.enabled`(boolean)、`math.katex.macros`(mapping)の6つだけで、棚卸し文書と一致。`markdown-pdf.` 接頭辞付きや `"markdown-pdf":` の入れ子は読まれない。PDF のオプションは `getConfiguration('markdown-pdf', uri)` からだけ作られ、front matter は使われない。補足: `math.katex.macros` は設定のマクロに追加される形で、同じ名前は front matter が優先(`usage.md` に記載)。
  - R3: `fixHref()` → `utils.resolveHref()`。http/https/data はそのまま、`~` はホームディレクトリ、絶対パス(POSIX / Windows とも)はそのまま、`stylesRelativePathFile === false` かつ `vscode.workspace.getWorkspaceFolder(resource)` があればそのワークスペースフォルダ基準、それ以外は Markdown ファイルのフォルダ基準。棚卸し文書の「フォルダ未オープン時のみファイル基準」との差: 正確には「Markdown ファイルがどのワークスペースフォルダにも含まれないとき」(フォルダを開いていても、その外のファイルならファイル基準)。マルチルートでは、そのファイルを含むルートフォルダ。ガイドはコードの挙動で書いた。`file://` で包んだ値は URL として扱われず(`file:` は素通し対象外、`path.isAbsolute` も偽)ワークスペースパスと連結されて見つからない。
  - R1: `src/extension.ts` は `headerTemplate` / `footerTemplate` を設定値(未設定は `''`)のまま `utils.buildPdfOptions()` に渡し、`transformTemplate()` は `%%ISO-*%%` を置換するだけで、空文字はそのまま `page.pdf()`(puppeteer-core → CDP `Page.printToPDF`)に届く。空のテンプレートで Chromium 既定のヘッダー/フッターが出るのは Chromium 側の挙動(棚卸し文書で Chrome 158 にて確認済みとの記載。本タスクでは再実行していない)。
- Task 7 R6 `.mermaid svg { max-height }`: 効く。開発中の拡張機能(`npm run build` 後、`@vscode/test-cli` で Extension Development Host を起動する使い捨ての設定とテストを git 管理外の `tmp/` に置いて実行。VS Code 1.150.0、Windows 11、ブラウザは拡張の既定の解決順で選ばれたインストール済み Chrome 158 / Edge 159 のいずれか)で PDF を出し、pypdf で文字の位置とページを読んで確かめた。30ノードの縦長の flowchart(既定の mermaidServer、2026-12-13 時点で mermaid 12.4.1)は、指定なしでは見出しのページを空けて3〜5ページ目にまたがって切れ、`.mermaid svg { max-height: 22cm; }` を `markdown-pdf.styles` に指定すると見出しと同じ1ページ目に全ノードが収まった(A4・既定余白)。`https://unpkg.com/mermaid@11/dist/mermaid.min.js`(11.17.2)でも同じ結果。あわせて確かめたこと: (1) 画像(PNG)はページの残りに収まらないと切られずに次ページへ送られる。1ページより高い画像はページをまたいで切れ、`img { max-height: 22cm; }` で1ページに収まる。(2) `pre, table { page-break-inside: avoid; }` で、ページ末尾にかかるコードブロックが分かれずに次ページへ送られる。1ページより高いコードブロックは指定しても分かれる。(3) R5: フレックスのレイアウト(タイトル左・ページ番号右)、絶対 URL のリンクは PDF のリンク注釈になり `href='#...'` はならないこと、外側 div の `border-bottom` が base64 画像の下に線を描くこと(`width: 100%` を外すと線は画像の幅に縮む)。(4) R7: コードのフォントとサイズ、インラインコードの色、`@page` の背景色(余白を含む用紙全体)と枠線(余白に沿う)、表の縦罫線、`kbd`、チェックボックス(`accent-color` と `appearance: none`)、`position: fixed` の透かしが全ページに出ること、`column-count` の2段組。色はページの描画命令に指定色が出ることで確かめた。(5) R9: 地の文の `<html>` は出力に文字として残らず、空行の無い HTML ブロック内の `**...**` は変換されず、`[..](file:///...)` は文字のまま、生 HTML の `<a href="file:///...">` は PDF のリンク注釈になる。
- Task 7 R1 の再確認(空文字と `"<div></div>"`): 上と同じ方法で確かめた。`"markdown-pdf.displayHeaderFooter": true` と `"markdown-pdf.headerTemplate": ""` では、ヘッダーに Chromium 既定の日時(`12/13/26, 10:19 AM` 形式)と文書タイトル(`header.md`)が出た。`"<div></div>"` ではヘッダーに何も出ず、フッター(ページ番号)は残った。Task 6 の記述どおり。
- Task 8 R14 オンライン CSS: 適用される。Known Issues の記述は削除した。Task 7 と同じ方法(`npm run build` 後、使い捨ての `@vscode/test-cli` 設定とテストを git 管理外の `tmp/` に置いて Extension Development Host で実行。VS Code 1.150.0、Windows 11、ブラウザは拡張の既定の解決順で選ばれたインストール済みブラウザ)で、`markdown-pdf.styles` に https の CSS を指定して PDF / PNG / HTML を出し、pypdf でフォント名・文字の位置と大きさ・描画色を読んだ。(1) `https://cdn.jsdelivr.net/npm/water.css/out/dark.css`: HTML に `<link rel="stylesheet" href="https://...">` が出て、PDF は指定なしと比べて本文フォント(Segoe UI → water.css のフォント指定による Yu Gothic UI)、左余白(20px → 10px)、見出しの大きさ(28 → 30.8)が変わった。PDF は print メディアで描画されるため、water.css の `@media print` の規則(白背景)が効き、PNG(screen メディア、暗い背景)とは見た目が違う。これは CSS の仕様どおり。(2) #67 で報告されたスタイルシートそのもの(`https://unpkg.com/mdss`。302 で `mdss@2.1.0` に転送され、中で Google Fonts を `@import` する): PDF に Noticia Text / Fira Mono / Fira Sans Extra Condensed が埋め込まれ、本文の文字(黒)、インラインコード、見出しとも出力された。#67 の後のコメントにある「本文が出ない」「CDN のフォントが出ない」は再現しなかった。別件の発見: URL のパスに `@` を含む指定(`https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css` など、CDN の版指定でよく使う形)は、`fixHref()` の `vscode.Uri.parse(href).toString()` で `@` が `%40` に符号化され、jsDelivr は 400 を返してスタイルが当たらない(PDF に限らない。ガイドには書いていない。別途 issue 化を検討)。
  - 追記(2026-12-13): この `@` のバグは `bugfix/style-url-at-sign` で修正した(`fixHref()` の http / https 分岐を削除し、`buildStyleTags()` で `href` を属性値としてエスケープ)。設計と計画は `20261213-02-readme-restructure-followups`。
- Task 9 パッケージ内 README の URL: インストール済みの `vsce` 3.9.2 で `vsce package` を実行(1462 files)。パッケージ内 `extension/readme.md`: バナー `https://github.com/yzane/vscode-markdown-pdf/raw/HEAD/images/banner.png`、ガイドリンク `https://github.com/yzane/vscode-markdown-pdf/blob/HEAD/guide/en/README.md` / `…/blob/HEAD/guide/en/troubleshooting.md#how-do-i-troubleshoot-a-failed-export`、ガイド画像 `https://github.com/yzane/vscode-markdown-pdf/raw/HEAD/guide/images/checkbox.png`(`raw/HEAD/guide/images` が6件)。ガイドへの相対リンクの残りは0件。パッケージ内の `guide/` のファイルは0件。確認後 vsix は削除。
- GitHub 上でのアンカー付き URL(`develop` マージ後): 未確認。プッシュしないと確かめられないため、`develop` へのマージ後に確認する(`README.ja.md` の日本語の `<a id>` アンカーを含む)。

# フロントマターで文書ごとに設定する Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Markdown の先頭の `markdown-pdf:` に書いた設定を、その文書の書き出しにだけ使う。向かない設定と間違いは無視して知らせる。

**Architecture:** `vscode` に依存しない `src/front-matter-settings.ts` が、フロントマターを検証して「使う値の `Map`」と「無視したものの一覧」にする。`src/extension.ts` は、値を読むときに `Map` を先に見て、なければ VS Code の設定を読む。PDF と画像の設定の組み立ては `src/output-config.ts` に移す。

**Tech Stack:** TypeScript strict(ES2020)、js-yaml 4.1.1、puppeteer-core 24.40.0、`node:test` + `tsx --test`、`@vscode/test-cli`。

**Spec:** [20261231-02-front-matter-settings-design.md](../specs/20261231-02-front-matter-settings-design.md)

## Global Constraints

- **ブランチ:** `feature/front-matter-settings`。作業場所は `.worktrees/feature-front-matter-settings`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。プッシュしない。
- `node_modules` はジャンクション。`npm install` を実行しない。依存は追加しない。
- 設定項目を追加しない(`package.json` は変えない)。
- 既存のテストと `test/integration/expected/` の既存ファイルは変更しない。`utils.test.ts` が使う `utils.parseFrontMatter` は再 export で残す。
- コードのコメントは英語。渡された配列やオブジェクトを書き換えない。1 つの関数は 50 行まで。
- 新しい `src/*.ts` は `vscode` を import しない。
- VS Code の通知に、文書に書かれた文字を入れない。無視したキーのログに値を書かない(YAML のエラーの詳しい内容は、今と同じくログに出す)。
- 設定を読むときに文書の URI を渡すかどうかは、今の各箇所のとおりに保つ。
- ガイドと README は、英日を同じコミットで更新する。既存のアンカーを消したり変えたりしない。
- 結合テストは `TEMP`/`TMP` を専用のフォルダにして実行する。

## Review Focus

- **ほかのツールのフロントマター**(Zenn の `emoji: 🐱` と `type: tech`、Quarto の `format: html`、`width: 800`): 出力が変わらず、警告も出ない(Task 2)。
- **`markdown-pdf:` の下が空、またはコメントだけの文書**: 警告が出ない(Task 2)。
- **CRLF の文書と `>-` で書いたテンプレート**: 正しく読める(Task 2)。
- **全形式の書き出しで、ヘッダーから何かを取り除いた文書**: PDF の後に PNG と JPEG を書き出しても、通知とログに残る(Task 4)。
- **YAML が壊れた文書を全形式で書き出す**: 同じエラーが4回出ず、1回だけ出る(Task 3)。

---

### Task 1: `parseFrontMatter` の移動と、include したファイルのフロントマターの除去

**Files:** Create `src/front-matter.ts`、`test/unit/front-matter.test.ts`。Modify `src/utils.ts`、`src/include-access.ts`、`src/markdown-it-include.ts`、`test/unit/include-access.test.ts`、`test/unit/markdown-it-include.test.ts`

**Interfaces — Produces:**

- `src/front-matter.ts`
  - `parseFrontMatter(text: string): { data: Record<string, unknown>; content: string }`(`utils.ts` の実装をそのまま移す。`utils.ts` は `export { parseFrontMatter } from './front-matter'`)
  - `isPlainRecord(value: unknown): value is Record<string, unknown>`(同じく移して export)
  - `removeFrontMatter(text: string): string | null` — 取り除いた残りを返す。フロントマターがなければ `null`。
- `src/include-access.ts`: 成功した `IncludeResult` に `readonly frontMatterRemoved?: true` を加える。取り除いたときだけ付ける(ほかの結果の形は変えない)。

- [x] **Step 1(RED):** `test/unit/front-matter.test.ts`。`removeFrontMatter` の期待値:

  | 入力 | 期待 |
  | --- | --- |
  | `'---\ntitle: a\n---\n# H\n'` | `'# H\n'` |
  | `'---\r\ntitle: a\r\n---\r\n# H\r\n'` | `'# H\r\n'` |
  | `'---\ntitle: a\n---'` | `''` |
  | `'# H\n\n---\na: b\n---\n'` | `null` |
  | `'---\njust text\n---\nbody'` | `null` |
  | `'---\n- a\n---\nbody'` | `null` |
  | `'---\na: b: c\n---\nbody'`(YAML エラー) | `null` |
  | `'---\n---\nbody'` | `null` |
  | `'---\n\n---\nbody'` | `null` |

- [x] **Step 2(RED):** `include-access.test.ts` に追加: `ws/b/fm.md`(`---\ntitle: t\n---\ntext`)の `text` が `'text'` で `frontMatterRemoved` が `true`。同じ中身の `fm.txt` と `fm.html` は中身がそのままで、`frontMatterRemoved` がない。2回目の read(キャッシュ)でも同じ結果。
- [x] **Step 3(RED):** `markdown-it-include.test.ts` に追加: フロントマターのある `c.md` を、行全体の `:[c](c.md)` と文の途中の `see :[c](c.md)` で include し、HTML に `title:` と `<hr>` が出ないこと。`onWarning` に `{ kind: 'note', message: "The front matter of 'c.md' was left out." }` が届くこと。
- [x] **Step 4:** `npm run test:unit` で、追加した分だけが失敗することを確かめる。
- [x] **Step 5:** 実装する。拡張子の判定は `INCLUDABLE_EXTENSIONS` を Markdown の 9 種とそれ以外に分け、`realPath` の拡張子で調べる。大きさの上限(`bytes`)は、今と同じく元のファイルの大きさで数える。通知の `target` は `shortenTarget()` を通す。
- [x] **Step 6:** `npm run test:unit` と `npm run check` が成功することを確かめ、`feat: leave out the front matter of included files` でコミットする。

---

### Task 2: フロントマターの検証

**Files:** Create `src/front-matter-settings.ts`、`test/unit/front-matter-settings.test.ts`。Modify `src/notification-text.ts`、`test/unit/notification-text.test.ts`

**Interfaces — Consumes:** Task 1 の `isPlainRecord`。`src/html-sanitizer.ts` の `SanitizeMode`。

**Interfaces — Produces:**

```ts
// src/front-matter-settings.ts
export interface FrontMatterProblem { readonly key: string; readonly reason: string }
export interface FrontMatterSettings {
  /** Keys are setting names without "markdown-pdf.". Values are checked and normalized. */
  readonly values: ReadonlyMap<string, unknown>;
  readonly problems: readonly FrontMatterProblem[];
}
export interface FrontMatterOptions {
  readonly sanitizeMode: SanitizeMode;
  readonly highlightStyles: readonly string[];
}
export function readFrontMatterSettings(data: Record<string, unknown>, options: FrontMatterOptions): FrontMatterSettings;
export const FRONT_MATTER_SETTING_NAMES: readonly string[]; // 34: supported and conditional
export const EXCLUDED_SETTING_NAMES: readonly string[];     // 12

// src/notification-text.ts
export function buildFrontMatterReport(problems: readonly FrontMatterProblem[]): { readonly toast: string | null; readonly warnLines: readonly string[] };
```

**決めてあること:**

- 名前ごとに検証の関数を持つ表(`Map`)を1つ作り、`FRONT_MATTER_SETTING_NAMES` はその名前の一覧にする。検証の関数は `{ value } | { reason }` を返す。
- 入れ子をたどる処理: キーを `.` でつないだ名前を作る。(1) 値が `null` か `undefined` なら飛ばす。(2) 名前が表か除外の一覧にあれば、そこで判定する。(3) 知っている名前の途中(`margin`、`clip`、`math`、`math.katex`、`chromium`、`markdown-it-include`)なら、値が入れ子のときは中へ進み、そうでなければ `NOT_NESTED`。(4) それ以外は `UNKNOWN`。知っている名前の途中でしか進まないので、自分自身を参照する YAML でも止まる。
- 直接書いた6つのキーは、今の `extension.ts` の規則で読む: 真偽値は boolean だけ、記号は空でない文字列だけ、`math.enabled` は boolean だけ、マクロは文字列の値だけ。合わないもの(文字列でないマクロの値も)は黙って無視し、問題にしない。その後に `markdown-pdf:` の下の値を重ねる。マクロだけは、キーごとに重ねる。マクロの入れ物は `Object.create(null)` ではなく、`Object.entries` から作り直した普通のオブジェクトにする(KaTeX に渡すため)。
- 最上位のキーのうち `markdown-pdf.` で始まるものは `DIRECT` の問題にする(6つのキーの名前でも同じ)。
- 用紙の大きさ: 検証の後で、`width` と `height` の空でない値がちょうど1つなら、それを `values` から除き、`PAIR` の問題にする。残った `values` に `format`、`width`、`height` のどれかがあり、`width` と `height` がそろっていなければ、両方を `''` にする。
- テンプレート: 文字列かどうかだけを調べ、書かれたまま値にする。サニタイズは、日付を置き換えた後に行うため Task 4 で扱う。
- どの検証も例外を投げない。`String()` を使うのは、`typeof` で文字列か有限の数だと確かめた後だけにする。
- 問題の `key` は `markdown-pdf.` を付けた名前。知らないキーは、200 文字を超えたら切って `...` を付ける。
- `reason` の文:

  | 名前 | 文 |
  | --- | --- |
  | 真偽値 | `expected true or false.` |
  | テンプレート | `expected text.` |
  | 記号 | `expected text that is not empty.` |
  | `margin.*` | `expected a length such as 10mm, 1cm, 0.5in or 20px.` |
  | `width`、`height` | `expected a length greater than 0, such as 210mm, 21cm, 8.5in or 800px.` |
  | PAIR | `set both width and height.` |
  | `format` | `expected one of Letter, Legal, Tabloid, Ledger, A0, A1, A2, A3, A4, A5, A6.` |
  | `orientation` | `expected portrait or landscape.` |
  | `highlightStyle` | `expected the file name of a highlight.js style, such as github.css.` |
  | `scale` | `expected a number from 0.1 to 2.` |
  | `quality` | `expected a whole number from 0 to 100.` |
  | `clip.x`、`clip.y` | `expected a number that is 0 or more.` |
  | `clip.width`、`clip.height` | `expected a number that is 1 or more.` |
  | `pageRanges` | `expected page numbers such as 1-5, 8, 11-.` |
  | `styles` | `expected a list of http:// or https:// URLs, or paths that end with .css. Network shares cannot be used.` |
  | マクロ(全体) | `expected macro names with text values.` |
  | マクロ(1つ) | key は `markdown-pdf.math.katex.macros`、文は `the value of each macro has to be text.` |
  | `styles` 系の条件 | `it works in front matter only when markdown-pdf.sanitize is "gfm-allow-style" or "none".` |
  | OFF_ONLY | `front matter can only turn it off.` |
  | EXCLUDED | `it cannot be set in front matter.` |
  | UNKNOWN | `Markdown PDF has no such setting.` |
  | NOT_NESTED | `expected nested keys.` |
  | DIRECT | `write it under "markdown-pdf:", without the prefix.` |

- 値の決め方: 長さは、前後の空白を除いた文字列が `/^(?:\d+(?:\.\d+)?|\.\d+)\s*(?:mm|cm|in|px)?$/i` に合うもの。値は、空白を除いた文字列にする(除かないと Puppeteer がエラーにする)。数は `String()` してから同じ規則で調べ、値は文字列にする。`width` と `height` は、さらに数の部分が 0 より大きいこと。`scale`、`quality`、`clip.*` は `Number.isFinite` で調べる。`pageRanges` は文字列か有限の数だけを受け付け、`String()` してから `,` で分け、各要素が `n`、`a-b`(a ≤ b)、`a-`、`-b`(どれも 1 以上で9桁まで)のどれかであること。`styles` の各要素は、`new URL()` で読めて `http:` か `https:` のものか、`.css` で終わり(大文字と小文字は区別しない)、`/^[\\/]{2}/` に合わず、ドライブ名(`/^[a-z]:[\\/]/i`)以外のスキーム(`/^[a-z][a-z0-9+.-]*:/i`)で始まらないもの。`""` を受け付けるのは、`width`、`height`、`margin.*`、`pageRanges`、`clip.*`、`highlightStyle`、2つのテンプレート。
- OFF_ONLY(`markdown-it-include.enable`、`embedImages`): `false` は値にする。`true` は `OFF_ONLY` の問題にする。

- [x] **Step 1(RED):** `front-matter-settings.test.ts`。`parseFrontMatter()` を通した YAML を入力にする補助関数 `read(yaml, options?)` を使う(既定: `sanitizeMode: 'gfm'`、`highlightStyles` は `package.json` の enum)。

  - `package.json` の `contributes.configuration.properties` の名前(46)と、2つの一覧の和が一致し、重なりがない。`format` と `orientation` の選択肢も `package.json` と一致する。
  - 受け付ける値(値の表):

    | YAML(`markdown-pdf:` の下) | 値 |
    | --- | --- |
    | `format: a5` / `orientation: Landscape` | `'A5'` / `'landscape'` |
    | `margin: {top: 2cm, left: 0}` / `margin.top: 2cm` | `margin.top` = `'2cm'`、`margin.left` = `'0'` / `margin.top` = `'2cm'` |
    | `margin.top: 1cm` の後に `margin: {top: 3cm}` | `'3cm'` |
    | `margin.top: "10cm "` / `margin.top: 5` / `width` と `height` が `.5in` | `'10cm'` / `'5'` / `'.5in'` |
    | `pageRanges: 3` / `"1-5, 8, 11-"` / `-2` / `""` | `'3'` / そのまま / `'-2'` / `''` |
    | `scale: 0.1`、`2` / `quality: 0`、`100` / `clip: {x: 0, width: 1}` | 同じ数 |
    | `headerTemplate: ""` / `clip.x: ""` / `highlightStyle: ""` | `''` |
    | `highlightStyle: base16/3024.css` | 同じ |
    | `stylesInline: true`、`displayHeaderFooter: false` など、対応する真偽値すべて | 同じ |

  - 受け付けない値(どれも `values` になく、問題が1件で、`reason` が表のとおり): `format: html`、`format: ""`、`orientation: ""`、`scale: 3`、`scale: "1"`、`scale: .nan`、`clip.x: .inf`、`width: 0` と `height: 0cm`(それぞれ1件で、`PAIR` は出ない)、`quality: 1.5`、`quality: 101`、`clip.width: 0`、`clip.x: -1`、`margin.top: -1cm`、`margin.top: 1em`、`margin: 2cm`、`pageRanges: 5-1`、`0`、`x`、`"1,,2"`、`[3]`、`{toString: x}`、`"99999999999999999999"`、`2026-01-02`、`breaks: yes`、`printBackground: "true"`、`headerTemplate: 5`、`plantumlOpenMarker: ""`、`highlightStyle: GitHub.css`、`../../x.css`、`base16/../github.css`、`github-gist.css`、`math: true`。
  - 除外の 12 個は、どれも問題が1件で `EXCLUDED`。`margn: 1`、`debug: true`、`margin: {middle: 1cm}` は `UNKNOWN`。
  - `markdown-pdf: A5` と `markdown-pdf: [a]` は `NOT_NESTED`(key は `markdown-pdf`)。`markdown-pdf:`、コメントだけ、`margin:` は問題なし。最上位の `markdown-pdf.format: A5` は `DIRECT`。
  - 用紙: `format: A5` → `width` と `height` が `''`。`width: 10cm` と `height: 20cm` と `format: A5` → 両方の寸法。`width: 10cm` だけ → `PAIR` で、`values` は空。`width: 10cm` と `format: A5` → `PAIR`、`format` は残り、寸法は `''`。`width: ""` だけ → 両方 `''`。`width: 10cm` と `height: ""` → `PAIR` で、両方 `''`。`margin.top` だけ → `width` を持たない。
  - 直接書いたキー: `breaks: true`、`emoji: false`、記号2つ、`math: {enabled: false, katex: {macros: {"\\R": "r"}}}` が値になる。`emoji: 🐱`、`type: tech`、`format: html`、`width: 800`、`breaks: null`、`plantumlOpenMarker: ""` は、値にも問題にもならない。
  - 優先順位: 直接の `breaks: true` と `markdown-pdf: {breaks: false}` → `false`。`markdown-pdf: {breaks: null}` か `{breaks: x}` → `true`。マクロは両方の和で、同じ名前は `markdown-pdf:` の下。文字列でないマクロは、それだけが抜ける。`markdown-pdf:` の下なら問題になり、直接書いたものなら問題にならない。
  - 条件: `gfm` で `styles: [a.css]`、`stylesRelativePathFile: true` は条件の問題。`gfm-allow-style` と `none` では値になる。知らない文字列の `sanitizeMode` は `gfm` と同じ。`styles` の `['https://x/y']`、`['css/a.CSS', 'C:\\a.css', '~/a.css', '/a.css']`、`[]` は受け付け、`['a.txt']`、`['a.css', 5]`、`'a.css'`、`['\\\\h\\s\\a.css']`、`['//h/a.css']`、`['/\\h/a.css']`、`['file:///a.css']`、`['data:text/css,a.css']`、`['http://']` は受け付けない。
  - OFF_ONLY: 2つの設定の `false` と `true`。
  - テンプレート: `<script>1</script>` も `>-` で書いた HTML も、書かれたままの値になる。
  - 壊れない: CRLF の文書、`__proto__: {breaks: true}`、`&a {margin: *a}`、同じ別名を何重にも重ねた YAML(1 秒以内)。`Object.prototype` の名前(`constructor: 1`)は `UNKNOWN`。渡した `data` が変わらない(`structuredClone` と比べる)。

- [x] **Step 2(RED):** `notification-text.test.ts` に追加: 問題がなければ `{ toast: null, warnLines: [] }`。2件なら `toast` が `Some settings in the front matter were ignored (2).`、`warnLines` が `Front matter: 'markdown-pdf.scale' was ignored: expected a number from 0.1 to 2.` の形。改行と U+2028 を含むキーが1行になる。`[x](command:y)` を含むキーでも `toast` が変わらない。101 件で 100 行と `Front matter: 1 more not shown.`。
- [x] **Step 3:** `npm run test:unit` で、追加した分だけが失敗することを確かめる。
- [x] **Step 4:** 実装する。`notification-text.ts` の 100 行の制限は、上限の数と「残りは件数だけ」の処理だけを include と共通の関数にする。include の重複の除去は、今の場所に残す(既存の文と動作は変えない)。フロントマターの問題は重複を除かない。`front-matter-settings.ts` が 400 行を超えそうなら、値の検証を `src/front-matter-values.ts` に分ける。
- [x] **Step 5:** `npm run test:unit` と `npm run check` が成功し、新しいファイルの行・分岐カバレッジが 80% 以上であることを確かめる(`npx tsx --test --experimental-test-coverage test/unit/front-matter-settings.test.ts`)。`feat: check the settings written in front matter` でコミットする。

---

### Task 3: 変換とスタイルに使う

**Files:** Modify `src/extension.ts`、`test/integration/extension.test.ts`。Create `test/integration/fixtures/frontmatter-settings.md`、`test/integration/expected/frontmatter-settings.html`

**Interfaces — Consumes:** Task 2 のすべて。

**Interfaces — Produces(`src/extension.ts` の中):**

```ts
/** Reads a setting: the value from the front matter if there is one, otherwise the VS Code setting. */
type SettingReader = <T>(key: string) => T | undefined;
interface DocumentSettings {
  readonly content: string;               // the document without its front matter
  readonly frontMatter: FrontMatterSettings;
  readonly read: SettingReader;           // getConfiguration('markdown-pdf')
  readonly readForResource: SettingReader; // getConfiguration('markdown-pdf', uri)
}
function readDocumentSettings(text: string, uri: vscode.Uri): DocumentSettings;
```

- [x] **Step 1(RED):** fixture を追加し、`HTML_FEATURES` に `{ name: 'frontmatter-settings' }` を加える。

  ````markdown
  ---
  title: Settings
  markdown-pdf:
    breaks: true
    emoji: false
    includeDefaultStyles: false
    highlightStyle: github.css
    math.enabled: false
    markdown-it-include:
      enable: false
  ---
  line one
  line two :smile: $x$

  :[c](include-target.md)

  ```js
  const a = 1;
  ```
  ````

  期待する HTML のファイルは、実装の前に手で作らない。Step 4 で、`Visual Inspection Tests` と同じように fixture を書き出して `tmp/` に置き、次の観点で確かめてから `expected/` に保存する: `<br>` がある。`:smile:` と `$x$` がそのまま。include したファイルの本文がなく、`:<a href="include-target.md">c</a>` が残る。`markdown.css` と `markdown-pdf.css` の中身がなく、`github.css` の中身がある。`title` が本文に出ない。

  次の3つは、fixture を使わず、テストの中で一時ファイルを作って書き出し、HTML の内容を個別に調べる: `highlight: false` で `.hljs-` の CSS の規則が出ない(フロントマターがないときは出ることも確かめる。設定と同じく、本文の `hljs-` のクラスは残る)。`markdown-pdf: {plantumlOpenMarker: "#", plantumlCloseMarker: "%%"}` の文書が、`# secret` を含むファイルを include しても、その文が見出しのままで `/svg/` の画像にならず、同じ記号で文書に書いた図は `/svg/` の画像になる。`styles` に、`.css` という名前のシンボリックリンク(先は `.txt`)を `stylesInline: true` と `sanitize: none` で指定すると、中身が HTML に入らない(リンクを作れない Windows の環境では、このテストを飛ばす。判定そのものは `utils.test.ts` で調べる)。

- [x] **Step 2(RED):** `Error Handling Tests` に追加: `---\nheaderTemplate: <div style="font-size: 9px">\n---\n` の文書を `extension.markdown-pdf.all` で書き出すと、例外が出ず、4つの出力ファイルがどれもできない。`vscode.window.showErrorMessage` を差し替えて数え、`The front matter could not be read as YAML. The file was not generated.` を含む通知が1回だけ出る。
- [x] **Step 3:** 実装する。
  - `readDocumentSettings` を、`markdownPdf()` のループの中で `editor.document.getText()` の直後に呼ぶ。`try` で囲むのは `parseFrontMatter()` だけにし、その例外は `reportError({ operation: 'The front matter could not be read as YAML. The file was not generated.', where: 'readDocumentSettings()', error })` にし、残りの形式も書き出さずに終わる。それまでに集めた警告の通知は出す。
  - `highlightStyles` は `extensionContext.extension.packageJSON` の `markdown-pdf.highlightStyle` の `enum` から取る。なければ空の配列。
  - `buildStartDiagnostics` のログの後に、`values` が空でなければ `Front matter settings: ` と、名前を `, ` でつないだ1行を `logInfo` する。
  - `convertMarkdownToHtml` は `text` の代わりに `DocumentSettings` を受け取る。`breaks`、`emoji`、`embedImages`、`markdown-it-include.enable`、PlantUML の記号(`document` の側だけ)、`math.enabled` を `read` で読む。マクロは設定のものに `frontMatter.values.get('math.katex.macros')` を重ねる。`getFrontMatterBoolean`、`getFrontMatterString`、`getFrontMatterRecord` は消す。`included` の側の記号と、`sanitize`、`additionalFolders`、`plantumlServer`、`mermaidServer` は `getConfiguration` のまま。
  - `makeHtml`、`readStyles`、`fixHref` に `read` を渡し、`includeDefaultStyles`、`highlight`、`highlightStyle`、`styles`、`stylesInline`、`stylesRelativePathFile` を読む。`BuildStyleTagsOptions` に `chosenByDocument?: boolean` を加え、フロントマターに `styles`、`stylesRelativePathFile`、`stylesInline` のどれかがあるときだけ `true` にする。`true` なら、`inlineLocalStylesheet()` は `fs.realpathSync.native()` の結果が `.css` で終わらないファイルを読まず、`@import` を含む CSS も埋め込まず、どちらも警告をログに残して `null` を返す。
  - `notifyFrontMatter(problems, isOnSave)` を、`notifyEmbedWarnings` と同じ形で加える。1回の実行で、最後の形式のものを1度だけ使う。
- [x] **Step 4:** `npm run check`、`npm run build`、`npm run test:integration` を実行する。新しい期待値を Step 1 の観点で確かめて保存し、もう一度実行してすべて成功することを確かめる。`npm run test:unit` も成功する。
- [x] **Step 5:** `feat: apply front matter settings to the conversion and the styles` でコミットする。

---

### Task 4: PDF と画像に使う

**Files:** Create `src/output-config.ts`、`test/unit/output-config.test.ts`。Modify `src/extension.ts`、`src/utils.ts`、`test/unit/utils.test.ts`、`test/integration/extension.test.ts`

**Interfaces — Consumes:** Task 3 の `SettingReader`(型を `src/output-config.ts` に置き、`extension.ts` から import する)。`utils.buildPdfOptions` と `utils.buildImageOptions` の引数の型 `PdfConfig`、`ImageConfig` を export する。

**Interfaces — Produces:**

```ts
// src/output-config.ts
export type SettingReader = <T>(key: string) => T | undefined;
export function readPdfConfig(read: SettingReader, outputPath: string): PdfConfig;
export function readImageConfig(read: SettingReader, outputPath: string, type: 'png' | 'jpeg'): ImageConfig;
/** Sanitizes the templates that come from the front matter. Pass its result to buildPdfOptions(). */
export function createTemplateSanitizer(frontMatter: FrontMatterSettings, mode: SanitizeMode): {
  readonly sanitize: (key: 'headerTemplate' | 'footerTemplate', html: string) => string;
  readonly getReport: () => SanitizeReport;
};

// src/utils.ts: applied after the placeholders are replaced and before the check for an empty template
export function buildPdfOptions(config: PdfConfig, sanitizeTemplate?: (key: 'headerTemplate' | 'footerTemplate', html: string) => string): Record<string, unknown>;
```

- [x] **Step 1(RED):** `output-config.test.ts`。`read` は `Record<string, unknown>` を引く偽物。
  - `package.json` の既定値を渡すと、`buildPdfOptions(readPdfConfig(...))` が今と同じ値になる(`format: 'A4'`、`width: ''`、余白の4つ、`landscape: false`、`scale: 1`)。`buildImageOptions(readImageConfig(...))` は `fullPage: true` で、`quality` が JPEG では 100、PNG では `undefined`。
  - `clip` が `{x: 0, y: 0, width: 100, height: 50}` なら、その範囲になる。`x` が `''`、`null`、`undefined` のどれかなら `fullPage: true`。`width: 0` は、今と同じく `fullPage: true`。
  - `quality` の `0` は 0、`''`、`null`、`undefined` は 100(JPEG)。
  - `headerTemplate` が `''` なら、`buildPdfOptions` の結果が `<div></div>`。
  - `createTemplateSanitizer` を `buildPdfOptions` に渡した結果: `<script>1</script>` は `<div></div>`。`<style>.a{}</style><a href="javascript:1">x</a>` は `<style>` が残り、`href` が消え、`getReport().strippedAttributes` が `['href(javascript:)']`。`<a href="%%LOCAL-DATE:javascript%%:1">x</a>` は `href` が消える。`none` と、設定から来たテンプレートはそのまま。`package.json` の既定の2つのテンプレートは内容が変わらない。
- [x] **Step 2(RED):** 結合テストに追加(PDF は `latin1` で読み、`/MediaBox \[[^\]]*\]/` の4つの数を取り出して、±1 の差まで許して比べる):
  - `markdown-pdf: {format: A5, orientation: landscape}` の PDF が 596 × 420。
  - VS Code の設定を `width: 10cm`、`height: 20cm` にして(終わったら戻す)、`markdown-pdf: {format: A5}` の PDF が 420 × 596。
  - `markdown-pdf: {footerTemplate: "<script></script>"}` の文書を `extension.markdown-pdf.all` で書き出すと、`showWarningMessage` に `removed <script>` を含む通知が1回出る。
- [x] **Step 3:** 実装する。
  - `exportPdf` に `DocumentSettings` を渡す。PDF は `readPdfConfig(settings.readForResource, …)`、画像は `readImageConfig(settings.read, …)`。`createTemplateSanitizer` は PDF のときだけ作り、`sanitizeRawHtml(html, 'gfm-allow-style', { removeWithContent: true })` を使う。`exportPdf` は、PDF に実際に使ったテンプレートの報告を返す。
  - `markdownPdf()` で、PDF を書き出したときの報告を取っておき、最後に本文の報告に足してから `notifySanitize` に渡す。元の報告は書き換えず、新しいものを作る。
- [x] **Step 4:** `npm run check`、`npm run build`、`npm run test:unit`、`npm run test:integration` が成功することを確かめる。
- [x] **Step 5:** 実機(Chrome)で、`headerTemplate` を変えた PDF、`headerTemplate: ""` の PDF、`pageRanges`、`margin`、JPEG の `clip` と `quality` を書き出して目で確かめる。`tmp/` に置き、コミットしない。
- [x] **Step 6:** 3つのコミットに分ける: `refactor: move the PDF and image options out of extension.ts`(動作は同じ)、`fix: accept 0 for the position of the clip area and for the quality`(テストと一緒に)、`feat: apply front matter settings to PDF and images`。実装もこの順に進める。

---

### Task 5: 文書と返信案

**Files:** Modify `guide/{en,ja}/usage.md`、`options.md`、`headers-footers.md`、`features.md`、`troubleshooting.md`、`migration.md`、`README.md`、`README.ja.md`、`CHANGELOG.md`、`test/fixtures/guide-published-anchors.txt`、`docs/pr-triage-wave1.md`、`docs/issue-triage-wave2.md`

- [x] **Step 1:** `usage.md` の `#front-matter-keys` を書き直す。`markdown-pdf:` の下に書く例(`format`、`orientation`、`margin`、`headerTemplate: ""`)、`margin.top:` の書き方、優先順位、値なしと `""` の違い、`width` と `height` は両方書くこと、`styles` の条件、直接書いても働く6つのキー、無視されたときは通知の **Show Details** で調べること。
- [x] **Step 2:** `options.md` の一覧の「Front matter」の列を、spec の判断 2 に合わせる(`✓`、`✓ (only false)`、`✓ (depends on sanitize)`、空)。列の文言は英日とも英語。`width` と `height` の説明に、両方を指定することを加える。数式の節の YAML の例は、そのまま残す。
- [x] **Step 3:** `headers-footers.md` に、新しい節 `<a id="header-footer-per-document"></a>` を加える。`>-` を使った YAML の例。引用符も `>-` も使わないと、`: ` と先頭の `%` でエラーになり、` #` から後ろが消えること。サニタイズされること。`url` クラスはフルパスを印刷すること。
- [x] **Step 4:** `features.md` の Include に、Markdown のファイルのフロントマターは出力されず、設定としても使われないこと。`troubleshooting.md` に `<a id="front-matter-ignored"></a>` の節(無視される場合の一覧、`Front matter settings:` のログ、YAML のエラー)と、`#include-output-changes` に「区切り線で始まるファイル」の1行。`migration.md` の「一部のキーだけ」の文を今の内容に直す。新しい2つのアンカーを `guide-published-anchors.txt` に追加する。
- [x] **Step 5:** `CHANGELOG.md`: Breaking Changes に include したファイルのフロントマター、Changes に `markdown-pdf:`(#82、#147、#173、#376 のリンク)、Fixes に `clip` と `quality`。`README`(英日)の「Customizing the look」に「Per-document settings」の短い紹介と YAML の例とリンク、Breaking Changes の `X.Y.Z` に1行。
- [x] **Step 6:** `docs/pr-triage-wave1.md` の B-6 と進捗の行(#376)、`docs/issue-triage-wave2.md` の #82、#147、#173、#131 の返信案を、英語と和訳で更新する。リリース後に投稿するものは、そう書く。
- [x] **Step 7:** `npm run test:unit`(ガイドのリンクと構成のテストを含む)が成功することを確かめ、`docs: describe front matter settings` でコミットする。spec とこの plan の進捗を更新する。

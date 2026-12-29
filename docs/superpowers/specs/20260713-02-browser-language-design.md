# ブラウザ言語設定 `markdown-pdf.preferredLanguage` 設計

> **不採用(2026-12-30):** この設計は実装しない。要望は PDF のヘッダー・フッターの日付の形式だけであり、ブラウザの言語を変えるとフォントや数値の書式にも影響するため。代わりに `%%LOCAL-DATE%%` を追加する([20261230-02-local-date-design.md](20261230-02-local-date-design.md))。以下は当時の記録として残す。

> 改訂 (2026-07-13): Codex レビューを反映。戻り値型の矛盾を解消(`BrowserLocaleResolution` に統一)、入力型を `unknown` に拡大、許可パターンの位置づけを「安全文字検査」に訂正、適用範囲が pdf/png/jpeg のみである事実(HTML 出力は Chromium を起動しない)を明記、launchOptions 組み立ての純粋関数化を追加。

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] spec 作成+Codex レビュー反映(`feature/pr-wave1-b-specs`、最終 9df81a7)
- [x] 実装 plan 作成([20260713-02-browser-language.md](../plans/20260713-02-browser-language.md))
- [ ] 実装(plan の手順に従う)
- [ ] テスト・検証(plan の検証手順)
- [ ] CHANGELOG 追記
- [ ] develop マージ(**要ユーザー承認**)
- [ ] [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267)/[#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) へ返信+クローズ([pr-triage-wave1.md](../../pr-triage-wave1.md) フェーズ4)

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-3)で、[#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) と [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) を「1 機能に統合して現行 TS で再実装」と決定した。

背景の issue [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) は、Linux で Chromium の `--lang` 引数だけでは描画言語(CJK フォント選択や `lang` 依存レンダリング)が期待どおりにならず、環境変数 `LANG` を渡す必要があるという報告である。また出力言語を VS Code の表示言語と切り離して指定したいという要望が #418 にある。

両 PR とも旧 JS 実装対象でありパッチは当たらない。さらに #267 は `process.env` を破壊的に変更し(グローバル副作用)、#418 は `'--lang=' + config.language || vscode.env.language` の形の演算子優先順位バグ(`+` が `||` より先に評価され、設定が空でもフォールバックしない)を含む。これらを避けた形で TS 再実装する。

## 現状

- `exportPdf()`([extension.ts](../../../src/extension.ts) の launchOptions)は以下をハードコードしている:

```ts
const launchOptions = {
  executablePath: resolution.path,
  args: ['--lang=' + vscode.env.language, '--no-sandbox', '--disable-setuid-sandbox']
};
```

- `env` オプションは未指定。puppeteer は `env` 未指定時に `process.env` を継承するため、Chromium の言語は VS Code を起動したシェルのロケールに左右される。
- 言語を明示指定するユーザー設定は存在しない。
- **HTML 出力は `exportPdf()` 冒頭で `exportHtml()` して return し、Chromium を起動しない。** したがって本機能が影響するのは **pdf / png / jpeg 出力のみ**である(HTML 内の言語依存レンダリングは閲覧側ブラウザに従う)。

## スコープ

### やること

- 新設定 `markdown-pdf.preferredLanguage`(string、既定 `""`)を追加する。空のときは `vscode.env.language` にフォールバックする。
- 解決した言語値を launchOptions の 2 箇所へ反映する:
  - `args` の `--lang=<lang>`(現行のハードコード置き換え)。
  - `env: { ...process.env, LANG: <lang>, LANGUAGE: <lang> }`(**`process.env` は変更せず、スプレッドで不変コピーを作る**)。`LANGUAGE` の付与は #267 にはない本実装での追加(GNU gettext 系の優先言語リストで、Linux では `LANG` より優先されるため両方を揃える)。
- 言語解決・env 構築・launchOptions 組み立てを `src/utils.ts` の純粋関数に切り出し、unit test を書く(`--lang` と `LANG`/`LANGUAGE` に**同一の解決値**が配線されることまで自動テストで固定する)。
- 設定値の境界バリデーション: コマンドライン引数と環境変数に渡る値のため、許可文字を限定し、非 string を含む不正時は警告ログの上でフォールバックする。
- README / 設定説明に**適用範囲が pdf/png/jpeg のみ**であることを明記する。

### やらないこと

- HTML 出力への言語適用(Chromium を経由しないため対象外。設定説明に明記)。
- 出力タイプ別の言語指定(需要が確認されていない)。
- front-matter からの上書き(`--lang` は文書内容でなくブラウザ起動条件のため、まず設定のみとする)。
- `vscode.env.language` の値(例 `ja`)から POSIX ロケール形式(例 `ja_JP.UTF-8`)への変換・構文検証。POSIX ロケール解析は言語部のみでも受理され、Chromium の Linux l10n は `LANG=ja` / `LANGUAGE=ja` 形式を受け付けるため、値は無変換で渡す。ただし**実際に反映されるかは対象言語のロケール/言語データがシステムに存在するかに依存する**(Chromium の Linux ドキュメントも言語データの存在を前提に `LANG=ja_JP.UTF-8` / `LANGUAGE=fr` を例示)。この依存は README に注記し、コードでは関知しない。
- プラットフォーム別の出し分け。`LANG`/`LANGUAGE` は Windows/macOS の Chromium では言語決定に使われないが、設定しても無害なため、分岐を増やさず全プラットフォームで同一の launchOptions を組む。
- GitHub への返信・PR クローズ操作(実装完了後に #267 / #418 へまとめて返信クローズする運用。本 spec の範囲外)。
- README / CHANGELOG の更新は次期リリース作業で一括反映する(必要な記載内容は本 spec に列挙する)。

## アーキテクチャ

### 設定スキーマ(`package.json`)

```jsonc
"markdown-pdf.preferredLanguage": {
  "type": "string",
  "default": "",
  "markdownDescription": "Language passed to the browser during PDF/PNG/JPEG export (`--lang` argument and `LANG`/`LANGUAGE` environment variables). Examples: `ja`, `en-US`, `ja_JP.UTF-8`. When empty, the VS Code display language (`vscode.env.language`) is used. Has no effect on HTML export. On Linux, taking effect depends on the locale/language data installed on the system."
}
```

### 言語解決ヘルパー(`src/utils.ts`)

VS Code / puppeteer 非依存の純粋関数として追加する。

```ts
export interface BrowserLocaleResolution {
  locale: string;
  usedFallback: boolean;
  reason?: 'empty' | 'invalid';
}

/** Resolves the browser locale: a valid preferred value wins, otherwise the fallback. */
export function resolveBrowserLocale(preferred: unknown, fallback: string): BrowserLocaleResolution
```

契約:

- `preferred` は **`unknown`** で受ける(settings.json 直接編集で number / object / array 等が混入し得るため。境界検証規約)。
- `preferred` が string でない、または trim 後が空 → `{ locale: fallback, usedFallback: true, reason: ... }`。reason は非 string・不正文字なら `'invalid'`、string だが空なら `'empty'`。
- trim 後の値が許可パターン `/^[A-Za-z0-9_.@-]+$/` に一致すれば `{ locale: <trimmed>, usedFallback: false }`。
- 一致しなければ `{ locale: fallback, usedFallback: true, reason: 'invalid' }`。
- `fallback` はそのまま信頼する(`vscode.env.language` 由来のため)。
- 全入力で throw しない(`trim()` を非 string に呼ばない実装であること)。

許可パターンの位置づけ: これは**ロケール構文の検証ではなく、コマンドライン引数・環境変数として危険または無意味な文字(空白・引用符・`=`・`;` 等)の排除**である。BCP-47(`ja`、`en-US`)と POSIX ロケール(`ja_JP.UTF-8`、`de_DE@euro`)の双方を通すが、`"-"` や `"..."` のような無意味値も通す。無意味値は Chromium 側で単に効かないだけで害がないため、構文検証まで踏み込まない(踏み込むなら BCP-47 と POSIX の 2 系統の文法が必要になり、得られる価値に見合わない)。

### env 構築ヘルパー(`src/utils.ts`)

```ts
/** Returns a new environment map with LANG/LANGUAGE overridden; never mutates the input. */
export function buildBrowserEnv(processEnv: NodeJS.ProcessEnv, locale: string): NodeJS.ProcessEnv
```

契約:

- `{ ...processEnv, LANG: locale, LANGUAGE: locale }` を新しいオブジェクトとして返す。
- 入力 `processEnv` を変更しない(immutability 規約。#267 の破壊的変更バグの再発防止をテストで固定する)。

### launchOptions 組み立てヘルパー(`src/utils.ts`)

`--lang` と `env` に同一の解決値が入ることを unit test で固定できるよう、組み立て自体を純粋関数化する。

```ts
/** Builds Puppeteer launch options with the resolved locale wired into both --lang and env. */
export function buildBrowserLaunchOptions(
  executablePath: string,
  locale: string,
  processEnv: NodeJS.ProcessEnv,
): { executablePath: string; args: string[]; env: NodeJS.ProcessEnv }
```

契約:

- `args` は `['--lang=' + locale, '--no-sandbox', '--disable-setuid-sandbox']`(既存引数の維持)。
- `env` は `buildBrowserEnv(processEnv, locale)` の結果。
- 入力を変更しない。throw しない。

### `exportPdf()` の変更(`src/extension.ts`)

```ts
const preferred = vscode.workspace.getConfiguration('markdown-pdf')['preferredLanguage'];
const resolved = utils.resolveBrowserLocale(preferred, vscode.env.language);
if (resolved.usedFallback && resolved.reason === 'invalid') {
  logger.logWarn('Ignored invalid markdown-pdf.preferredLanguage value; falling back to "' + resolved.locale + '".');
}
const launchOptions = utils.buildBrowserLaunchOptions(resolution.path, resolved.locale, process.env);
```

- 不正値は export を失敗させず、warning ログ + フォールバックで続行する(言語はレンダリングの補助条件であり、変換自体を止める理由にならない)。warning には元の値を含めない(非 string オブジェクトの文字列化を避ける)。
- toast は出さない(on-save 連続 export で毎回出ると煩雑。OutputChannel の warning に留める)。

## エラーハンドリング

- 設定値が不正(非 string 含む): `logger.logWarn` にフォールバック先を記録し、`vscode.env.language` で続行する。
- `vscode.env.language` は VS Code API が常に非空文字列を返すため、追加の防御は行わない。
- ヘルパー 3 つはいずれも throw しない(全入力で値を返す)。

## テスト戦略

### 自動テスト(`test/unit/browser-locale.test.ts` 新規)

- `resolveBrowserLocale`
  - 空文字 / 空白のみ → fallback、`reason: 'empty'`。
  - `undefined` / `null` / number / object / array(**非 string**)→ fallback、`reason: 'invalid'`、throw しない。
  - `ja`、`en-US`、`ja_JP.UTF-8`、`de_DE@euro` → そのまま採用、`usedFallback: false`。
  - 前後空白付き `" ja "` → trim され採用。
  - `ja jp`(空白)、`ja;rm`、`ja="x"` など不正文字 → fallback、`reason: 'invalid'`。
- `buildBrowserEnv`
  - 戻り値に `LANG` / `LANGUAGE` が locale で設定される。
  - 入力の他のキー(例 `PATH`)が保持される。
  - 入力オブジェクトが変更されない(呼び出し前後の deep equal で固定)。
  - 入力に既存の `LANG` があっても戻り値では上書きされる。
- `buildBrowserLaunchOptions`
  - `args[0]` の `--lang=` と `env.LANG` / `env.LANGUAGE` に**同一の locale** が入る。
  - `--no-sandbox` / `--disable-setuid-sandbox` が維持される。
  - `executablePath` が透過する。入力 `processEnv` が変更されない。
- 既存回帰: `npm run test:unit` / `npm run check` / `npm run build`。

### 手動確認(開発用 Extension Host)

- `preferredLanguage` 未設定で PDF export し、従来と同じ結果になる(回帰確認)。
- Linux/WSL 環境で `"ja"` と `"ja_JP.UTF-8"` を**それぞれ**設定して PDF export し、言語依存レンダリングへの反映を確認する(issue #210 のケース。システムのロケールデータ有無による差も観察し、README 注記の妥当性を確認する)。
- 不正値(例 `"ja jp"`)で export が成功し、OutputChannel に warning が出る。
- HTML export では設定の有無で出力が変わらない(適用範囲の確認)。

## README / CHANGELOG 記載要件(次期リリース時)

- Options に `markdown-pdf.preferredLanguage` を追加: 用途、既定(空 = VS Code 表示言語)、指定例(`ja` / `en-US` / `ja_JP.UTF-8`)、`--lang` と `LANG`/`LANGUAGE` の両方に渡ること、**適用は pdf/png/jpeg のみ**、Linux では反映がシステムのロケール/言語データに依存すること。
- CHANGELOG の `### Changes` に追加し、#210 / #267 / #418 を参照する。

## 受け入れ条件

- `markdown-pdf.preferredLanguage` 設定で pdf/png/jpeg export 時のブラウザ言語を指定でき、空のときは `vscode.env.language` が使われる。
- 解決値が `--lang` 引数と `env` の `LANG` / `LANGUAGE` の両方に反映され、それが unit test で固定されている。
- `process.env` がグローバルに変更されない(unit test で固定)。
- 非 string を含む不正値は warning ログの上でフォールバックし、export は失敗しない(throw しない契約が unit test で固定されている)。
- HTML export への非適用が spec・設定説明・README 要件に明記されている。
- 上記 unit test がすべて存在して通り、`npm run test:unit` / `npm run check` / `npm run build` が成功する。

## Spec self-review

- プレースホルダーはない。
- レビュー指摘 4 点(戻り値型矛盾 / 非 string 境界 / 許可パターンの位置づけ / HTML 非適用)をすべて反映した。宣言シグネチャと契約・利用例の戻り値型が `BrowserLocaleResolution` で一貫していることを確認した。
- #267 の `process.env` 破壊、#418 の演算子優先順位バグという再実装理由を明記し、それぞれ不変コピー(テストで固定)と明示的解決関数で潰している。
- `--lang` と `env` の配線一致を手動確認任せにせず、`buildBrowserLaunchOptions` の純粋関数化で自動テスト対象にした。
- Linux での反映がシステムのロケールデータに依存する事実を、コードで解決しない判断とともに README 注記へ落とした。

# README の再構成と利用者向けガイドの新設 設計書

- 作成日: 2026-12-13
- 対象ブランチ: `feature/readme-restructure`(`develop` の `617d2ff` から作成)
- 基準: `develop` の `README.md`(1,019行)/ `README.ja.md`(1,030行)、現行リリース v2.2.0
- 状態: レビュー待ち

## 1. 目的と背景

README が約1,020行まで伸び、新しく拡張機能を入れる人にとって「何が出来るようになるか」が読み取りにくくなっている。内訳はオプション説明が約435行、機能紹介が約225行、FAQ が約195行で、この3つが全体の8割強を占める。

一方、オープン issue の棚卸し(`feature/issue-triage-wave2`)で、回避策や注意点を文書に書いて issue への返信からリンクする方針になった。追記候補は R1〜R14 の14項目あり、今の README にそのまま足すとさらに長くなる。返信がリンク先の確定を待っている issue は45件ある(棚卸し文書で【README待ち: Rx】の印が付いたもの)。

そこで次の2つを行う。

1. README を「新しく入れる人が、何が出来るようになるかをつかむ場所」に絞る。
2. 詳細(機能の書き方、オプション、使い方、FAQ)を利用者向けガイドとして別ファイルに分ける。

作業は2段階に分ける(ユーザー決定)。

- **第1段階(本設計の実装対象)**: README の再構成、`guide/` への分割、R1〜R14 の取り込み、食い違いを防ぐテスト。ガイドは GitHub 上の Markdown として読む。これだけで、README の長さの課題と45件の返信待ちの両方が片付く。
- **第2段階(任意。実施は後で判断)**: 同じ `guide/` を GitHub Pages のサイトとして公開する。第1段階のファイルをそのまま使う。方針は 8 章に残すが、第1段階の plan には含めない。

分けた理由: 必須なのは誤りの訂正(R1〜R4)、返信待ちの解消(R5〜R10)、README の長さの解消で、いずれも第1段階で終わる。Pages は見つけてもらいやすさを上げる見込みがあるが、効果は試すまで分からず、検証と設定の分だけ返信の開始が遅れる。

## 2. ゴール / 対象外 / 避けたい結果

### ゴール

- README(英日)が「何が出来るか」と「最初の変換までの手順」に絞られ、200〜250行程度になっている。
- ガイドが `guide/` に英日で揃い、GitHub 上でそのまま読める。
- 第2段階で、ファイル名もアンカーも変えずに GitHub Pages へ載せられる置き方になっている。
- issue への返信から、ガイドの特定の節へ、後から変わらない URL でリンクできる。
- R1〜R14 がガイド(一部は README)に取り込まれている。
- 英日の食い違い、`package.json` の設定との食い違い、リンク切れを単体テストで検出できる。

### 対象外

- オプション説明の文章の全面的な書き直し(移動と R1〜R4 の訂正にとどめる)。使い方の説明は例外で、5.2 のとおり読みやすく書き直す。
- コードの不具合修正(例: #405 のヘッダ非表示。ガイドには現時点で有効な回避策を書く)。
- GitHub Pages での公開(第2段階。8 章)。
- 【README待ち】45件への返信そのもの(ガイドが `master` に載った後に棚卸し側で行う)。
- リリース時期の決定(本変更が利用者に届くのは次の Marketplace リリース時。時期はユーザーが決める)。

### 避けたい結果

- 利用者向けの文書と開発用の文書(`docs/` 配下)が混ざる。
- 公開後にファイル名やアンカーが変わり、issue への返信のリンクが切れる。
- 出荷済みの版が案内している README の節(`#chromium` など)が無くなる。
- 英語版と日本語版の内容が食い違ったままになる。
- README が再び詳細の置き場になって伸びていく。

## 3. 制約

- `master` はリリース時だけ更新される。Marketplace の README の相対リンクと画像は、パッケージ化のときに `HEAD`(= `master`)の URL に書き換えられる(`docs/release-process.md` に `raw/HEAD` の確認手順がある)。
- `AGENTS.md` の Release Notes 規約: README の上部に `## What's New` と `## Breaking Changes`(v2 以降、1行ずつ、詳細へのリンク付き)、下部に `## [Change Log](CHANGELOG.md)`。
- プレビュー画像の生成(`src/readme-previews.ts`、`test/unit/readme-previews.test.ts`、`test/sample/update-readme-previews.ts`)が、`README.md` の `#### PlantUML` / `#### Mermaid` / `#### Checkbox` / `#### Container` / `#### Math` 節を読み、`images/` に書き出している。
- 出荷済みの版(v2.2.0 以前)のエラーメッセージが、次の URL を案内している(`src/extension.ts`)。これらは README 上で有効なまま残す必要がある。
  - `https://github.com/yzane/vscode-markdown-pdf#chromium`
  - `https://github.com/yzane/vscode-markdown-pdf#markdown-pdfhighlightstyle`
- `docs/` は開発用の文書の置き場(`docs/superpowers/`、`docs/release-process.md` など)で、未マージの3ブランチ(棚卸し wave1・wave2、B群 spec)もここを参照している。動かさない。
- コードコメントは英語。spec / plan は日本語。`master` / `develop` へ直接コミットしない。

## 4. 検討した方式

### 4.1 ガイドの公開方法

| 案 | 内容 | 評価 |
|---|---|---|
| ① | リポジトリ内の Markdown のみ | **第1段階で採用**。保守はほぼゼロ。検索エンジンに出にくく、サイドバーや検索が無い |
| ② | ①の Markdown を GitHub 標準の仕組み(Jekyll)で GitHub Pages に公開 | **第2段階の候補**。サイドバーと検索が付き、検索から答えに届きやすい見込み。依存パッケージは増えない。サイトが壊れても GitHub 上で読める |
| ③ | 専用のサイト生成ツール(VitePress など)で公開 | 言語切替や日本語検索は良いが、開発用の依存と更新対応が増える。この規模には重い |
| ④ | GitHub Wiki | リリースと連動せず、ブランチやレビューに乗らない。不採用 |

決定(ユーザー決定): まず①で始め、②は後で判断する。①のファイルは②でそのまま使えるので、先に①をやっても無駄にならない。返信に貼った GitHub 上のファイルの URL は、②を始めた後も切れない(案内したい入口がサイトに移るだけ)。

### 4.2 置き場所

| 案 | 内容 | 評価 |
|---|---|---|
| `docs/guide/` | 開発用の文書と同じ `docs/` の下 | 利用者向けと開発用が同じフォルダに混ざる。Pages 化したとき、設定画面で公開元を「`docs`」に切り替えると全体が公開される余地が残る |
| 直下の `guide/` | 利用者向けを別フォルダに | **採用**。読む人でフォルダが分かれ、既存の文書を動かさずに済む |
| `docs/` を公開用にし、開発用を別フォルダへ移す | 定義ファイル無しで公開できる | `AGENTS.md` の規約と未マージの3ブランチへの影響が大きい。不採用 |

採用理由(ユーザー決定): フォルダ構成は読む人で分けるほうが良い。

### 4.3 ガイドの分け方

| 案 | 内容 | 評価 |
|---|---|---|
| A | 話題ごとのファイル(機能、オプション、使い方、スタイル、ヘッダ/フッタ、Chromium、トラブル対応、移行) | **採用**。返信が話題単位でリンクでき、レシピが増えても1ファイルが膨らまない |
| B | 現行の3節をそのまま3ファイルに(features / options / faq) | 移動は単純だが、長い FAQ が再現される |
| C | 1項目1ファイル | 60ファイル以上になり管理しきれない。不採用 |

### 4.4 英日の置き方

`guide/en/` と `guide/ja/` に同じファイル名で対称に置く(ユーザー決定)。英語を直下に置いて日本語だけ `ja/` にする案は、非対称になるので採らない。

## 5. 設計

### 5.1 フォルダ構成

```
guide/
  README.md              言語の入口(English / 日本語 へのリンク)
  images/                ガイドと README で共用する画像
  en/
    README.md            目次
    features.md
    options.md
    usage.md
    styling.md
    headers-footers.md
    chromium.md
    troubleshooting.md
    migration.md
  ja/
    (en/ と同じファイル名)
```

- `guide/` は利用者向け、`docs/` は従来どおり開発用で、変更しない。
- 入口と目次のファイル名を `README.md` にするのは、GitHub でフォルダを開いたときにそのまま表示されるため(私の判断)。返信からリンクする対象ではないので、第2段階で名前を変える必要が出ても影響は小さい。
- `.vscodeignore` に `guide/**` を足し、拡張機能のパッケージに含めない。

### 5.2 README の構成(英日共通)

```
# Markdown PDF
  バナー、一言説明、相手言語の README へのリンク、ガイドへのリンク
## What's New             現行規約どおり。リンク先をガイドに変更
## Breaking Changes       現行規約どおり。リンク先をガイドの migration に変更
## Features
  出力形式(pdf / html / png / jpeg)
  見た目のカスタマイズ(CSS、ヘッダ/フッタ、改ページ)
  記法の拡張(チェックボックス、見出し ID、コンテナ、include)
  図と数式(PlantUML / Mermaid / Math)
  ※ 各項目は「数行の説明 + 最小の例 + 画像 + ガイドへのリンク」。細かい規則は書かない
## Getting Started        最初の PDF が出来るまでの最短の手順(下記)
## Chromium               数行の要約 + ガイドへのリンク(出荷済みの版が案内している節なので残す)
## Documentation          ガイドへの入口(オプション / 使い方 / スタイル / ヘッダ・フッタ / トラブル対応)
## Change Log / License / Sponsor / Special thanks   現行どおり
```

- **Getting Started を新しく書く(ユーザー決定: 利用者の読みやすさを最優先し、書き直しの手間は考慮しない)**。現行の Usage は同じコマンド一覧をコマンドパレットとメニューで2回並べ、Extension Settings は古い設定画面の手順のままで、初めての人が「まず何をすればよいか」を読み取りにくい。README では次の流れに書き直す。
  1. インストールする。
  2. Markdown ファイルを開く。
  3. コマンドパレット(`F1` または `Ctrl+Shift+P`)で `Markdown PDF: Export (pdf)` を選ぶ(`usage1.gif`)。
  4. 同じフォルダに PDF が出来る。初回は Chromium が自動で用意される。
  - そのあとに「ほかの方法」として、右クリックメニュー、ほかの形式(html / png / jpeg)、保存時の自動変換、設定の変え方を1〜2行ずつ紹介し、詳細は `usage.md` へリンクする。
  - 書く内容(コマンドの表示名、自動変換に再起動が要るか、設定画面の開き方、初回の Chromium の挙動)は、現行のコードと `package.json` で確かめてから書く。
- **使い方の全体は `usage.md` に置く**。全コマンドの一覧、メニュー、自動変換、設定の変え方、診断コマンドを、現行の内容をもとに重複を整理して載せる。README の Getting Started は最短の手順だけなので、同じ事柄が README と `usage.md` の両方に出るのは構わない(読む人の目的が違う)。
- 旧アンカーのうち `#usage` `#command-palette` `#menu` `#auto-convert` `#extension-settings`(日本語版は対応するもの)の受け皿は、Documentation 節ではなく Getting Started 節に置く。古いリンクで来た人が使い方の説明に着くようにする。
- **古い画像を撮り直す(ユーザー決定)**。使い方の画像3つは 2017〜2018 年の画面のままで、今の VS Code と見た目もコマンド名も違う。機能紹介の画像5つとバナーは 2026 年に更新済みなので対象外。
  - `usage1.gif`(コマンドパレットからの変換、2018-04): 現行の VS Code と v2.2.0 以降のコマンド名で撮り直す。Getting Started の手順3に置くので、動きが分かる短い動画(GIF)のままにする。
  - `usage2.gif`(右クリックメニュー、2018-04): 撮り直す。メニューを開いた状態が分かれば足りるので、静止画(PNG)でよい。
  - `settings.gif`(設定の変え方、2017-04): 現行の設定画面で `markdown-pdf` を検索した状態の静止画(PNG)に置き換える。
  - 撮影は VS Code の実画面が必要で、実装者が自動で撮れるとは限らない。実装時にまず自動での撮影を試し、出来なければユーザーに撮影を依頼する(撮る画面と手順を箇条書きで渡す)。画像が揃うまでは古い画像のままにし、揃ってから差し替える。
  - 形式を変えるとファイル名が変わる(`usage2.png`、`settings.png`)。古い GIF は消す。旧 README を外部から直接参照している画像リンクは切れるが、古い画面を見せ続けるよりよい(私の判断)。
- 目次(Table of Contents)は、この長さなら不要なので削る(私の判断)。
- 冒頭にある `<div class="page"/>` は削る(R4)。
- **旧アンカーの受け皿(私の判断)**: 現行 README の見出しアンカー(`#faq`、`#options`、`#page-break`、`#markdown-pdfstyles` など、オプション約60個と FAQ の各問いを含む全部)は、過去の issue 返信や外部の記事からリンクされている。再構成後も、Documentation 節の先頭に見えない明示アンカー(`<a id="..."></a>`)を数行にまとめて置き、古いリンクで来た人がガイドへの入口に着くようにする。行数はほとんど増えない。`## Chromium` は見出しとして残すので `#chromium` はそのまま有効。日本語版も、現行 `README.ja.md` の見出しアンカーについて同じ扱いにする。
- Known Issues 節は R14 の確認結果に応じて、ガイドの troubleshooting へ移すか削除する。

### 5.3 現行 README からの移し先

| 現行の節 | 移し先 |
|---|---|
| What's New / Breaking Changes | README に残す(リンク先を張り替える) |
| Features(各機能の最小の例と画像) | README に残す |
| Features(書き方の規則、Sample files) | `features.md` |
| Chromium | 要約を README、本文を `chromium.md` |
| Usage / Extension Settings | 最短の手順を README の Getting Started に新しく書く。全体は整理して `usage.md` |
| Options(一覧表と全項目) | `options.md` |
| FAQ: emoji size / Page Break | `styling.md` |
| FAQ: Auto guess encoding / Output directory | `usage.md` |
| FAQ: heading anchors / highlight style / front matter(Breaking Changes に対応する3つ) | `migration.md` |
| FAQ: raw HTML / troubleshoot a failed export | `troubleshooting.md` |
| FAQ: Chromium の選択 / ダウンロード先 | `chromium.md` |
| Known Issues | `troubleshooting.md` または削除(R14) |

内容は原則としてそのまま移す。訂正と追記は 5.4 の R1〜R14 と、使い方の説明の書き直し(5.2)に限る。

### 5.4 R1〜R14 の取り込み

詳細は `feature/issue-triage-wave2` の `docs/issue-triage-wave2.md` の「README 追記候補」節(アンカー `sec-readme`)にある。実装時は `git show feature/issue-triage-wave2:docs/issue-triage-wave2.md` で読む。

| ID | 内容 | 置き場所 | アンカー(英日共通) |
|---|---|---|---|
| R1 | ヘッダだけ/フッタだけを隠すには `"<div></div>"`。`""` の案内を訂正 | `headers-footers.md`、`options.md` の `displayHeaderFooter` | `hide-header-or-footer` |
| R2 | front matter で上書きできるキーは6つだけ。誤解を招く例を直す | `usage.md`(一覧)、`migration.md`(例の訂正) | `front-matter-keys` |
| R3 | `styles` の相対パスの基準(既定はワークスペースフォルダ) | `styling.md`、`options.md` の `stylesRelativePathFile` | `styles-path` |
| R4 | 改ページは `<div class="page"></div>` に統一 | `styling.md`、README と全ガイド | `page-break` |
| R5 | ヘッダ/フッタ内のリンク、レイアウト、下線、1ページ目だけ無しは不可 | `headers-footers.md` | `header-footer-recipes` |
| R6 | 分断を避ける CSS、図が次ページへ送られる挙動 | `styling.md` | `avoid-page-splits` |
| R7 | CSS レシピ集 | `styling.md` | `css-recipes` |
| R8 | `.md` 以外の変換、コマンドが出る条件、複数ファイルの結合、保存済みファイルが必要 | `usage.md` | `usage-tips` |
| R9 | 生 HTML まわりの注意、`file:` リンク | `troubleshooting.md` | `raw-html-tips` |
| R10 | Mermaid の版の固定、対応する図の種類 | `features.md`、`options.md` の `mermaidServer` | `mermaid-version` |
| R11 | プロキシ配下の証明書、自動ダウンロードを切る回避策 | `chromium.md` | `proxy` |
| R12 | Linux の CJK フォント、macOS のコピー逆順 | `troubleshooting.md` | `fonts` |
| R13 | リンクや注釈はビューア依存 | `troubleshooting.md` | `pdf-viewers` |
| R14 | 「オンライン CSS は PDF で問題が起きる」が現行でも事実かを確認 | 確認結果に応じて `troubleshooting.md` に残すか削除 | (残す場合)`online-css` |

- R6 の `.mermaid svg { max-height }` と R14 は未確認。実装時に v2.2.0 以降の実機で確かめ、確かめられなかった内容は書かない。
- アンカー名は上表を初期案とし、`master` に載る前なら実装時に調整してよい。載った後は変えない(5.6)。

### 5.5 ヘッダ/フッタ FAQ(コミット `5d03194`)の移送

棚卸しブランチのコミット `5d03194` は、古い README に「Styles and images in PDF headers and footers」節(英語23行、日本語25行)を足している。cherry-pick はせず、`git show 5d03194 -- README.md README.ja.md` の内容を `headers-footers.md`(英日)に書き写す。アンカーは `header-footer-styles-and-images` とする。

棚卸しブランチを後で `develop` にマージするとき、README はこの節の追加で衝突する。そのときは `develop` 側(再構成後)の README を採る。この扱いは、棚卸しを進めているセッションへ引き継ぎメモで伝える(本リポジトリの外にあるセッション間の共有フォルダに `readme-restructure-handover.md` として記録済み。棚卸しブランチへのコミットは本作業では行わない)。

### 5.6 URL とリンクの決まり

- **issue への返信に貼る URL**: `https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/<en または ja>/<ファイル名>.md#<アンカー>`。`master` は公開済みの版と一致するので、ガイドの内容と利用者の手元の版が食い違わない。リンクが有効になるのは、次のリリースで `master` に反映された後。
- **README からガイドへのリンク**: 相対パス(例: `guide/en/options.md#styles-path`)。GitHub 上ではそのブランチのファイルに届き、Marketplace 上ではパッケージ化のときに `master` の URL に書き換えられる。書き換え後の URL は 5.9 で確かめる。
- **ガイド内のリンク**: 相対パス + 明示アンカー(例: `options.md#styles-path`)。
- **明示アンカー**: 返信からリンクする節には、見出しの直前に `<a id="..."></a>` を置く。名前は英小文字とハイフンで、英日共通。見出しの文言を変えてもリンクは切れない。
- **変えない約束**: 一度 `master` に載ったファイル名(`guide/en/` と `guide/ja/` の話題ごとの8ファイル)と明示アンカーは、改名も削除もしない。第2段階で Pages を始めるときも同じ。内容を別の節へ移すときは、元の位置にアンカーと移動先へのリンクを残す。公開済みのアンカーは一覧ファイル(`test/fixtures/guide-anchors.txt` など)に追記し、単体テストで存在を確かめる。
- **各ページの先頭**: 対応する相手言語のページへのリンクを1行置く。

### 5.7 英日の管理

- 英語版を基準とし、内容の変更は英日を同じコミットで行う(現行の README と同じ運用)。
- 文章の中身の一致は機械では確かめず、レビューで見る。

### 5.8 単体テスト(新規・変更)

新規(`test/unit/` に追加):

1. `guide/en/` と `guide/ja/` のファイルの顔ぶれが同じ。
2. 各ファイルの明示アンカーの集合が英日で一致する。
3. `package.json` の `contributes.configuration.properties` の全キーが、英日両方の `options.md` に載っている。
4. ガイド内の相対リンク、および README からガイドへのリンクについて、リンク先のファイルとアンカーが存在する。
5. 公開済みアンカーの一覧にあるものが、英日両方に存在する。
6. 再構成前の README(英日それぞれ)にあった見出しアンカーが、再構成後の README にもすべてある。再構成前のアンカーの一覧は、`develop` の `617d2ff` の README から作って固定ファイルとして持つ。

変更:

- `src/readme-previews.ts` と関連テスト: 読み取り元を `README.md` から `guide/en/features.md` に変える。見出しの階層が変わる場合は抽出側を合わせる。
- `test/sample/update-readme-previews.ts`: 書き出し先を `guide/images/` に変える。
- 画像: 機能紹介の画像(`checkbox.png`、`container.png`、`PlantUML.png`、`mermaid.png`、`math.png`)と使い方の画像(`usage1.gif`、`usage2.gif`、`settings.gif`)を `guide/images/` へ移し、README からもそこを参照する。バナーとアイコンは `images/` に残す。

### 5.9 実装中に確かめること

1. `vsce package` で作ったパッケージ内の README で、ガイドへのリンクが `master` 上のファイルの URL に、`guide/images/` の画像が `raw/HEAD` の URL に書き換わっていること。パッケージに `guide/` が含まれていないこと。
2. GitHub 上の表示で、明示アンカー付きの URL(`…/options.md#styles-path`)が該当の節に届くこと。作業ブランチをプッシュしない場合は、ローカルの Markdown プレビューで構造を確かめ、GitHub 上での確認は `develop` へのマージ後に行う。
3. R6 の `.mermaid svg { max-height }` と R14 の実機確認(5.4)。

### 5.10 関連文書と製品内リンクの更新

- `AGENTS.md`
  - Release Notes 規約: What's New / Breaking Changes のリンク先を「ガイドの該当節」に改める。
  - ガイドの保守ルールを追加: `guide/` は利用者向け、`docs/` は開発用。英日は同じコミットで更新。公開済みのファイル名とアンカーは変えない。README に詳細を足さず、ガイドに書いてリンクする。
- `docs/release-process.md`: README の画像 URL の確認手順を `guide/images/` に合わせ、ガイドへのリンクの書き換え確認を足す。
- `src/extension.ts` のエラーメッセージ内の URL(4か所)は変えない(私の判断)。案内先の README のアンカー(`#chromium`、`#markdown-pdfhighlightstyle`)は 5.2 のとおり残り続け、そこからガイドへ進める。製品に埋め込む URL は、今後も変わらない README の節に向けたままにする。
- `CHANGELOG.md`: 次のリリースの `### Changes` に、README の再構成とガイドの新設を1行で書く。

## 6. 実装者に任せること

- 各ガイドファイル内の節の順序と見出しの階層。
- R1〜R14 の文章と、5.4 のアンカー名の最終調整(`master` に載る前に限る)。
- 単体テストのファイル分割と、Markdown からリンク・アンカーを取り出す実装。
- 作業の順序。目安は、骨組みとテスト → 内容の移動(英日)→ README の書き換え → R1〜R14 → 関連文書と製品内リンク。

## 7. 完了の条件

- `npm run test:unit` が通る(5.8 の新規テストを含む)。
- README(英日)が 5.2 の構成になっている。
- 5.3 の表のとおり、現行 README の内容がすべて README かガイドのどこかにある(消えた内容が無い)。
- R1〜R13 が取り込まれ、R14 は確認結果に基づいて処理されている。
- 5.9 の確認結果が記録されている。

【README待ち】の返信は、次のリリースで `master` に反映された後に行う。

## 8. 第2段階: GitHub Pages での公開(任意・本設計の実装対象外)

第1段階の公開後、ガイドの使われ方を見てから実施を判断する。実施するときは、この章を出発点に改めて設計と plan を作る。

方針:

- 公開元は `guide/` だけにする。公開用の定義ファイル(`.github/workflows/` に1つ)を GitHub 公式の部品だけで組み、`master` への反映時に公開する。`docs/` はサイトに載せない。
- GitHub 標準の仕組み(Jekyll)を使い、リポジトリに依存パッケージを足さない。テーマはサイドバーと検索が付くもの(候補: `just-the-docs`)。
- Markdown ファイルの先頭に設定用の記述(front matter)を足すと GitHub 上の表示に表として出るので、できるだけ足さずに済む構成を優先する。
- 第1段階のファイル名と明示アンカーは変えない。サイトの URL は `https://yzane.github.io/vscode-markdown-pdf/en/<ファイル名>` の形を想定する。

着手時に確かめること(いずれも未検証):

1. `guide/` だけがビルドされ、`docs/` の内容が成果物に入らないこと。
2. 同じ Markdown が、GitHub 上の表示とサイトの両方で崩れずに読めること。
3. 相対リンク(`options.md#anchor`)と明示アンカーがサイト上で届くこと。`README.md` が各フォルダの入口として扱われること。
4. コードブロック内の `{{ }}` や `{% %}` など、Jekyll が解釈してしまう記法が本文にある場合の扱い。

必要になること:

- 検証のために作業ブランチを GitHub へプッシュし、「ビルドのみ」の定義を一時的に入れる(ユーザーの承認が必要)。
- Pages の有効化(リポジトリの公開設定の変更。ユーザーが行うか、承認を得て行う)。
- 始めた後は、返信と README から案内する先をサイトに移すかを決める。過去の返信に貼った GitHub 上の URL は有効なまま残る。

# ヘッダー・フッターに現地の日付を好きな形式で出す `%%LOCAL-DATE%%` 設計

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] spec と実装 plan の作成([20261230-02-local-date.md](../plans/20261230-02-local-date.md)、2026-12-30)
- [x] spec と plan のレビューと反映(Fable 5.2 / Codex、2026-12-30)
- [ ] ユーザーの承認
- [ ] 実装・テスト・CHANGELOG・ガイド(英日)
- [ ] マージ前レビュー(Fable 5.2 / Codex)と [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267)・[#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) の返信案
- [ ] `develop` へマージ(**要ユーザー承認**)

## 背景・目的

PDF のヘッダー・フッターの日付を、地域に合った形式で出したいという要望がある。

| 出どころ | 求められている形式 |
| --- | --- |
| [#74](https://github.com/yzane/vscode-markdown-pdf/issues/74) | `dd/mm/yyyy`。テンプレートの中で形式を指定したい |
| [#95](https://github.com/yzane/vscode-markdown-pdf/issues/95) | 米国式以外。形式を変える設定がほしい |
| [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) | `YYYY-MM-DD`。コメントでは英国式、スウェーデン式、PC の設定に従う形、自由な形式 |
| PR [#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) | #210 の対応として、ブラウザに `LANG` を渡す |
| PR [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) | ブラウザの言語の設定を追加する(目的の説明なし) |

いま使える方法には、どちらも足りない点がある。

- `<span class='date'></span>`: 形式を選べず、ブラウザの言語で決まる。
- `%%ISO-DATE%%`: `YYYY-MM-DD` に固定。UTC の日付なので、日本では午前9時まで前日の日付になる。

当初はブラウザの言語を選ぶ設定 `markdown-pdf.preferredLanguage` を追加する予定だった([20260713-02](20260713-02-browser-language-design.md))。しかし言語を変えるとフォントや数値の書式なども変わり、`2026年12月30日` のような形式は選べない。そこで、日付だけを拡張機能の中で置き換える方法に変える(2026-12-30 ユーザー合意)。

## 仕様

`markdown-pdf.headerTemplate` と `markdown-pdf.footerTemplate` で、次の書き方を使えるようにする。日付は、拡張機能が動いている環境のタイムゾーンでの書き出し時の日付とする。

| 書き方 | 出力(2026年1月5日の場合) |
| --- | --- |
| `%%LOCAL-DATE%%` | `2026-01-05` |
| `%%LOCAL-DATE:DD/MM/YYYY%%` | `05/01/2026` |
| `%%LOCAL-DATE:D.M.YYYY%%` | `5.1.2026` |
| `%%LOCAL-DATE:YYYY年M月D日%%` | `2026年1月5日` |

### 形式の文字

| 文字 | 意味 |
| --- | --- |
| `YYYY` | 4桁の年 |
| `MM` / `M` | 月(2桁にそろえる / そろえない) |
| `DD` / `D` | 日(2桁にそろえる / そろえない) |

- **大文字と小文字を区別しない。** #74 のように `dd/mm/yyyy` と書く人がいるため。区別して `mm` を「分」にすると、`YYYY-mm-DD` と書いたときに、月の位置に分が入った日付が気づかれないまま出力される。
- **ほかの文字は、そのまま出力する。** 続けて書いたラテン文字は1語とみなし、語の全体が上の文字の組み合わせでできているときだけ置き換える。`YYYYMMDD` は `20260105` になり、`D de M` の `de` や、対応していない `MMM` と `YY` はそのまま残る。
- **形式を省いたとき、空または空白だけのときは `YYYY-MM-DD`** とする。
- **形式の中に `%`、`<`、`>` は書けない。** 書いた場合は置き換えず、そのまま出力する。HTML のタグは `%%LOCAL-DATE:...%%` の外に書く。タグを許すと、`style="width:10mm"` の `mm` まで月に置き換わってしまう。
- 書き方の誤りで警告は出さず、書き出しも止めない。誤った部分が出力に文字として残るので、見れば分かる。
- 1つのテンプレートに何度書いてもよく、すべて置き換える。ヘッダーとフッターには同じ時点の日付を使う。

### 変えないもの

- `%%ISO-DATE%%`、`%%ISO-DATETIME%%`、`%%ISO-TIME%%` の動作(UTC、同じ書き方は最初の1つだけを置き換えることも含む)
- 既定のヘッダーとフッター
- `<span class='date'></span>` と、ブラウザの起動引数・環境変数

`%%LOCAL-DATE` で始まる文字列を含まないテンプレートの出力は変わらない。新しい設定項目は追加しない。

## 検討した案

| 案 | 良い点 | 足りない点 |
| --- | --- | --- |
| **形式を直接書く(採用)** `%%LOCAL-DATE:DD/MM/YYYY%%` | 要望のあった形式をすべて書ける。書いたとおりに出るので、OS や言語の設定で変わらない。`2026年12月30日` も書ける | 月名と曜日は出せない。PC の地域設定には自動では従わない |
| 地域を書く `%%LOCAL-DATE:en-GB%%` | 地域の名前だけで済み、月名も出せる(`30 December 2026`) | 地域のコードを知る必要がある。長い形式と短い形式を選ぶ指定も要る。日本の短い形式は `2026/12/30` で、`2026年12月30日` には長い形式の指定が要る |
| 両方に対応する | すべての形式を書ける | 覚えることとテストが増える。月名や曜日を求める報告はない |

- 書き方を `%%DATE:...%%` としなかったのは、UTC の `%%ISO-DATE%%` との違いを名前で示すため。
- PC の地域設定に自動で従う案は採らない。同じ文書の出力が PC によって変わり、VS Code の拡張機能から OS の地域設定を確実に読む方法も確認できていない。

## 対象外

- **時刻。** 報告された要望はすべて日付だけである。必要になれば `%%LOCAL-TIME%%` を別に追加でき、今回の書き方とはぶつからない。
- 月名、曜日、2桁の年、和暦。
- Markdown の本文、HTML / PNG / JPEG の出力。テンプレートは PDF だけで使われる。

## 実装

- `src/local-date.ts`(新規)に `replaceLocalDates(templateText: string, now: Date): string` を置く。`now` は `buildPdfOptions()` で一度だけ取得し、ヘッダーとフッターの両方に渡す。`Date` の `getFullYear()`、`getMonth()`、`getDate()` を使い、パッケージは追加しない。
- `src/utils.ts` の `transformTemplate()` の最後で呼ぶ。ヘッダーとフッターはどちらもここを通る([utils.ts](../../../src/utils.ts) の `buildPdfOptions()`)。
- `src/utils.ts` は 1,200 行を超え、別のブランチでも変更中なので、置き換えの処理は新しいファイルに分ける。

## 文書

- `guide/{en,ja}/options.md` の `markdown-pdf.headerTemplate`: `%%LOCAL-DATE%%` と形式の文字を追加する。「現地の日付には `<span class='date'></span>` を使う」という案内は `%%LOCAL-DATE%%` に変える。WSL、SSH、Dev Containers では接続先のタイムゾーンになることも書く。
- `guide/{en,ja}/headers-footers.md` のレシピ: 設定例を1つ追加する。
- `CHANGELOG.md` の `### Changes`: 1行追加し、#74、#95、#210 を参照する。
- README の `What's New` は、リリースの準備で更新する。

## テスト

- 単体テスト: 上の表の形式、大文字と小文字、省略と空白、対応していない文字、形式の中のタグ、複数の置き換え、UTC と日付がずれる時刻。タイムゾーンを変えて確かめる。
- 既存の `transformTemplate` と `buildPdfOptions` のテストは変えずに通す。
- 実際に PDF を書き出し、ヘッダーとフッターの日付を目で確かめる。

# Chromium

[English](../en/chromium.md)

Markdown PDF は PDF/PNG/JPEG エクスポートに Chromium ベースのブラウザを使用します。以下の順番で解決を試みます:

1. [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath) で指定されたパス
2. システムにインストール済みの Google Chrome / Microsoft Edge / Chromium
3. 初回使用時に自動ダウンロードされ、以降は VS Code 起動ごとに最新の Chrome Stable に追従して更新される管理済み Chromium（[markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) で無効化可能）

詳細は下記の [How is the Chromium browser selected?](#how-is-the-chromium-browser-selected) および [Where is Chromium downloaded?](#where-is-chromium-downloaded) を参照してください。

会社などのネットワークで Chromium のダウンロードに失敗する場合は、[プロキシ配下での利用](#proxy)を参照してください。WSL、SSH、Dev Container で使う場合は、[リモート環境での利用](#remote-environments)を参照してください。

<a id="how-is-the-chromium-browser-selected"></a>

## Chromium ブラウザはどのように選択されますか？

Markdown PDF は以下の順番で Chromium ベースのブラウザを解決します:

1. [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath) で指定されたパス (ファイルが存在する場合)
2. システムにインストール済みのブラウザ。Google Chrome (stable) は [@puppeteer/browsers](https://pptr.dev/browsers-api) 経由で OS 標準のインストール場所から検出されます。Microsoft Edge と Chromium は下記の固定パスを順にスキャンします。
3. Markdown PDF が初回使用時に自動ダウンロードする管理済み Chromium

最初にマッチしたものが使用されます。OS ごとの検出順序は以下のとおりです。

**Windows**

1. Google Chrome (stable インストール、`@puppeteer/browsers` で検出)
2. `%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe`
3. `%LOCALAPPDATA%\Chromium\Application\chrome.exe`
4. `%PROGRAMFILES%\Microsoft\Edge\Application\msedge.exe`
5. `%PROGRAMFILES%\Chromium\Application\chrome.exe`
6. `%PROGRAMFILES(X86)%\Microsoft\Edge\Application\msedge.exe`
7. `%PROGRAMFILES(X86)%\Chromium\Application\chrome.exe`

**macOS**

1. Google Chrome (stable インストール、`@puppeteer/browsers` で検出)
2. `/Applications/Chromium.app/Contents/MacOS/Chromium`
3. `/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge`

**Linux**

1. Google Chrome (stable インストール、`@puppeteer/browsers` で検出)
2. `/usr/bin/chromium-browser`
3. `/usr/bin/chromium`
4. `/usr/bin/microsoft-edge`
5. `/usr/bin/microsoft-edge-stable`

<a id="where-is-chromium-downloaded"></a>

## Chromium はどこにダウンロードされますか？

インストール済みブラウザが見つからない場合、Markdown PDF は初回使用時に管理済み Chromium をダウンロードします。ダウンロード先は拡張機能の VS Code global storage ディレクトリです:

| OS | ダウンロードパス |
| --- | --- |
| Windows | `%APPDATA%\Code\User\globalStorage\yzane.markdown-pdf\` |
| macOS | `~/Library/Application Support/Code/User/globalStorage/yzane.markdown-pdf/` |
| Linux | `~/.config/Code/User/globalStorage/yzane.markdown-pdf/` |

VS Code Insiders や VSCodium を使用している場合は、ベースパスが `Code - Insiders` や `VSCodium` などに変わります。

ダウンロード中はステータスバーに `Installing Chromium` が表示されます。

ダウンロードが中断したときは、もう一度書き出してください。Markdown PDF がブラウザをダウンロードし直すので、何も削除する必要はありません。通信が切れて書き出しが終わらないときは、VS Code を再起動してから書き出してください。

**ダウンロードされる Chromium のビルド**

Markdown PDF はまず [Chrome for Testing API](https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions.json) から最新の Chrome Stable の build id を取得しようとします。最新 build id の確認は VS Code セッションごとに 1 回実行され、Chrome Stable の新しいバージョンがリリースされていれば次回エクスポート時に新しいビルドをダウンロードし、以前のキャッシュ済みビルドは削除されます。同一セッション内では取得した build id がメモ化されるため、リリース直後の新しいバージョンを取り込むには VS Code を再起動してください。

API に到達できない場合は、以下の順にフォールバックします:

1. 上表のグローバルストレージディレクトリに残る最新のキャッシュ済みビルド
2. バンドルされた `puppeteer-core` に固定された build id（最終フォールバック）

最新のビルドをダウンロードできなくても、キャッシュ済みのビルドがあれば、それを使います。その場合、VS Code を再起動するまでダウンロードは再試行しません。

**自動ダウンロードの無効化**

[markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) を `false` に設定すると、自動ダウンロードを完全にスキップします。その場合、Markdown PDF は [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath)、インストール済みの Google Chrome / Microsoft Edge / Chromium、または以前にダウンロード済みでキャッシュに残っている Chromium のみを使い、どれも見つからないとエクスポートはエラーになります。

<a id="remote-environments"></a>

## リモート環境での利用（WSL、SSH、Dev Container）

VS Code で WSL、SSH の接続先、Dev Container のフォルダを開いている場合、Markdown PDF は手元のパソコンではなく接続先の環境で動きます。そのため、ブラウザも接続先の環境に必要です。手元の Windows や macOS にインストールした Chrome は使えません。

- 接続先が Linux の場合は、その Linux に Google Chrome、Microsoft Edge、Chromium のいずれかをインストールしてください。[標準の場所](#how-is-the-chromium-browser-selected)にあれば自動で見つかります。
- 見つからない場合は、接続先の環境に Chromium をダウンロードします。ただし、ブラウザの実行に必要な共有ライブラリはダウンロードに含まれません。`libnss3.so` などの共有ライブラリが無いというエラーで起動に失敗する場合は、足りないライブラリを接続先の Linux にインストールしてください。パッケージ名はディストリビューションによって異なります。ディストリビューションのパッケージ管理で Google Chrome などをインストールすると、必要なライブラリも一緒に入ります。

<a id="proxy"></a>

## プロキシ配下での利用

PC に Google Chrome、Microsoft Edge、Chromium のどれも見つからない場合、Markdown PDF は初回使用時に Chromium をダウンロードします。会社などのネットワークで、インターネットへの接続にプロキシが必要な場合は、このダウンロードが失敗することがあります。この節では、その場合の対処方法を説明します。ブラウザがすでにインストールされていればダウンロードは行われないので、以下の設定は不要です。

**プロキシを設定する**: VS Code の設定 `http.proxy` にプロキシのアドレスを指定し、VS Code を再起動してから、もう一度エクスポートしてください。アドレスが分からない場合は、ネットワークの管理者に確認してください。

```json
{
  "http.proxy": "http://proxy.example.com:8080"
}
```

`http.proxy` を設定していない場合は、環境変数 `HTTPS_PROXY`、`HTTP_PROXY`、`NO_PROXY` の設定が使われます。

**証明書のエラーが出る場合**: 会社のネットワークでは、セキュリティ製品（Zscaler など）が HTTPS 通信の中身を検査していることがあります。このとき、サイト本来の証明書は、会社やセキュリティ製品が発行した証明書に差し替えられます。ブラウザはその証明書を信頼するように設定されているので普通に使えますが、Markdown PDF のダウンロード処理はその証明書を知らないため、`http.proxy` を設定しても証明書のエラーで失敗することがあります。

この環境かどうかは、ブラウザで適当な HTTPS のサイトを開き、証明書の発行者を見ると分かります。発行者が会社名やセキュリティ製品の名前なら、証明書が差し替えられています。

その場合は、次のように設定します。

1. ネットワークの管理者から、CA 証明書のファイル（PEM 形式）を入手します
1. 環境変数 `NODE_EXTRA_CA_CERTS` に、そのファイルのパスを設定します。Windows ではユーザー環境変数に設定します。この環境変数は VS Code の設定では指定できません
1. VS Code をすべて終了し、起動し直します

**ダウンロードを使わない**: それでもダウンロードに失敗する場合は、手元にあるブラウザを使います。

- Google Chrome か Microsoft Edge をインストールします。[標準の場所](#how-is-the-chromium-browser-selected)にあれば Markdown PDF が自動で見つけ、ダウンロードは行いません。
- または、[markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath) に Chromium ベースのブラウザのパスを指定します。

あわせて [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) を `false` にすると、Markdown PDF はダウンロードを試みなくなります。

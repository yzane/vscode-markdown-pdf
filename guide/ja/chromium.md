# Chromium

[English](../en/chromium.md)

Markdown PDF は PDF/PNG/JPEG エクスポートに Chromium ベースのブラウザを使用します。以下の順番で解決を試みます:

1. [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath) で指定されたパス
2. システムにインストール済みの Google Chrome / Microsoft Edge / Chromium
3. 初回使用時に自動ダウンロードされ、以降は VS Code 起動ごとに最新の Chrome Stable に追従して更新される管理済み Chromium（[markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) で無効化可能）

詳細は下記の [How is the Chromium browser selected?](#how-is-the-chromium-browser-selected) および [Where is Chromium downloaded?](#where-is-chromium-downloaded) を参照してください。

プロキシ経由で接続している場合は、settings.json に `http.proxy` オプションを設定し、Visual Studio Code を再起動してください。証明書のエラーやその他の回避策は[プロキシ配下での利用](#proxy)を参照してください。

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

**ダウンロードされる Chromium のビルド**

Markdown PDF はまず [Chrome for Testing API](https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions.json) から最新の Chrome Stable の build id を取得しようとします。最新 build id の確認は VS Code セッションごとに 1 回実行され、Chrome Stable の新版がリリースされていれば次回エクスポート時に新しいビルドをダウンロードし、以前のキャッシュ済みビルドは削除されます。同一セッション内では取得した build id がメモ化されるため、リリース直後の新版を取り込むには VS Code を再起動してください。

API に到達できない場合は、以下の順にフォールバックします:

1. 上表のグローバルストレージディレクトリに残る最新のキャッシュ済みビルド
2. バンドルされた `puppeteer-core` に固定された build id（最終フォールバック）

**自動ダウンロードの無効化**

[markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) を `false` に設定すると、自動ダウンロードを完全にスキップします。その場合、Markdown PDF は [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath)、インストール済みの Google Chrome / Microsoft Edge / Chromium、または以前にダウンロード済みでキャッシュに残っている Chromium のみを使い、どれも見つからないとエクスポートはエラーになります。

<a id="proxy"></a>

## プロキシ配下での利用

Chromium のダウンロードは、環境変数 `HTTPS_PROXY`、`HTTP_PROXY`、`NO_PROXY` に従います。VS Code で `http.proxy` を設定していると、Markdown PDF はダウンロードの前にその値を `HTTPS_PROXY` と `HTTP_PROXY` にコピーします。`http.proxy` を設定して VS Code を再起動してください。

**証明書のエラー**: プロキシが HTTPS の証明書を独自のものに差し替える環境では、`http.proxy` を設定してもダウンロードに失敗することがあります。VS Code を起動する環境(ユーザー環境変数など)で、環境変数 `NODE_EXTRA_CA_CERTS` にプロキシの CA 証明書のパスを設定し、VS Code を起動し直してください。この環境変数は Markdown PDF からは設定できません。

**ダウンロードを使わない**: それでもダウンロードに失敗する場合は、手元にあるブラウザを使います。

- Google Chrome か Microsoft Edge をインストールします。[標準の場所](#how-is-the-chromium-browser-selected)にあれば Markdown PDF が自動で見つけ、ダウンロードは行いません。
- または、[markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath) に Chromium ベースのブラウザのパスを指定します。

あわせて [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) を `false` にすると、Markdown PDF はダウンロードを試みなくなります。

# Chromium

[日本語](../ja/chromium.md)

Markdown PDF uses a Chromium-based browser for PDF/PNG/JPEG export. It tries the following sources in order:

1. The path specified in [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath)
2. An installed Google Chrome, Microsoft Edge, or Chromium on your system
3. A managed Chromium automatically downloaded on first use and refreshed to track the latest Chrome Stable on subsequent VS Code launches (can be disabled with [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload))

See [How is the Chromium browser selected?](#how-is-the-chromium-browser-selected) and [Where is Chromium downloaded?](#where-is-chromium-downloaded) below for details.

If you are behind a proxy, set the `http.proxy` option in settings.json and restart Visual Studio Code. See [Behind a proxy](#proxy) for certificate errors and other workarounds.

<a id="how-is-the-chromium-browser-selected"></a>

## How is the Chromium browser selected?

Markdown PDF resolves a Chromium-based browser in the following order:

1. The path specified in [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath), if the file exists.
2. An installed browser on your system. Google Chrome (stable) is detected via [@puppeteer/browsers](https://pptr.dev/browsers-api) at its standard OS install location; Microsoft Edge and Chromium are probed at the fixed paths listed below.
3. A managed Chromium that Markdown PDF automatically downloads on first use.

The first match wins. The per-OS scan order for installed Edge and Chromium is:

**Windows**

1. Google Chrome (stable install, detected via `@puppeteer/browsers`)
2. `%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe`
3. `%LOCALAPPDATA%\Chromium\Application\chrome.exe`
4. `%PROGRAMFILES%\Microsoft\Edge\Application\msedge.exe`
5. `%PROGRAMFILES%\Chromium\Application\chrome.exe`
6. `%PROGRAMFILES(X86)%\Microsoft\Edge\Application\msedge.exe`
7. `%PROGRAMFILES(X86)%\Chromium\Application\chrome.exe`

**macOS**

1. Google Chrome (stable install, detected via `@puppeteer/browsers`)
2. `/Applications/Chromium.app/Contents/MacOS/Chromium`
3. `/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge`

**Linux**

1. Google Chrome (stable install, detected via `@puppeteer/browsers`)
2. `/usr/bin/chromium-browser`
3. `/usr/bin/chromium`
4. `/usr/bin/microsoft-edge`
5. `/usr/bin/microsoft-edge-stable`

<a id="where-is-chromium-downloaded"></a>

## Where is Chromium downloaded?

If no installed browser is found, Markdown PDF downloads a managed Chromium on first use. The download is stored under the extension's VS Code global storage directory:

| OS | Download path |
| --- | --- |
| Windows | `%APPDATA%\Code\User\globalStorage\yzane.markdown-pdf\` |
| macOS | `~/Library/Application Support/Code/User/globalStorage/yzane.markdown-pdf/` |
| Linux | `~/.config/Code/User/globalStorage/yzane.markdown-pdf/` |

If you use VS Code Insiders or VSCodium, the base path changes accordingly (for example `Code - Insiders` or `VSCodium` instead of `Code`).

During the download, `Installing Chromium` is shown in the status bar.

**Which Chromium build is downloaded?**

Markdown PDF tries to fetch the latest Chrome Stable build id from the [Chrome for Testing API](https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions.json). The latest build id is checked once per VS Code session: when a newer Chrome Stable has been released, Markdown PDF downloads the new build at the next export and removes the previously cached build. Within the same VS Code session the build id is memoized — restart VS Code to pick up a freshly released build.

If the API is unreachable, it falls back in this order:

1. The most recently cached build under the global storage directory shown above
2. The build id pinned by the bundled `puppeteer-core` (last-resort fallback)

**Disabling the auto-download**

Set [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) to `false` to skip the download entirely. Markdown PDF will then use only [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath), an installed Google Chrome / Microsoft Edge / Chromium, or a Chromium that was already downloaded earlier and is still in the cache, and export will fail with an error if none is available.

<a id="proxy"></a>

## Behind a proxy

The Chromium download uses the `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` environment variables. If `http.proxy` is set in VS Code, Markdown PDF copies it to `HTTPS_PROXY` and `HTTP_PROXY` before the download, so set `http.proxy` and restart VS Code.

**Certificate errors.** If your proxy replaces HTTPS certificates with its own, the download can fail even with `http.proxy` set. Set the `NODE_EXTRA_CA_CERTS` environment variable to the path of the proxy's CA certificate in the environment that VS Code is started from (for example, your user environment variables), then start VS Code again. Markdown PDF cannot set this variable for you.

**Skip the download.** If the download still fails, use a browser that is already on your machine:

- Install Google Chrome or Microsoft Edge. Markdown PDF finds them in the [standard locations](#how-is-the-chromium-browser-selected) and then does not download anything.
- Or set [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath) to the path of a Chromium-based browser.

Also set [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) to `false` so that Markdown PDF does not try the download again.

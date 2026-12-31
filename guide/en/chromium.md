# Chromium

[日本語](../ja/chromium.md)

Markdown PDF uses a Chromium-based browser for PDF/PNG/JPEG export. It tries the following sources in order:

1. The path specified in [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath)
2. An installed Google Chrome, Microsoft Edge, or Chromium on your system
3. A managed Chromium automatically downloaded on first use and refreshed to track the latest Chrome Stable on subsequent VS Code launches (can be disabled with [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload))

See [How is the Chromium browser selected?](#how-is-the-chromium-browser-selected) and [Where is Chromium downloaded?](#where-is-chromium-downloaded) below for details.

If the Chromium download fails on a company network or similar, see [Behind a proxy](#proxy). For WSL, SSH and Dev Containers, see [Remote environments](#remote-environments).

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

If the download is interrupted, export again. Markdown PDF downloads the browser again, and you do not need to delete anything. If the connection was lost and the export does not finish, restart VS Code and export again.

**Which Chromium build is downloaded?**

Markdown PDF tries to fetch the latest Chrome Stable build id from the [Chrome for Testing API](https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions.json). The latest build id is checked once per VS Code session: when a newer Chrome Stable has been released, Markdown PDF downloads the new build at the next export and removes the previously cached build. Within the same VS Code session the build id is memoized — restart VS Code to pick up a freshly released build.

If the API is unreachable, it falls back in this order:

1. The most recently cached build under the global storage directory shown above
2. The build id pinned by the bundled `puppeteer-core` (last-resort fallback)

If the latest build cannot be downloaded but a cached build is available, the cached build is used, and the download is not tried again until you restart VS Code.

**Disabling the auto-download**

Set [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) to `false` to skip the download entirely. Markdown PDF will then use only [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath), an installed Google Chrome / Microsoft Edge / Chromium, or a Chromium that was already downloaded earlier and is still in the cache, and export will fail with an error if none is available.

<a id="remote-environments"></a>

## Remote environments (WSL, SSH, Dev Containers)

When VS Code has a folder open in WSL, on an SSH host or in a Dev Container, Markdown PDF runs in that remote environment, not on your local computer. The browser must therefore be in the remote environment too. A Chrome installed on your local Windows or macOS cannot be used.

- If the remote environment is Linux, install Google Chrome, Microsoft Edge or Chromium in that Linux. It is found automatically in the [standard locations](#how-is-the-chromium-browser-selected).
- If no browser is found, Markdown PDF downloads Chromium to the remote environment. The download does not include the shared libraries that the browser needs. If the browser fails to start because a shared library such as `libnss3.so` is missing, install the missing library in the remote Linux. Package names differ between distributions. Installing a browser such as Google Chrome with the distribution's package manager also installs the libraries it needs.

<a id="proxy"></a>

## Behind a proxy

If Google Chrome, Microsoft Edge or Chromium is not found on your computer, Markdown PDF downloads Chromium on first use. On a company network or similar, where a proxy is needed to reach the internet, this download can fail. This section explains what to do in that case. If a browser is already installed, nothing is downloaded and you do not need these settings.

**Set the proxy.** Set `http.proxy` in the VS Code settings to the address of your proxy, restart VS Code, and export again. If you do not know the address, ask your network administrator.

```json
{
  "http.proxy": "http://proxy.example.com:8080"
}
```

If `http.proxy` is not set, the `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` environment variables are used.

**Certificate errors.** On some company networks, a security product (such as Zscaler) inspects HTTPS traffic. It replaces the certificate of each site with one issued by the company or the security product. Browsers work normally because they are set up to trust that certificate, but the download in Markdown PDF does not know it, so the download can fail with a certificate error even when `http.proxy` is set.

To check whether this applies to you, open any HTTPS site in a browser and look at the issuer of its certificate. If the issuer is your company or a security product, the certificate has been replaced.

In that case:

1. Get the CA certificate file (PEM format) from your network administrator
1. Set the `NODE_EXTRA_CA_CERTS` environment variable to the path of that file. On Windows, set it as a user environment variable. It cannot be set in the VS Code settings
1. Quit VS Code completely and start it again

**Skip the download.** If the download still fails, use a browser that is already on your machine:

- Install Google Chrome or Microsoft Edge. Markdown PDF finds them in the [standard locations](#how-is-the-chromium-browser-selected) and then does not download anything.
- Or set [markdown-pdf.executablePath](options.md#markdown-pdfexecutablepath) to the path of a Chromium-based browser.

Also set [markdown-pdf.chromium.autoDownload](options.md#markdown-pdfchromiumautodownload) to `false` so that Markdown PDF does not try the download again.

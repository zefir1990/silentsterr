# Better Songsterr for Chrome

A dependency-free Chrome Manifest V3 extension with small improvements for the [Songsterr](https://www.songsterr.com) website. It is a Chrome port of [Josie5734/better-songsterr](https://github.com/Josie5734/better-songsterr).

By [zefir1990.site](https://zefir1990.site).

## Features

- **Banner Blocker** hides the banner advertisement at the bottom of the page.
- **YouTube Blocker** hides the "continue with sync pauses" popup and blur overlays, then closes the site dialog through its own handler so playback and the playback cursor keep working.
- **Live feature toggles** in the extension popup. Settings are stored in `chrome.storage.local` and apply immediately without reloading the page.
- **Hidden ads counter** in the extension popup. It tracks blocked banner ads and dismissed popups cumulatively in `chrome.storage.local` and updates live.
- **Default enabled**: both features start enabled on a fresh install.

## Installation

The extension is not published to the Chrome Web Store. Load it unpacked:

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `extension` folder.
5. Visit [songsterr.com](https://www.songsterr.com) and open a song.

To apply changes after editing extension files, click the reload icon for Better Songsterr on `chrome://extensions` and refresh the Songsterr tab.

## Usage

Click the Better Songsterr icon in the Chrome toolbar to open the popup. Toggle **Banner Blocker** or **YouTube Blocker** on or off. Changes take effect on open Songsterr tabs immediately. The popup also shows the total number of hidden ads and dismissed popups; this counter persists in extension storage.

## Project Structure

```text
.github/workflows/build-extension.yml  Validation and packaging workflow
extension/
  manifest.json                        Chrome Manifest V3 definition
  settings.js                          Shared storage keys, defaults, loaders, and counter helpers
  content.js                           CSS injection, settings bridge, and hidden-ad counting
  page.js                              Page-world popup dismissal and hidden-popup event
  popup.html                           Extension popup markup
  popup.css                            Extension popup styles
  popup.js                             Popup settings binding
  icons/                               Extension icons
AGENTS.md                              Contributor and agent guidelines
```

## Development

The project has no build step or runtime dependencies. Validate sources with Node.js:

```powershell
node --check extension/settings.js
node --check extension/content.js
node --check extension/page.js
node --check extension/popup.js
node -e "JSON.parse(require('fs').readFileSync('extension/manifest.json', 'utf8'))"
```

The GitHub Actions workflow runs these checks and uploads a packaged `better-songsterr-chrome.zip` artifact on pushes to `main`.

## Notes

- This Chrome version uses `chrome.storage` instead of Firefox's `browser.storage` and omits Firefox-only manifest settings.
- Songsterr class names and DOM structure can change over time. Selectors live in `extension/content.js` and may need updating if the site changes.
- Requires Chrome 111 or newer for `MAIN` world content scripts.
- The page-world script calls Songsterr's own continue handler with a trusted-like event, because Songsterr ignores untrusted clicks and otherwise leaves the modal open with the playback cursor hidden.

## Credits and License

Based on [better-songsterr](https://github.com/Josie5734/better-songsterr) by Josie5734. Released under the MIT License; see [LICENSE](LICENSE).

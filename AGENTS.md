# AGENTS.md

## Project

Better Songsterr is a dependency-free Chrome Manifest V3 extension that improves the Songsterr tab site. It blocks the bottom banner advertisement and automatically dismisses the YouTube sync-pauses popup and its blur overlays.

## Structure

- `extension/manifest.json` declares permissions, icons, the popup, and content scripts.
- `extension/settings.js` defines shared storage keys, defaults, and the settings loader. It is loaded before both content and popup scripts.
- `extension/content.js` injects blocking CSS and watches for the YouTube popup on Songsterr pages.
- `extension/popup.html`, `extension/popup.css`, and `extension/popup.js` implement the feature toggle popup.
- `extension/icons/` contains the extension icons.
- `.github/workflows/build-extension.yml` validates sources and packages the extension zip.

## Commands

Run these checks from the repository root before finishing any change:

```powershell
node --check extension/settings.js
node --check extension/content.js
node --check extension/popup.js
node -e "JSON.parse(require('fs').readFileSync('extension/manifest.json', 'utf8'))"
```

Manual verification:

1. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the `extension` directory.
2. Open a tab page on `songsterr.com` and confirm the bottom banner is hidden.
3. Open the extension popup and toggle each feature off and on. Changes must apply without reloading the Songsterr page.
4. Reload the extension after changing `manifest.json`; content script changes also require reloading the Songsterr tab.

## Conventions

- Use Chrome extension APIs via `chrome.*`; do not use Firefox-only `browser.*` APIs or `browser_specific_settings`.
- Keep the extension buildless and dependency-free. Do not introduce bundlers, frameworks, or remote code.
- Follow clean code, SOLID, single responsibility, decomposition, DRY, and GoF patterns where they add clarity.
- Use full descriptive names for variables, constants, functions, and classes.
- Do not write code comments. Make code self-documenting.
- Avoid unnecessary blank lines.
- Keep storage keys and defaults centralized in `extension/settings.js`.
- Keep third-party Songsterr selectors centralized in the `SELECTORS` object in `extension/content.js`.
- Preserve the live settings flow: popup writes to `chrome.storage.local`, content script listens to `chrome.storage.onChanged`.
- Do not commit generated zip artifacts.

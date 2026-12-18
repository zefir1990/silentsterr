# AGENTS.md

## Project

Better Songsterr is a dependency-free Chrome Manifest V3 extension that improves the Songsterr tab site. It blocks the bottom banner advertisement, automatically dismisses the YouTube sync-pauses popup and its blur overlays, scrolls vertically to the active playback cursor, and shows a cumulative counter of hidden ads in the popup UI. The extension links to https://zefir1990.site in its manifest description and popup UI.

## Structure

- `extension/manifest.json` declares permissions, icons, the popup, and content scripts.
- `extension/settings.js` defines shared storage keys, defaults, the settings loader, and hidden-ad counter helpers. It is loaded before both content and popup scripts.
- `extension/localization.js` defines the abstract `StringsFactory` and concrete `EnglishStringsFactory` and `RussianStringsFactory` classes for popup UI localization.
- `extension/content.js` injects blocking CSS, publishes settings on the document root for the page-world script, counts every newly hidden banner and popup element, and listens for hidden-popup events to update the counter.
- `extension/page.js` runs in the page's `MAIN` world, invokes the site's own continue handler with a trusted-like event, closes the YouTube popup so playback state and the playback cursor stay intact, scrolls vertically to the active playback cursor, and dispatches `better-songsterr:popup-hidden` for the content script.
- `extension/popup.html`, `extension/popup.css`, and `extension/popup.js` implement the feature toggle popup.
- `extension/icons/` contains the extension icons.
- `.github/workflows/build-extension.yml` validates sources and packages the extension zip.

## Commands

Run these checks from the repository root before finishing any change:

```powershell
node --check extension/settings.js
node --check extension/localization.js
node --check extension/content.js
node --check extension/page.js
node --check extension/popup.js
node -e "JSON.parse(require('fs').readFileSync('extension/manifest.json', 'utf8'))"
```

Manual verification:

1. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the `extension` directory.
2. Open a tab page on `songsterr.com` and confirm the bottom banner is hidden.
3. Play a song with original audio until the sync-pauses dialog appears. Confirm the dialog closes and the playback cursor remains visible while playing.
4. Open the extension popup and toggle each feature off and on. Changes must apply without reloading the Songsterr page.
5. Reload the extension after changing `manifest.json`; content script changes also require reloading the Songsterr tab.

## Conventions

- Use Chrome extension APIs via `chrome.*`; do not use Firefox-only `browser.*` APIs or `browser_specific_settings`.
- Keep the extension buildless and dependency-free. Do not introduce bundlers, frameworks, or remote code.
- Follow clean code, SOLID, single responsibility, decomposition, DRY, and GoF patterns where they add clarity.
- Use full descriptive names for variables, constants, functions, and classes.
- Do not write code comments. Make code self-documenting.
- Avoid unnecessary blank lines.
- Keep storage keys, defaults, and hidden-count helpers centralized in `extension/settings.js`.
- Keep popup strings in `extension/localization.js`; add a method to the abstract `StringsFactory` and implement it in every concrete language class. Select the language from `chrome.i18n.getUILanguage()` with English fallback.
- Keep HTML fallback strings in English so the popup remains readable before localization runs.
- Increment the hidden counter for every newly hidden banner or popup element appearance, every reappearance after removal, and every popup dismissal action. Do not deduplicate across appearances; only avoid recounting an element that remains continuously present.
- Keep the page-to-content signal for a dismissed popup as the `better-songsterr:popup-hidden` DOM event.
- Keep third-party Songsterr selectors centralized in the `SELECTORS` objects in `extension/content.js` and `extension/page.js`.
- Preserve the live settings flow: popup writes to `chrome.storage.local`, content script listens to `chrome.storage.onChanged`, and the content script publishes YouTube Blocker and scroll state through `data-better-songsterr-yt-blocker` and `data-better-songsterr-scroll-to-cursor` for the page-world script.
- Vertical cursor scrolling must remain togglable through `scrollToCursor`, only act on the active visible playhead, and avoid fighting an in-progress scroll to the same target.
- Do not replace the trusted-like handler invocation in `extension/page.js` with a plain `element.click()`. Songsterr ignores untrusted clicks, leaves the modal layer open, and hides the playback cursor.
- Keep the post-popup cursor recovery in `extension/page.js`: if playback is still on without a visible playhead, toggle the play button twice quickly to restore the cursor.
- Do not use a permanent `WeakSet` on popup links for deduplication; Songsterr can reuse the same link node for later popups. Track the last handled link with a short rehandle cooldown and reset it whenever the popup is absent or YouTube Blocker is disabled.
- Do not commit generated zip artifacts.

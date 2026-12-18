const { DEFAULT_SETTINGS, STORAGE_KEYS, loadSettings } = globalThis.BetterSongsterrSettings;
const STYLE_ELEMENT_ID = "better-songsterr-blocker-styles";
const YT_BLOCKER_ATTRIBUTE = "data-better-songsterr-yt-blocker";
const SELECTORS = Object.freeze({
  banner: "#showroom",
  youtubePopupElements:
    ".PdDsXq_controlsBlocker, .w_eHuW_modal.w_eHuW_modalRedesign, .idrtTa_controlsBlurOverlay, ._6jiALa_tabBlurOverlay, .w_eHuW_modal"
});
const buildStyles = (settings) => {
  const rules = [];
  if (settings[STORAGE_KEYS.ytBlocker]) {
    rules.push(`${SELECTORS.youtubePopupElements} { display: none !important; }`);
  }
  if (settings[STORAGE_KEYS.bannerBlocker]) {
    rules.push(`${SELECTORS.banner} { display: none !important; }`);
  }
  return rules.join("\n");
};
const applyBlockingStyles = (settings) => {
  const existingStyleElement = document.getElementById(STYLE_ELEMENT_ID);
  const styleText = buildStyles(settings);
  if (!styleText) {
    existingStyleElement?.remove();
    return;
  }
  const styleElement = existingStyleElement ?? document.createElement("style");
  if (!existingStyleElement) {
    styleElement.id = STYLE_ELEMENT_ID;
    (document.head ?? document.documentElement).appendChild(styleElement);
  }
  styleElement.textContent = styleText;
};
const publishSettings = (settings) => {
  document.documentElement.setAttribute(
    YT_BLOCKER_ATTRIBUTE,
    String(settings[STORAGE_KEYS.ytBlocker])
  );
};
const applySettings = (settings) => {
  applyBlockingStyles(settings);
  publishSettings(settings);
};
const start = async () => {
  applySettings(await loadSettings());
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") {
      return;
    }
    const relevantChangeOccurred =
      STORAGE_KEYS.ytBlocker in changes || STORAGE_KEYS.bannerBlocker in changes;
    if (relevantChangeOccurred) {
      loadSettings().then(applySettings);
    }
  });
};
start();

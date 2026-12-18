const { DEFAULT_SETTINGS, STORAGE_KEYS, loadSettings } = globalThis.BetterSongsterrSettings;
const STYLE_ELEMENT_ID = "better-songsterr-blocker-styles";
const SELECTORS = Object.freeze({
  banner: "#showroom",
  popupContinueLink: "._2e9mvq_popup.w_eHuW_popupRedesign .w_eHuW_continueLink a",
  youtubePopupElements:
    ".PdDsXq_controlsBlocker, .w_eHuW_modal.w_eHuW_modalRedesign, .idrtTa_controlsBlurOverlay, ._6jiALa_tabBlurOverlay, .w_eHuW_modal"
});
let currentSettings = { ...DEFAULT_SETTINGS };
let popupCheckScheduled = false;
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
const clickPopupContinueLink = () => {
  if (!currentSettings[STORAGE_KEYS.ytBlocker]) {
    return;
  }
  document.querySelector(SELECTORS.popupContinueLink)?.click();
};
const schedulePopupCheck = () => {
  if (popupCheckScheduled) {
    return;
  }
  popupCheckScheduled = true;
  requestAnimationFrame(() => {
    popupCheckScheduled = false;
    clickPopupContinueLink();
  });
};
const applySettings = (settings) => {
  currentSettings = settings;
  applyBlockingStyles(settings);
  clickPopupContinueLink();
};
const watchForPopupChanges = () => {
  const observer = new MutationObserver(() => {
    if (!currentSettings[STORAGE_KEYS.ytBlocker]) {
      return;
    }
    schedulePopupCheck();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style"],
    childList: true,
    subtree: true
  });
};
const start = async () => {
  applySettings(await loadSettings());
  watchForPopupChanges();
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

const {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  incrementHiddenCount,
  loadSettings
} = globalThis.BetterSongsterrSettings;
const STYLE_ELEMENT_ID = "better-songsterr-blocker-styles";
const YT_BLOCKER_ATTRIBUTE = "data-better-songsterr-yt-blocker";
const SCROLL_TO_CURSOR_ATTRIBUTE = "data-better-songsterr-scroll-to-cursor";
const POPUP_HIDDEN_EVENT = "better-songsterr:popup-hidden";
const SELECTORS = Object.freeze({
  banner: "#showroom",
  youtubePopupElements:
    ".PdDsXq_controlsBlocker, .w_eHuW_modal.w_eHuW_modalRedesign, .idrtTa_controlsBlurOverlay, ._6jiALa_tabBlurOverlay, .w_eHuW_modal"
});
let currentSettings = { ...DEFAULT_SETTINGS };
let trackedHiddenElements = new Set();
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
  document.documentElement.setAttribute(
    SCROLL_TO_CURSOR_ATTRIBUTE,
    String(settings[STORAGE_KEYS.scrollToCursor])
  );
};
const collectHiddenElements = (settings) => {
  const hiddenElements = [];
  if (settings[STORAGE_KEYS.bannerBlocker]) {
    hiddenElements.push(...document.querySelectorAll(SELECTORS.banner));
  }
  if (settings[STORAGE_KEYS.ytBlocker]) {
    hiddenElements.push(...document.querySelectorAll(SELECTORS.youtubePopupElements));
  }
  return hiddenElements;
};
const recordNewlyHiddenElements = (settings) => {
  const currentHiddenElements = new Set(collectHiddenElements(settings));
  let newHiddenElementCount = 0;
  for (const element of currentHiddenElements) {
    if (!trackedHiddenElements.has(element)) {
      newHiddenElementCount += 1;
    }
  }
  if (newHiddenElementCount > 0) {
    incrementHiddenCount(newHiddenElementCount);
  }
  trackedHiddenElements = currentHiddenElements;
};
const applySettings = (settings) => {
  currentSettings = settings;
  applyBlockingStyles(settings);
  publishSettings(settings);
  recordNewlyHiddenElements(settings);
};
const watchForHiddenElements = () => {
  const observer = new MutationObserver(() => {
    recordNewlyHiddenElements(currentSettings);
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
};
const start = async () => {
  applySettings(await loadSettings());
  watchForHiddenElements();
  document.addEventListener(POPUP_HIDDEN_EVENT, () => {
    if (currentSettings[STORAGE_KEYS.ytBlocker]) {
      incrementHiddenCount();
    }
  });
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") {
      return;
    }
    const relevantChangeOccurred =
      STORAGE_KEYS.ytBlocker in changes ||
      STORAGE_KEYS.bannerBlocker in changes ||
      STORAGE_KEYS.scrollToCursor in changes;
    if (relevantChangeOccurred) {
      loadSettings().then(applySettings);
    }
  });
};
start();

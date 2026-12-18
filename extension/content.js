const {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  incrementHiddenCount,
  loadSettings
} = globalThis.BetterSongsterrSettings;
const STYLE_ELEMENT_ID = "better-songsterr-blocker-styles";
const YT_BLOCKER_ATTRIBUTE = "data-better-songsterr-yt-blocker";
const BANNER_COUNTED_ATTRIBUTE = "data-better-songsterr-counted";
const POPUP_HIDDEN_EVENT = "better-songsterr:popup-hidden";
const SELECTORS = Object.freeze({
  banner: "#showroom",
  youtubePopupElements:
    ".PdDsXq_controlsBlocker, .w_eHuW_modal.w_eHuW_modalRedesign, .idrtTa_controlsBlurOverlay, ._6jiALa_tabBlurOverlay, .w_eHuW_modal"
});
let currentSettings = { ...DEFAULT_SETTINGS };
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
const countHiddenBanner = (settings) => {
  const banner = document.querySelector(SELECTORS.banner);
  if (!banner) {
    return;
  }
  if (!settings[STORAGE_KEYS.bannerBlocker]) {
    banner.removeAttribute(BANNER_COUNTED_ATTRIBUTE);
    return;
  }
  if (banner.hasAttribute(BANNER_COUNTED_ATTRIBUTE)) {
    return;
  }
  banner.setAttribute(BANNER_COUNTED_ATTRIBUTE, "true");
  incrementHiddenCount();
};
const applySettings = (settings) => {
  currentSettings = settings;
  applyBlockingStyles(settings);
  publishSettings(settings);
  countHiddenBanner(settings);
};
const watchForBanners = () => {
  const observer = new MutationObserver(() => {
    countHiddenBanner(currentSettings);
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
};
const start = async () => {
  applySettings(await loadSettings());
  watchForBanners();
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
      STORAGE_KEYS.ytBlocker in changes || STORAGE_KEYS.bannerBlocker in changes;
    if (relevantChangeOccurred) {
      loadSettings().then(applySettings);
    }
  });
};
start();

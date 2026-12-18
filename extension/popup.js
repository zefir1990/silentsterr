const {
  STORAGE_KEYS,
  loadHiddenCount,
  loadSettings,
  normalizeHiddenCount
} = globalThis.BetterSongsterrSettings;
const { getStringsFactory } = globalThis.BetterSongsterrLocalization;
const uiLanguage = chrome.i18n?.getUILanguage?.() ?? navigator.language ?? "en";
const stringsFactory = getStringsFactory(uiLanguage);
const settingControls = Object.freeze({
  [STORAGE_KEYS.bannerBlocker]: document.getElementById("toggleBannerBtn"),
  [STORAGE_KEYS.ytBlocker]: document.getElementById("toggleYTBlockerBtn"),
  [STORAGE_KEYS.scrollToCursor]: document.getElementById("toggleScrollToCursorBtn")
});
const localizedElements = Object.freeze({
  "hidden-ads-label": stringsFactory.createHiddenAdsLabel(),
  feature: stringsFactory.createFeatureToggleHeading(),
  hint: stringsFactory.createChangesHint(),
  "banner-blocker-label": stringsFactory.createBannerBlockerLabel(),
  "youtube-blocker-label": stringsFactory.createYoutubeBlockerLabel(),
  "scroll-to-cursor-label": stringsFactory.createScrollToCursorLabel()
});
const hiddenAdsCount = document.getElementById("hidden-ads-count");
const applyLocalization = () => {
  document.documentElement.lang = stringsFactory.getLanguageCode();
  for (const [elementId, localizedText] of Object.entries(localizedElements)) {
    document.getElementById(elementId).textContent = localizedText;
  }
};
const saveSetting = (settingKey, control) => {
  chrome.storage.local.set({ [settingKey]: control.checked });
};
const renderHiddenCount = (hiddenCount) => {
  hiddenAdsCount.textContent = String(normalizeHiddenCount(hiddenCount));
};
const initializePopup = async () => {
  applyLocalization();
  const [settings, hiddenCount] = await Promise.all([loadSettings(), loadHiddenCount()]);
  renderHiddenCount(hiddenCount);
  for (const [settingKey, control] of Object.entries(settingControls)) {
    control.checked = settings[settingKey];
    control.addEventListener("change", () => saveSetting(settingKey, control));
  }
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !(STORAGE_KEYS.hiddenCount in changes)) {
      return;
    }
    renderHiddenCount(changes[STORAGE_KEYS.hiddenCount].newValue);
  });
};
initializePopup();

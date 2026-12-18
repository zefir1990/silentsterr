const {
  STORAGE_KEYS,
  loadHiddenCount,
  loadSettings,
  normalizeHiddenCount
} = globalThis.BetterSongsterrSettings;
const settingControls = Object.freeze({
  [STORAGE_KEYS.bannerBlocker]: document.getElementById("toggleBannerBtn"),
  [STORAGE_KEYS.ytBlocker]: document.getElementById("toggleYTBlockerBtn")
});
const hiddenAdsCount = document.getElementById("hidden-ads-count");
const saveSetting = (settingKey, control) => {
  chrome.storage.local.set({ [settingKey]: control.checked });
};
const renderHiddenCount = (hiddenCount) => {
  hiddenAdsCount.textContent = String(normalizeHiddenCount(hiddenCount));
};
const initializePopup = async () => {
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

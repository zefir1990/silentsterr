const { STORAGE_KEYS, loadSettings } = globalThis.BetterSongsterrSettings;
const settingControls = Object.freeze({
  [STORAGE_KEYS.bannerBlocker]: document.getElementById("toggleBannerBtn"),
  [STORAGE_KEYS.ytBlocker]: document.getElementById("toggleYTBlockerBtn")
});
const saveSetting = (settingKey, control) => {
  chrome.storage.local.set({ [settingKey]: control.checked });
};
const initializePopup = async () => {
  const settings = await loadSettings();
  for (const [settingKey, control] of Object.entries(settingControls)) {
    control.checked = settings[settingKey];
    control.addEventListener("change", () => saveSetting(settingKey, control));
  }
};
initializePopup();

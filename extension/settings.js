(() => {
  const STORAGE_KEYS = Object.freeze({
    bannerBlocker: "bannerBlocker",
    ytBlocker: "YTBlocker"
  });
  const DEFAULT_SETTINGS = Object.freeze({
    [STORAGE_KEYS.bannerBlocker]: true,
    [STORAGE_KEYS.ytBlocker]: true
  });
  const loadSettings = async () => {
    const storedSettings = await chrome.storage.local.get(DEFAULT_SETTINGS);
    return {
      [STORAGE_KEYS.bannerBlocker]: storedSettings[STORAGE_KEYS.bannerBlocker] !== false,
      [STORAGE_KEYS.ytBlocker]: storedSettings[STORAGE_KEYS.ytBlocker] !== false
    };
  };
  globalThis.BetterSongsterrSettings = Object.freeze({
    DEFAULT_SETTINGS,
    STORAGE_KEYS,
    loadSettings
  });
})();

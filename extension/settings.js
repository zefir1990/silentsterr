(() => {
  const STORAGE_KEYS = Object.freeze({
    bannerBlocker: "bannerBlocker",
    hiddenCount: "hiddenCount",
    scrollToCursor: "scrollToCursor",
    ytBlocker: "YTBlocker"
  });
  const DEFAULT_SETTINGS = Object.freeze({
    [STORAGE_KEYS.bannerBlocker]: true,
    [STORAGE_KEYS.scrollToCursor]: true,
    [STORAGE_KEYS.ytBlocker]: true
  });
  const DEFAULT_HIDDEN_COUNT = 0;
  let hiddenCountUpdateQueue = Promise.resolve();
  const normalizeHiddenCount = (value) => {
    const numericValue = Number(value);
    return Number.isFinite(numericValue) && numericValue > 0
      ? Math.floor(numericValue)
      : DEFAULT_HIDDEN_COUNT;
  };
  const loadSettings = async () => {
    const storedSettings = await chrome.storage.local.get(DEFAULT_SETTINGS);
    return {
      [STORAGE_KEYS.bannerBlocker]: storedSettings[STORAGE_KEYS.bannerBlocker] !== false,
      [STORAGE_KEYS.scrollToCursor]: storedSettings[STORAGE_KEYS.scrollToCursor] !== false,
      [STORAGE_KEYS.ytBlocker]: storedSettings[STORAGE_KEYS.ytBlocker] !== false
    };
  };
  const loadHiddenCount = async () => {
    const storedValues = await chrome.storage.local.get({
      [STORAGE_KEYS.hiddenCount]: DEFAULT_HIDDEN_COUNT
    });
    return normalizeHiddenCount(storedValues[STORAGE_KEYS.hiddenCount]);
  };
  const incrementHiddenCount = (amount = 1) => {
    hiddenCountUpdateQueue = hiddenCountUpdateQueue.then(async () => {
      const nextCount = (await loadHiddenCount()) + amount;
      await chrome.storage.local.set({ [STORAGE_KEYS.hiddenCount]: nextCount });
      return nextCount;
    });
    return hiddenCountUpdateQueue;
  };
  globalThis.BetterSongsterrSettings = Object.freeze({
    DEFAULT_SETTINGS,
    STORAGE_KEYS,
    incrementHiddenCount,
    loadHiddenCount,
    loadSettings,
    normalizeHiddenCount
  });
})();

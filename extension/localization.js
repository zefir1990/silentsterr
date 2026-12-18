(() => {
  class StringsFactory {
    getLanguageCode() {
      throw new Error("Not implemented");
    }
    createHiddenAdsLabel() {
      throw new Error("Not implemented");
    }
    createFeatureToggleHeading() {
      throw new Error("Not implemented");
    }
    createChangesHint() {
      throw new Error("Not implemented");
    }
    createBannerBlockerLabel() {
      throw new Error("Not implemented");
    }
    createYoutubeBlockerLabel() {
      throw new Error("Not implemented");
    }
    createScrollToCursorLabel() {
      throw new Error("Not implemented");
    }
  }
  class EnglishStringsFactory extends StringsFactory {
    getLanguageCode() {
      return "en";
    }
    createHiddenAdsLabel() {
      return "Hidden ads";
    }
    createFeatureToggleHeading() {
      return "Feature Toggle";
    }
    createChangesHint() {
      return "Changes apply immediately";
    }
    createBannerBlockerLabel() {
      return "Banner Blocker";
    }
    createYoutubeBlockerLabel() {
      return "YouTube Blocker";
    }
    createScrollToCursorLabel() {
      return "Scroll to Cursor";
    }
  }
  class RussianStringsFactory extends StringsFactory {
    getLanguageCode() {
      return "ru";
    }
    createHiddenAdsLabel() {
      return "Скрытые объявления";
    }
    createFeatureToggleHeading() {
      return "Настройки функций";
    }
    createChangesHint() {
      return "Изменения применяются сразу";
    }
    createBannerBlockerLabel() {
      return "Блокировщик баннеров";
    }
    createYoutubeBlockerLabel() {
      return "Блокировщик YouTube";
    }
    createScrollToCursorLabel() {
      return "Прокрутка к курсору";
    }
  }
  const getStringsFactory = (language) => {
    const normalizedLanguage = String(language ?? "").toLowerCase();
    return normalizedLanguage.startsWith("ru")
      ? new RussianStringsFactory()
      : new EnglishStringsFactory();
  };
  globalThis.BetterSongsterrLocalization = Object.freeze({
    EnglishStringsFactory,
    RussianStringsFactory,
    StringsFactory,
    getStringsFactory
  });
})();

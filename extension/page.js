(() => {
  const YT_BLOCKER_ATTRIBUTE = "data-better-songsterr-yt-blocker";
  const SCROLL_TO_CURSOR_ATTRIBUTE = "data-better-songsterr-scroll-to-cursor";
  const POPUP_HIDDEN_EVENT = "better-songsterr:popup-hidden";
  const CURSOR_RECOVERY_DELAY_MS = 150;
  const PLAYBACK_TOGGLE_DELAY_MS = 40;
  const POPUP_REHANDLE_COOLDOWN_MS = 1000;
  const SELECTORS = Object.freeze({
    playhead: "#apptab use[href^='#cursor-playhead-']",
    popupContinueLink: ".w_eHuW_modal .w_eHuW_continueLink a"
  });
  let handledContinueLink = null;
  let handledContinueLinkTime = 0;
  let pageUpdateScheduled = false;
  let lastRequestedScrollTop = null;
  const isYtBlockerEnabled = () =>
    document.documentElement.getAttribute(YT_BLOCKER_ATTRIBUTE) === "true";
  const isScrollToCursorEnabled = () =>
    document.documentElement.getAttribute(SCROLL_TO_CURSOR_ATTRIBUTE) === "true";
  const createTrustedClickEvent = (element) => {
    const clickEvent = new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      view: window
    });
    return new Proxy(clickEvent, {
      get(target, property) {
        if (property === "isTrusted") {
          return true;
        }
        if (property === "target" || property === "currentTarget" || property === "srcElement") {
          return element;
        }
        const value = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      }
    });
  };
  const getClickHandler = (element) => {
    const preactHandlers = element.__e;
    if (preactHandlers) {
      const preactClickHandler =
        preactHandlers.onClick ?? preactHandlers.onclick ?? preactHandlers.click;
      if (typeof preactClickHandler === "function") {
        return preactClickHandler;
      }
    }
    const reactPropsKey = Object.keys(element).find((key) => key.startsWith("__reactProps$"));
    const reactClickHandler = reactPropsKey ? element[reactPropsKey]?.onClick : null;
    if (typeof reactClickHandler === "function") {
      return reactClickHandler;
    }
    return typeof element.onclick === "function" ? element.onclick : null;
  };
  const togglePlaybackTwice = () => {
    const firstPlaybackButton = document.getElementById("control-play");
    if (!firstPlaybackButton) {
      return;
    }
    firstPlaybackButton.click();
    window.setTimeout(() => {
      document.getElementById("control-play")?.click();
    }, PLAYBACK_TOGGLE_DELAY_MS);
  };
  const recoverPlaybackCursor = () => {
    window.setTimeout(() => {
      const playbackState = document.getElementById("root")?.getAttribute("data-playing");
      if (playbackState !== "on" || findActivePlayhead()) {
        return;
      }
      togglePlaybackTwice();
    }, CURSOR_RECOVERY_DELAY_MS);
  };
  const closePopup = () => {
    if (!isYtBlockerEnabled()) {
      handledContinueLink = null;
      handledContinueLinkTime = 0;
      return;
    }
    const continueLink = document.querySelector(SELECTORS.popupContinueLink);
    if (!continueLink) {
      handledContinueLink = null;
      handledContinueLinkTime = 0;
      return;
    }
    const currentTime = Date.now();
    if (
      continueLink === handledContinueLink &&
      currentTime - handledContinueLinkTime < POPUP_REHANDLE_COOLDOWN_MS
    ) {
      return;
    }
    handledContinueLink = continueLink;
    handledContinueLinkTime = currentTime;
    const clickHandler = getClickHandler(continueLink);
    if (typeof clickHandler === "function") {
      clickHandler.call(continueLink, createTrustedClickEvent(continueLink));
    } else {
      continueLink.click();
    }
    document.dispatchEvent(new Event(POPUP_HIDDEN_EVENT));
    recoverPlaybackCursor();
  };
  const findActivePlayhead = () => {
    for (const playhead of document.querySelectorAll(SELECTORS.playhead)) {
      if (playhead.style.visibility === "hidden") {
        continue;
      }
      const playheadRect = playhead.getBoundingClientRect();
      if (playheadRect.width <= 0 || playheadRect.height <= 0) {
        continue;
      }
      if (getComputedStyle(playhead).visibility === "visible") {
        return playhead;
      }
    }
    return null;
  };
  const scrollToCursorPosition = () => {
    if (!isScrollToCursorEnabled()) {
      lastRequestedScrollTop = null;
      return;
    }
    const activePlayhead = findActivePlayhead();
    if (!activePlayhead) {
      lastRequestedScrollTop = null;
      return;
    }
    const playheadRect = activePlayhead.getBoundingClientRect();
    const cursorVerticalCenter = playheadRect.top + playheadRect.height / 2;
    const targetScrollTop = window.scrollY + cursorVerticalCenter - window.innerHeight / 2;
    const maximumScrollTop = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const clampedScrollTop = Math.min(Math.max(0, targetScrollTop), maximumScrollTop);
    if (Math.abs(window.scrollY - clampedScrollTop) < 2) {
      lastRequestedScrollTop = clampedScrollTop;
      return;
    }
    if (
      lastRequestedScrollTop !== null &&
      Math.abs(lastRequestedScrollTop - clampedScrollTop) < 2
    ) {
      return;
    }
    lastRequestedScrollTop = clampedScrollTop;
    window.scrollTo({ top: clampedScrollTop, behavior: "smooth" });
  };
  const schedulePageUpdate = () => {
    if (pageUpdateScheduled) {
      return;
    }
    pageUpdateScheduled = true;
    requestAnimationFrame(() => {
      pageUpdateScheduled = false;
      closePopup();
      scrollToCursorPosition();
    });
  };
  const observer = new MutationObserver(() => {
    if (!isYtBlockerEnabled() && !isScrollToCursorEnabled()) {
      return;
    }
    schedulePageUpdate();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [
      "class",
      "style",
      "transform",
      YT_BLOCKER_ATTRIBUTE,
      SCROLL_TO_CURSOR_ATTRIBUTE
    ],
    childList: true,
    subtree: true
  });
  schedulePageUpdate();
})();

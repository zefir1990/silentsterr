(() => {
  const YT_BLOCKER_ATTRIBUTE = "data-better-songsterr-yt-blocker";
  const POPUP_HIDDEN_EVENT = "better-songsterr:popup-hidden";
  const SELECTORS = Object.freeze({
    popupContinueLink: ".w_eHuW_modal .w_eHuW_continueLink a"
  });
  const handledContinueLinks = new WeakSet();
  let popupCheckScheduled = false;
  const isYtBlockerEnabled = () =>
    document.documentElement.getAttribute(YT_BLOCKER_ATTRIBUTE) === "true";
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
  const closePopup = () => {
    if (!isYtBlockerEnabled()) {
      return;
    }
    const continueLink = document.querySelector(SELECTORS.popupContinueLink);
    if (!continueLink || handledContinueLinks.has(continueLink)) {
      return;
    }
    handledContinueLinks.add(continueLink);
    const clickHandler = getClickHandler(continueLink);
    if (typeof clickHandler === "function") {
      clickHandler.call(continueLink, createTrustedClickEvent(continueLink));
    } else {
      continueLink.click();
    }
    document.dispatchEvent(new Event(POPUP_HIDDEN_EVENT));
  };
  const schedulePopupCheck = () => {
    if (popupCheckScheduled) {
      return;
    }
    popupCheckScheduled = true;
    requestAnimationFrame(() => {
      popupCheckScheduled = false;
      closePopup();
    });
  };
  const observer = new MutationObserver(() => {
    if (!isYtBlockerEnabled()) {
      return;
    }
    schedulePopupCheck();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style", YT_BLOCKER_ATTRIBUTE],
    childList: true,
    subtree: true
  });
  schedulePopupCheck();
})();

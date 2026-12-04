/* Premium Cytrea disclosure navigation. No requests, storage or account calls. */
(function () {
  "use strict";

  function synchronizeDownloadNames() {
    const downloads = window.CYTREA_DOWNLOADS?.resolve?.();
    if (!downloads) return;
    document.querySelectorAll("a.download-choice[data-store]").forEach(link => {
      const store = downloads[link.dataset.store];
      if (!store) return;
      const name = [store.platform, store.label, store.detail].filter(Boolean).join(" ");
      link.setAttribute("aria-label", `${name} (opens in a new tab)`);
    });
  }
  if (document.readyState === "complete") synchronizeDownloadNames();
  else document.addEventListener("DOMContentLoaded", synchronizeDownloadNames, {once: true});

  const approvedSocial = window.CYTREA_SITE?.resolveSocial?.() || [];
  document.querySelectorAll(".m01-footer [data-social-links], .m01-menu-social[data-m01-social]").forEach(mount => {
    const approved = new Set(approvedSocial.map(item => item.url));
    mount.querySelectorAll("a").forEach(link => {
      if (!approved.has(link.href)) link.remove();
    });
    mount.hidden = !mount.querySelector("a");
  });

  const header = document.querySelector(".m01-header");
  const actions = header?.querySelector(".m01-header-actions");
  const menuToggle = header?.querySelector(".m01-menu-toggle");
  const exploreToggle = header?.querySelector(".m01-explore-toggle");
  const nav = document.getElementById("m01-nav");
  const explorePanel = document.getElementById("m01-explore-panel");
  if (!header || !actions || !menuToggle || !exploreToggle || !nav || !explorePanel || header.dataset.m01Ready) return;

  header.dataset.m01Ready = "true";
  const mobile = window.matchMedia("(max-width: 959px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let menuState = "closed";
  let exploreState = "closed";
  let menuTimer = 0;
  let exploreTimer = 0;
  let openFrame = 0;

  function cancelPending() {
    window.clearTimeout(menuTimer);
    window.clearTimeout(exploreTimer);
    window.cancelAnimationFrame(openFrame);
    menuTimer = exploreTimer = openFrame = 0;
  }

  function setMenuToggle(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  function setExploreToggle(open) {
    exploreToggle.setAttribute("aria-expanded", String(open));
  }

  function finishMenuClose() {
    if (menuState !== "closing" || !mobile.matches) return;
    menuState = "closed";
    nav.hidden = true;
    nav.inert = true;
    nav.classList.remove("is-closing");
    header.dataset.menuState = menuState;
  }

  function closeMenu({restoreFocus = false, immediate = false} = {}) {
    window.clearTimeout(menuTimer);
    menuTimer = 0;
    if (!mobile.matches) return;
    if (restoreFocus || nav.contains(document.activeElement)) menuToggle.focus({preventScroll: true});
    setMenuToggle(false);
    nav.classList.remove("is-open");
    if (immediate || reducedMotion.matches || nav.hidden) {
      menuState = "closed";
      nav.hidden = true;
      nav.inert = true;
      nav.classList.remove("is-closing");
    } else {
      menuState = "closing";
      nav.inert = true;
      nav.classList.add("is-closing");
      menuTimer = window.setTimeout(finishMenuClose, 190);
    }
    header.dataset.menuState = menuState;
  }

  function openMenu() {
    if (!mobile.matches) return;
    window.clearTimeout(menuTimer);
    nav.hidden = false;
    nav.inert = false;
    nav.classList.remove("is-closing");
    menuState = "open";
    setMenuToggle(true);
    header.dataset.menuState = menuState;
    nav.getBoundingClientRect();
    openFrame = window.requestAnimationFrame(() => {
      nav.classList.add("is-open");
      openFrame = 0;
    });
  }

  function finishExploreClose() {
    if (exploreState !== "closing" || mobile.matches) return;
    exploreState = "closed";
    explorePanel.hidden = true;
    explorePanel.inert = true;
    explorePanel.classList.remove("is-closing");
    header.dataset.exploreState = exploreState;
  }

  function closeExplore({restoreFocus = false, immediate = false} = {}) {
    window.clearTimeout(exploreTimer);
    exploreTimer = 0;
    if (mobile.matches) return;
    if (restoreFocus || explorePanel.contains(document.activeElement)) exploreToggle.focus({preventScroll: true});
    setExploreToggle(false);
    explorePanel.classList.remove("is-open");
    if (immediate || reducedMotion.matches || explorePanel.hidden) {
      exploreState = "closed";
      explorePanel.hidden = true;
      explorePanel.inert = true;
      explorePanel.classList.remove("is-closing");
    } else {
      exploreState = "closing";
      explorePanel.inert = true;
      explorePanel.classList.add("is-closing");
      exploreTimer = window.setTimeout(finishExploreClose, 170);
    }
    header.dataset.exploreState = exploreState;
  }

  function openExplore({focusFirst = false} = {}) {
    if (mobile.matches) return;
    window.clearTimeout(exploreTimer);
    explorePanel.hidden = false;
    explorePanel.inert = false;
    explorePanel.classList.remove("is-closing");
    exploreState = "open";
    setExploreToggle(true);
    header.dataset.exploreState = exploreState;
    explorePanel.getBoundingClientRect();
    openFrame = window.requestAnimationFrame(() => {
      explorePanel.classList.add("is-open");
      if (focusFirst) explorePanel.querySelector(".m01-explore-grid a")?.focus({preventScroll: true});
      openFrame = 0;
    });
  }

  function synchronizeBreakpoint() {
    const focused = document.activeElement;
    cancelPending();
    nav.classList.remove("is-open", "is-closing");
    explorePanel.classList.remove("is-open", "is-closing");
    setMenuToggle(false);
    setExploreToggle(false);
    menuState = exploreState = "closed";
    // Match the visual order so Tab enters the disclosure from its mobile toggle.
    if (mobile.matches) {
      if (nav.previousElementSibling !== actions) nav.before(actions);
      menuToggle.hidden = false;
      if (nav.contains(focused)) menuToggle.focus({preventScroll: true});
      nav.hidden = true;
      nav.inert = true;
      explorePanel.hidden = false;
      explorePanel.inert = false;
    } else {
      if (nav.nextElementSibling !== actions) nav.after(actions);
      menuToggle.hidden = true;
      nav.hidden = false;
      nav.inert = false;
      if (focused === menuToggle || explorePanel.contains(focused)) exploreToggle.focus({preventScroll: true});
      explorePanel.hidden = true;
      explorePanel.inert = true;
    }
    if (focused !== menuToggle && actions.contains(focused) && document.activeElement !== focused) {
      focused.focus({preventScroll: true});
    }
    header.dataset.menuState = menuState;
    header.dataset.exploreState = exploreState;
  }

  function fragmentTarget(hash) {
    if (!hash || hash === "#") return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
    catch { return null; }
  }

  function focusFragment(target, scroll = true) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({preventScroll: true});
    if (scroll) target.scrollIntoView({block: "start", behavior: reducedMotion.matches ? "auto" : "smooth"});
  }

  function focusArrivalFragment() {
    const target = fragmentTarget(window.location.hash);
    if (target) focusFragment(target, false);
  }

  menuToggle.addEventListener("click", () => {
    if (menuState === "open") closeMenu();
    else openMenu();
  });
  exploreToggle.addEventListener("click", () => {
    if (exploreState === "open") closeExplore();
    else openExplore();
  });
  exploreToggle.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" && exploreState !== "open") {
      event.preventDefault();
      openExplore({focusFirst: true});
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (mobile.matches && menuState === "open") {
      event.preventDefault();
      closeMenu({restoreFocus: true});
    } else if (!mobile.matches && exploreState === "open") {
      event.preventDefault();
      closeExplore({restoreFocus: true});
    }
  });
  document.addEventListener("pointerdown", event => {
    if (!header.contains(event.target)) {
      if (mobile.matches && menuState === "open") closeMenu();
      if (!mobile.matches && exploreState === "open") closeExplore();
    }
  });
  document.addEventListener("focusin", event => {
    if (!header.contains(event.target)) {
      if (mobile.matches && menuState === "open") closeMenu();
      if (!mobile.matches && exploreState === "open") closeExplore();
    }
  });
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const destination = new URL(link.href, window.location.href);
    const samePage = destination.origin === window.location.origin && destination.pathname === window.location.pathname && destination.search === window.location.search;
    if (header.contains(link)) {
      if (mobile.matches) closeMenu({immediate: true});
      else closeExplore({immediate: true});
    }
    const target = samePage && fragmentTarget(destination.hash);
    if (target) {
      event.preventDefault();
      if (destination.hash !== window.location.hash) window.history.pushState(null, "", destination.pathname + destination.search + destination.hash);
      focusFragment(target);
    } else if (samePage && !destination.hash && header.contains(link)) {
      event.preventDefault();
      if (window.location.hash) window.history.pushState(null, "", destination.pathname + destination.search);
      const heading = document.querySelector("main h1, h1");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.focus({preventScroll: true});
        heading.scrollIntoView({block: "start", behavior: reducedMotion.matches ? "auto" : "smooth"});
      }
    }
  });

  nav.addEventListener("transitionend", event => {
    if (event.target === nav && event.propertyName === "opacity" && menuState === "closing") finishMenuClose();
  });
  explorePanel.addEventListener("transitionend", event => {
    if (event.target === explorePanel && event.propertyName === "opacity" && exploreState === "closing") finishExploreClose();
  });
  mobile.addEventListener("change", synchronizeBreakpoint);
  reducedMotion.addEventListener("change", () => {
    if (menuState === "closing") closeMenu({immediate: true});
    if (exploreState === "closing") closeExplore({immediate: true});
  });
  window.addEventListener("pagehide", cancelPending);
  window.addEventListener("hashchange", focusArrivalFragment);
  if (document.readyState === "complete") focusArrivalFragment();
  else document.addEventListener("DOMContentLoaded", focusArrivalFragment, {once: true});
  synchronizeBreakpoint();
})();

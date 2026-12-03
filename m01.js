/* M01 disclosure navigation. No requests, collection, storage or account calls. */
(function () {
  "use strict";

  // Run after the legacy download enhancement so accessible names include its
  // visible platform, availability label and help text from the same config.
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

  // Hide social fallbacks if the shared configuration failed to load or has no links.
  const approvedSocial = window.CYTREA_SITE?.resolveSocial?.() || [];
  document.querySelectorAll(".m01-footer [data-social-links], .m01-menu-social[data-m01-social]").forEach(mount => {
    const approved = new Set(approvedSocial.map(item => item.url));
    mount.querySelectorAll("a").forEach(link => {
      if (!approved.has(link.href)) link.remove();
    });
    mount.hidden = !mount.querySelector("a");
  });

  const header = document.querySelector(".m01-header");
  const toggle = header?.querySelector(".m01-menu-toggle");
  const nav = document.getElementById("m01-nav");
  if (!header || !toggle || !nav || header.dataset.m01Ready) return;
  header.dataset.m01Ready = "true";
  const compact = window.matchMedia("(max-width: 850px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let closeTimer = 0;
  let openFrame = 0;
  let state = "closed";
  document.documentElement.classList.add("m01-enhanced");

  function cancelPending() {
    window.clearTimeout(closeTimer);
    window.cancelAnimationFrame(openFrame);
    closeTimer = openFrame = 0;
  }

  function setToggle(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  function finishClose() {
    if (state !== "closing" || !compact.matches) return;
    window.clearTimeout(closeTimer);
    closeTimer = 0;
    state = "closed";
    nav.hidden = true;
    nav.classList.remove("is-closing");
    header.dataset.menuState = state;
  }

  function closeMenu({restoreFocus = false, immediate = false} = {}) {
    cancelPending();
    if (compact.matches && (restoreFocus || nav.contains(document.activeElement))) {
      toggle.focus({preventScroll: true});
    }
    setToggle(false);
    nav.classList.remove("is-open");
    if (!compact.matches) {
      state = "closed";
      nav.hidden = false;
      nav.inert = false;
      nav.classList.remove("is-closing");
    } else if (immediate || reducedMotion.matches || nav.hidden) {
      state = "closed";
      nav.inert = true;
      nav.hidden = true;
      nav.classList.remove("is-closing");
    } else {
      state = "closing";
      nav.inert = true;
      nav.classList.add("is-closing");
      closeTimer = window.setTimeout(finishClose, 220);
    }
    header.dataset.menuState = state;
  }

  function openMenu() {
    if (!compact.matches) return;
    cancelPending();
    state = "open";
    nav.hidden = false;
    nav.inert = false;
    nav.classList.remove("is-closing");
    setToggle(true);
    header.dataset.menuState = state;
    // Separate visibility from expansion so the disclosure animates in normal flow.
    nav.getBoundingClientRect();
    openFrame = window.requestAnimationFrame(() => {
      nav.classList.add("is-open");
      openFrame = 0;
    });
  }

  function synchronizeBreakpoint() {
    toggle.hidden = !compact.matches;
    closeMenu({immediate: true});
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

  toggle.addEventListener("click", () => {
    if (state === "open") closeMenu();
    else openMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && state === "open") {
      event.preventDefault();
      closeMenu({restoreFocus: true});
    }
  });
  document.addEventListener("pointerdown", event => {
    if (state === "open" && !header.contains(event.target)) closeMenu();
  });
  document.addEventListener("focusin", event => {
    if (state === "open" && !header.contains(event.target)) closeMenu();
  });
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const destination = new URL(link.href, window.location.href);
    const samePage = destination.origin === window.location.origin && destination.pathname === window.location.pathname && destination.search === window.location.search;
    if (header.contains(link)) closeMenu({immediate: true});
    const target = samePage && fragmentTarget(destination.hash);
    if (target) {
      event.preventDefault();
      closeMenu({immediate: true});
      if (destination.hash !== window.location.hash) {
        window.history.pushState(null, "", destination.pathname + destination.search + destination.hash);
      }
      // Repeated activation must still scroll to the intended section.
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
    if (event.target === nav && event.propertyName === "grid-template-rows" && state === "closing") finishClose();
  });
  compact.addEventListener("change", synchronizeBreakpoint);
  reducedMotion.addEventListener("change", () => {
    if (state === "closing") closeMenu({immediate: true});
  });
  window.addEventListener("pagehide", cancelPending);
  window.addEventListener("hashchange", focusArrivalFragment);
  if (document.readyState === "complete") focusArrivalFragment();
  else document.addEventListener("DOMContentLoaded", focusArrivalFragment, {once: true});
  synchronizeBreakpoint();
})();

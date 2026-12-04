"use strict";
// Focused M01 acceptance. Local preview only; never submits a form, follows an
// external destination, executes payment-return, or changes source files.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { chromium } = require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const { createPreviewServer } = require("./preview-server.js");

const root = __dirname;
const baseline = "31aa7984f462f130c616cff0d0b3eff4c3ccb336";
const output = path.join(root, ".verification", "m01");
const originalRuntime = "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules";
const axePath = path.join(originalRuntime, "axe-core", "axe.min.js");
const changedRoutes = ["/", "/caregivers/", "/providers/", "/vendor-partners/", "/schools/", "/resources/", "/product/", "/about/"];
const extraRoutes = ["/showcase/", "/walkthrough/"];
const widths = [320, 390, 768, 1440];
const expectedSocial = {
  facebook: "https://www.facebook.com/CytreaApp",
  instagram: "https://www.instagram.com/cytreaconnect/",
  youtube: "https://www.youtube.com/@Cytrea"
};
const approvedDerivatives = {
  "images/branding/cytrea-wordmark-web.png": { bytes: 33456, width: 360, height: 144, sha256: "8750d7259c7301f72921c0b982cfa54efe06ab622999abe92a470a2cffa43684", source: "images/branding/cytrea-wordmark-trimmed.png", sourceSha256: "dacf06aee80c202427244bb6072a05390efa0808acf4e2131a9f74b14f7b04c1" },
  "images/branding/cytrea-icon-web.png": { bytes: 2870, width: 64, height: 64, sha256: "7f1b0073c5fce4eebc3be2741e9d208264285d755288a2e6acb649c4351d5001", source: "images/branding/Cytrea-logo.png", sourceSha256: "b21ee2a12af4549a03228c02ff28091599cd11bbc04b1a895944e66d911107b5" }
};
const report = {
  schema: "cytrea.website-m01-qa.v1", baseline, startedAt: new Date().toISOString(),
  scope: "Changed-area local source preview; no submissions, external navigation, backend or billing execution",
  tests: [], pages: [], accessibility: [], screenshots: [], consoleErrors: [],
  pageErrors: [], failedLocalResources: [], blockedRequests: [], localLinks: [],
  limitations: ["Source preview is not the Jekyll artifact or GitHub Pages CDN.", "Automated accessibility checks do not constitute WCAG certification.", "Social account identity is owner-attested; external profile availability is not tested.", "Performance and Jekyll artifact acceptance are separately owned checks."]
};
let base, browser, server;
const internalLinks = new Map();
const digest = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const normalize = text => text.replace(/\r\n/g, "\n");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const git = args => execFileSync("git", args, { cwd: root, maxBuffer: 30 * 1024 * 1024 });
const prior = file => git(["show", baseline + ":" + file]);
const check = (ok, name, details) => {
  report.tests.push({ name, pass: !!ok, ...(details === undefined ? {} : { details }) });
  if (!ok) console.log(JSON.stringify({ failure: name }));
};
async function step(name, fn) {
  try { await fn(); }
  catch (error) { check(false, name, error.message); }
}
const fileFor = route => route === "/" ? "index.html" : route.slice(1, -1) + ".html";
const mainBlock = html => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
const formBlocks = html => html.match(/<form\b[\s\S]*?<\/form>/gi) || [];
const downloadAccessibleName = store => [store.platform, store.label, store.detail].join(" ") + " (opens in a new tab)";
function approvedDownloadLabels(html) {
  const downloads = require("./download-config.js").resolve();
  const named = html.replace(/<a\b(?=[^>]*class="download-choice")(?=[^>]*data-store="([^"]+)")[^>]*>/g, (tag, key) => {
    const store = downloads[key];
    return store ? tag.replace(/aria-label="[^"]*"/, 'aria-label="' + downloadAccessibleName(store) + '"') : tag;
  });
  return named.replace(/(<a\b[^>]*class="download-choice"[^>]*>)([\s\S]*?)(<\/a>)/g, (match, start, body, end) => start + body.replaceAll("</span><span", "</span> <span").replaceAll("</strong><span", "</strong> <span") + end);
}
function approvedDerivative(file) {
  const pin = approvedDerivatives[file];
  return !!pin && digest(fs.readFileSync(path.join(root, file))) === pin.sha256 && digest(fs.readFileSync(path.join(root, pin.source))) === pin.sourceSha256 && digest(prior(pin.source)) === pin.sourceSha256;
}

function staticContracts() {
  check(git(["rev-parse", baseline]).toString().trim() === baseline, "Accepted M01 parent resolves exactly");
  report.runtime = {
    node: process.version,
    playwright: require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json").version,
    axe: JSON.parse(fs.readFileSync(path.join(originalRuntime, "axe-core", "package.json"), "utf8")).version
  };
  const protectedFiles = ["download-config.js", "form-config.js", "forms.js", "vendor-intake.js", "apps-script/early-access/Code.gs", "apps-script/vendor-intake/Code.gs", "payment-return/index.html", "CNAME"];
  for (const file of protectedFiles) {
    const expected = git(["rev-parse", baseline + ":" + file]).toString().trim();
    const actual = git(["hash-object", "--path=" + file, file]).toString().trim();
    check(expected === actual, "Protected source bytes preserved after Git EOL normalization: " + file, { expectedBlob: expected, actualBlob: actual });
  }
  for (const file of ["privacy.html", "terms.html", "support.html", "delete-account.html", "pricing.html"]) {
    const before = mainBlock(normalize(prior(file).toString("utf8")));
    const allowed = file === "pricing.html" ? approvedDownloadLabels(before) : before;
    check(!!before && allowed === mainBlock(normalize(read(file))), file === "pricing.html" ? "Protected pricing main unchanged apart from approved accessible names/text boundaries" : "Protected legal/support main content unchanged: " + file);
  }
  for (const file of ["resources.html", "vendor-partners.html"]) {
    check(JSON.stringify(formBlocks(normalize(read(file)))) === JSON.stringify(formBlocks(normalize(prior(file).toString("utf8")))), "Existing form markup contract unchanged: " + file);
  }
  let assets = 0;
  for (const line of git(["ls-tree", "-r", baseline, "images", "fonts"]).toString("utf8").trim().split("\n")) {
    const match = line.match(/^\d+ blob ([0-9a-f]+)\t(.+)$/);
    if (!match || !/\.(?:png|jpe?g|webp|gif|svg|woff2?)$/i.test(match[2])) continue;
    const exists = fs.existsSync(path.join(root, match[2]));
    check(exists && git(["hash-object", "--path=" + match[2], match[2]]).toString().trim() === match[1], "Approved original asset preserved: " + match[2]);
    assets++;
  }
  report.preservedAssets = assets;
  const manifest = require("./hosting-public-files.json");
  for (const route of changedRoutes.concat(extraRoutes)) {
    const file = fileFor(route), html = read(file);
    check(manifest.sourceFiles.includes(file) && (route === "/" || manifest.routes.includes(route.slice(1, -1))), "Changed route belongs to public manifest: " + route);
    check(!/\$\s*\d|\bUSD\s*\d|\d+(?:\.\d{1,2})?\s*\/(?:mo(?:nth)?|yr|year)\b/i.test(html), "No numerical commercial offers in source/metadata: " + route);
    check(!/buy\.stripe\.com|checkout\.stripe\.com|data-(?:price|checkout)|\b(?:JobPosting|AggregateOffer)\b|["']@type["']\s*:\s*["']Offer["']/i.test(html), "No purchase destination, public job schema or structured offer: " + route);
    check(!/<(?:a|button)\b[^>]*>[\s\S]{0,120}?\b(?:buy now|upgrade(?: now)?|pay now|subscribe now|checkout)\b[^<]*<\/(?:a|button)>/i.test(html), "No commercial purchase controls: " + route);
    for (const match of html.matchAll(/<(?:img|source)\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
      const source = match[1];
      if (!source.startsWith("/images/")) continue;
      const fileName = source.slice(1).split(/[?#]/)[0];
      let approved = false;
      if (Object.hasOwn(approvedDerivatives, fileName)) approved = approvedDerivative(fileName);
      else try { git(["cat-file", "-e", baseline + ":" + fileName]); approved = true; } catch { /* Report unapproved asset without exporting its bytes. */ }
      check(approved, "Changed page uses an existing approved image: " + route + " " + source);
    }
  }
  const site = require("./site-config.js");
  const normalizeUrl = value => new URL(value).href;
  const actualSocial = Object.fromEntries(site.resolveSocial().map(item => [item.key, normalizeUrl(item.url)]));
  check(Object.keys(actualSocial).length === 3 && Object.entries(expectedSocial).every(([key, url]) => actualSocial[key] === normalizeUrl(url)), "Only the three approved owner-attested social destinations configured");
  check(site.resolveSocial({}).length === 0, "Missing social configuration resolves to no links");
  for (const value of ["javascript:alert(1)", "http://facebook.com/CytreaApp", "https://facebook.com.evil.invalid/CytreaApp", "https://facebook.com/", "https://user:password@facebook.com/CytreaApp"]) {
    check(site.resolveSocial({ facebook: value }).length === 0, "Malformed or unsafe social URL rejected: " + value.replace(/user:password/, "[credentials]"));
  }
}

async function makeContext(options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 960 }, serviceWorkers: "block", ...options });
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url());
    if (["data:", "blob:"].includes(url.protocol) || (url.origin === base && ["GET", "HEAD"].includes(request.method()))) return route.continue();
    report.blockedRequests.push({ origin: url.origin, path: url.pathname, method: request.method(), actuallySent: false });
    return route.abort("blockedbyclient");
  });
  context.on("page", page => {
    page.on("pageerror", error => report.pageErrors.push({ path: new URL(page.url() || base).pathname, message: error.message }));
    page.on("console", message => { if (message.type() === "error") report.consoleErrors.push({ path: new URL(page.url() || base).pathname, message: message.text().slice(0, 250) }); });
    page.on("response", response => {
      const url = new URL(response.url());
      if (url.origin === base && response.status() >= 400) report.failedLocalResources.push({ path: url.pathname, status: response.status() });
    });
  });
  return context;
}

async function visit(page, route) {
  const response = await page.goto(base + route, { waitUntil: "networkidle", timeout: 20000 });
  check(response?.status() === 200, "HTTP 200: " + route);
  await page.evaluate(async () => { await document.fonts.ready; });
}

async function settleImages(page) {
  // Exercise native lazy loading by scrolling normally; do not replace loading
  // attributes, inject screenshot styles or hide unfinished UI.
  await page.evaluate(async () => {
    const height = document.documentElement.scrollHeight;
    for (let top = 0; top < height; top += 800) {
      scrollTo({ top, behavior: "instant" });
      await new Promise(resolve => setTimeout(resolve, 45));
    }
    scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await Promise.all([...document.images].filter(i => i.getClientRects().length).map(i => Promise.race([
      i.decode().catch(() => {}), new Promise(resolve => setTimeout(resolve, 1500))
    ])));
  });
  // Network-idle may already have fired before a scroll-triggered entrance.
  // Measure final colors after existing finite transitions, without changing
  // styles or disabling the page's normal/reduced-motion behavior.
  await page.waitForFunction(() => document.getAnimations().every(animation =>
    animation.playState !== "running" || animation.effect?.getComputedTiming().endTime === Infinity
  ), null, { timeout: 5000 });
}

async function screenshot(page, name, fullPage = true) {
  const file = name + ".png";
  await page.screenshot({ path: path.join(output, file), fullPage, animations: "disabled" });
  const bytes = fs.readFileSync(path.join(output, file));
  report.screenshots.push({ file, sha256: digest(bytes), bytes: bytes.length });
}

async function inspectPage(page, route, width) {
  const data = await page.evaluate(() => {
    const visible = e => !!e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
    const images = [...document.images].filter(visible);
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      mainCount: document.querySelectorAll("main").length,
      headingCount: document.querySelectorAll("h1").length,
      heading: document.querySelector("h1")?.textContent.trim(),
      title: document.title,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      description: document.querySelector('meta[name="description"]')?.content,
      ogUrl: document.querySelector('meta[property="og:url"]')?.content,
      ogImage: document.querySelector('meta[property="og:image"]')?.content,
      brokenImages: images.filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute("src")),
      missingAlt: images.filter(i => !i.hasAttribute("alt")).map(i => i.getAttribute("src")),
      social: [...document.querySelectorAll("[data-social-links] a, [data-m01-social] a")].filter(visible).map(a => ({ href: a.href, label: a.getAttribute("aria-label") || a.textContent.trim(), target: a.target, rel: a.rel })),
      socialGroups: [...document.querySelectorAll("[data-social-links], [data-m01-social]")].filter(visible).map(group => [...group.querySelectorAll("a")].filter(visible).map(a => a.href)),
      stores: [...document.querySelectorAll("a[data-store]")].filter(visible).map(a => ({ key: a.dataset.store, href: a.href, state: a.dataset.storeState })),
      links: [...document.querySelectorAll("a[href]")].map(a => ({ href: a.href, label: a.textContent.trim().slice(0, 100), target: a.target, rel: a.rel }))
    };
  });
  const label = route + " " + width;
  check(!data.overflow, "No horizontal overflow: " + label);
  check(data.mainCount === 1 && data.headingCount === 1 && !!data.heading, "One main landmark and nonempty H1: " + label);
  check(!!data.title && !!data.description, "SEO title/description present: " + label);
  check(data.canonical === "https://cytrea.com" + route && data.ogUrl === data.canonical, "Canonical and social URL agree: " + label);
  check(data.ogImage?.startsWith("https://cytrea.com/images/"), "Existing on-site social image: " + label);
  check(!data.brokenImages.length && !data.missingAlt.length, "Visible images load and carry alt attributes: " + label, { broken: data.brokenImages, missingAlt: data.missingAlt });
  const wanted = Object.values(expectedSocial).map(url => new URL(url).href).sort();
  check(data.socialGroups.length > 0 && data.socialGroups.every(group => JSON.stringify(group.slice().sort()) === JSON.stringify(wanted)), "Each visible social group contains exactly the approved destinations: " + label);
  check(data.social.every(item => !!item.label && item.target === "_blank" && /\bnoopener\b/.test(item.rel) && /\bnoreferrer\b/.test(item.rel)), "Social links named and isolated: " + label);
  const downloads = require("./download-config.js").resolve();
  check(data.stores.every(item => downloads[item.key]?.url === item.href && downloads[item.key]?.status === item.state), "Rendered store state matches preserved configuration: " + label);
  if (route === "/resources/" || route === "/vendor-partners/") {
    const integration = await page.evaluate(() => {
      const form = document.querySelector(location.pathname === "/resources/" ? "#waitlist-form" : "#vendor-intake-form");
      return {
        attachAvailable: typeof window.CytreaForms?.attach === "function",
        attached: !!form && form.noValidate === true,
        onboardingEndpointMatches: !!window.CYTREA_FORM_CONFIG?.endpoints?.onboarding && window.CYTREA_CONFIG?.onboardingEndpoint === window.CYTREA_FORM_CONFIG.endpoints.onboarding,
        vendorEndpointMatches: !!window.CYTREA_FORM_CONFIG?.endpoints?.vendor && window.CYTREA_CONFIG?.vendorEndpoint === window.CYTREA_FORM_CONFIG.endpoints.vendor
      };
    });
    check(Object.values(integration).every(Boolean), "Existing forms attach and runtime endpoint configuration integrate without submission: " + label, integration);
  }
  for (const link of data.links) {
    const url = new URL(link.href);
    if (url.origin === base && !url.pathname.startsWith("/payment-return")) internalLinks.set(url.pathname + url.search + url.hash, true);
    if (url.protocol === "javascript:") check(false, "No executable URL: " + label);
    if (link.target === "_blank") check(/\bnoopener\b/.test(link.rel), "New-tab isolation: " + label + " " + link.label);
  }
  report.pages.push({ route, width, ...data, links: data.links.length });
}

async function axe(page, route, state) {
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async () => {
    const data = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    return {
      violations: data.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })),
      incomplete: data.incomplete.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) })),
      passes: data.passes.length
    };
  });
  report.accessibility.push({ route, state, ...result });
  check(!result.violations.length, "No automated WCAG violations: " + route + " " + state, result.violations);
}

async function waitClosed(page) {
  await page.waitForFunction(() => document.querySelector(".m01-menu-toggle")?.getAttribute("aria-expanded") === "false");
  await page.waitForFunction(() => {
    const nav = document.querySelector("#m01-nav"), toggle = document.querySelector(".m01-menu-toggle");
    return !toggle?.getClientRects().length || !!nav?.hidden;
  });
}

async function navigation(page, width) {
  const toggle = page.locator(".m01-menu-toggle"), nav = page.locator("#m01-nav");
  check(await page.locator(".m01-header").count() === 1 && await toggle.count() === 1 && await nav.count() === 1, "Shared M01 navigation exists: " + width);
  check(await toggle.getAttribute("aria-controls") === "m01-nav", "Disclosure controls its named navigation: " + width);
  check(await nav.getAttribute("role") !== "dialog" && await nav.getAttribute("aria-modal") !== "true", "Navigation remains a nonmodal disclosure: " + width);
  const links = nav.locator("a");
  check(await links.count() >= 5, "Primary role/resource links available: " + width);
  if (!await toggle.isVisible()) {
    check(await nav.isVisible(), "Desktop navigation visible without disclosure: " + width);
    return;
  }
  const box = await toggle.boundingBox();
  check(box.width >= 44 && box.height >= 44, "Disclosure touch target at least 44px: " + width);
  await toggle.click();
  await page.waitForFunction(() => document.querySelector(".m01-menu-toggle").getAttribute("aria-expanded") === "true");
  check(await nav.isVisible(), "Pointer opens navigation: " + width);
  const menuSocial = await page.locator("[data-m01-social] a:visible").evaluateAll(anchors => anchors.map(a => ({ href: a.href, target: a.target, rel: a.rel })));
  check(JSON.stringify(menuSocial.map(a => a.href).sort()) === JSON.stringify(Object.values(expectedSocial).map(url => new URL(url).href).sort()), "Open mobile menu includes the three approved social destinations: " + width);
  check(menuSocial.every(a => a.target === "_blank" && /\bnoopener\b/.test(a.rel) && /\bnoreferrer\b/.test(a.rel)), "Mobile menu social links have new-tab isolation: " + width);
  check(!await page.evaluate(() => document.body.style.overflow === "hidden" || document.documentElement.style.overflow === "hidden"), "Disclosure introduces no body scroll lock: " + width);
  await screenshot(page, "home-" + width + "-menu", false);
  await axe(page, "/", "open-menu-" + width);
  await links.last().focus();
  await page.keyboard.press("Tab");
  check(!await nav.evaluate(e => e.contains(document.activeElement)), "Tab leaves the last navigation item without trapping: " + width);
  await links.first().focus();
  await page.keyboard.press("Shift+Tab");
  check(!await nav.evaluate(e => e.contains(document.activeElement)), "Shift+Tab leaves the first navigation item: " + width);
  await links.first().focus();
  await page.keyboard.press("Escape");
  await waitClosed(page);
  check(await toggle.evaluate(e => e === document.activeElement), "Escape closes and restores disclosure focus: " + width);
  await page.keyboard.press("Tab");
  check(!await nav.evaluate(e => e.contains(document.activeElement)), "Closed menu links are excluded from Tab order: " + width);
  await toggle.focus();
  await page.keyboard.press("Enter");
  check(await toggle.getAttribute("aria-expanded") === "true", "Keyboard opens disclosure: " + width);
  const focus = await toggle.evaluate(e => { const s = getComputedStyle(e); return { visible: e.matches(":focus-visible"), outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0, shadow: s.boxShadow !== "none" }; });
  check(focus.visible && (focus.outline || focus.shadow), "Keyboard focus indicator visible: " + width, focus);
  await toggle.click();
  await waitClosed(page);
  check(await toggle.getAttribute("aria-expanded") === "false", "Toggle/X closes disclosure: " + width);
  await toggle.click();
  await page.mouse.click(4, 900);
  await waitClosed(page);
  check(await toggle.getAttribute("aria-expanded") === "false", "Outside pointer gesture closes disclosure: " + width);
  await toggle.click();
  const destination = links.filter({ hasText: /Caregiver/i }).first();
  await destination.click();
  await page.waitForURL(url => url.pathname === "/caregivers/", { timeout: 10000 });
  await waitClosed(page);
  check(new URL(page.url()).pathname === "/caregivers/", "Navigation link follows preserved caregiver route and closes: " + width);
  await toggle.click();
  await links.filter({ hasText: /Caregiver/i }).first().click();
  await waitClosed(page);
  check(await page.locator("h1").evaluate(e => e === document.activeElement), "Same-route link closes and places focus in content: " + width);
}

async function responsiveAndA11y() {
  for (const width of widths) {
    const context = await makeContext({ viewport: { width, height: 960 } });
    const page = await context.newPage();
    try {
      const routes = width === 390 || width === 1440 ? changedRoutes.concat(extraRoutes) : changedRoutes;
      for (const route of routes) await step("Changed page " + route + " " + width, async () => {
        await visit(page, route);
        await settleImages(page);
        await inspectPage(page, route, width);
        if (width === 390 || width === 1440) {
          await axe(page, route, "closed-menu-" + width);
          await screenshot(page, (route === "/" ? "home" : route.slice(1, -1)) + "-" + width);
        } else if (route === "/") await screenshot(page, "home-" + width);
      });
      await step("Navigation behavior " + width, async () => { await visit(page, "/"); await navigation(page, width); });
      console.log(JSON.stringify({ progress: "viewport complete", width, recordedPages: report.pages.length, failures: report.tests.filter(test => !test.pass).length }));
    } finally { await context.close(); }
  }
  const context = await makeContext({ viewport: { width: 390, height: 960 } }), page = await context.newPage();
  try {
    await step("Keyboard skip link", async () => {
      await visit(page, "/");
      await page.keyboard.press("Tab");
      const skip = page.locator('a[href="#content"]').first();
      const box = await skip.boundingBox();
      check(await skip.evaluate(e => e === document.activeElement) && box && box.x >= 0 && box.y >= 0, "Skip link is the first keyboard target and visible on screen");
      await page.keyboard.press("Enter");
      check(new URL(page.url()).hash === "#content", "Keyboard skip link reaches the main content anchor");
    });
    await step("Phone-to-desktop navigation transition", async () => {
      await visit(page, "/");
      const toggle = page.locator(".m01-menu-toggle"), nav = page.locator("#m01-nav");
      await toggle.click();
      await nav.locator("a").first().focus();
      await page.setViewportSize({ width: 1440, height: 960 });
      await page.waitForFunction(() => !document.querySelector(".m01-menu-toggle")?.getClientRects().length);
      check(await nav.isVisible() && await toggle.getAttribute("aria-expanded") === "false", "Resizing to desktop resets disclosure and exposes links");
      check(await page.evaluate(() => !!document.activeElement.getClientRects().length), "Resize does not strand keyboard focus in hidden content");
      await page.setViewportSize({ width: 390, height: 960 });
      // matchMedia change listeners run asynchronously after viewport mutation.
      // Wait for the mobile control, not the previous desktop hidden state.
      await toggle.waitFor({ state: "visible" });
      await waitClosed(page);
      check(await toggle.isVisible() && await toggle.getAttribute("aria-expanded") === "false", "Returning to phone starts with a closed disclosure");
    });
  } finally { await context.close(); }
}

async function fallbacks() {
  const noJs = await makeContext({ javaScriptEnabled: false, viewport: { width: 320, height: 960 } }), page = await noJs.newPage();
  try {
    for (const route of changedRoutes) await step("No-JS " + route, async () => {
      await visit(page, route);
      const nav = page.locator("#m01-nav"), toggle = page.locator(".m01-menu-toggle");
      check(!await toggle.isVisible() && await nav.isVisible(), "No-JS navigation visible and enhancement button hidden: " + route);
      check(await nav.locator("a:visible").count() >= 5, "No-JS primary links remain reachable: " + route);
      check(await page.locator("main h1").isVisible(), "No-JS content readable: " + route);
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "No-JS 320px layout has no overflow: " + route);
      const groups = await page.locator("[data-social-links]:visible, [data-m01-social]:visible").evaluateAll(elements => elements.map(group => [...group.querySelectorAll("a")].map(a => a.href).sort()));
      const wanted = Object.values(expectedSocial).map(url => new URL(url).href).sort();
      check(groups.length > 0 && groups.every(group => JSON.stringify(group) === JSON.stringify(wanted)), "Every no-JS social group preserves the approved fallback links: " + route);
    });
  } finally { await noJs.close(); }
  const reduced = await makeContext({ reducedMotion: "reduce" }), motion = await reduced.newPage();
  try {
    for (const route of changedRoutes) await step("Reduced motion " + route, async () => {
      await visit(motion, route);
      const data = await motion.evaluate(() => ({
        headingVisible: !!document.querySelector("h1")?.getClientRects().length && getComputedStyle(document.querySelector("h1")).visibility !== "hidden",
        activeAnimations: document.getAnimations().filter(a => a.playState === "running" && (a.effect?.getTiming().duration || 0) > 20).length
      }));
      check(data.headingVisible && data.activeAnimations === 0, "Reduced-motion content is visible and static: " + route, data);
    });
    await visit(motion, "/");
    await motion.emulateMedia({ reducedMotion: "no-preference" });
    await motion.emulateMedia({ reducedMotion: "reduce" });
    check(await motion.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches && !!document.querySelector("h1").getClientRects().length), "Live reduced-motion preference remains readable");
  } finally { await reduced.close(); }
  const missing = await makeContext(), fallback = await missing.newPage();
  try {
    await missing.route(base + "/site-config.js", route => route.fulfill({ status: 200, contentType: "application/javascript", body: "/* Intentional test: social configuration unavailable. */" }));
    await visit(fallback, "/");
    check(await fallback.locator("[data-social-links] a:visible, [data-m01-social] a:visible").count() === 0, "Missing social configuration fails closed without live links");
    await fallback.locator(".m01-menu-toggle").click();
    check(await fallback.locator("[data-m01-social] a:visible").count() === 0, "Missing social configuration also hides links in the open mobile menu");
    check(await fallback.locator(".m01-menu-toggle").count() === 1 && await fallback.locator("h1").isVisible(), "Missing optional social configuration preserves navigation and content");
  } finally { await missing.close(); }
}

async function localLinkContracts() {
  for (const value of internalLinks.keys()) await step("Local link " + value, async () => {
    let url = new URL(value, base), response;
    const fragment = url.hash.slice(1);
    for (let redirects = 0; redirects <= 5; redirects++) {
      if (url.origin !== base || url.pathname.startsWith("/payment-return")) throw new Error("Refused navigation outside allowed local public scope");
      response = await fetch(url, { redirect: "manual" });
      if (response.status >= 300 && response.status < 400 && response.headers.get("location")) { url = new URL(response.headers.get("location"), url); continue; }
      break;
    }
    check(response.status === 200, "Internal destination resolves: " + value, { finalPath: url.pathname, status: response.status });
    if (fragment && /text\/html/i.test(response.headers.get("content-type") || "")) {
      const html = await response.text(), id = decodeURIComponent(fragment);
      check(html.includes('id="' + id + '"') || html.includes("id='" + id + "'"), "Internal fragment exists: " + value);
    } else await response.body?.cancel();
    report.localLinks.push({ source: value, finalPath: url.pathname, status: response.status });
  });
  for (const route of changedRoutes.concat(extraRoutes).filter(r => r !== "/")) {
    const response = await fetch(base + route.slice(0, -1) + ".html?m01=compat", { redirect: "manual" });
    check(response.status === 301 && response.headers.get("location") === route + "?m01=compat", "Existing/new HTML alias preserves query: " + route);
    await response.body?.cancel();
  }
}

async function retestFailedStates() {
  const previous = JSON.parse(fs.readFileSync(path.join(output, "report.json"), "utf8"));
  if (previous.baseline !== baseline || previous.pages.length !== 36) throw new Error("Refused retest without the complete matching M01 report");
  const archive = path.join(output, "before-contrast-retest");
  fs.mkdirSync(archive, { recursive: true });
  for (const file of ["report.json", "summary.json", ...previous.screenshots.map(item => item.file)]) {
    const destination = path.join(archive, file);
    if (!fs.existsSync(destination)) fs.copyFileSync(path.join(output, file), destination);
  }
  const receipt = { startedAt: new Date().toISOString(), reason: "Root-owned homepage contrast correction and stable capture after existing finite opacity entrances", archive: "before-contrast-retest", reusedChecks: previous.tests.filter(test => test.pass).length, previousFailures: previous.failures, sourceCssSha256: digest(fs.readFileSync(path.join(root, "m01.css"))) };
  server = createPreviewServer({ root });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--disable-background-networking", "--disable-component-update", "--no-first-run"] });
  report.runtime = previous.runtime;
  for (const width of widths) {
    const context = await makeContext({ viewport: { width, height: 960 } }), page = await context.newPage();
    try {
      const routes = width === 390 || width === 1440 ? ["/", "/showcase/", "/walkthrough/"] : ["/"];
      for (const route of routes) await step("Contrast retest " + route + " " + width, async () => {
        await visit(page, route);
        await settleImages(page);
        await inspectPage(page, route, width);
        if (width === 390 || width === 1440) await axe(page, route, "closed-menu-" + width);
        await screenshot(page, (route === "/" ? "home" : route.slice(1, -1)) + "-" + width);
      });
      if (width !== 1440) await step("Open disclosure contrast retest " + width, async () => {
        await visit(page, "/");
        await settleImages(page);
        await page.locator(".m01-menu-toggle").click();
        await page.waitForFunction(() => document.querySelector(".m01-menu-toggle").getAttribute("aria-expanded") === "true");
        await page.waitForFunction(() => document.getAnimations().every(animation => animation.playState !== "running" || animation.effect?.getComputedTiming().endTime === Infinity), null, { timeout: 5000 });
        await axe(page, "/", "open-menu-" + width);
        await screenshot(page, "home-" + width + "-menu", false);
      });
    } finally { await context.close(); }
    console.log(JSON.stringify({ progress: "affected contrast states retested", width }));
  }
  check(!report.pageErrors.length, "No page JavaScript exceptions", report.pageErrors);
  check(!report.failedLocalResources.length, "No failed local page dependencies", report.failedLocalResources);
  check(!report.consoleErrors.length, "No browser console errors", report.consoleErrors);
  receipt.finishedAt = new Date().toISOString();
  receipt.checks = report.tests;
  receipt.accessibility = report.accessibility;
  receipt.screenshots = report.screenshots;
  receipt.result = report.tests.some(test => !test.pass) ? "FAIL" : "PASS";
  receipt.pageErrors = report.pageErrors;
  receipt.blockedRequests = report.blockedRequests;
  fs.writeFileSync(path.join(output, "contrast-retest.json"), JSON.stringify(receipt, null, 2) + "\n");
  const updatedTests = new Map();
  for (const test of report.tests) {
    const existing = updatedTests.get(test.name);
    updatedTests.set(test.name, existing?.pass === false ? existing : test);
  }
  const previousNames = new Set(previous.tests.map(test => test.name));
  const mergeRows = (oldRows, newRows, key) => [...new Map(oldRows.concat(newRows).map(row => [key(row), row])).values()];
  const next = {
    ...previous,
    tests: previous.tests.map(test => updatedTests.has(test.name) ? { ...updatedTests.get(test.name), retested: true, receipt: "contrast-retest.json" } : test)
      .concat([...updatedTests.values()].filter(test => !previousNames.has(test.name))),
    pages: mergeRows(previous.pages, report.pages, row => row.route + "|" + row.width),
    accessibility: mergeRows(previous.accessibility, report.accessibility, row => row.route + "|" + row.state),
    screenshots: mergeRows(previous.screenshots, report.screenshots, row => row.file),
    pageErrors: previous.pageErrors.concat(report.pageErrors),
    consoleErrors: previous.consoleErrors.concat(report.consoleErrors),
    failedLocalResources: previous.failedLocalResources.concat(report.failedLocalResources),
    blockedRequests: previous.blockedRequests.concat(report.blockedRequests),
    retests: [...(previous.retests || []), { file: "contrast-retest.json", result: receipt.result, reusedChecks: receipt.reusedChecks, changedStates: receipt.accessibility.length }]
  };
  Object.assign(report, next);
}

async function polishChecks() {
  const labelsOnly = process.argv.includes("--polish-labels");
  const previous = JSON.parse(fs.readFileSync(path.join(output, "report.json"), "utf8"));
  const previousPolishFile = path.join(output, "polish-receipt.json");
  const earlier = fs.existsSync(previousPolishFile) ? JSON.parse(fs.readFileSync(previousPolishFile, "utf8")) : null;
  const resuming = previous.result === "FAIL" && previous.retests?.at(-1)?.file === "polish-receipt.json" && earlier && previous.failures.every(failure => earlier.checks.some(test => test.name === failure.name));
  if (previous.baseline !== baseline || (previous.result !== "PASS" && !resuming)) throw new Error("Polish requires the accepted complete M01 QA report or its bounded failed polish receipt");
  const archive = path.join(output, "before-polish");
  fs.mkdirSync(archive, { recursive: true });
  for (const file of ["report.json", "summary.json", ...previous.screenshots.map(item => item.file)]) {
    if (!fs.existsSync(path.join(archive, file))) fs.copyFileSync(path.join(output, file), path.join(archive, file));
  }
  if (resuming && !fs.existsSync(path.join(archive, "polish-initial-failure.json"))) fs.copyFileSync(previousPolishFile, path.join(archive, "polish-initial-failure.json"));
  if (labelsOnly && !fs.existsSync(path.join(archive, "polish-before-text-boundaries.json"))) {
    fs.copyFileSync(previousPolishFile, path.join(archive, "polish-before-text-boundaries.json"));
    fs.copyFileSync(path.join(output, "report.json"), path.join(archive, "report-before-text-boundaries.json"));
  }
  const manifest = require("./hosting-public-files.json"), routes = ["/", ...manifest.routes.map(route => "/" + route + "/")];
  const receipt = { startedAt: new Date().toISOString(), scope: "Two pinned genuine PNG derivatives; 15 shared shells, inert preserved payment-return; six targeted axe states including experimental accessible-name rule; static and runtime download names", reusedChecks: previous.tests.filter(test => test.pass && test.name !== "Protected legal/support main content unchanged: pricing.html").length, derivatives: approvedDerivatives, headers: resuming ? earlier.headers : [], headerEvidenceReused: !!resuming, accessibility: [] };
  if (!resuming) {
  for (const [file, pin] of Object.entries(approvedDerivatives)) {
    const bytes = fs.readFileSync(path.join(root, file));
    check(approvedDerivative(file) && bytes.length === pin.bytes && bytes.readUInt32BE(16) === pin.width && bytes.readUInt32BE(20) === pin.height && bytes[25] === 6, "Approved transparent PNG derivative tied to unchanged original: " + file, { sha256: digest(bytes), bytes: bytes.length, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), colorType: bytes[25], sourceSha256: pin.sourceSha256 });
  }
  const tree = git(["ls-tree", "-r", baseline, "images", "fonts"]).toString("utf8").trim().split("\n").map(line => line.match(/^\d+ blob ([0-9a-f]+)\t(.+)$/)).filter(Boolean);
  const originalAssets = tree.filter(match => /\.(?:png|jpe?g|webp|gif|svg|woff2?)$/i.test(match[2]));
  check(originalAssets.length === 67 && originalAssets.every(match => fs.existsSync(path.join(root, match[2])) && git(["hash-object", "--path=" + match[2], match[2]]).toString().trim() === match[1]), "All 67 approved original image/font assets remain unchanged");
  const oldPaths = new Set(tree.map(match => match[2]));
  check(manifest.sourceFiles.filter(file => /^(?:images|fonts)\//.test(file) && /\.(?:png|jpe?g|webp|gif|svg|woff2?)$/i.test(file) && !oldPaths.has(file)).every(file => Object.hasOwn(approvedDerivatives, file) && approvedDerivative(file)), "No general new-image allowance: only the two exact pinned derivatives are public");
  }
  const payment = "payment-return/index.html";
  check(git(["hash-object", "--path=" + payment, payment]).toString().trim() === git(["rev-parse", baseline + ":" + payment]).toString().trim(), "Payment-return remains byte-preserved and is not executed");
  for (const route of routes) {
    const file = fileFor(route), html = read(file), labels = [...html.matchAll(/<a\b(?=[^>]*class="download-choice")(?=[^>]*data-store="([^"]+)")[^>]*>/g)];
    check(labels.every(match => {
      const store = require("./download-config.js").resolve()[match[1]], label = match[0].match(/aria-label="([^"]*)"/)?.[1];
      return !!store && label === downloadAccessibleName(store);
    }) && (route !== "/" || labels.length === 2), "Static no-JS store names include platform, label and availability: " + route);
  }
  check(approvedDownloadLabels(mainBlock(normalize(prior("pricing.html").toString("utf8")))) === mainBlock(normalize(read("pricing.html"))), "Protected pricing main unchanged apart from approved accessible names/text boundaries");
  server = createPreviewServer({ root });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--disable-background-networking", "--disable-component-update", "--no-first-run"] });
  const context = await makeContext({ viewport: { width: 1440, height: 960 } }), page = await context.newPage();
  let firstLabelProbeFailed = false;
  try {
    for (const route of resuming ? [] : routes) await step("Shared header asset polish " + route, async () => {
      await visit(page, route);
      const brand = page.locator(".m01-header .m01-brand img");
      await brand.evaluate(image => image.decode());
      const asset = await brand.evaluate(image => ({ path: new URL(image.src).pathname, width: image.naturalWidth, height: image.naturalHeight, alt: image.alt }));
      const icon = await page.locator('link[rel="icon"]').getAttribute("href");
      check(asset.path === "/images/branding/cytrea-wordmark-web.png" && asset.width === 360 && asset.height === 144 && asset.alt === "Cytrea" && icon === "/images/branding/cytrea-icon-web.png", "Shared header loads the exact approved wordmark/favicon: " + route, asset);
      receipt.headers.push({ route, ...asset, icon });
    });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 960 });
      for (const route of labelsOnly ? ["/", "/product/"] : ["/", "/vendor-partners/", "/product/"]) {
        if (firstLabelProbeFailed) break;
        await step("Targeted polish accessibility " + route + " " + width, async () => {
        await visit(page, route);
        await settleImages(page);
        await page.addScriptTag({ path: axePath });
        const result = await page.evaluate(async () => {
          const ids = ["aria-prohibited-attr", "color-contrast", "label-content-name-mismatch"];
          const available = ids.every(id => window.axe.getRules().some(rule => rule.ruleId === id));
          const results = await window.axe.run(document, { runOnly: { type: "rule", values: ids }, rules: { "label-content-name-mismatch": { enabled: true } } });
          return { available, violations: results.violations.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })), incomplete: results.incomplete.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) })) };
        });
        check(result.available && !result.violations.length, "Targeted aria, contrast and experimental label-content-name checks: " + route + " " + width, result);
        if (labelsOnly && route === "/" && width === 390 && (!result.available || result.violations.length)) firstLabelProbeFailed = true;
        receipt.accessibility.push({ route, width, ...result });
        const runtime = await page.locator("a.download-choice[data-store]").evaluateAll(anchors => anchors.map(a => {
          const store = window.CYTREA_DOWNLOADS.resolve()[a.dataset.store];
          return { key: a.dataset.store, valid: a.getAttribute("aria-label") === [store.platform, store.label, store.detail].join(" ") + " (opens in a new tab)" };
        }));
        check((route === "/vendor-partners/" ? runtime.length === 0 : runtime.length === 2) && runtime.every(item => item.valid), "Runtime store names preserve platform and visible content: " + route + " " + width, runtime);
        if (route === "/") {
          await screenshot(page, "home-" + width);
          if (width === 390) {
            await page.locator(".m01-menu-toggle").click();
            await page.waitForFunction(() => document.querySelector(".m01-menu-toggle").getAttribute("aria-expanded") === "true");
            await screenshot(page, "home-390-menu", false);
          }
        }
        });
      }
    }
  } finally { await context.close(); }
  check(!report.pageErrors.length && !report.consoleErrors.length && !report.failedLocalResources.length && !report.blockedRequests.length, "Polish emits no page errors, missing local resources, external requests or submissions", { page: report.pageErrors, console: report.consoleErrors, resources: report.failedLocalResources, blocked: report.blockedRequests });
  receipt.finishedAt = new Date().toISOString();
  receipt.freshAccessibilityStates = receipt.accessibility.length;
  if (labelsOnly) {
    receipt.accessibility = [...new Map(earlier.accessibility.concat(receipt.accessibility).map(row => [row.route + "|" + row.width, row])).values()];
    receipt.reusedVendorAccessibilityStates = 2;
  }
  receipt.checks = report.tests;
  receipt.screenshots = report.screenshots;
  receipt.result = report.tests.some(test => !test.pass) ? "FAIL" : "PASS";
  fs.writeFileSync(path.join(output, "polish-receipt.json"), JSON.stringify(receipt, null, 2) + "\n");
  const updates = new Map(report.tests.map(test => [test.name, test])), names = new Set(previous.tests.map(test => test.name));
  const tests = previous.tests.filter(test => !["Protected legal/support main content unchanged: pricing.html", "Protected pricing main unchanged apart from approved configuration-derived accessible names"].includes(test.name)).map(test => updates.has(test.name) ? { ...updates.get(test.name), receipt: "polish-receipt.json" } : test).concat(report.tests.filter(test => !names.has(test.name)));
  const screenshots = [...new Map(previous.screenshots.concat(report.screenshots).map(row => [row.file, row])).values()];
  Object.assign(report, { ...previous, tests, screenshots, pageErrors: previous.pageErrors.concat(report.pageErrors), consoleErrors: previous.consoleErrors.concat(report.consoleErrors), failedLocalResources: previous.failedLocalResources.concat(report.failedLocalResources), blockedRequests: previous.blockedRequests.concat(report.blockedRequests), retests: [...previous.retests, { file: "polish-receipt.json", result: receipt.result, reusedChecks: receipt.reusedChecks, sharedHeaders: receipt.headers.length, targetedAccessibilityStates: receipt.accessibility.length, protectedPaymentReturn: "Unchanged; not executed" }] });
}

async function main() {
  fs.mkdirSync(output, { recursive: true });
  if (process.argv.includes("--polish") || process.argv.includes("--polish-labels")) return polishChecks();
  if (process.argv.includes("--retest-failed")) return retestFailedStates();
  staticContracts();
  server = createPreviewServer({ root });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--disable-background-networking", "--disable-component-update", "--no-first-run"] });
  report.runtime.browser = browser.version();
  await responsiveAndA11y();
  await fallbacks();
  await localLinkContracts();
  check(!report.pageErrors.length, "No page JavaScript exceptions", report.pageErrors);
  check(!report.failedLocalResources.length, "No failed local page dependencies", report.failedLocalResources);
  check(!report.consoleErrors.length, "No browser console errors", report.consoleErrors);
  check(!report.blockedRequests.some(item => !["GET", "HEAD"].includes(item.method)), "No form or other write requests attempted");
}

main().catch(error => { report.fatal = error.message; check(false, "Harness completed", error.message); }).finally(async () => {
  if (browser) await browser.close();
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  report.finishedAt = new Date().toISOString();
  report.failures = report.tests.filter(test => !test.pass);
  report.result = report.failures.length ? "FAIL" : "PASS";
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, "report.json"), JSON.stringify(report, null, 2) + "\n");
  const summary = { result: report.result, tests: report.tests.length, failures: report.failures.length, pages: report.pages.length, accessibilityStates: report.accessibility.length, screenshots: report.screenshots.length, blockedRequests: report.blockedRequests.length, report: ".verification/m01/report.json" };
  fs.writeFileSync(path.join(output, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify(summary, null, 2));
  if (report.failures.length) process.exitCode = 1;
});

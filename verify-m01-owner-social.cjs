"use strict";
// Social-only follow-up. Reuses the accepted owner UI evidence without changing it.
// Does not click external links, submit forms, execute payment return, or deploy.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { chromium } = require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const { createPreviewServer } = require("./preview-server.js");

const root = __dirname;
const out = path.join(root, ".verification/m01-owner-ui/social");
const artifact = process.env.CYTREA_OWNER_BUILT_ROOT;
const axePath = "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules/axe-core/axe.min.js";
const expected = [
  { key: "facebook", name: "Facebook", url: "https://www.facebook.com/CytreaApp" },
  { key: "instagram", name: "Instagram", url: "https://www.instagram.com/cytreaconnect/" },
  { key: "youtube", name: "YouTube", url: "https://www.youtube.com/@Cytrea" }
];
const placeholderSelector = '[data-social-coming-soon="tiktok"], .m01-social-coming-soon, .m01-social-placeholder';
const priorPaths = ["verify-m01-owner-ui.cjs", ".verification/m01-owner-ui/owner-ui-report.json", ".verification/m01-owner-ui/owner-ui-summary.json"];
const hash = data => crypto.createHash("sha256").update(data).digest("hex");
const priorHashes = Object.fromEntries(priorPaths.map(file => [file, hash(fs.readFileSync(path.join(root, file)))]));
const report = {
  schema: "cytrea.m01.owner-social.qa.v1",
  startedAt: new Date().toISOString(),
  scope: "Owner-requested verified social icons and noninteractive TikTok coming-soon footer placeholder only",
  reusedEvidence: {
    ownerUiChecks: 207,
    unchangedEvidenceHashes: priorHashes,
    supersededConditions: "This report replaces prior hidden-social assertions only; other accepted owner UI and Phase B evidence is reused."
  },
  checks: [], states: [], accessibility: [], screenshots: [], pageErrors: [],
  consoleErrors: [], failedResources: [], blockedRequests: [],
  limitations: ["Scoped automated accessibility evidence is not full WCAG certification.", "External destinations were verified separately by read-only primary metadata checks; this harness never clicks them."]
};
let server, browser, base;
function check(pass, name, details) {
  report.checks.push({ name, pass: !!pass, ...(details === undefined ? {} : { details }) });
  if (!pass) console.log(JSON.stringify({ failure: name, details }));
}
async function step(name, action) {
  try { await action(); } catch (error) { check(false, name, error.message); }
}
function staticChecks() {
  const config = require("./site-config.js");
  const resolved = config.resolveSocial();
  check(JSON.stringify(resolved.map(x => ({ key: x.key, name: x.name, url: x.url }))) === JSON.stringify(expected), "Central configuration resolves exactly the three verified owner destinations", resolved);
  check(config.SOCIAL_LINKS.tiktok === "" && config.SOCIAL_VERIFIED.tiktok === false && config.SOCIAL_COMING_SOON.tiktok === true && !resolved.some(x => x.key === "tiktok"), "TikTok has no URL, verified flag or navigable social entry; coming-soon presentation is explicit");
  const verification = JSON.parse(fs.readFileSync(path.join(root, ".verification/m01-owner-ui/social-destination-verification.json"), "utf8"));
  check(expected.every(item => verification.results.some(x => x.platform === item.key && x.requestedUrl === item.url && x.httpStatus === 200 && x.identitySignal && x.responseSha256)), "Existing direct primary destination verification covers all published accounts");
  report.destinationEvidence = verification;
  const manifest = require("./hosting-public-files.json");
  const htmlFiles = manifest.sourceFiles.filter(x => x.endsWith(".html"));
  const failures = [];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(root, file), "utf8");
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || "";
    const socialLinks = [...footer.matchAll(/<a\b[^>]*class="[^"]*\bsocial-link\b[^>]*"[^>]*>/g)].map(x => x[0]);
    const urls = socialLinks.map(x => x.match(/\bhref="([^"]*)"/)?.[1]);
    const exactLinks = urls.length === 3 && expected.every(x => urls.includes(x.url));
    const attributes = socialLinks.every(x => /target="_blank"/.test(x) && /rel="[^"]*\bnoopener\b[^"]*\bnoreferrer\b/.test(x) && /aria-label="Cytrea on (Facebook|Instagram|YouTube) \(opens in a new tab\)"/.test(x));
    const placeholder = footer.includes("/images/social-icons/tiktok.svg") && /TikTok[\s\S]*coming soon/i.test(footer);
    const noTikTokLink = !/<a\b[^>]*(?:href="[^"]*(?:tiktok|#)[^"]*"[^>]*[\s\S]{0,300}TikTok|class="[^"]*social-link--tiktok)/i.test(footer);
    if (!exactLinks || !attributes || !placeholder || !noTikTokLink) failures.push({ file, exactLinks, attributes, placeholder, noTikTokLink, urls });
  }
  check(htmlFiles.length === 16 && !failures.length, "All sixteen static footer fallbacks contain the three accessible destinations and no TikTok navigation", { count: htmlFiles.length, failures });
  const icons = [...expected.map(x => x.key), "tiktok"].map(key => "images/social-icons/" + key + ".svg");
  check(icons.every(file => manifest.sourceFiles.includes(file) && fs.existsSync(path.join(root, file)) && (!artifact || fs.existsSync(path.join(artifact, file)))), "All four icon assets are local and present in the public artifact");
  report.sourceHashes = Object.fromEntries(["site-config.js", "m01-shell.cjs", "m01.css", "index.html", "payment-return/index.html"].map(file => [file, hash(fs.readFileSync(path.join(root, file)))]));
}
async function newContext(options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 960 }, reducedMotion: "reduce", serviceWorkers: "block", ...options });
  await context.route("**/*", route => {
    const request = route.request(), url = new URL(request.url());
    if (["data:", "blob:"].includes(url.protocol) || url.origin === base && ["GET", "HEAD"].includes(request.method())) return route.continue();
    report.blockedRequests.push({ origin: url.origin, path: url.pathname, method: request.method(), sent: false });
    return route.abort("blockedbyclient");
  });
  context.on("page", page => {
    page.on("pageerror", error => report.pageErrors.push(error.message));
    page.on("console", message => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
    page.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) report.failedResources.push({ url: response.url(), status: response.status() }); });
  });
  return context;
}
async function visit(page) {
  const response = await page.goto(base + "/", { waitUntil: "networkidle", timeout: 20000 });
  if (response.status() !== 200) throw Error("Homepage HTTP " + response.status());
  await page.evaluate(() => document.fonts.ready);
}
async function socialState(page, selector, label, includeTikTok) {
  const mount = page.locator(selector);
  await mount.scrollIntoViewIfNeeded();
  await mount.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode().catch(() => {}))));
  const data = await mount.evaluate((element, placeholderSelector) => {
    const visible = node => !!node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && !node.closest("[hidden]");
    const rect = node => { const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width, height: r.height }; };
    const links = [...element.querySelectorAll("a.social-link")].filter(visible).map(link => ({
      href: link.href, target: link.target, rel: link.rel, name: link.getAttribute("aria-label"),
      rect: rect(link), images: [...link.querySelectorAll("img")].map(image => ({ src: image.getAttribute("src"), loaded: image.complete && image.naturalWidth > 0, hidden: image.getAttribute("aria-hidden"), alt: image.alt }))
    }));
    const placeholder = element.querySelector(placeholderSelector);
    const p = placeholder ? {
      tag: placeholder.tagName, visible: visible(placeholder), text: placeholder.textContent.replace(/\s+/g, " ").trim(), name: placeholder.getAttribute("aria-label"),
      href: placeholder.getAttribute("href"), tabIndex: placeholder.tabIndex, role: placeholder.getAttribute("role"),
      actionable: !!placeholder.closest("a,button") || !!placeholder.querySelector("a,button,input,select,textarea,[tabindex]:not([tabindex='-1']),[href],[onclick]") || placeholder.hasAttribute("onclick"),
      images: [...placeholder.querySelectorAll("img")].map(image => ({ src: image.getAttribute("src"), loaded: image.complete && image.naturalWidth > 0 })), rect: rect(placeholder)
    } : null;
    return { links, placeholder: p, documentOverflow: document.documentElement.scrollWidth > innerWidth + 1, width: innerWidth };
  }, placeholderSelector);
  check(data.links.length === 3 && expected.every(item => data.links.some(link => link.href === item.url && link.target === "_blank" && /\bnoopener\b/.test(link.rel) && /\bnoreferrer\b/.test(link.rel) && link.name === `Cytrea on ${item.name} (opens in a new tab)`)), "Correct accessible new-tab social links " + label, data.links);
  check(data.links.every(link => link.rect.width >= 43.99 && link.rect.height >= 43.99 && link.images.length === 1 && link.images.every(image => image.src.startsWith("/images/social-icons/") && image.loaded && image.hidden === "true" && image.alt === "")), "Local icon loading and44px touch targets " + label, data.links);
  check(!data.documentOverflow, "No horizontal overflow " + label, data.width);
  if (includeTikTok) {
    const p = data.placeholder;
    check(p && p.visible && /TikTok/i.test(p.name) && /coming soon/i.test(p.text) && p.tag !== "A" && p.href === null && p.tabIndex < 0 && p.role !== "button" && p.role !== "link" && !p.actionable && p.images.length === 1 && p.images[0].loaded, "Visible TikTok coming-soon icon is noninteractive " + label, p);
  } else check(!data.placeholder, "No TikTok navigation or placeholder in mobile menu " + label);
  for (const item of expected) {
    const link = mount.getByRole("link", { name: `Cytrea on ${item.name} (opens in a new tab)`, exact: true });
    check(await link.count() === 1, "Browser accessibility name " + item.name + " " + label);
  }
  report.states.push({ label, ...data });
}
async function footerReadability(page, label) {
  const data = await page.locator(".m01-footer").evaluate(footer => {
    const rgb = value => value.match(/[\d.]+/g).map(Number);
    const luminance = color => color.slice(0, 3).map(value => { value /= 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; }).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    const background = element => { for (let node = element; node; node = node.parentElement) { const color = rgb(getComputedStyle(node).backgroundColor); if (color.length === 3 || color[3] === 1) return color; } return [255, 255, 255]; };
    const text = [...footer.querySelectorAll("p,h2,a,small,span")].filter(element => element.getClientRects().length && element.textContent.trim() && !element.children.length && element.getAttribute("aria-hidden") !== "true").map(element => {
      const style = getComputedStyle(element), fg = rgb(style.color), bg = background(element), a = luminance(fg), b = luminance(bg);
      return { text: element.textContent.trim(), font: parseFloat(style.fontSize), contrast: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) };
    });
    const signoff = [...footer.querySelectorAll(".m01-footer-bottom p")].map(element => ({ text: element.textContent.trim(), align: getComputedStyle(element).textAlign }));
    return { text, signoff };
  });
  check(data.text.every(x => x.font >= 13.99 && x.contrast >= 4.49), "Footer supporting text stays14px with AA contrast " + label, data.text);
  check(data.signoff.length === 2 && data.signoff[0].text === "© 2026 Cytrea LLC. All rights reserved." && data.signoff[1].text === "Web Design by Sam" && data.signoff.every(x => x.align === "center"), "Exact centered footer signoff retained " + label, data.signoff);
}
async function axe(page, selector, label) {
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async selector => {
    const result = await window.axe.run(document.querySelector(selector), { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    return { violations: result.violations.map(x => ({ id: x.id, impact: x.impact, targets: x.nodes.map(node => node.target) })), incomplete: result.incomplete.map(x => ({ id: x.id, targets: x.nodes.map(node => node.target) })) };
  }, selector);
  report.accessibility.push({ label, ...result });
  check(!result.violations.length, "Scoped accessibility " + label, result.violations);
}
async function screenshot(locator, name) {
  await locator.screenshot({ path: path.join(out, name + ".png") });
  report.screenshots.push(name + ".png");
}
async function run() {
  fs.mkdirSync(out, { recursive: true });
  staticChecks();
  if (process.argv.includes("--static")) return;
  if (!artifact) throw Error("CYTREA_OWNER_BUILT_ROOT is required for rendered social assurance");
  server = createPreviewServer({ root: artifact, built: true });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  report.runtime = { node: process.version, chrome: browser.version() };
  for (const width of [320, 390, 1440]) {
    const context = await newContext({ viewport: { width, height: 960 } }), page = await context.newPage();
    try {
      await step("Footer " + width, async () => {
        await visit(page);
        await socialState(page, ".m01-footer", "footer " + width, true);
        await footerReadability(page, String(width));
        await screenshot(page.locator(".m01-footer"), "footer-" + width);
        if ([390, 1440].includes(width)) await axe(page, ".m01-footer", "footer " + width);
      });
    } finally { await context.close(); }
  }
  for (const width of [320, 390]) {
    const context = await newContext({ viewport: { width, height: 960 } }), page = await context.newPage();
    try {
      await step("Mobile menu " + width, async () => {
        await visit(page);
        await page.locator(".m01-menu-toggle").click();
        await page.locator("#m01-nav").waitFor({ state: "visible" });
        await socialState(page, ".m01-menu-social", "menu " + width, false);
        await screenshot(page.locator(".m01-header"), "menu-" + width);
        await axe(page, "#m01-nav", "menu " + width);
        await page.keyboard.press("Escape");
        check(await page.locator(".m01-menu-toggle").getAttribute("aria-expanded") === "false", "Menu still closes with Escape " + width);
      });
    } finally { await context.close(); }
  }
  const context = await newContext({ javaScriptEnabled: false }), page = await context.newPage();
  try {
    await step("No-JavaScript footer", async () => {
      await visit(page);
      await socialState(page, ".m01-footer", "no-JavaScript390", true);
      await footerReadability(page, "no-JavaScript390");
    });
  } finally { await context.close(); }
}
run().catch(error => check(false, "Social harness execution", error.message)).finally(async () => {
  await browser?.close();
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  check(priorPaths.every(file => hash(fs.readFileSync(path.join(root, file))) === priorHashes[file]), "Accepted owner UI harness and207-check reports remain byte-for-byte unchanged");
  check(!report.pageErrors.length && !report.consoleErrors.length && !report.failedResources.length, "No local browser errors or broken resources", { pageErrors: report.pageErrors, consoleErrors: report.consoleErrors, failedResources: report.failedResources });
  check(!report.blockedRequests.length, "No external navigation, external requests or form submissions", report.blockedRequests);
  report.finishedAt = new Date().toISOString();
  report.failures = report.checks.filter(x => !x.pass);
  report.result = report.failures.length ? "FAIL" : "PASS";
  const summary = { result: report.result, checks: report.checks.length, failures: report.failures.length, states: report.states.length, axeStates: report.accessibility.length, screenshots: report.screenshots.length };
  fs.writeFileSync(path.join(out, "owner-social-report.json"), JSON.stringify(report, null, 2) + "\n");
  fs.writeFileSync(path.join(out, "owner-social-summary.json"), JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify(summary));
  if (report.failures.length) process.exitCode = 1;
});

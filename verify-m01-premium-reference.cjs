"use strict";
// Reference styling follow-up only. Payment return is visited with JavaScript
// disabled. No handlers, external links, forms, credentials or payments exercised.
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { chromium } = require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const { createPreviewServer } = require("./preview-server.js");
const root = __dirname, baseline = "5f4238c6eb09ccd343b3284656aab5b58978567b";
const out = path.join(root, ".verification/m01-premium/reference");
const artifact = process.env.CYTREA_PREMIUM_BUILT_ROOT;
const axePath = "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules/axe-core/axe.min.js";
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const hash = value => crypto.createHash("sha256").update(value).digest("hex");
const norm = value => value.replace(/\r\n/g, "\n");
const prior = file => execFileSync("git", ["show", baseline + ":" + file], { cwd: root, encoding: "utf8", maxBuffer: 20e6 });
const main = html => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
const scripts = html => html.match(/<script\b[\s\S]*?<\/script>/gi) || [];
const priorReports = [".verification/m01-premium/premium-report.json", ".verification/m01-premium/premium-summary.json"];
const priorHashes = Object.fromEntries(priorReports.map(file => [file, hash(read(file))]));
const expectedLinks = [
  ["/caregivers/", "For caregivers"], ["/providers/", "For providers"], ["/vendor-partners/", "For vendors"], ["/schools/", "For schools"],
  ["/product/", "Product overview"], ["/showcase/", "App screenshots"], ["/walkthrough/", "Step-by-step guide"],
  ["/about/", "About Cytrea"], ["/meet-the-founder/", "Meet the Founder"], ["/resources/", "AFH Resource Center"],
  ["/support/", "Contact & support"], ["/privacy/", "Privacy policy"], ["/terms/", "Terms of service"], ["/delete-account/", "Account deletion"], ["/pricing/", "Access & pricing"]
];
const socials = ["https://www.facebook.com/CytreaApp", "https://www.instagram.com/cytreaconnect/", "https://www.youtube.com/@Cytrea"];
const report = {
  schema: "cytrea.m01.premium.reference.qa.v1", baseline, startedAt: new Date().toISOString(),
  scope: "Role light-card tints, footer link icons/copy/CTA placement and inert payment-return footer compatibility only",
  reusedEvidence: { acceptedPremiumChecks: 223, reportHashes: priorHashes, superseded: "Role surfaces, footer link decoration, Follow copy and Company CTA placement supersede earlier styling assertions only." },
  checks: [], states: [], accessibility: [], screenshots: [], errors: [], failedResources: [], blockedRequests: [],
  limitations: ["Payment-return handlers are never executed; both payment-return contexts have javaScriptEnabled:false.", "Scoped automated accessibility and contrast evidence does not certify complete WCAG conformance."]
};
let browser, server, base;
function check(pass, name, details) { report.checks.push({ name, pass: !!pass, ...(details === undefined ? {} : { details }) }); if (!pass) console.log(JSON.stringify({ failure: name, details })); }
async function step(name, fn) { try { await fn(); } catch (error) { check(false, name, error.message); } }
function staticChecks() {
  const source = norm(read("payment-return/index.html")), accepted = norm(prior("payment-return/index.html"));
  check(main(source) === main(accepted) && JSON.stringify(scripts(source)) === JSON.stringify(scripts(accepted)) && source.match(/<body\b[^>]*>/)?.[0] === accepted.match(/<body\b[^>]*>/)?.[0], "Payment-return body tag, main and all scripts remain exact against5f4238c");
  if (artifact) {
    const built = norm(fs.readFileSync(path.join(artifact, "payment-return/index.html"), "utf8"));
    check(main(built) === main(accepted) && JSON.stringify(scripts(built)) === JSON.stringify(scripts(accepted)), "Built payment-return main and scripts preserve accepted bytes; handlers not executed");
  }
  const config = require("./site-config.js");
  check(JSON.stringify(config.resolveSocial().map(item => item.url)) === JSON.stringify(socials) && config.SOCIAL_LINKS.tiktok === "" && config.SOCIAL_VERIFIED.tiktok === false && config.SOCIAL_COMING_SOON.tiktok === false, "Verified social destinations unchanged and TikTok remains hidden");
  const manifest = require("./hosting-public-files.json"), bad = [];
  for (const file of manifest.sourceFiles.filter(file => file.endsWith(".html"))) {
    const footer = read(file).match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || "";
    const icons = (footer.match(/class="m01-footer-link-icon\b/g) || []).length;
    if (icons !== 16 || !expectedLinks.every(([href]) => footer.includes('href="' + href + '"')) || /TikTok|coming soon|Web Design by Sam|Washington roots/i.test(footer) || !footer.includes("Follow Cytrea for platform updates.")) bad.push({ file, icons });
  }
  check(!bad.length, "Every public footer preserves route compatibility with16 decorative link/CTA icons and approved Follow copy", bad);
  check(read("m01.css").includes(":is(.m01-site, .m01-premium-footer) .m01-card--dark"), "Shared dark card styling explicitly reaches the classless special return page footer");
  report.sourceHashes = Object.fromEntries(["m01.css", "m01-premium.css", "m01-shell.cjs", "index.html", "payment-return/index.html"].map(file => [file, hash(norm(read(file)))]));
}
async function context(options) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 2000 }, reducedMotion: "reduce", serviceWorkers: "block", ...options });
  await ctx.route("**/*", route => {
    const request = route.request(), url = new URL(request.url());
    if (["data:", "blob:"].includes(url.protocol) || url.origin === base && ["GET", "HEAD"].includes(request.method())) return route.continue();
    report.blockedRequests.push({ origin: url.origin, path: url.pathname, method: request.method(), sent: false }); return route.abort("blockedbyclient");
  });
  ctx.on("page", page => {
    page.on("pageerror", error => report.errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") report.errors.push(message.text()); });
    page.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) report.failedResources.push({ url: response.url(), status: response.status() }); });
  });
  return ctx;
}
async function inspect(page, route, width, inert) {
  const response = await page.goto(base + route, { waitUntil: "networkidle", timeout: 20000 });
  if (response.status() !== 200) throw Error("HTTP" + response.status());
  await page.evaluate(() => document.fonts.ready);
  const footer = page.locator(".m01-premium-footer"); await footer.scrollIntoViewIfNeeded();
  await footer.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode().catch(() => {}))));
  const data = await page.evaluate(() => {
    const footer = document.querySelector(".m01-premium-footer"), visible = element => !!element.getClientRects().length && getComputedStyle(element).visibility !== "hidden" && !element.closest("[hidden]");
    const rect = element => { const r = element.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width, height: r.height }; };
    const rgb = value => value.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0];
    const luminance = color => color.slice(0, 3).map(value => { value /= 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; }).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    const background = element => { for (let node = element; node; node = node.parentElement) { const color = rgb(getComputedStyle(node).backgroundColor); if (color.length === 3 || color[3] === 1) return color; } return [255, 255, 255]; };
    const contrast = element => { const fg = rgb(getComputedStyle(element).color), bg = background(element); if (fg.length > 3 && fg[3] < 1) for (let i = 0; i < 3; i++) fg[i] = fg[i] * fg[3] + bg[i] * (1 - fg[3]); const a = luminance(fg), b = luminance(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const icon = svg => ({ hidden: svg.getAttribute("aria-hidden") === "true" || !!svg.closest('[aria-hidden="true"]'), fill: svg.getAttribute("fill"), stroke: svg.getAttribute("stroke"), rect: rect(svg), color: getComputedStyle(svg).color, contrast: contrast(svg), identity: svg.innerHTML });
    const links = [...footer.querySelectorAll(".m01-footer-links a")].map(link => ({ href: link.getAttribute("href"), text: link.textContent.trim(), rect: rect(link), icons: [...link.querySelectorAll(".m01-footer-link-icon svg")].map(icon) }));
    const panels = [...footer.querySelectorAll(".m01-footer-panel")].map(panel => ({ title: panel.querySelector("h2").textContent.trim(), background: getComputedStyle(panel).backgroundColor, radius: parseFloat(getComputedStyle(panel).borderRadius), rect: rect(panel) }));
    const copy = [...footer.querySelectorAll("p,h2,a,small,span"), ...document.querySelectorAll("main .m01-card p,main .m01-card a,main .m01-card small")].filter(visible).filter(element => element.textContent.trim() && !element.children.length && element.getAttribute("aria-hidden") !== "true").map(element => ({ text: element.textContent.trim().slice(0, 100), font: parseFloat(getComputedStyle(element).fontSize), contrast: contrast(element) }));
    const company = footer.querySelector('[aria-labelledby="footer-company-title"]'), follow = footer.querySelector('[aria-labelledby="footer-follow-title"]'), cta = footer.querySelector(".m01-footer-download");
    const cards = [...document.querySelectorAll("main .m01-card--light")].map(card => ({ classes: card.className, background: getComputedStyle(card).backgroundColor, rect: rect(card) }));
    return { width: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth + 1, links, panels, copy, cards, icons: [...footer.querySelectorAll(".m01-footer-link-icon svg")].map(icon), cta: { company: !!company?.contains(cta), follow: !!follow?.contains(cta), href: cta?.getAttribute("href"), text: cta?.textContent.trim(), rect: cta ? rect(cta) : null }, followCopy: [...follow.querySelectorAll("p")].filter(visible).map(element => element.textContent.trim()), retired: /TikTok|coming soon|Web Design by Sam|Washington roots/i.test(footer.textContent), social: [...footer.querySelectorAll("a.social-link")].map(link => ({ href: link.href, name: link.getAttribute("aria-label"), rect: rect(link) })), broken: [...footer.querySelectorAll("img")].filter(visible).filter(image => !image.complete || !image.naturalWidth).map(image => image.src), signoff: [...footer.querySelectorAll(".m01-footer-bottom p")].map(element => ({ text: element.textContent.trim(), align: getComputedStyle(element).textAlign })) };
  });
  const label = route + " " + width + (inert ? " inert" : "");
  check(!data.overflow && !data.broken.length && data.panels.every(panel => panel.rect.left >= -1 && panel.rect.right <= width + 1), "Footer responsive fit and local images " + label, { overflow: data.overflow, broken: data.broken });
  check(data.links.length === 15 && expectedLinks.every(([href, name]) => data.links.some(link => link.href === href && link.text === name && link.rect.height >= 44 && link.rect.width >= 44 && link.icons.length === 1)), "All footer routes retain accessible text and44px icon-link targets " + label, data.links.map(link => ({ href: link.href, text: link.text, rect: link.rect, icons: link.icons.length })));
  check(data.icons.length === 16 && data.icons.every(svg => svg.hidden && svg.fill === "none" && svg.stroke === "currentColor" && svg.rect.width >= 19.9 && svg.rect.width <= 20.1 && svg.contrast >= 3), "Colored outline icons are decorative and contrast-safe " + label, data.icons.filter(svg => !svg.hidden || svg.contrast < 3));
  check(data.cta.company && !data.cta.follow && data.cta.href === "/#download" && /Get Cytrea/.test(data.cta.text) && data.cta.rect.height >= 44 && data.followCopy.includes("Follow Cytrea for platform updates."), "Follow copy and Company download action placement " + label, { cta: data.cta, followCopy: data.followCopy });
  check(data.panels.length === 4 && data.panels.every(panel => panel.background === "rgb(28, 60, 76)" && panel.radius === 20), "Shared dark panel chrome applies identically including special return page " + label, data.panels);
  check(data.copy.length > 0 && data.copy.every(item => item.font >= 13.99 && item.contrast >= 4.49), "Supporting copy remains14px with AA contrast " + label, data.copy.filter(item => item.font < 13.99 || item.contrast < 4.49));
  const tints = data.cards.filter(card => /m01-card-tone--(?:caregiver|resource|provider|school)\b/.test(card.classes));
  check(tints.every(card => card.background === (/m01-card-tone--(?:provider|school)\b/.test(card.classes) ? "rgb(251, 248, 242)" : "rgb(241, 247, 247)")), "Role light-card surfaces use approved pale teal and warm ivory " + label, tints);
  check(!data.retired && data.social.length === 3 && socials.every(url => data.social.some(link => link.href === url && link.name && link.rect.width >= 44 && link.rect.height >= 44)) && data.signoff.length === 1 && data.signoff[0].text === "© 2026 Cytrea LLC. All rights reserved." && data.signoff[0].align === "center", "Social visibility and sole centered copyright retained " + label);
  report.states.push({ route, width, javaScriptEnabled: !inert, ...data });
  if (route === "/" && [390, 1440].includes(width)) {
    // Fresh context and a tall viewport capture the footer without injected styles.
    await footer.screenshot({ path: path.join(out, "footer-" + width + ".png") }); report.screenshots.push("footer-" + width + ".png");
  }
  if (route === "/" && width === 390) {
    await page.addScriptTag({ path: axePath });
    for (const [selector, name] of [[".m01-premium-footer", "footer link icons"], ["main", "role light-card surfaces"]]) {
      const result = await page.evaluate(async selector => { const result = await window.axe.run(document.querySelector(selector), { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }); return { violations: result.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) })), incomplete: result.incomplete.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) })) }; }, selector);
      report.accessibility.push({ name, ...result }); check(!result.violations.length, "Scoped accessibility " + name, result.violations);
    }
  }
}
(async () => {
  fs.mkdirSync(out, { recursive: true }); staticChecks(); if (process.argv.includes("--static")) return;
  if (!artifact) throw Error("CYTREA_PREMIUM_BUILT_ROOT required");
  server = createPreviewServer({ root: artifact, built: true }); await new Promise(resolve => server.listen(0, "127.0.0.1", resolve)); base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true }); report.runtime = { node: process.version, chrome: browser.version() };
  const states = [["/", 320], ["/", 390], ["/", 768], ["/", 1440], ["/caregivers/", 390], ["/schools/", 390], ["/payment-return/", 390, true], ["/payment-return/", 1440, true]];
  for (const [route, width, inert = false] of states) {
    const ctx = await context({ viewport: { width, height: 2000 }, javaScriptEnabled: !inert }), page = await ctx.newPage();
    try { await step("Reference render " + route + " " + width, () => inspect(page, route, width, inert)); } finally { await ctx.close(); }
  }
})().catch(error => check(false, "Reference harness execution", error.message)).finally(async () => {
  await browser?.close(); if (server?.listening) await new Promise(resolve => server.close(resolve));
  check(priorReports.every(file => hash(read(file)) === priorHashes[file]), "Accepted223-check reports remain byte-for-byte untouched");
  check(!report.errors.length && !report.failedResources.length, "No browser errors or broken local resources", { errors: report.errors, failedResources: report.failedResources });
  check(!report.blockedRequests.length, "No external requests, handler navigation or backend writes", report.blockedRequests);
  report.finishedAt = new Date().toISOString(); report.failures = report.checks.filter(item => !item.pass); report.result = report.failures.length ? "FAIL" : "PASS";
  const summary = { result: report.result, checks: report.checks.length, failures: report.failures.length, states: report.states.length, inertPaymentReturnStates: report.states.filter(state => !state.javaScriptEnabled).length, axeStates: report.accessibility.length, screenshots: report.screenshots.length };
  fs.writeFileSync(path.join(out, "premium-reference-report.json"), JSON.stringify(report, null, 2) + "\n"); fs.writeFileSync(path.join(out, "premium-reference-summary.json"), JSON.stringify(summary, null, 2) + "\n"); console.log(JSON.stringify(summary)); if (report.failures.length) process.exitCode = 1;
});

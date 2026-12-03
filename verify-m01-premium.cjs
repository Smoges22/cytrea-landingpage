"use strict";
// Premium UI Standard v1.0 delta only. No Phase 0, submissions, external clicks,
// payment-return execution, production credentials, mobile builds or deployment.
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { chromium } = require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const { createPreviewServer } = require("./preview-server.js");
const { elementByClass } = require("./m01-source.cjs");
const root = __dirname, baseline = "5f4238c6eb09ccd343b3284656aab5b58978567b";
const out = path.join(root, ".verification/m01-premium");
const artifact = process.env.CYTREA_PREMIUM_BUILT_ROOT || "";
const axePath = "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules/axe-core/axe.min.js";
const routes = ["/", "/caregivers/", "/providers/", "/vendor-partners/", "/schools/", "/resources/", "/about/", "/product/", "/meet-the-founder/"];
const expectedSocial = ["https://www.facebook.com/CytreaApp", "https://www.instagram.com/cytreaconnect/", "https://www.youtube.com/@Cytrea"];
const evidencePaths = [".verification/m01-owner-ui/owner-ui-report.json", ".verification/m01-owner-ui/social/owner-social-report.json", ".verification/m01-owner-ui/pages-report.json"];
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const sha = value => crypto.createHash("sha256").update(value).digest("hex");
const norm = value => value.replace(/\r\n/g, "\n");
const git = args => execFileSync("git", args, { cwd: root, maxBuffer: 40e6 });
const prior = file => git(["show", baseline + ":" + file]).toString("utf8");
const main = html => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
const header = html => html.match(/<header\b[\s\S]*?<\/header>/i)?.[0];
const scripts = html => html.match(/<script\b[\s\S]*?<\/script>/gi) || [];
const forms = html => html.match(/<form\b[\s\S]*?<\/form>/gi) || [];
const text = html => (html || "").replace(/<svg\b[\s\S]*?<\/svg>/gi, "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_, h, d) => String.fromCodePoint(parseInt(h || d, h ? 16 : 10))).replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").trim();
const evidenceHashes = Object.fromEntries(evidencePaths.map(file => [file, sha(read(file))]));
let report = {
  schema: "cytrea.m01.premium.qa.v1", baseline, startedAt: new Date().toISOString(),
  scope: "New card variants, four-panel footer and approved founder route only; accepted207/64/135 evidence reused",
  reusedEvidence: { counts: [207, 64, 135], hashes: evidenceHashes, superseded: "Prior footer/credit/TikTok visibility assertions are replaced by this owner-approved standard." },
  checks: [], renders: [], navigation: [], accessibility: [], screenshots: [], pageErrors: [], consoleErrors: [], failedResources: [], blockedRequests: [],
  limitations: ["Automated and scoped keyboard/contrast evidence does not certify complete WCAG conformance.", "No real-device VoiceOver/TalkBack validation or production/mobile/store modification is claimed.", "Equivalent synthetic performance is measured separately; no field CWV claim."]
};
function check(pass, name, details) {
  const result = { name, pass: !!pass, ...(details === undefined ? {} : { details }) };
  const at = report.checks.findIndex(x => x.name === name);
  if (at < 0) report.checks.push(result); else report.checks[at] = result;
  if (!pass) console.log(JSON.stringify({ failure: name, details }));
}
async function step(name, fn) { try { await fn(); } catch (error) { check(false, name, error.message); } }
function allFiles(directory, prefix = "") { return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? allFiles(path.join(directory, entry.name), prefix + entry.name + "/") : [prefix + entry.name]); }
function staticContracts() {
  const manifest = require("./hosting-public-files.json"), htmlFiles = manifest.sourceFiles.filter(file => file.endsWith(".html"));
  report.artifact = artifact;
  const protectedFiles = ["m01.js", "cytrea.js", "experiences.js", "download-config.js", "form-config.js", "forms.js", "vendor-intake.js", "apps-script/early-access/Code.gs", "apps-script/vendor-intake/Code.gs", "CNAME"];
  const changed = protectedFiles.filter(file => git(["rev-parse", baseline + ":" + file]).toString().trim() !== git(["hash-object", "--path=" + file, file]).toString().trim());
  check(!changed.length, "Accepted navigation/scripts, forms/endpoints, store configuration and domain unchanged", changed);
  const headerFunction = source => source.slice(source.indexOf("function header("), source.indexOf("function socialMarkup("));
  check(norm(headerFunction(read("m01-shell.cjs"))) === norm(headerFunction(prior("m01-shell.cjs"))), "Shared header function remains exact against5f4238c");
  const priorFiles = htmlFiles.filter(file => file !== "meet-the-founder.html");
  check(priorFiles.every(file => norm(header(read(file)) || "") === norm(header(prior(file)) || "")), "Existing generated header markup remains exact on every accepted route");
  check(["privacy.html", "terms.html", "support.html", "delete-account.html", "pricing.html"].every(file => norm(main(read(file))) === norm(main(prior(file)))), "Legal, support, deletion and pricing main bodies remain exact");
  check(["resources.html", "vendor-partners.html"].every(file => JSON.stringify(forms(norm(read(file)))) === JSON.stringify(forms(norm(prior(file))))), "Resource and vendor form field/transport markup unchanged");
  const payment = norm(read("payment-return/index.html")), acceptedPayment = norm(prior("payment-return/index.html"));
  check(main(payment) === main(acceptedPayment) && JSON.stringify(scripts(payment)) === JSON.stringify(scripts(acceptedPayment)), "Payment-return main and all handler scripts remain exact; not executed");
  const textChanges = priorFiles.filter(file => text(main(read(file))).replace(/Meet the founder/g, "Read our story") !== text(main(prior(file))));
  check(!textChanges.length, "Existing visible main copy unchanged except approved homepage founder link", textChanges);
  const assets = git(["ls-tree", "-r", baseline, "images", "fonts"]).toString("utf8").split("\n").map(row => row.match(/^\d+ blob ([0-9a-f]+)\t(.+)$/)).filter(Boolean);
  const changedAssets = assets.filter(row => !fs.existsSync(path.join(root, row[2])) || git(["hash-object", "--path=" + row[2], row[2]]).toString().trim() !== row[1]).map(row => row[2]);
  check(!changedAssets.length, "All accepted genuine screenshots, brand artwork, social icons and fonts retain accepted bytes", { count: assets.length, changed: changedAssets });
  const excluded = require("./m01-public-screens.cjs").excludedPaths;
  const publicLeaks = htmlFiles.flatMap(file => excluded.filter(asset => read(file).includes(asset)).map(asset => ({ file, asset })));
  check(excluded.length === 14 && !publicLeaks.length && excluded.every(file => !manifest.sourceFiles.includes(file) && (!artifact || !fs.existsSync(path.join(artifact, file)))), "All14 denied portrait paths remain absent from public HTML and artifact", publicLeaks);
  const footerFailures = [];
  for (const file of htmlFiles) {
    const footer = read(file).match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || "";
    const panels = [...footer.matchAll(/<section\b[^>]*class="[^"]*\bm01-footer-panel\b/g)].length;
    const signoff = footer.match(/<div class="m01-footer-bottom">([\s\S]*?)<\/div>/)?.[1] || "";
    if (panels !== 4 || text(signoff) !== "© 2026 Cytrea LLC. All rights reserved." || /Web Design by Sam|Washington roots|TikTok|coming soon/i.test(footer) || !footer.includes('href="/meet-the-founder/"') || !footer.includes("One Platform. More Opportunities.") || !expectedSocial.every(url => footer.includes('href="' + url + '"'))) footerFailures.push(file);
  }
  check(htmlFiles.length === 17 && !footerFailures.length, "All17 public footers have four panels, sole exact copyright, founder link and verified socials; retired items absent", footerFailures);
  const social = require("./site-config.js");
  check(JSON.stringify(social.resolveSocial().map(item => item.url)) === JSON.stringify(expectedSocial) && social.SOCIAL_LINKS.tiktok === "" && social.SOCIAL_VERIFIED.tiktok === false && social.SOCIAL_COMING_SOON.tiktok === false, "Central social URLs remain verified and TikTok is fully hidden");
  const founder = require("./m01-founder.cjs"), story = elementByClass(founder.founderBody, "m01-founder-story"), acceptedAbout = text(main(prior("about.html")));
  const excerpts = [...story.matchAll(/<(p|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(row => text(row[2]));
  check(founder.founderProvenance.acceptedSourceCommit === baseline && excerpts.length === 10 && excerpts.every(excerpt => acceptedAbout.includes(excerpt)), "Founder provenance and all10 narrative/quote excerpts match approved public About text verbatim", { provenance: founder.founderProvenance, excerpts });
  check(!/<img\b|my wife|dedicat|in memory|\b(?:bachelor|master(?:’s|'s)? degree|doctorate|PhD|CEO|CTO|RN)\b/i.test(founder.founderBody), "Founder page adds no portrait, private dedication, academic qualification or unconfirmed leadership claim");
  const founderPage = read("meet-the-founder.html"), newCanonical = "https://cytrea.com/meet-the-founder/";
  check(manifest.routes.includes("meet-the-founder") && manifest.sourceFiles.includes("meet-the-founder.html") && /permalink: \/meet-the-founder\//.test(founderPage) && /redirect_from: \/meet-the-founder\.html/.test(founderPage) && founderPage.includes('<link rel="canonical" href="' + newCanonical + '"') && founderPage.includes('<meta property="og:url" content="' + newCanonical + '"') && (founderPage.match(/<h1\b/g) || []).length === 1 && read("sitemap.xml").includes("<loc>" + newCanonical + "</loc>"), "Founder route has canonical, alias, OG, sitemap, allowlist and one page heading");
  check(elementByClass(read("index.html"), "founder-band").includes('href="/meet-the-founder/"') && text(main(read("about.html"))) === text(main(prior("about.html"))), "Homepage founder story links dedicated route and corporate About copy is preserved");
  const css = read("m01.css"), componentCss = read("m01-premium.css");
  check(typeof require("./m01-premium.cjs").premiumCards === "function" && ["m01-card--light", "m01-card--dark", "m01-card--cta", "m01-section-accent"].every(name => css.includes(name)) && css.includes(componentCss.trim()) && !manifest.sourceFiles.includes("m01-premium.css") && htmlFiles.every(file => !/href="[^\"]*m01-premium\.css/.test(read(file))), "Reusable three-variant component CSS is bundled into accepted stylesheet without another public request");
  const stylesheet = html => [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(row => row[0].match(/href="([^\"]+)"/)?.[1]);
  check(priorFiles.every(file => JSON.stringify(stylesheet(read(file))) === JSON.stringify(stylesheet(prior(file)))), "Accepted routes retain their stylesheet request list");
  check(htmlFiles.every(file => !/\$\s*\d|buy\.stripe\.com|checkout\.stripe\.com|\bJobPosting\b/i.test(read(file))), "No commercial prices, purchase endpoints or live-vacancy schema introduced");
  if (artifact) {
    const actual = allFiles(artifact), expected = manifest.sourceFiles.flatMap(file => manifest.routes.includes(file.replace(/\.html$/, "")) ? [file, file.replace(/\.html$/, "/index.html")] : [file]);
    check(actual.length === expected.length && actual.every(file => expected.includes(file)), "Built artifact contains only declared public outputs", { actual: actual.length, expected: expected.length, unexpected: actual.filter(file => !expected.includes(file)), missing: expected.filter(file => !actual.includes(file)) });
  }
  report.sourceHashes = Object.fromEntries(["m01.css", "m01-premium.cjs", "m01-premium.css", "m01-founder.cjs", "m01-shell.cjs", "build-m01.cjs", "index.html", "meet-the-founder.html"].map(file => [file, sha(norm(read(file)))]));
}
let server, browser, base;
async function context(options = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 1200 }, reducedMotion: "reduce", serviceWorkers: "block", ...options });
  await ctx.route("**/*", route => {
    const request = route.request(), url = new URL(request.url());
    if (["data:", "blob:"].includes(url.protocol) || url.origin === base && ["GET", "HEAD"].includes(request.method())) return route.continue();
    report.blockedRequests.push({ origin: url.origin, path: url.pathname, method: request.method(), sent: false });
    return route.abort("blockedbyclient");
  });
  ctx.on("page", page => {
    page.on("pageerror", error => report.pageErrors.push(error.message));
    page.on("console", message => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
    page.on("response", response => { if (response.url().startsWith(base) && response.status() >= 400) report.failedResources.push({ url: response.url(), status: response.status() }); });
  });
  return ctx;
}
async function visit(page, route) { const response = await page.goto(base + route, { waitUntil: "networkidle", timeout: 20000 }); if (response.status() !== 200) throw Error("HTTP" + response.status() + " " + route); await page.evaluate(() => document.fonts.ready); }
async function settle(page) {
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 900) { scrollTo({ top: y, behavior: "instant" }); await new Promise(resolve => setTimeout(resolve, 20)); } await Promise.all([...document.images].filter(image => image.getClientRects().length).map(image => image.decode().catch(() => {}))); scrollTo({ top: 0, behavior: "instant" }); });
}
async function screenshot(page, name, selector) { const target = selector ? page.locator(selector) : page; await target.screenshot({ path: path.join(out, name + ".png"), ...(selector ? { style: ".m01-header, .skip-link { visibility: hidden !important; }" } : { fullPage: true }) }); report.screenshots.push(name + ".png"); }
async function axe(page, selector, label) {
  if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async selector => { const result = await window.axe.run(document.querySelector(selector), { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }); return { violations: result.violations.map(item => ({ id: item.id, impact: item.impact, targets: item.nodes.map(node => node.target) })), incomplete: result.incomplete.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) })) }; }, selector);
  report.accessibility.push({ label, ...result }); check(!result.violations.length, "Scoped accessibility " + label, result.violations);
}
async function render(page, route, width) {
  await visit(page, route); await settle(page);
  const data = await page.evaluate(() => {
    const visible = element => !!element.getClientRects().length && getComputedStyle(element).visibility !== "hidden" && !element.closest("[hidden]");
    const rect = element => { const r = element.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width, height: r.height }; };
    const rgb = value => value.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0];
    const luminance = values => values.slice(0, 3).map(value => { value /= 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; }).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    const background = element => { for (let current = element; current; current = current.parentElement) { const color = rgb(getComputedStyle(current).backgroundColor); if (color.length === 3 || color[3] === 1) return color; } return [255, 255, 255]; };
    const contrast = element => { const fg = rgb(getComputedStyle(element).color), bg = background(element); if (fg.length > 3 && fg[3] < 1) for (let i = 0; i < 3; i++) fg[i] = fg[i] * fg[3] + bg[i] * (1 - fg[3]); const a = luminance(fg), b = luminance(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const head = document.querySelector(".m01-header"), brand = head.querySelector(".m01-brand"), nav = head.querySelector("#m01-nav"), actions = head.querySelector(".m01-header-actions"), footer = document.querySelector(".m01-footer");
    const cards = [...document.querySelectorAll(".m01-card")].filter(visible).map(element => { const style = getComputedStyle(element); return { classes: element.className, rect: rect(element), radius: parseFloat(style.borderRadius), border: style.borderTopWidth, background: style.backgroundColor, clipped: ["hidden", "clip"].includes(style.overflowY) && element.scrollHeight > element.clientHeight + 2 }; });
    const copy = [...document.querySelectorAll(".m01-card p,.m01-card a,.m01-card li,.m01-card small,.m01-footer-bottom p,.m01-founder-story p,.m01-founder-story figcaption")].filter(visible).filter(element => element.textContent.trim() && element.getAttribute("aria-hidden") !== "true").map(element => ({ text: element.textContent.trim().slice(0, 100), font: parseFloat(getComputedStyle(element).fontSize), contrast: contrast(element) }));
    const icons = [...document.querySelectorAll(".m01-card-icon svg,.m01-footer-heading-icon svg")].filter(visible).map(svg => ({ hidden: svg.getAttribute("aria-hidden") === "true" || !!svg.closest('[aria-hidden="true"]'), fill: svg.getAttribute("fill"), stroke: svg.getAttribute("stroke"), rect: rect(svg), identity: svg.innerHTML }));
    const accents = [...document.querySelectorAll(".m01-section-accent,.m01-footer-panel-title")].filter(visible).map(element => { const style = getComputedStyle(element, "::after"); return { text: element.textContent.trim().slice(0, 80), content: style.content, width: parseFloat(style.width), height: parseFloat(style.height), background: style.backgroundColor }; });
    const footLogo = footer.querySelector(".m01-footer-logo-plate"), signoff = [...footer.querySelectorAll(".m01-footer-bottom p")].map(element => ({ text: element.textContent.trim(), align: getComputedStyle(element).textAlign, font: parseFloat(getComputedStyle(element).fontSize) }));
    return { route: location.pathname, width: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth + 1, broken: [...document.images].filter(visible).filter(image => !image.complete || !image.naturalWidth).map(image => image.currentSrc), headerFit: innerWidth <= 850 ? rect(brand).right <= rect(actions).left : rect(brand).right <= rect(nav).left && rect(nav).right <= rect(actions).left, cards, copy, icons, accents, footer: { background: getComputedStyle(footer).backgroundColor, panelTitles: [...footer.querySelectorAll(".m01-footer-panel-title")].map(element => element.textContent.trim()), logo: footLogo?.querySelector("img")?.getAttribute("src"), logoBackingLight: footLogo ? luminance(background(footLogo)) > .8 : false, signoff, social: [...footer.querySelectorAll(".social-link")].filter(visible).map(link => ({ href: link.href, name: link.getAttribute("aria-label"), target: link.target, rel: link.rel, rect: rect(link) })), retired: /Web Design by Sam|Washington roots|TikTok|coming soon/i.test(footer.textContent) } };
  });
  const label = route + " " + width;
  check(!data.overflow && !data.broken.length && data.headerFit && data.cards.every(card => card.rect.left >= -1 && card.rect.right <= width + 1 && !card.clipped), "Responsive card/header/image fit " + label, { overflow: data.overflow, broken: data.broken, headerFit: data.headerFit, badCards: data.cards.filter(card => card.rect.left < -1 || card.rect.right > width + 1 || card.clipped) });
  check(data.cards.length >= 4 && data.cards.every(card => card.radius >= 15.9 && card.radius <= 20.1) && !data.copy.some(item => item.font < 13.99 || item.contrast < 4.49), "Shared card chrome/readability " + label, { cards: data.cards.length, badRadii: data.cards.filter(card => card.radius < 15.9 || card.radius > 20.1), copyFailures: data.copy.filter(item => item.font < 13.99 || item.contrast < 4.49) });
  check(JSON.stringify(data.footer.panelTitles) === JSON.stringify(["Follow Cytrea", "Platform", "Company", "Support"]) && data.footer.logoBackingLight && data.footer.logo === "/images/branding/cytrea-wordmark-web.png" && !data.footer.retired && data.footer.signoff.length === 1 && data.footer.signoff[0].text === "© 2026 Cytrea LLC. All rights reserved." && data.footer.signoff[0].align === "center" && data.footer.signoff[0].font >= 14, "Premium footer standard " + label, data.footer);
  check(data.icons.length >= 4 && data.icons.every(icon => icon.hidden && icon.fill === "none" && icon.stroke === "currentColor" && icon.rect.width >= 19.9 && icon.rect.width <= 24.1) && data.accents.filter(accent => accent.content !== "none").every(accent => accent.width >= 24 && accent.width <= 64 && accent.height >= 1.9 && accent.height <= 3.1), "Meaningful outline icons and restrained heading accents " + label, { badIcons: data.icons.filter(icon => !icon.hidden || icon.fill !== "none" || icon.stroke !== "currentColor"), accents: data.accents });
  check(data.footer.social.length === 3 && expectedSocial.every(url => data.footer.social.some(link => link.href === url && link.target === "_blank" && /noopener/.test(link.rel) && /noreferrer/.test(link.rel) && link.rect.width >= 44 && link.rect.height >= 44)), "Verified accessible social links only " + label);
  const old = report.renders.findIndex(item => item.route === route && item.width === width); if (old < 0) report.renders.push(data); else report.renders[old] = data;
  if ([390, 1440].includes(width) && ["/", "/meet-the-founder/"].includes(route)) {
    await screenshot(page, (route === "/" ? "home" : "founder") + "-" + width);
    if (route === "/") { await screenshot(page, "footer-" + width, ".m01-footer"); await axe(page, ".m01-footer", "footer " + width); }
    else await axe(page, "main", "founder " + width);
  }
}
async function destination(page, label) {
  await page.waitForFunction(() => { const target = document.getElementById("download"), header = document.querySelector(".m01-header"); return location.hash === "#download" && target && (document.activeElement === target || target.contains(document.activeElement)) && target.getBoundingClientRect().top >= header.getBoundingClientRect().bottom - 3 && target.getBoundingClientRect().top < innerHeight * .7; }, null, { timeout: 6000 });
  const state = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, focus: document.activeElement.id, top: document.getElementById("download").getBoundingClientRect().top }));
  check(state.path === "/" && state.hash === "#download", "Get Cytrea navigation/focus " + label, state); report.navigation.push({ label, ...state });
}
async function interactions() {
  for (const width of [390, 1440]) {
    const ctx = await context({ viewport: { width, height: 1200 } }), page = await ctx.newPage();
    try {
      await visit(page, "/#download");
      for (let index = 1; index <= 2; index++) { await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); const link = page.locator(".m01-get-app"); if (index === 2) { await link.focus(); await page.keyboard.press("Enter"); } else await link.click(); await destination(page, "repeated header" + index + " " + width); }
      await visit(page, "/meet-the-founder/"); await page.locator(".m01-get-app").click(); await page.waitForURL(url => url.pathname === "/" && url.hash === "#download"); await destination(page, "founder cross-route " + width);
    } finally { await ctx.close(); }
  }
  const ctx = await context(), page = await ctx.newPage();
  try {
    await visit(page, "/"); await settle(page);
    const toggle = page.locator(".m01-menu-toggle"); await toggle.focus(); await page.keyboard.press("Enter"); await page.locator("#m01-nav").waitFor({ state: "visible" });
    await page.screenshot({ path: path.join(out, "menu-390.png"), fullPage: false }); report.screenshots.push("menu-390.png"); await axe(page, "#m01-nav", "mobile menu390");
    await page.keyboard.press("Escape"); check(await toggle.getAttribute("aria-expanded") === "false" && await toggle.evaluate(element => document.activeElement === element), "Mobile menu Escape returns focus"); report.navigation.push({ label: "menu Escape" });
    await toggle.click(); await page.locator('#m01-nav a[href="/caregivers/"]').click(); await page.waitForURL(url => url.pathname === "/caregivers/"); check(await page.locator(".m01-menu-toggle").getAttribute("aria-expanded") === "false", "Mobile role navigation closes menu"); report.navigation.push({ label: "menu role navigation" });
    await visit(page, "/"); const faq = page.locator("main details summary").first(); await faq.focus(); await page.keyboard.press("Enter"); check(await faq.evaluate(element => element.parentElement.open), "FAQ remains keyboard-operable after card styling"); await axe(page, "main", "homepage cards and open FAQ390"); await page.keyboard.press("Enter");
    const focusLink = page.locator("main .m01-card a").first(); await focusLink.focus(); const focus = await focusLink.evaluate(element => { const style = getComputedStyle(element); return { visible: element.matches(":focus-visible"), outline: style.outlineStyle, width: parseFloat(style.outlineWidth), shadow: style.boxShadow }; }); check(focus.visible && (focus.outline !== "none" && focus.width >= 2 || focus.shadow !== "none"), "New card link retains visible keyboard focus", focus);
    const founderLink = page.locator('.m01-footer a[href="/meet-the-founder/"]'); await founderLink.focus(); await page.keyboard.press("Enter"); await page.waitForURL(url => url.pathname === "/meet-the-founder/"); check(await page.locator("h1").innerText().then(value => /Meet the Founder/.test(value)), "New footer founder destination works");
    await visit(page, "/"); const opener = page.locator("main .screen-frame a[href]").first(); await opener.focus(); await page.keyboard.press("Enter"); const dialog = page.locator("#screenshot-lightbox"); await dialog.waitFor({ state: "visible" }); await page.waitForFunction(() => document.querySelector(".lightbox-canvas")?.getAttribute("aria-busy") === "false"); check(await dialog.locator("img").evaluate(image => image.naturalWidth > 0) && await dialog.locator(".lightbox-close").evaluate(element => element === document.activeElement), "Screenshot enlargement still loads and receives focus"); await page.keyboard.press("Escape"); await dialog.waitFor({ state: "hidden" }); check(await opener.evaluate(element => element === document.activeElement), "Screenshot close restores focus");
  } finally { await ctx.close(); }
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const retest = process.env.CYTREA_PREMIUM_RETEST_ROUTES?.split(",").filter(Boolean);
  if (retest && fs.existsSync(path.join(out, "premium-report.json"))) { const old = JSON.parse(fs.readFileSync(path.join(out, "premium-report.json"), "utf8")); if (!fs.existsSync(path.join(out, "premium-report-initial.json"))) fs.copyFileSync(path.join(out, "premium-report.json"), path.join(out, "premium-report-initial.json")); report = { ...old, retests: [...(old.retests || []), { time: new Date().toISOString(), routes: retest }] }; }
  staticContracts(); if (process.argv.includes("--static")) return;
  if (!artifact) throw Error("CYTREA_PREMIUM_BUILT_ROOT must name the reviewed Jekyll artifact");
  server = createPreviewServer({ root: artifact, built: true }); await new Promise(resolve => server.listen(0, "127.0.0.1", resolve)); base = "http://127.0.0.1:" + server.address().port;
  const alias = await fetch(base + "/meet-the-founder.html", { redirect: "manual" }), aliasHtml = await alias.text(); check(alias.status === 200 && aliasHtml.includes("https://cytrea.com/meet-the-founder/"), "Built founder HTML alias resolves canonical destination without executing its redirect");
  const slash = await fetch(base + "/meet-the-founder?source=qa", { redirect: "manual" }); check(slash.status === 301 && slash.headers.get("location") === "/meet-the-founder/?source=qa", "Founder slash redirect preserves query compatibility");
  browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true }); report.runtime = { node: process.version, chrome: browser.version() };
  const widths = process.env.CYTREA_PREMIUM_RETEST_WIDTHS?.split(",").map(Number) || [320, 390, 768, 1440];
  for (const width of widths) { const ctx = await context({ viewport: { width, height: 1200 } }), page = await ctx.newPage(); try { for (const route of retest || routes) await step("Render " + route + " " + width, () => render(page, route, width)); } finally { await ctx.close(); } console.log(JSON.stringify({ width, failures: report.checks.filter(item => !item.pass).length })); }
  if (!retest) await step("Scoped accepted interaction regression", interactions);
})().catch(error => check(false, "Premium harness execution", error.message)).finally(async () => {
  await browser?.close(); if (server?.listening) await new Promise(resolve => server.close(resolve));
  check(evidencePaths.every(file => sha(read(file)) === evidenceHashes[file]), "Accepted207/64/135 evidence remains untouched");
  check(!report.pageErrors.length && !report.consoleErrors.length && !report.failedResources.length, "No browser errors or broken local resources", { pageErrors: report.pageErrors, consoleErrors: report.consoleErrors, failedResources: report.failedResources });
  check(!report.blockedRequests.length, "No external requests, navigation or backend writes", report.blockedRequests);
  report.finishedAt = new Date().toISOString(); report.screenshots = [...new Set(report.screenshots)]; report.failures = report.checks.filter(item => !item.pass); report.result = report.failures.length ? "FAIL" : "PASS";
  const summary = { result: report.result, checks: report.checks.length, failures: report.failures.length, renders: report.renders.length, axeStates: report.accessibility.length, navigationCases: report.navigation.length, screenshots: report.screenshots.length };
  fs.writeFileSync(path.join(out, "premium-report.json"), JSON.stringify(report, null, 2) + "\n"); fs.writeFileSync(path.join(out, "premium-summary.json"), JSON.stringify(summary, null, 2) + "\n"); console.log(JSON.stringify(summary)); if (report.failures.length) process.exitCode = 1;
});

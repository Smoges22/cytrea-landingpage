"use strict";

// Navigation-only acceptance. It never submits forms or follows external links.
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const {execFileSync} = require("node:child_process");
const {chromium} = require("C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const {createPreviewServer} = require("./preview-server.js");

const root = __dirname;
const baseline = "ab6c404272c3c3e02d94ca55f993f0ed5e57845a";
const navigationBaseline = "edc868c233535ee2352c919be447cdd7ea197599";
const output = path.join(root, ".verification", "premium-navigation");
const axePath = "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules/axe-core/axe.min.js";
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const pages = fs.readdirSync(root).filter(file => file.endsWith(".html"));
const routes = ["/", "/caregivers/", "/providers/", "/vendor-partners/", "/schools/", "/resources/", "/product/", "/about/", "/meet-the-founder/", "/support/", "/privacy/", "/terms/", "/delete-account/", "/pricing/", "/showcase/", "/walkthrough/"];
const checks = [];
const report = {baseline, navigationBaseline, checks, screenshots: [], responsive: [], performance: {}, limitations: ["Local synthetic browser evidence is not physical-device or assistive-technology certification.", "Performance comparison covers changed navigation assets, not production Core Web Vitals."]};
const check = (name, pass, details = {}) => checks.push({name, pass: !!pass, ...details});
const git = args => execFileSync("git", args, {cwd: root, encoding: "utf8", maxBuffer: 20 * 1024 * 1024});
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const normalize = value => value.replace(/\r\n/g, "\n");
const stripHeader = html => html.replace(/<header class="m01-header">[\s\S]*?<\/header>/, "<header-frozen/>");
const headerOf = html => html.match(/<header class="m01-header">[\s\S]*?<\/header>/)?.[0] || "";
const lockupOf = html => html.match(/<a class="m01-footer-brand"[^>]*>[\s\S]*?<\/a>/)?.[0];

function staticChecks() {
  check("Exact accepted baseline resolves", git(["rev-parse", baseline]).trim() === baseline);
  for (const file of pages) {
    const before = git(["show", `${baseline}:${file}`]);
    const after = read(file);
    check(`${file} changes only the shared header`, stripHeader(normalize(after)) === stripHeader(normalize(before)));
    const header = headerOf(after);
    const previousHeader = headerOf(git(["show", `${navigationBaseline}:${file}`]));
    const lockup = lockupOf(header);
    const previous = /<a class="m01-brand m01-brand--plate"[^>]*>[\s\S]*?<\/a>/;
    check(`${file} shares the exact footer lockup; other header markup is unchanged`,
      !!lockup && lockup === lockupOf(after.slice(after.indexOf("<footer "))) &&
      normalize(header.replace(`<div class="m01-nav-brand">${lockup}</div>`, "<brand/>")) === previousHeader.replace(previous, "<brand/>"));
    check(`${file} contains one premium navigation contract`, (after.match(/<header class="m01-header">/g) || []).length === 1 && (header.match(/id="m01-nav"/g) || []).length === 1 && (header.match(/id="m01-explore-panel"/g) || []).length === 1 && (header.match(/class="m01-explore-card/g) || []).length === 7);
  }
  for (const file of ["CNAME", "download-config.js", "form-config.js", "forms.js", "vendor-intake.js", "payment-return/index.html"]) {
    check(`Protected file unchanged: ${file}`, git(["hash-object", "--path=" + file, file]).trim() === git(["rev-parse", `${baseline}:${file}`]).trim());
  }
  for (const file of ["m01.js", "preview-server.js", "hosting-public-files.json"]) {
    check(`Preserved navigation runtime or hosting file: ${file}`, git(["hash-object", "--path=" + file, file]).trim() === git(["rev-parse", `${navigationBaseline}:${file}`]).trim());
  }
  const currentCss = fs.readFileSync(path.join(root, "m01.css"));
  const baselineCss = Buffer.from(git(["show", `${navigationBaseline}:m01.css`]));
  const currentJs = fs.readFileSync(path.join(root, "m01.js"));
  const baselineJs = Buffer.from(git(["show", `${navigationBaseline}:m01.js`]));
  report.performance = {
    newDependencies: 0,
    newRuntimeRequests: 0,
    cssBytes: {baseline: baselineCss.length, current: currentCss.length, delta: currentCss.length - baselineCss.length, gzipBaseline: zlib.gzipSync(baselineCss).length, gzipCurrent: zlib.gzipSync(currentCss).length},
    navigationJsBytes: {baseline: baselineJs.length, current: currentJs.length, delta: currentJs.length - baselineJs.length, gzipBaseline: zlib.gzipSync(baselineJs).length, gzipCurrent: zlib.gzipSync(currentJs).length}
  };
}

async function visibleAriaCurrent(page) {
  return page.locator('.m01-header [aria-current="page"]:visible').count();
}

async function inspectViewport(page, width, height) {
  await page.setViewportSize({width, height});
  await page.goto(`${report.base}/`, {waitUntil: "networkidle"});
  await page.evaluate(() => document.fonts.ready);
  const mobile = width < 960;
  const closed = await page.evaluate(() => {
    const header = document.querySelector(".m01-header");
    const toggle = document.querySelector(".m01-menu-toggle");
    const explore = document.querySelector(".m01-explore-toggle");
    const nav = document.getElementById("m01-nav");
    const panel = document.getElementById("m01-explore-panel");
    const footer = document.querySelector(".m01-premium-footer");
    const wordmark = element => getComputedStyle(element.querySelector(".m01-footer-wordmark"));
    const symbolWidth = element => element.querySelector(".m01-footer-symbol").getBoundingClientRect().width;
    const symbolScale = symbolWidth(header) / symbolWidth(footer);
    const typeScale = parseFloat(wordmark(header).fontSize) / parseFloat(wordmark(footer).fontSize);
    const targets = [...header.querySelectorAll("a, button")].filter(item => item.getClientRects().length).map(item => ({label: item.getAttribute("aria-label") || item.textContent.trim(), width: item.getBoundingClientRect().width, height: item.getBoundingClientRect().height}));
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      menuExpanded: toggle.getAttribute("aria-expanded"),
      exploreExpanded: explore.getAttribute("aria-expanded"),
      menuVisible: !!toggle.getClientRects().length,
      navHidden: nav.hidden,
      panelHidden: panel.hidden,
      minTarget: Math.min(...targets.map(item => Math.min(item.width, item.height))),
      undersized: targets.filter(item => item.width < 44 || item.height < 44),
      headerBottom: header.getBoundingClientRect().bottom,
      headingTop: document.querySelector("main h1").getBoundingClientRect().top,
      barColor: getComputedStyle(header.querySelector(".m01-head")).backgroundColor,
      ctaColor: getComputedStyle(header.querySelector(".m01-get-app")).backgroundColor,
      wordmarkColor: getComputedStyle(header.querySelector(".m01-footer-wordmark")).color,
      brandBackground: getComputedStyle(header.querySelector(".m01-footer-brand")).backgroundColor,
      brandScale: {symbol: symbolScale, lettering: typeScale},
      brandProportionsMatch: Math.abs(symbolScale - typeScale) < .001 &&
        wordmark(header).fontFamily === wordmark(footer).fontFamily &&
        wordmark(header).fontWeight === wordmark(footer).fontWeight
    };
  });
  check(`${width}px closed state has no horizontal overflow`, !closed.overflow, closed);
  check(`${width}px visible targets are at least 44px`, !closed.undersized.length, {undersized: closed.undersized});
  check(`${width}px header does not cover the page heading`, closed.headingTop >= closed.headerBottom - 1, {headerBottom: closed.headerBottom, headingTop: closed.headingTop});
  const brand = page.locator(".m01-header").getByRole("link", {name: "Cytrea home", exact: true});
  const symbolLoads = await brand.locator("img").evaluate(img => img.complete && img.naturalWidth > 0);
  check(`${width}px retains the navy bar and gold CTA with an accessible white brand lockup`,
    closed.barColor === "rgb(18, 45, 61)" && closed.ctaColor === "rgb(226, 185, 120)" &&
    closed.wordmarkColor === "rgb(255, 255, 255)" && closed.brandBackground === "rgba(0, 0, 0, 0)" &&
    symbolLoads && await brand.getAttribute("href") === "/");
  check(`${width}px navbar logo retains the footer lockup proportions`, closed.brandProportionsMatch, closed.brandScale);
  if (mobile) {
    check(`${width}px initializes as a closed mobile disclosure`, closed.menuVisible && closed.navHidden && closed.menuExpanded === "false", closed);
    await page.locator(".m01-menu-toggle").focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.querySelector(".m01-nav")?.classList.contains("is-open"));
    const opened = await page.evaluate(() => {
      const nav = document.getElementById("m01-nav");
      const cards = [...nav.querySelectorAll(".m01-explore-card")].filter(item => item.getClientRects().length);
      const company = [...nav.querySelectorAll(".m01-company-link")].filter(item => item.getClientRects().length);
      const social = [...nav.querySelectorAll(".m01-menu-social a")].filter(item => item.getClientRects().length);
      return {
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        expanded: document.querySelector(".m01-menu-toggle").getAttribute("aria-expanded"),
        cards: cards.length,
        company: company.length,
        social: social.map(item => item.href),
        scrollable: nav.scrollHeight > nav.clientHeight,
        overflowY: getComputedStyle(nav).overflowY,
        dividerWidth: getComputedStyle(nav).borderTopWidth,
        tagline: nav.querySelector(".m01-mobile-menu-footer > p")?.textContent.trim(),
        surface: getComputedStyle(nav.querySelector(".m01-explore-surface")).backgroundColor,
        card: getComputedStyle(cards[0]).backgroundColor,
        backdrop: getComputedStyle(nav.querySelector(".m01-explore-surface")).backdropFilter
      };
    });
    check(`${width}px expanded menu exposes complete navigation`, opened.expanded === "true" && opened.cards === 7 && opened.company === 3 && opened.social.length === 3 && opened.tagline === "One Platform. More Opportunities.", opened);
    check(`${width}px mobile disclosure keeps navy surfaces and no blur`, opened.surface === "rgb(18, 45, 61)" && opened.card === "rgb(28, 60, 76)" && opened.backdrop === "none", opened);
    check(`${width}px open mobile disclosure has no divider above the panel`, opened.dividerWidth === "0px");
    check(`${width}px expanded menu has no horizontal overflow`, !opened.overflow, opened);
    check(`${width}px expanded menu has one visible current-page destination`, await visibleAriaCurrent(page) === 1, {count: await visibleAriaCurrent(page)});
    if (width <= 390) check(`${width}px tall menu remains scrollable`, opened.scrollable && ["auto", "scroll"].includes(opened.overflowY), opened);
    await page.keyboard.press("Tab");
    check(`${width}px Tab enters the mobile menu`, await page.evaluate(() => document.activeElement?.matches(".m01-mobile-home")));
    await page.keyboard.press("Shift+Tab");
    check(`${width}px Shift+Tab returns to the mobile toggle`, await page.evaluate(() => document.activeElement?.matches(".m01-menu-toggle")));
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    check(`${width}px Escape closes and restores focus`, await page.locator(".m01-menu-toggle").getAttribute("aria-expanded") === "false" && await page.evaluate(() => document.activeElement?.classList.contains("m01-menu-toggle")));
  } else {
    check(`${width}px initializes as a single-row desktop navigation`, !closed.menuVisible && !closed.navHidden && closed.panelHidden && closed.exploreExpanded === "false", closed);
    const row = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".m01-desktop-nav > *")].filter(item => item.getClientRects().length).map(item => item.getBoundingClientRect());
      return {spread: Math.max(...items.map(item => item.top)) - Math.min(...items.map(item => item.top)), items: items.length};
    });
    check(`${width}px desktop destinations stay on one horizontal row`, row.items === 5 && row.spread < 2, row);
    await page.locator(".m01-explore-toggle").focus();
    await page.keyboard.press("ArrowDown");
    await page.waitForFunction(() => document.querySelector(".m01-explore-panel")?.classList.contains("is-open"));
    const opened = await page.evaluate(() => ({
      expanded: document.querySelector(".m01-explore-toggle").getAttribute("aria-expanded"),
      cards: [...document.querySelectorAll(".m01-explore-grid .m01-explore-card")].filter(item => item.getClientRects().length).length,
      company: [...document.querySelectorAll(".m01-company-link")].filter(item => item.getClientRects().length).length,
      focusedCard: document.activeElement?.matches(".m01-explore-grid .m01-explore-card"),
      overflow: document.documentElement.scrollWidth > innerWidth + 1
    }));
    check(`${width}px Explore disclosure is keyboard operable and complete`, opened.expanded === "true" && opened.cards === 6 && opened.company === 3 && opened.focusedCard && !opened.overflow, opened);
    await page.keyboard.press("Escape");
    check(`${width}px Explore Escape closes and restores focus`, await page.locator(".m01-explore-toggle").getAttribute("aria-expanded") === "false" && await page.evaluate(() => document.activeElement?.classList.contains("m01-explore-toggle")));
  }
  if (!mobile) check(`${width}px has one visible current-page destination`, await visibleAriaCurrent(page) === 1, {count: await visibleAriaCurrent(page)});
  report.responsive.push({width, height, mobile, closed});
}

function exploreContrast() {
  const surface = document.querySelector(".m01-explore-surface");
  const rgba = value => {
    const channels = value.match(/rgba?\(([^)]+)\)/)[1].match(/[\d.]+/g).map(Number);
    return [...channels.slice(0, 3), channels[3] ?? 1];
  };
  const over = (paint, backdrop) => backdrop.map((value, i) => paint[i] * paint[3] + value * (1 - paint[3]));
  const luminance = colors => colors.reduce((total, value, i) => {
    const c = value / 255;
    return total + [.2126, .7152, .0722][i] * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  }, 0);
  function layersBehind(element) {
    const layers = [];
    for (let e = element; e && surface.contains(e); e = e.parentElement) layers.unshift(getComputedStyle(e));
    // Bound the blur with black and white backdrops, including both gradient stops.
    let backgrounds = [[0, 0, 0], [255, 255, 255]];
    for (const layer of layers) {
      backgrounds = backgrounds.map(bg => over(rgba(layer.backgroundColor), bg));
      const stops = [...layer.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(match => rgba(match[0]));
      if (stops.length) {
        const samples = backgrounds.flatMap(bg => stops.map(stop => over(stop, bg)));
        backgrounds = [Math.min, Math.max].map(bound => [0, 1, 2].map(i => bound(...samples.map(bg => bg[i]))));
      }
    }
    return backgrounds;
  }
  const minimum = selector => Math.min(...[...surface.querySelectorAll(selector)]
    .filter(el => el.getClientRects().length).flatMap(el => {
      const color = rgba(getComputedStyle(el).color);
      return layersBehind(el).map(bg => {
        const values = [luminance(over(color, bg)), luminance(bg)];
        return (Math.max(...values) + .05) / (Math.min(...values) + .05);
      });
    }));
  return {
    text: minimum(".m01-explore-intro p, .m01-explore-intro span, .m01-nav-copy strong, .m01-nav-copy small, .m01-company-section > p, .m01-company-link > span:nth-child(2)"),
    icons: minimum(".m01-nav-icon svg, .m01-nav-arrow svg, .m01-company-icon svg, .m01-company-link .m01-internal-chevron svg")
  };
}

async function inspectDesktopGlass(page) {
  await page.setViewportSize({width: 1440, height: 720});
  await page.goto(report.base + "/providers/", {waitUntil: "networkidle"});
  await page.evaluate(() => scrollTo({top: document.documentElement.scrollHeight, behavior: "instant"}));
  await page.locator(".m01-explore-toggle").click();
  await page.waitForFunction(() => document.getElementById("m01-explore-panel").classList.contains("is-open"));
  const visual = await page.evaluate(() => {
    const surface = document.querySelector(".m01-explore-surface");
    const cards = [...surface.querySelectorAll(".m01-explore-grid a")];
    const colors = [...new Set(cards.map(card => getComputedStyle(card.querySelector(".m01-nav-icon")).color))];
    return {
      footerBehindPanel: document.querySelector(".m01-footer").getBoundingClientRect().top < surface.getBoundingClientRect().bottom - 48,
      blur: getComputedStyle(surface).backdropFilter,
      gradient: getComputedStyle(surface).backgroundImage.startsWith("linear-gradient"),
      lightCards: cards.every(card => getComputedStyle(card).backgroundColor === "rgba(255, 255, 255, 0.87)"),
      navyTiles: cards.every(card => getComputedStyle(card.querySelector(".m01-nav-icon")).backgroundColor === "rgb(18, 45, 61)"),
      navyText: cards.every(card => getComputedStyle(card.querySelector("strong")).color === "rgb(18, 45, 61)"),
      colors,
      currentHref: surface.querySelector('.m01-explore-grid [aria-current="page"]')?.getAttribute("href")
    };
  });
  check("Ivory glass, white cards, approved icons and active state render over the dark footer",
    visual.footerBehindPanel && visual.blur === "blur(18px)" && visual.gradient && visual.lightCards &&
    visual.navyTiles && visual.navyText && JSON.stringify(visual.colors) === JSON.stringify(["rgb(154, 216, 213)", "rgb(226, 185, 120)", "rgb(143, 225, 186)"]) &&
    visual.currentHref === "/providers/", visual);
  const samples = [await page.evaluate(exploreContrast)];
  await page.locator(".m01-explore-grid a").first().hover();
  samples.push(await page.evaluate(exploreContrast));
  await page.locator(".m01-company-link").first().hover();
  samples.push(await page.evaluate(exploreContrast));
  const contrast = {
    text: Math.min(...samples.map(sample => sample.text)),
    icons: Math.min(...samples.map(sample => sample.icons))
  };
  report.exploreContrast = contrast;
  check("Glass contrast remains readable across backdrop extremes and hover", contrast.text >= 4.5 && contrast.icons >= 3, contrast);

  await page.mouse.move(2, 2);
  const file = path.join(output, "desktop-explore-1440-dark-backdrop.png");
  await page.screenshot({path: file, animations: "disabled"});
  report.screenshots.push({file: path.relative(root, file).replace(/\\/g, "/"), width: 1440, height: 720, state: "dark-backdrop"});
  await page.locator(".m01-header").getByRole("link", {name: "Cytrea home", exact: true}).click();
  await page.waitForURL(report.base + "/");
  await page.locator(".m01-get-app").click();
  check("Navbar lockup leads home and Get Cytrea focuses the unobscured download destination",
    new URL(page.url()).hash === "#download" && await page.evaluate(() => {
      const target = document.getElementById("download");
      return document.activeElement === target && target.getBoundingClientRect().top >= document.querySelector(".m01-header").getBoundingClientRect().bottom - 1;
    }));
}

async function capture(page, width, height, name, open) {
  await page.setViewportSize({width, height});
  await page.goto(`${report.base}/`, {waitUntil: "networkidle"});
  await page.evaluate(() => document.fonts.ready);
  if (open) {
    const control = width < 960 ? ".m01-menu-toggle" : ".m01-explore-toggle";
    await page.locator(control).click();
    await page.waitForTimeout(50);
  }
  const file = path.join(output, `${name}.png`);
  await page.screenshot({path: file, animations: "disabled"});
  report.screenshots.push({name, file: path.relative(root, file).replace(/\\/g, "/"), width, height, state: open ? "open" : "closed", bytes: fs.statSync(file).size});
}

async function captureMobileLower(page) {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(`${report.base}/`, {waitUntil: "networkidle"});
  await page.locator(".m01-menu-toggle").click();
  await page.locator("#m01-nav").evaluate(nav => { nav.scrollTop = nav.scrollHeight; });
  const file = path.join(output, "mobile-navigation-390-open-lower.png");
  await page.screenshot({path: file, animations: "disabled"});
  report.screenshots.push({name: "mobile-navigation-390-open-lower", file: path.relative(root, file).replace(/\\/g, "/"), width: 390, height: 844, state: "open-scrolled", bytes: fs.statSync(file).size});
}

async function main() {
  fs.mkdirSync(output, {recursive: true});
  staticChecks();
  const server = createPreviewServer({root});
  let browser;
  try {
    await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
    report.base = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({headless: true, executablePath: chrome, args: ["--disable-gpu", "--disable-software-rasterizer", "--no-first-run", "--disable-background-networking"]});
    const context = await browser.newContext({reducedMotion: "reduce"});
    await context.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === report.base || ["data:", "blob:"].includes(url.protocol)) return route.continue();
      return route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    for (const route of routes) {
      const response = await page.goto(report.base + route, {waitUntil: "domcontentloaded"});
      check(`${route} returns 200`, response?.status() === 200, {status: response?.status()});
    }
    for (const [width, height] of [[1440, 900], [1024, 820], [768, 900], [390, 844], [320, 780]]) await inspectViewport(page, width, height);
    await inspectDesktopGlass(page);

    await page.setViewportSize({width: 390, height: 844});
    await page.goto(report.base + "/", {waitUntil: "networkidle"});
    await page.locator(".m01-menu-toggle").click();
    await page.locator(".m01-mobile-home").click();
    check("Same-route activation closes mobile navigation", await page.locator(".m01-menu-toggle").getAttribute("aria-expanded") === "false" && await page.evaluate(() => document.activeElement === document.querySelector("main h1")));
    await page.locator(".m01-menu-toggle").click();
    await page.setViewportSize({width: 1024, height: 820});
    await page.waitForTimeout(50);
    check("Responsive reset closes mobile state and restores desktop navigation", await page.locator(".m01-menu-toggle").isHidden() && await page.locator("#m01-nav").isVisible() && await page.locator("#m01-explore-panel").isHidden());

    if (fs.existsSync(axePath)) {
      await page.setViewportSize({width: 1440, height: 900});
      await page.goto(report.base + "/", {waitUntil: "networkidle"});
      await page.locator(".m01-explore-toggle").click();
      await page.addScriptTag({path: axePath});
      const axe = await page.evaluate(async () => {
        const result = await window.axe.run(document.querySelector(".m01-header"), {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]}});
        return result.violations.map(item => ({id: item.id, impact: item.impact, nodes: item.nodes.map(node => node.target)}));
      });
      check("Expanded desktop navigation has no automated WCAG A/AA violations", !axe.length, {violations: axe});
    }
    check("No browser page or console errors", !errors.length, {errors});

    await capture(page, 1440, 900, "desktop-navigation-1440-closed", false);
    await capture(page, 1440, 900, "desktop-explore-1440-open", true);
    await capture(page, 1024, 820, "responsive-1024-explore-open", true);
    await capture(page, 768, 900, "responsive-768-menu-open", true);
    await capture(page, 390, 844, "mobile-navigation-390-closed", false);
    await capture(page, 390, 844, "mobile-navigation-390-open", true);
    await captureMobileLower(page);
    await capture(page, 320, 780, "responsive-320-menu-open", true);
    await context.close();
  } finally {
    await browser?.close();
    if (server.listening) await new Promise(resolve => server.close(resolve));
  }
  report.summary = {checks: checks.length, passed: checks.filter(item => item.pass).length, failed: checks.filter(item => !item.pass).length};
  report.pass = report.summary.failed === 0;
  fs.writeFileSync(path.join(output, "report.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify({report: path.relative(root, path.join(output, "report.json")).replace(/\\/g, "/"), ...report.summary, pass: report.pass, performance: report.performance}));
  if (!report.pass) process.exitCode = 1;
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

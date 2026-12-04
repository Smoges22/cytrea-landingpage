"use strict";

const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const {createHash} = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {gzipSync} = require("node:zlib");
const {createPreviewServer} = require("./preview-server.js");
const {elementById} = require("./m01-source.cjs");
const chromium = require(process.env.CYTREA_PLAYWRIGHT_RUNTIME ||
  "C:/Users/samue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright").chromium;

const base = "ba1f8338a74472769f159aca67c3744129515d6d";
const evidence = path.join(__dirname, ".verification", "m01-consistency");
const axePath = process.env.CYTREA_AXE_RUNTIME ||
  "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules/axe-core/axe.min.js";
const report = {base, contracts: {}, responsive: [], screenshots: [], axe: [], contrast: [], perf: [], externalRequests: 0};
const git = args => execFileSync("git", args, {cwd: __dirname, maxBuffer: 10 * 1024 * 1024});
const normalize = s => s.replace(/\r\n/g, "\n");
const prior = file => git(["show", base + ":" + file]).toString("utf8");
const read = file => normalize(fs.readFileSync(path.join(__dirname, file), "utf8"));
const hash = data => createHash("sha256").update(data).digest("hex");
const main = html => elementById(html, "content");

function staticContracts() {
  const allowed = ["build-m01.cjs", "m01-consistency.cjs", "m01-premium.cjs", "m01-premium.css", "m01.css", "resources.html", "vendor-partners.html", "verify-m01-consistency.cjs"];
  const changed = git(["diff", "--name-only", base]).toString().trim().split(/\r?\n/);
  assert(changed.every(file => allowed.includes(file)), "Only the two page bodies and their presentation sources may change");
  for (const file of ["resources.html", "vendor-partners.html"]) {
    const before = prior(file), now = read(file);
    assert.equal(now.replace(main(now), ""), before.replace(main(before), ""), file + " shell/metadata");
  }
  const contracts = {
    "vendor-intake-form": ["vendor-partners.html", "60cc036e1232777160baec9e2bbf16152b0f51204fe87d3d136faf2963c888fe"],
    "waitlist-form": ["resources.html", "fa0e804bec70d99e50cb88670fca3b26377d9b48178f21b844943093a9677e76"],
    "vendor-directory-results": ["vendor-partners.html", "abe89f1fb7385f47f0c3bc87bc39a020525e342a9e47bd686cdf6a69e101e72f"]
  };
  for (const [id, [file, digest]] of Object.entries(contracts)) {
    assert.equal(hash(elementById(read(file), id)), digest, id + " approved bytes");
    report.contracts[id] = digest;
  }
  const originalResources = prior("resources.html"), resources = read("resources.html");
  for (const id of ["resource-guidance", "resource-caregivers", "resource-providers", "resource-help", "onboarding-access-note", "waitlist-hidden-frame", "form-message"]) {
    assert.equal(elementById(resources, id), elementById(originalResources, id), id);
  }
  const qa = html => [...elementById(html, "resource-faq").matchAll(/<details>([\s\S]*?)<\/details>/g)].map(([, inner]) => {
    const [, question, answer] = inner.match(/<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*)/);
    return [question.replace(/<svg\b[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").trim(), answer];
  });
  assert.deepEqual(qa(resources), qa(originalResources), "exact FAQ question text and answer markup");
  assert.equal(qa(resources).length, 4);
  const currentCss = read("m01.css"), oldCss = prior("m01.css");
  const navMarker = "/* Owner-approved premium navigation.";
  assert.equal(currentCss.slice(currentCss.indexOf(navMarker)), oldCss.slice(oldCss.indexOf(navMarker)), "navigation CSS exact");
  report.contracts.publishedFiles = require("./hosting-public-files.json").sourceFiles.length;
  report.contracts.unchangedShell = true;
  report.contracts.exactFaqAnswers = 4;
  report.css = {baseGzip: gzipSync(oldCss).length, candidateGzip: gzipSync(currentCss).length};
}

async function listen(server) {
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  return "http://127.0.0.1:" + server.address().port;
}

async function protect(context, origin) {
  await context.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin && ["GET", "HEAD"].includes(request.method())) return route.continue();
    report.externalRequests++;
    return route.abort("blockedbyclient");
  });
}

async function screenshot(page, name, selector) {
  const file = name + ".png";
  if (selector) {
    await page.locator(selector).evaluate(el => {
      const bottom = document.querySelector(".m01-header").getBoundingClientRect().bottom;
      scrollBy({ top: el.getBoundingClientRect().top - bottom - 14, behavior: "instant" });
    });
  }
  await page.screenshot({path: path.join(evidence, file), animations: "disabled"});
  report.screenshots.push(file);
}

async function layout(page, width, label) {
  const data = await page.evaluate(() => {
    const root = document.querySelector(".m01-consistency");
    const visible = el => el.getClientRects().length && getComputedStyle(el).visibility === "visible";
    const targets = [...root.querySelectorAll("a, button, summary, input:not([type=hidden]), select, textarea")]
      .filter(el => visible(el) && !el.closest(".form-honeypot")).map(el => [el.textContent.trim().slice(0, 55) || el.id || el.name, el.getBoundingClientRect().height]);
    const search = root.querySelector("#vendor-directory-search");
    let directorySearch;
    if (search) {
      const style = getComputedStyle(search);
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = [style.fontSize, style.fontFamily].join(" ");
      directorySearch = {
        fullWidth: Math.abs(search.closest("label").offsetWidth - search.closest(".section-heading-row").clientWidth) <= 1,
        placeholderFits: ctx.measureText(search.placeholder).width <= search.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      };
    }
    return {overflow: document.documentElement.scrollWidth > innerWidth + 1,
      undersize: targets.filter(([, height]) => height < 43.9),
      columns: root.querySelector(".vendor-directory") && getComputedStyle(root.querySelector(".vendor-directory")).gridTemplateColumns.split(" ").length,
      formColumns: getComputedStyle(root.querySelector(".m01-service-split")).gridTemplateColumns.split(" ").length, directorySearch};
  });
  assert(!data.overflow, `${label} overflows at ${width}`);
  assert.deepEqual(data.undersize, [], `${label} targets at ${width}`);
  assert.equal(data.formColumns, width >= 960 ? 2 : 1);
  if (label === "vendors") {
    assert.equal(data.columns, width >= 1120 ? 3 : width >= 620 ? 2 : 1);
    assert.deepEqual(data.directorySearch, {fullWidth:true, placeholderFits:true}, `Directory search at ${width}`);
  }
  report.responsive.push({width, label, ...data});
}

async function audit(page, label) {
  if (!fs.existsSync(axePath)) throw new Error("Existing axe runtime is required.");
  await page.addScriptTag({path: axePath});
  const result = await page.evaluate(async () => {
    const r = await axe.run(".m01-consistency", {runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}});
    const checks = rows => rows.map(v=>({id:v.id, nodes:v.nodes.map(n=>({target:n.target,why:n.failureSummary}))}));
    return {violations:checks(r.violations), incomplete:checks(r.incomplete)};
  });
  report.axe.push({label, ...result});
}

async function contrast(page, samples) {
  const results = await page.evaluate(samples => {
    const luminance = color => color.match(/[\d.]+/g).slice(0,3).map(Number).map(value => {
      value /= 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    }).reduce((sum, value, i) => sum + value * [.2126,.7152,.0722][i],0);
    return samples.map(([label, subject, surface, property = "color", minimum = 4.5]) => {
      const fg = getComputedStyle(document.querySelector(subject))[property];
      const bg = getComputedStyle(document.querySelector(surface)).backgroundColor;
      const a = luminance(fg) + .05, b = luminance(bg) + .05;
      return {label, fg, bg, ratio:Math.max(a,b) / Math.min(a,b), minimum};
    });
  }, samples);
  for (const result of results) assert(result.ratio >= result.minimum, JSON.stringify(result));
  report.contrast.push(...results);
}

async function performance(browser, oldOrigin, newOrigin) {
  for (const route of ["/vendor-partners/", "/resources/"]) {
    for (const viewport of [{width:390,height:844},{width:1440,height:900}]) {
      const series = {baseline: [], candidate: []};
      for (let run = 0; run < 3; run++) {
        const paired = [["baseline", oldOrigin], ["candidate", newOrigin]];
        for (const [kind, origin] of run % 2 ? paired.reverse() : paired) {
          const context = await browser.newContext({viewport, serviceWorkers:"block", reducedMotion:"reduce"});
          await protect(context, origin);
          await context.addInitScript(() => {
            window.synthetic = {lcp:0, cls:0};
            new PerformanceObserver(list => {
              for (const e of list.getEntries()) if (!e.hadRecentInput) window.synthetic.cls += e.value;
            }).observe({type:"layout-shift", buffered:true});
            new PerformanceObserver(list => {
              for (const e of list.getEntries()) window.synthetic.lcp = e.startTime;
            }).observe({type:"largest-contentful-paint", buffered:true});
          });
          try {
            const p = await context.newPage();
            await p.goto(origin + route, {waitUntil:"networkidle"});
            series[kind].push(await p.evaluate(() => ({...window.synthetic,
              fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
              requests: performance.getEntriesByType("resource").length,
              bytes: performance.getEntriesByType("resource").reduce((sum, item) => sum + item.decodedBodySize, 0)
            })));
          } finally { await context.close(); }
        }
      }
      report.perf.push({route, viewport:viewport.width, ...series});
    }
  }
}

async function mainCheck() {
  fs.mkdirSync(evidence, {recursive:true});
  const server = createPreviewServer();
  const baselineRoot = process.env.CYTREA_BASELINE_ROOT || path.join(__dirname, "..", "cytrea-website-v2-premium-nav");
  const baselineServer = createPreviewServer({root: baselineRoot});
  const measurePerformance = !process.argv.includes("--no-performance");
  let browser;
  try {
    staticContracts();
    const origin = await listen(server);
    const oldOrigin = measurePerformance && await listen(baselineServer);
    if (measurePerformance) assert.equal(git(["-C", baselineRoot, "rev-parse", "HEAD"]).toString().trim(), base);
    browser = await chromium.launch({headless:true, executablePath:process.env.CYTREA_CHROME_PATH ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe", args:["--disable-gpu","--disable-software-rasterizer"]});
    const context = await browser.newContext({serviceWorkers:"block", reducedMotion:"reduce"});
    await protect(context, origin);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    for (const [width,height] of [[1440,900],[1024,820],[768,900],[390,844],[320,780]]) {
      const capture = width === 1440 || width === 390;
      await page.setViewportSize({width,height});
      assert.equal((await page.goto(origin + "/vendor-partners/", {waitUntil:"networkidle"})).status(), 200);
      await layout(page,width,"vendors");
      if (capture) await screenshot(page, `marketplace-${width}`);
      const search = page.getByRole("searchbox");
      await search.fill("electrical");
      assert.equal(await page.locator("[data-vendor-search]:visible").count(),1);
      await search.fill("no-matching-local-fixture");
      assert.equal(await page.locator("[data-vendor-search]:visible").count(),0);
      assert(await page.locator("#vendor-no-results").isVisible());
      await search.fill("");
      assert.equal(await page.locator("[data-vendor-search]:visible").count(),5);
      assert.equal(await search.evaluate(el=>getComputedStyle(el).outlineStyle), "solid");
      await page.locator("#vendor-directory-results img").evaluateAll(async imgs => {
        for (const img of imgs) { img.loading = "eager"; await img.decode(); }
      });
      assert.equal(await page.locator("#vendor-directory-results a[href^='tel:'], #vendor-directory-results a[href^='mailto:']").count(),7);
      if (capture) await screenshot(page,`vendor-directory-${width}`,"#vendor-directory");
      await page.getByRole("link",{name:"Become a vendor partner"}).click();
      assert.equal(new URL(page.url()).hash,"#vendor-intake");
      assert(await page.locator("#vendor-intake").evaluate(el=>el===document.activeElement && el.getBoundingClientRect().top>=document.querySelector(".m01-header").getBoundingClientRect().bottom - 1));
      if (capture) await screenshot(page,`vendor-application-${width}`,"#vendor-intake .m01-service-split");
      if (width === 390) await screenshot(page,"vendor-application-form-390","#vendor-intake .m01-service-form-card");
      if (width === 1440) {
        await page.evaluate(() => scrollBy(0,520));
        const sticky = await page.locator("#vendor-intake .m01-service-guide").evaluate(el=>({position:getComputedStyle(el).position, rect:el.getBoundingClientRect().toJSON(), header:document.querySelector(".m01-header").getBoundingClientRect().bottom}));
        assert.equal(sticky.position,"sticky");
        assert(sticky.rect.top >= sticky.header && sticky.rect.bottom <= height && sticky.rect.top <= 125, JSON.stringify(sticky));
        await audit(page,"vendors");
        await contrast(page,[
          ["Vendor banner kicker", ".m01-service-kicker", ".m01-service-banner"],
          ["Gold CTA label", ".m01-service-action--gold", ".m01-service-action--gold"],
          ["Listing caption", ".partner-category", ".partner-row"],
          ["Vendor form input boundary", "#vendor-intake-form input[required]", "#vendor-intake-form input[required]", "borderTopColor", 3],
          ["Vendor form guidance link", ".partner-questions a", ".m01-service-guide"]
        ]);
      }

      assert.equal((await page.goto(origin + "/resources/", {waitUntil:"networkidle"})).status(),200);
      await layout(page,width,"resources");
      if (capture) await screenshot(page,`resource-center-${width}`);
      const caregiver = page.getByRole("tab",{name:"Caregivers",exact:true});
      await caregiver.focus();
      await page.keyboard.press("ArrowRight");
      assert(await page.getByRole("tabpanel",{name:"Providers",exact:true}).isVisible());
      await page.keyboard.press("End");
      const questions = page.locator("#resource-faq summary");
      assert.equal(await questions.count(),4);
      if (capture) await screenshot(page,`faq-collapsed-${width}`,"#resource-faq");
      await questions.first().focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("#resource-faq details[open]").count(),1);
      assert.equal(await questions.first().getAttribute("aria-expanded"), null, "native details owns state");
      if (capture) await screenshot(page,`faq-expanded-${width}`,"#resource-faq");
      if (width === 1440) {
        await audit(page,"resources and open FAQ");
        await contrast(page,[
          ["Resource banner lead", ".m01-service-lead", ".m01-service-banner"],
          ["Resource caption", ".m01-topic-description", ".resource-switch button"],
          ["FAQ answer", "#resource-faq details[open] > div", "#resource-faq details[open] > div"],
          ["FAQ summary control", ".m01-faq-state", "#resource-faq details", "color", 3],
          ["Onboarding caveat", "#onboarding-access-note", ".m01-service-guide"]
        ]);
      }
      await page.keyboard.press("Space");
      assert.equal(await page.locator("#resource-faq details[open]").count(),0);
      if (capture) await screenshot(page,`onboarding-assistance-${width}`,"#early-access-form .m01-service-split");
      if (width === 390) await screenshot(page,"onboarding-form-390","#early-access-form .m01-service-form-card");
    }
    assert.deepEqual(errors,[]);
    if (measurePerformance) await performance(browser,oldOrigin,origin);
    assert.equal(report.externalRequests,0);
    assert(report.axe.every(row=>row.violations.length===0),JSON.stringify(report.axe));
    report.pass = true;
  } finally {
    await browser?.close();
    for (const s of [server,baselineServer]) if (s.listening) await new Promise(resolve=>s.close(resolve));
    fs.writeFileSync(path.join(evidence,"consistency-report.json"), JSON.stringify(report,null,2) + "\n");
  }
  console.log(JSON.stringify({pass:report.pass, responsive:report.responsive.length, screenshots:report.screenshots.length,
    axe:report.axe.map(row=>({label:row.label, violations:row.violations.length, needsReview:row.incomplete.length})),
    contrast:report.contrast.length, css:report.css}));
}
mainCheck().catch(error=>{ console.error(error); process.exitCode = 1; });

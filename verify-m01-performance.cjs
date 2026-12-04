"use strict";
// One bounded mobile/desktop synthetic measurement of the generated local site.
// This is not production Core Web Vitals, INP, CDN or real-user evidence.
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {createPreviewServer} = require("./preview-server.js");
const runtime = process.env.CYTREA_QA_RUNTIME || "C:/Users/samue/Documents/GitHub/cytrea-landingpage/.verification/production-acceptance/lighthouse-runtime/node_modules";
const puppeteer = require(path.join(runtime, "puppeteer-core"));
const output = path.resolve(process.env.CYTREA_PERF_OUTPUT || path.join(__dirname, ".verification/m01"));
const siteRoot = path.resolve(process.env.CYTREA_PERF_SITE || path.join(__dirname, ".verification/m01/jekyll-site"));
const mobileRuns = Math.max(1, Math.min(3, Number(process.env.CYTREA_PERF_MOBILE_RUNS || 1)));
fs.mkdirSync(output, {recursive:true});

(async () => {
  const {default: lighthouse} = await import(pathToFileURL(path.join(runtime, "lighthouse/core/index.js")).href);
  const {default: desktopConfig} = await import(pathToFileURL(path.join(runtime, "lighthouse/core/config/desktop-config.js")).href);
  const server = createPreviewServer({root: siteRoot, built: true});
  let browser;
  try {
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const url = `http://127.0.0.1:${server.address().port}/`;
    browser = await puppeteer.launch({executablePath: process.env.CYTREA_CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--no-first-run", "--disable-background-networking", "--disable-component-update", "--disable-default-apps"]});
    const port = Number(new URL(browser.wsEndpoint()).port);
    const results = [];
    for (const [index, mode] of [...Array(mobileRuns).fill("mobile"), "desktop"].entries()) {
      const result = await lighthouse(url, {port, logLevel: "error", output: ["json", "html"], onlyCategories: ["performance", "accessibility", "best-practices", "seo"], blockedUrlPatterns: ["*script.google.com/*", "*google-analytics.com/*", "*googletagmanager.com/*", "*facebook.com/*", "*instagram.com/*", "*youtube.com/*"]}, mode === "desktop" ? desktopConfig : undefined);
      const lhr = result.lhr;
      const suffix = mode === "mobile" && mobileRuns > 1 ? `-${index + 1}` : "";
      fs.writeFileSync(path.join(output, `lighthouse-${mode}${suffix}.json`), result.report[0]);
      fs.writeFileSync(path.join(output, `lighthouse-${mode}${suffix}.html`), result.report[1]);
      const metrics = Object.fromEntries(["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index", "total-byte-weight"].map(key => [key, {value: lhr.audits[key]?.numericValue, display: lhr.audits[key]?.displayValue}]));
      const external = (lhr.audits["network-requests"].details?.items || []).filter(item => /^https?:/.test(item.url) && new URL(item.url).origin !== new URL(url).origin).map(item => item.url);
      const row = {mode, lighthouse: lhr.lighthouseVersion, fetchTime: lhr.fetchTime, scores: Object.fromEntries(Object.entries(lhr.categories).map(([key, value]) => [key, Math.round(value.score * 100)])), metrics, externalRequests: external, runtimeError: lhr.runtimeError || null, opportunities: Object.entries(lhr.audits).filter(([, audit]) => audit.score !== null && audit.score < 0.9 && ["opportunity", "table"].includes(audit.details?.type)).map(([key, audit]) => ({id: key, title: audit.title, display: audit.displayValue}))};
      results.push(row);
      console.log(JSON.stringify(row));
    }
    fs.writeFileSync(path.join(output, "performance-summary.json"), JSON.stringify({scope: `${mobileRuns} synthetic mobile run(s) and one desktop run on localhost Jekyll artifact; no production/real-user/INP claim`, conditions:{siteRoot,node:process.version,mobileRuns,compression:"none: same loopback server",lighthouseFlags:"unchanged defaults / desktop-config; fresh navigation each run"}, results}, null, 2) + "\n");
    if (results.some(row => row.runtimeError || row.externalRequests.length)) process.exitCode = 1;
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

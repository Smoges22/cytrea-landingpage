"use strict";

// Local GET/static-artifact checks only. No browser, form submission, external
// request or payment-return JavaScript execution is part of this verifier.
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const crypto = require("node:crypto");
const { createPreviewServer } = require("./preview-server.js");
const manifest = require("./hosting-public-files.json");

const root = __dirname;
const artifact = path.resolve(process.env.CYTREA_PAGES_SITE || path.join(root, ".verification", "m01", "jekyll-site"));
const reportFile = path.resolve(process.env.CYTREA_PAGES_REPORT || path.join(root, ".verification", "m01", "pages-report.json"));
const hash = value => crypto.createHash("sha256").update(value).digest("hex");
const normalize = value => value.replace(/\r\n/g, "\n").trim();
const read = file => fs.readFileSync(file, "utf8");
const checks = [];
const check = (name, pass, details = {}) => checks.push({ name, pass: !!pass, ...details });

function filesUnder(directory, prefix = "") {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const relative = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error(`Unexpected artifact symlink: ${relative}`);
    return entry.isDirectory() ? filesUnder(path.join(directory, entry.name), `${relative}/`) : [relative];
  }).sort();
}

function attrs(tag) {
  return Object.fromEntries(Array.from(tag.matchAll(/([\w:-]+)\s*=\s*(["'])([\s\S]*?)\2/g), match => [match[1].toLowerCase(), match[3]]));
}

function tags(html, name) {
  return html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) || [];
}

function metadata(html, key, value) {
  return tags(html, "meta").map(attrs).filter(a => a[key] === value).map(a => a.content || "");
}

function fullElement(html, tag, id) {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const opening = new RegExp(`<${tag}\\b[^>]*\\bid=["']${escaped}["'][^>]*>`, "i").exec(html);
  if (!opening) return "";
  const tokens = new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi");
  tokens.lastIndex = opening.index;
  let depth = 0, token;
  while ((token = tokens.exec(html))) {
    depth += token[0].startsWith("</") ? -1 : 1;
    if (!depth) return html.slice(opening.index, tokens.lastIndex);
  }
  return "";
}

function get(port, requestPath) {
  return new Promise((resolve, reject) => {
    const request = http.request({ hostname: "127.0.0.1", port, path: requestPath, method: "GET" }, response => {
      const chunks = [];
      response.on("data", chunk => chunks.push(chunk));
      response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }));
    });
    request.setTimeout(10000, () => request.destroy(new Error("Local GET timed out.")));
    request.on("error", reject);
    request.end();
  });
}

async function main() {
  const report = {
    schemaVersion: 1,
    checkedAtUtc: new Date().toISOString(),
    scope: "Final local Jekyll artifact and loopback GET responses; no browser/script execution, external requests, credentials or submissions.",
    artifact: path.relative(root, artifact).replace(/\\/g, "/"),
    checks,
    limitations: [
      "No production deployment or live hosting behavior is certified.",
      "URL fragments are not sent over HTTP; redirect-template query/fragment preservation is checked statically, not by executing navigation.",
      "The preserved legacy no-JavaScript alias refresh/link does not retain incoming query strings or fragments.",
      "Protected content/form comparisons are built artifact versus current preserved source, not a fresh production baseline audit.",
      "Payment-return is requested as inert HTML only; its deep link, timer and billing behavior are never executed.",
    ],
  };
  let server;
  try {
    const actualFiles = filesUnder(artifact);
    const expectedFiles = new Set(manifest.sourceFiles.flatMap(file => manifest.routes.includes(file.replace(/\.html$/, ""))
      ? [file, file.replace(/\.html$/, "/index.html")] : [file]));
    const actualSet = new Set(actualFiles);
    const unexpected = actualFiles.filter(file => !expectedFiles.has(file));
    const missing = [...expectedFiles].filter(file => !actualSet.has(file));
    check("Artifact matches the explicit public output allowlist", !unexpected.length && !missing.length, { unexpected, missing, actualFileCount: actualFiles.length, expectedFileCount: expectedFiles.size });
    const privateFiles = actualFiles.filter(file => /(?:^|\/)(?:\.git|\.verification|docs|apps-script|app-store-assets|node_modules)(?:\/|$)|\.cjs$|(?:prototype|specification|implementation_review|hosting-public-files|preview-server)/i.test(file));
    check("No development scripts, raw design, private docs or configuration in publication", !privateFiles.length, { unexpected: privateFiles });
    report.artifactSha256 = Object.fromEntries(actualFiles.map(file => [file, hash(fs.readFileSync(path.join(artifact, file)))]));

    const routes = ["/", ...manifest.routes.map(name => `/${name}/`), "/payment-return/"];
    const canonicalCount = manifest.routes.includes("meet-the-founder") ? 17 : 16;
    check(`Expected ${canonicalCount} canonical routes are declared`, routes.length === canonicalCount && manifest.routes.length === canonicalCount - 2 && new Set(routes).size === canonicalCount);
    server = createPreviewServer({ root: artifact, built: true });
    await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
    const port = server.address().port;
    const pages = new Map();
    const fileFor = route => route === "/" ? "index.html" : `${route.slice(1)}index.html`;

    for (const route of routes) {
      const result = await get(port, route);
      const html = result.body.toString("utf8");
      pages.set(route, html);
      check(`${route} GET serves the exact built HTML`, result.status === 200 && result.body.equals(fs.readFileSync(path.join(artifact, fileFor(route)))) && /text\/html/.test(result.headers["content-type"] || ""), { status: result.status });
      const canonical = tags(html, "link").map(attrs).filter(a => a.rel === "canonical").map(a => a.href);
      const title = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
      const description = metadata(html, "name", "description");
      check(`${route} metadata and single page heading`, title.length === 1 && /Cytrea/i.test(title[0][1]) && description.length === 1 && description[0].trim().length > 0 && canonical.length === 1 && canonical[0] === `https://cytrea.com${route}` && tags(html, "h1").length === 1 && tags(html, "main").length === 1);
      check(`${route} canonical agrees with social URL`, metadata(html, "property", "og:url").length === 1 && metadata(html, "property", "og:url")[0] === canonical[0]);
      check(`${route} has no unrendered front matter or Liquid`, !/^---\r?\n/.test(html) && !/\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}/.test(html));
      const withQuery = await get(port, `${route}?role=caregiver&source=m01-check`);
      check(`${route} retains query-compatible page delivery`, withQuery.status === 200 && withQuery.body.equals(result.body));
    }

    for (const name of [...manifest.routes, "payment-return"]) {
      const query = "?role=caregiver&source=m01-check";
      const result = await get(port, `/${name}${query}`);
      check(`/${name} slash normalization preserves query`, result.status === 301 && result.headers.location === `/${name}/${query}`, { status: result.status });
      if (name === "payment-return") continue;
      const alias = await get(port, `/${name}.html${query}`);
      const html = alias.body.toString("utf8");
      const target = tags(html, "a").map(attrs).find(a => a.id === "destination");
      check(`/${name}.html preserves the Jekyll alias contract`, alias.status === 200 && target?.href === `/${name}/` && metadata(html, "name", "robots").some(value => /noindex/i.test(value)) && /destination\.href\s*\+=\s*window\.location\.search\s*\+\s*window\.location\.hash/.test(html) && /window\.location\.replace\(destination\.href\)/.test(html), { status: alias.status, scriptNotExecuted: true });
    }

    const missingReferences = [];
    for (const [route, html] of pages) {
      for (const tag of [...tags(html, "a"), ...tags(html, "img"), ...tags(html, "script"), ...tags(html, "link")]) {
        const a = attrs(tag);
        const value = a.src || a.href;
        if (!value || !value.startsWith("/") && !value.startsWith("#")) continue;
        const url = new URL(value, `https://cytrea.com${route}`);
        if (url.origin !== "https://cytrea.com") continue;
        const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
        // Bare compatibility URLs are intentionally normalized by the preview.
        const resolvedFile = [...manifest.routes, "payment-return"].includes(file) ? `${file}/index.html` : file;
        if (!actualSet.has(resolvedFile)) { missingReferences.push({ route, target: value }); continue; }
        if (url.hash && resolvedFile.endsWith(".html")) {
          const aliasName = resolvedFile.replace(/\.html$/, "");
          const fragmentFile = manifest.routes.includes(aliasName) ? `${aliasName}/index.html` : resolvedFile;
          const targetHtml = read(path.join(artifact, fragmentFile));
          const id = decodeURIComponent(url.hash.slice(1));
          if (![...targetHtml.matchAll(/\bid=["']([^"']+)["']/g)].some(match => match[1] === id)) missingReferences.push({ route, target: value, reason: "missing fragment" });
        }
      }
    }
    check("Internal routes, assets and fragment targets remain resolvable", !missingReferences.length, { missingReferences });

    for (const name of ["privacy", "terms", "support", "delete-account", "pricing", "payment-return"]) {
      const sourceFile = name === "payment-return" ? "payment-return/index.html" : `${name}.html`;
      const sourceMain = fullElement(read(path.join(root, sourceFile)), "main", "content");
      const builtMain = fullElement(pages.get(`/${name}/`), "main", "content");
      check(`${name} protected main survives the build`, sourceMain && normalize(sourceMain) === normalize(builtMain), { sourceMainSha256: hash(normalize(sourceMain)), builtMainSha256: hash(normalize(builtMain)) });
    }
    for (const [route, sourceFile, formId] of [["/vendor-partners/", "vendor-partners.html", "vendor-intake-form"], ["/resources/", "resources.html", "waitlist-form"]]) {
      const sourceForm = fullElement(read(path.join(root, sourceFile)), "form", formId);
      const builtForm = fullElement(pages.get(route), "form", formId);
      check(`${route} preserves its form payload, action, method and target`, sourceForm && normalize(sourceForm) === normalize(builtForm), { formId, sourceFormSha256: hash(normalize(sourceForm)), builtFormSha256: hash(normalize(builtForm)) });
    }
    check("Schools adds no collection form", !tags(pages.get("/schools/"), "form").length && pages.get("/schools/").includes('href="/support/"'));
    const paymentReturn = pages.get("/payment-return/");
    check("Payment return retains its fixed scheme plus query handoff, inspected only", /var appUrl\s*=\s*"cytrea:\/\/payment-return"\s*\+\s*query/.test(paymentReturn) && /link\.href\s*=\s*appUrl/.test(paymentReturn), { scriptNotExecuted: true });

    const sitemap = read(path.join(artifact, "sitemap.xml"));
    const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]).sort();
    const expectedSitemap = routes.filter(route => route !== "/payment-return/").map(route => `https://cytrea.com${route}`).sort();
    check("Sitemap includes real public pages and schools, excludes payment return", JSON.stringify(sitemapUrls) === JSON.stringify(expectedSitemap));
    for (const denied of ["/verify-m01-pages.cjs", "/m01-source.cjs", "/m01-finish-pages.cjs", "/m01-responsive-assets.cjs", "/preview-server.js", "/hosting-public-files.json", "/M01_IMPLEMENTATION_REVIEW.md", "/M01_FINISHING_REVIEW.md", "/.verification/m01/pages-report.json", "/.env", "/apps-script/vendor-intake.gs"]) {
      const result = await get(port, denied);
      check(`${denied} is excluded from the public preview`, result.status === 404, { status: result.status });
    }
  } catch (error) {
    check("Verifier completed", false, { error: String(error.message || error) });
  } finally {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    report.summary = { checks: checks.length, passed: checks.filter(c => c.pass).length, failed: checks.filter(c => !c.pass).length };
    report.pass = report.summary.failed === 0;
    fs.mkdirSync(path.dirname(reportFile), { recursive: true });
    fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + "\n");
    console.log(JSON.stringify({ report: path.relative(root, reportFile).replace(/\\/g, "/"), ...report.summary, pass: report.pass }));
    if (!report.pass) process.exitCode = 1;
  }
}

if (require.main === module) void main();
module.exports = { main };

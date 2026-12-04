"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");

const baseline = "31aa7984f462f130c616cff0d0b3eff4c3ccb336";
const prototypeHash = "233c4b1a5aa7e9480a2ffb409c6878eff7f4e8943396a3efa701d14cdee83ea8";

// Source artifacts remain in the private design repository, outside Pages output.
function loadPrototype(filename) {
  const bytes = fs.readFileSync(filename);
  if (crypto.createHash("sha256").update(bytes).digest("hex") !== prototypeHash) {
    throw new Error("M01 requires the exact approved v0.5 prototype.");
  }
  return bytes.toString("utf8");
}

function balancedElement(html, match) {
  if (!match) return "";
  const tag = match[1];
  const tags = new RegExp(`</?${tag}\\b[^>]*>`, "gi");
  tags.lastIndex = match.index;
  let depth = 0;
  let token;
  while ((token = tags.exec(html))) {
    depth += token[0].startsWith("</") ? -1 : 1;
    if (!depth) return html.slice(match.index, tags.lastIndex);
  }
  throw new Error(`Unbalanced source element: ${tag}`);
}

function elementById(html, id) {
  const safeId = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return balancedElement(html, new RegExp(`<([a-z][\\w:-]*)\\b[^>]*\\bid="${safeId}"[^>]*>`, "i").exec(html));
}

function elementByClass(html, className) {
  const safeClass = className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return balancedElement(html, new RegExp(`<([a-z][\\w:-]*)\\b[^>]*class="[^\"]*\\b${safeClass}\\b[^\"]*"[^>]*>`, "i").exec(html));
}

const destinations = {
  home: "/", caregivers: "/caregivers/", providers: "/providers/",
  vendors: "/vendor-partners/", schools: "/schools/", resources: "/resources/",
  product: "/product/", about: "/about/", download: "/#download",
  "vendor-inquiry": "/vendor-partners/#vendor-intake", "school-inquiry": "/support/",
  "policy-support": "/support/", support: "/support/", privacy: "/privacy/",
  terms: "/terms/", "delete-account": "/delete-account/", pricing: "/pricing/",
  "payment-return": "/payment-return/"
};

function mapLinks(html) {
  return html.replace(/href="#([^\"]+)"/g, (whole, key) => destinations[key] ? `href="${destinations[key]}"` : whole);
}

function original(filename) {
  return execFileSync("git", ["show", `${baseline}:${filename}`], {cwd: __dirname, encoding: "utf8", maxBuffer: 5e6});
}

module.exports = {baseline, loadPrototype, elementById, elementByClass, mapLinks, original, path};

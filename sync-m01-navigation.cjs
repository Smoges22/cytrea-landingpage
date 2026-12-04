"use strict";

// Regenerate only the owner-approved shared navigation and its bundled CSS.
// Main content, forms, footer, integrations and route metadata remain untouched.
const fs = require("node:fs");
const path = require("node:path");
const shell = require("./m01-shell.cjs");

const root = __dirname;
const pages = fs.readdirSync(root).filter(file => file.endsWith(".html"));
const active = {index: "home", "vendor-partners": "vendors", showcase: "product", walkthrough: "product"};

for (const file of pages) {
  const full = path.join(root, file);
  const html = fs.readFileSync(full, "utf8");
  const key = file.replace(/\.html$/, "");
  const match = html.match(/<header class="m01-header">[\s\S]*?<\/header>/);
  if (!match) throw new Error(`Shared M01 header missing: ${file}`);
  fs.writeFileSync(full, html.replace(match[0], shell.header(active[key] || key)));
}

const bundled = path.join(root, "m01.css");
const current = fs.readFileSync(bundled, "utf8").replace(/\r\n/g, "\n");
const premiumStart = current.indexOf("/* Owner-approved Cytrea Premium UI Standard v1.0.");
if (premiumStart < 0) throw new Error("Shared M01 stylesheet marker missing.");
const components = ["m01-premium.css", "m01-device.css", "m01-navigation.css"]
  .map(file => fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n").trimEnd());
fs.writeFileSync(bundled, current.slice(0, premiumStart) + components.join("\n\n") + "\n");

const manifestFile = path.join(root, "hosting-public-files.json");
const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
if (!manifest.sourceFiles.includes("m01-navigation.css")) manifest.sourceFiles.push("m01-navigation.css");
manifest.sourceFiles.sort();
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");

console.log(`Synchronized premium navigation across ${pages.length} pages.`);

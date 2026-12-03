"use strict";

// Regenerate checked-in static HTML from the hash-pinned private v0.5 artifact.
// No runtime dependency, network access, backend write or publication step.
const fs = require("node:fs");
const {loadPrototype, elementById, elementByClass, mapLinks, original, path} = require("./m01-source.cjs");
const shell = require("./m01-shell.cjs");
const downloads = require("./download-config.js").resolve();
const {partnerPages} = require("./m01-partners.cjs");
const filename = process.argv[2] || path.join(__dirname, "../handoff-v0.5/Cytrea_V2_M01_Premium_Prototype_v0.5.html");
const source = loadPrototype(filename);
const views = Object.fromEntries([...source.matchAll(/<section\b(?=[^>]*data-screen)[^>]*\bid="([^\"]+)"/g)].map(match => [match[1], elementById(source, match[1])]));
const files = ["index", "caregivers", "providers", "vendor-partners", "resources", "about", "product", "showcase", "walkthrough", "support", "privacy", "terms", "delete-account", "pricing"];
const originals = Object.fromEntries(files.map(file => [`${file}.html`, original(`${file}.html`)]));

const screen = (role, image, label, eager = false) => `<figure class="m01-phone screen-frame"><a href="/images/current-app/${role}/${image}.png" aria-label="Enlarge ${label.toLowerCase()} app screenshot"><img src="/images/web/${role}/${image}.webp" width="780" height="1691" alt="${label} in the Cytrea app" loading="${eager ? "eager" : "lazy"}"${eager ? ' fetchpriority="high"' : ""} decoding="async"></a><figcaption>${label} · Actual app screen</figcaption></figure>`;
const proof = (items, extra = "") => `<div class="m01-proof ${extra}" role="group" aria-label="Genuine Cytrea application screens">${items.join("")}</div>`;
function replaceVisual(view, visual) {
  const old = elementByClass(view, "role-visual");
  if (!old) throw new Error("Expected approved role visual.");
  return view.replace(old, visual);
}
function append(view, html) { return view.replace(/<\/section>\s*$/, `${html}</section>`); }

let home = views.home.replace(elementByClass(views.home, "hero-art"), proof([
  screen("caregiver", "caregiver-dashboard", "Caregiver dashboard", true),
  screen("provider", "provider-dashboard", "Provider dashboard")
], "m01-hero-proof"));
const download = elementById(originals["index.html"], "download");
home = append(home, `<span id="early-access" aria-hidden="true"></span>${download}`);
let caregivers = replaceVisual(views.caregivers, proof([screen("caregiver", "caregiver-dashboard", "Caregiver dashboard", true)]));
let providers = replaceVisual(views.providers, proof([screen("provider", "provider-dashboard", "Provider dashboard", true)]));
caregivers = caregivers.replace('href="#download"', 'href="/#download?role=caregiver"').replace("This website preview does not list live vacancies.", "Explore current opportunities in the app.").replace("Not in M01.", "No.");
providers = providers.replace('href="#download"', 'href="/#download?role=provider"').replace("Provider access and hiring terms must reflect the currently authorized launch configuration.", "Providers can get started during the current free launch period.").replace("This design does not activate pricing, checkout or subscriptions.", "");
// Query precedes the fragment so existing role-context handling remains compatible.
caregivers = caregivers.replace('/#download?role=caregiver', '/?role=caregiver#download').replace('href="#product"', 'href="/product/?role=caregiver"');
providers = providers.replace('/#download?role=provider', '/?role=provider#download').replace('href="#product"', 'href="/product/?role=provider"');
let product = replaceVisual(views.product, proof([
  screen("caregiver", "caregiver-application-status", "Caregiver applications", true),
  screen("provider", "provider-dashboard", "Provider dashboard")
]));
product = product.replace("This private design uses illustrations, not actual screenshots.", "Explore genuine app screens and a step-by-step walkthrough.");
const oldProduct = elementById(originals["product.html"], "content");
let gallery = oldProduct.replace(/^<main\b[^>]*>/, "").replace(/<\/main>\s*$/, "");
gallery = gallery.replace(elementByClass(gallery, "page-opening"), "");
product = append(product, `<div class="m01-existing-gallery">${gallery}<div class="wrap m01-more"><a class="button secondary" href="/showcase/">Explore the full showcase</a><a class="button secondary" href="/walkthrough/">Take the guided walkthrough</a></div></div>`);

const partners = partnerPages({views, original: originals, elementById, mapLinks});
let about = partners.about.replace(elementByClass(partners.about, "about-disclosure"), "");
const bodies = {index: home, caregivers, providers, "vendor-partners": partners.vendors, schools: partners.schools, resources: partners.resources, about, product};
const active = {index:"home", "vendor-partners":"vendors", showcase:"product", walkthrough:"product"};
const schoolHead = `<title>Training School Partnerships | Cytrea</title><meta name="description" content="Connect your caregiver training school with Cytrea. Help graduates explore Adult Family Home opportunities through the existing app."><meta name="theme-color" content="#ffffff"><link rel="canonical" href="https://cytrea.com/schools/"><meta property="og:type" content="website"><meta property="og:site_name" content="Cytrea"><meta property="og:title" content="Training School Partnerships | Cytrea"><meta property="og:description" content="A practical next step for caregiver graduates and the schools that support them."><meta property="og:url" content="https://cytrea.com/schools/"><meta property="og:image" content="https://cytrea.com/images/social/cytrea-social-preview.png"><meta name="twitter:card" content="summary_large_image">`;

function customerCopy(html) {
  return mapLinks(html)
    .replaceAll('viewbox=', 'viewBox=')
    .replaceAll('<div class="feature-mark">', '<div class="feature-mark" aria-hidden="true">')
    .replace(/<div\b([^>]*\bclass="proof-tour"[^>]*)>/g, '<div$1 role="group">')
    .replace(/<div\b(?![^>]*\brole=)([^>]*\bclass="[^\"]*\bpartner-actions\b[^\"]*"[^>]*)>/g, '<div$1 role="group">')
    .replaceAll('Workflow illustration, not a live app screen. Genuine app screenshots will replace concept visuals after privacy and release review.', 'Explore the supported workflow in the app. Screens shown are genuine Cytrea app examples; availability and appearance may vary.')
    .replaceAll("learn about the proposed intake process", "find the next step")
    .replaceAll("Practical guidance and official-resource pathways.", "Practical app guidance and role-specific help.")
    .replaceAll("This preview does not change availability.", "See current device availability below.")
    .replaceAll("Any future paid plans or performance reporting require approved commercial and technical readiness.", "Tell providers what you offer and where you work. Cytrea reviews applications before listing a business.")
    .replaceAll("Dedicated referral links, QR kits and aggregate outcomes reporting are future capabilities subject to privacy and data acceptance.", "Start a conversation about introducing Cytrea to your graduates. We can help you share the existing caregiver onboarding pathway.")
    .replaceAll("an initially free partnership", "a free introductory partnership")
    .replaceAll('aria-label="Call Sparkson Electrical Eastside"', 'aria-label="Call Eastside: Sparkson Electrical"')
    .replaceAll('aria-label="Call Sparkson Electrical Seattle"', 'aria-label="Call Seattle: Sparkson Electrical"')
    .replace(/\sdata-intent="[^\"]*"/g, "");
}

function retainCompatibleMain(file, html) {
  if (!["showcase", "walkthrough"].includes(file)) return html;
  // The historical chat screen contains a superseded payment-confirmation prompt.
  // Keep its original asset for history, but use an accurate informational panel
  // in the messaging chapter instead of publishing that stale product claim.
  return html.replace(/<figure class="app-mockup [^\"]*">(?:(?!<figure)[\s\S])*?live-messaging\.png[\s\S]*?<\/figure>/g,
    '<aside class="m01-conversation-note"><p class="overline">Direct conversations</p><h3>Discuss the next step in the app.</h3><p>Caregivers and providers can talk about the role, schedule and expectations through the supported hiring workflow. Keep personal contact information private until you choose to share it.</p><p>Cytrea is free for caregivers. No mandatory provider fees apply during the approved launch period.</p><a class="quiet-link" href="/#download">Get Cytrea <span aria-hidden="true">→</span></a></aside>')
    .replace('Start a conversation to discuss the role; this example shows the caregiver side of the chat.', 'Start a conversation to discuss the role, schedule and next step.');
}

for (const file of [...files, "schools"]) {
  const prior = originals[`${file}.html`];
  const isNew = Boolean(bodies[file]);
  // Preserve legal/support main content, existing galleries and route front matter.
  const main = isNew ? `<main id="content" tabindex="-1">${customerCopy(bodies[file])}</main>` : retainCompatibleMain(file, elementById(prior, "content"));
  if (!main) throw new Error(`Missing main: ${file}`);
  const front = file === "index" ? "" : prior?.match(/^---[\s\S]*?---\s*/)?.[0] || `---\nlayout: null\npermalink: /${file}/\nredirect_from: /${file}.html\n---\n`;
  let head = prior ? prior.match(/<head>([\s\S]*?)<\/head>/i)[1] : `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${schoolHead}`;
  head = head.replace(/<link\b[^>]*(?:rel="(?:icon|preload|stylesheet)")[^>]*>/g, "").replace(/<script\b[^>]*src="[^\"]+"[^>]*><\/script>/g, "");
  const styles = ["cytrea.css", "experiences.css", ...(isNew ? ["m01-design.css"] : []), "m01.css"].map(css => `<link rel="stylesheet" href="/${css}">`).join("\n");
  const hasForms = ["resources", "vendor-partners"].includes(file);
  const scripts = ["download-config.js", ...(hasForms ? ["form-config.js"] : []), "cytrea.js", "experiences.js", ...(hasForms ? ["forms.js"] : []), ...(file === "vendor-partners" ? ["vendor-intake.js"] : [])].map(js => `<script src="/${js}" defer></script>`).join("\n");
  let html = `${front}<!doctype html>\n<html lang="en"><head>${head.trim()}\n${shell.assetsHead}\n${styles}\n${scripts}\n</head><body class="m01-site${isNew ? " m01-approved" : " m01-retained"}"><a class="skip-link" href="#content">Skip to content</a>${shell.header(active[file] || file)}${main}${shell.footer()}</body></html>\n`;
  html = html.replace(/<a\b(?=[^>]*class="download-choice")(?=[^>]*data-store="([^\"]+)")[^>]*>/g, (tag, key) => {
    const store = downloads[key];
    return store ? tag.replace(/aria-label="[^\"]*"/, `aria-label="${store.platform} ${store.label} ${store.detail} (opens in a new tab)"`) : tag;
  });
  // Preserve real text boundaries across the visually stacked device labels.
  // Without whitespace, speech-control label matching joins separate words.
  html = html.replace(/(<a\b(?=[^>]*class="download-choice")[^>]*>)([\s\S]*?)(<\/a>)/g, (_, open, body, close) =>
    open + body.replace(/<\/span><span/g, "</span> <span").replace(/<\/strong><span/g, "</strong> <span") + close);
  fs.writeFileSync(path.join(__dirname, `${file}.html`), html);
}
fs.writeFileSync(path.join(__dirname, "m01-design.css"), "/* Approved v0.5 design tokens and composition; original source SHA-256 pinned in m01-source.cjs. */\n" + [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(match => match[1]).join("\n"));

const manifest = JSON.parse(original("hosting-public-files.json"));
manifest.routes.push("schools");
manifest.sourceFiles.push("schools.html", "m01-design.css", "m01.css", "m01.js");
manifest.sourceFiles.push("images/branding/cytrea-wordmark-web.png", "images/branding/cytrea-icon-web.png");
manifest.sourceFiles.sort();
fs.writeFileSync(path.join(__dirname, "hosting-public-files.json"), JSON.stringify(manifest, null, 2) + "\n");
const sitemap = original("sitemap.xml").replace("</urlset>", "  <url><loc>https://cytrea.com/schools/</loc></url>\n</urlset>");
fs.writeFileSync(path.join(__dirname, "sitemap.xml"), sitemap);
console.log("Generated M01 from verified v0.5: 8 approved experiences, 7 retained compatibility pages; no payment-return change.");

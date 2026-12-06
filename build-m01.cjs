"use strict";

// Regenerate checked-in static HTML from the hash-pinned private v0.5 artifact.
// No runtime dependency, network access, backend write or publication step.
const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const {loadPrototype, elementById, elementByClass, mapLinks, original, path} = require("./m01-source.cjs");
const shell = require("./m01-shell.cjs");
const downloads = require("./download-config.js").resolve();
const {partnerPages} = require("./m01-partners.cjs");
const {finishPages} = require("./m01-finish-pages.cjs");
const responsive = require("./m01-responsive-assets.cjs");
const {excludedPaths, publicScreens} = require("./m01-public-screens.cjs");
const {premiumCards} = require("./m01-premium.cjs");
const {founderBody, founderHead} = require("./m01-founder.cjs");
const {companyBody, companyHead} = require("./m01-company.cjs");
const {decorateProductFrames} = require("./m01-device.cjs");
const {applyConsistency} = require("./m01-consistency.cjs");
const {supportPresentation} = require("./m01-support.cjs");
const filename = process.argv[2] || path.join(__dirname, "../handoff-v0.5/Cytrea_V2_M01_Premium_Prototype_v0.5.html");
const source = loadPrototype(filename);
const views = Object.fromEntries([...source.matchAll(/<section\b(?=[^>]*data-screen)[^>]*\bid="([^\"]+)"/g)].map(match => [match[1], elementById(source, match[1])]));
const files = ["index", "caregivers", "providers", "vendor-partners", "resources", "about", "product", "showcase", "walkthrough", "support", "privacy", "terms", "delete-account", "pricing"];
const originals = Object.fromEntries(files.map(file => [`${file}.html`, original(`${file}.html`)]));

const screen = (role, image, label, eager = false) => `<figure class="m01-phone screen-frame"><a href="/images/current-app/${role}/${image}.png" aria-label="Enlarge: ${label} in the Cytrea app"><img src="/images/responsive/${role}/${image}-560.webp" srcset="/images/responsive/${role}/${image}-320.webp 320w, /images/responsive/${role}/${image}-560.webp 560w, /images/web/${role}/${image}.webp 780w" sizes="(max-width: 560px) 240px, 250px" width="780" height="1691" alt="${label} in the Cytrea app" loading="${eager ? "eager" : "lazy"}"${eager ? ' fetchpriority="high"' : ""} decoding="async"></a><figcaption>${label}.<br>Genuine app example. <span>Tap or select to enlarge.</span></figcaption></figure>`;
const proof = (items, extra = "") => `<div class="m01-proof ${extra}" role="group" aria-label="Genuine Cytrea application screens">${items.join("")}</div>`;
function replaceVisual(view, visual) {
  const old = elementByClass(view, "role-visual");
  if (!old) throw new Error("Expected approved role visual.");
  return view.replace(old, visual);
}
function append(view, html) { return view.replace(/<\/section>\s*$/, `${html}</section>`); }

const finished = finishPages({views, original:originals, elementById, screen, proof, downloads});
const {home, caregivers, providers} = finished;
let product = replaceVisual(views.product, proof([
  screen("caregiver", "caregiver-application-status", "Follow your applications", true)
]));
product = product.replace("Explore how Cytrea’s supported mobile workflows fit together. This private design uses illustrations, not actual screenshots.", finished.productLead);
// Keep the real interactive gallery; remove the repeated text-only role/workflow blocks.
const productHero = elementByClass(product, "role-hero");
product = `<section class="screen" id="product">${productHero}</section>`;
const oldProduct = elementById(originals["product.html"], "content");
let gallery = oldProduct.replace(/^<main\b[^>]*>/, "").replace(/<\/main>\s*$/, "");
gallery = gallery.replace(elementByClass(gallery, "page-opening"), "");
product = append(product, `<div class="m01-existing-gallery">${gallery}<div class="wrap m01-more"><a class="button secondary" href="/showcase/">Explore the full showcase</a><a class="button secondary" href="/walkthrough/">Take the guided walkthrough</a></div></div>`);

const partners = partnerPages({views, original: originals, elementById, mapLinks});
const bodies = {index: home, caregivers, providers, "vendor-partners": partners.vendors, schools: partners.schools, resources: partners.resources, about: companyBody, product, "meet-the-founder": founderBody};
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
    '<aside class="m01-conversation-note"><p class="overline">Direct conversations</p><h3>Discuss the next step in the app.</h3><p>Caregivers and providers can talk about the role, schedule and expectations in the Cytrea app. Keep personal contact information private until you choose to share it.</p><p>Cytrea is free for caregivers. No mandatory provider fees apply during the current free launch period.</p><a class="quiet-link" href="/#download">Get Cytrea <span aria-hidden="true">→</span></a></aside>')
    .replace('Start a conversation to discuss the role; this example shows the caregiver side of the chat.', 'Start a conversation to discuss the role, schedule and next step.');
}

function refineHeadingStops(html) {
  return html.replace(/(<h[12]\b[^>]*>)([\s\S]*?)(<\/h[12]>)/g, (_, open, text, close) =>
    open + text.replace(/([A-Za-z0-9’]+)\.(?=(?:<\/em>)?(?:<br\s*\/?>|\s*$))/g, '<span class="m01-heading-ending">$1<span class="m01-heading-stop">.</span></span>') + close);
}

for (const file of [...files, "schools", "meet-the-founder"]) {
  const prior = originals[`${file}.html`];
  const isNew = Boolean(bodies[file]);
  // Preserve legal/support main content, existing galleries and route front matter.
  let main = isNew ? `<main id="content" tabindex="-1">${customerCopy(bodies[file])}</main>` : retainCompatibleMain(file, elementById(prior, "content"));
  if (file === "support") main = supportPresentation(main);
  main = publicScreens(main);
  main = premiumCards(main, file);
  main = decorateProductFrames(main, file);
  if (isNew || ["showcase", "walkthrough"].includes(file)) main = refineHeadingStops(main);
  if (!main) throw new Error(`Missing main: ${file}`);
  const front = file === "index" ? "" : prior?.match(/^---[\s\S]*?---\s*/)?.[0] || `---\nlayout: null\npermalink: /${file}/\nredirect_from: /${file}.html\n---\n`;
  let head = file === "about" ? `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${companyHead}` : prior ? prior.match(/<head>([\s\S]*?)<\/head>/i)[1] : `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${file === "meet-the-founder" ? founderHead : schoolHead}`;
  head = head.replace(/<link\b[^>]*(?:rel="(?:icon|preload|stylesheet)")[^>]*>/g, "").replace(/<script\b[^>]*src="[^\"]+"[^>]*><\/script>/g, "");
  if (file === "vendor-partners") {
    const description = "Explore services for Adult Family Homes, contact vendor partners directly, or apply to list your business with Cytrea.";
    head = head.replace(/(<meta\s+name="description"\s+content=")[^\"]*(")/, `$1${description}$2`)
      .replace(/(<meta\s+property="og:description"\s+content=")[^\"]*(")/, `$1${description}$2`);
  }
  const styles = [...(file === "index" ? ["m01-critical.css"] : ["cytrea.css", "experiences.css"]), ...(isNew ? ["m01-design.css"] : []), "m01.css"].map(css => `<link rel="stylesheet" href="/${css}">`).join("\n");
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
  html = html.replace(/<img\b[^>]*\bsrc="\/images\/web\/([^\"]+)\.webp"[^>]*>/g, tag => {
    if (tag.includes("srcset=")) return tag;
    const image = tag.match(/src="\/images\/web\/([^\"]+)\.webp"/)[1];
    return tag.replace(' src=', ` srcset="/images/responsive/${image}-320.webp 320w, /images/responsive/${image}-560.webp 560w, /images/web/${image}.webp 780w" sizes="(max-width: 560px) 280px, (max-width: 1000px) 240px, 320px" src=`);
  });
  fs.writeFileSync(path.join(__dirname, `${file}.html`), applyConsistency(html, file));
}
// Apply the owner's shared footer standard and stylesheet only; preserve the
// special return page's main and every accepted return handler.
const paymentReturn = original("payment-return/index.html");
if (!/<footer\b[\s\S]*?<\/footer>/.test(paymentReturn)) throw new Error("Expected the payment-return footer.");
fs.writeFileSync(path.join(__dirname, "payment-return/index.html"), paymentReturn.replace(/<footer\b[\s\S]*?<\/footer>/, shell.footer()).replace("</head>", '<link rel="stylesheet" href="/m01.css">\n</head>'));
fs.writeFileSync(path.join(__dirname, "m01-design.css"), "/* Approved v0.5 design tokens and composition; original source SHA-256 pinned in m01-source.cjs. */\n" + [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(match => match[1]).join("\n"));
// Home needs the approved composition, shared shell and screenshot dialog only.
// Extract these existing functional styles instead of loading 127KB of unused
// legacy page/gallery CSS on its critical path. Other routes keep their layers.
const legacyCss = original("cytrea.css");
const fontFace = legacyCss.match(/@font-face\s*\{[\s\S]*?\}/)[0];
const lightboxStart = legacyCss.indexOf("/* Native modal enhancement;");
const lightboxEnd = legacyCss.indexOf("\n}", legacyCss.indexOf("@media (max-width: 600px)", lightboxStart)) + 2;
const lightboxCss = legacyCss.slice(lightboxStart, lightboxEnd);
if (!lightboxCss.includes(".lightbox-canvas") || !fontFace) throw new Error("Required shared homepage styles are missing.");
fs.writeFileSync(path.join(__dirname, "m01-critical.css"), `/* Scoped homepage dependencies extracted from existing styles; no theme rewrite. */\n${fontFace}\n:root{--color-text:#122d3d}img{display:block;max-width:100%;height:auto}\n${lightboxCss}\n`);

// Preserve the accepted shell CSS as a pinned input. Compile the reusable visual
// addendum into the same stylesheet, avoiding another render-blocking request.
const acceptedShellCss = execFileSync("git", ["show", "5f4238c6eb09ccd343b3284656aab5b58978567b:m01.css"], {cwd: __dirname, encoding: "utf8"});
fs.writeFileSync(path.join(__dirname, "m01.css"), acceptedShellCss.replace(/\r\n/g, "\n") + "\n" + fs.readFileSync(path.join(__dirname, "m01-premium.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "m01-device.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "m01-home-hero.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "m01-home-benefits.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "m01-surfaces.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "m01-corporate.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "m01-support.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "m01-navigation.css"), "utf8"));

const manifest = JSON.parse(original("hosting-public-files.json"));
manifest.routes.push("schools", "meet-the-founder");
manifest.sourceFiles.push("schools.html", "meet-the-founder.html", "m01-design.css", "m01.css", "m01.js");
manifest.sourceFiles.push("images/branding/cytrea-wordmark-web.png", "images/branding/cytrea-icon-web.png");
manifest.sourceFiles.push("m01-critical.css", "m01-navigation.css", ...responsive.assets.map(item => item.output));
manifest.sourceFiles.push("images/social-icons/outline/facebook.svg", "images/social-icons/outline/instagram.svg", "images/social-icons/outline/youtube.svg", "images/social-icons/outline/LICENSE.txt");
manifest.sourceFiles = manifest.sourceFiles.filter(file => !excludedPaths.includes(file));
manifest.sourceFiles.sort();
fs.writeFileSync(path.join(__dirname, "hosting-public-files.json"), JSON.stringify(manifest, null, 2) + "\n");
const sitemap = original("sitemap.xml").replace("</urlset>", "  <url><loc>https://cytrea.com/schools/</loc></url>\n  <url><loc>https://cytrea.com/meet-the-founder/</loc></url>\n</urlset>");
fs.writeFileSync(path.join(__dirname, "sitemap.xml"), sitemap);
console.log("Generated premium standard v1.0: reusable cards, shared footer and public founder route; accepted handlers preserved.");

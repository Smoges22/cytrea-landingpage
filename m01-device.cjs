"use strict";

// Build-time presentation only. Genuine image attributes and enlargement links
// remain unchanged; the owner reference supplies no production screenshot pixels.
const productPages = new Set(["index", "caregivers", "providers", "product", "showcase", "walkthrough"]);

function addClasses(attributes, classes) {
  const extra = classes.split(/\s+/);
  return /\bclass="/.test(attributes)
    ? attributes.replace(/\bclass="([^"]*)"/, (_, value) => `class="${[...new Set([...value.split(/\s+/), ...extra])].filter(Boolean).join(" ")}"`)
    : `${attributes} class="${classes}"`;
}

function decorateProductFrames(html, file) {
  if (!productPages.has(String(file).replace(/\.html$/, ""))) return html;
  let result = html.replace(/<figure\b([^>]*)>([\s\S]*?)<\/figure>/g, (element, attributes, body) => {
    if (!/<img\b[^>]*\bsrc="\/images\/(?:web|responsive)\//.test(body) || !/href="\/images\/current-app\//.test(body)) return element;
    const hero = /\bm01-phone\b/.test(attributes);
    const classes = `m01-device-figure${hero ? "" : " m01-device-figure--compact"}`;
    let figureAttributes = addClasses(attributes, classes);
    if (/\bscreen-frame\b/.test(attributes)) figureAttributes = addClasses(figureAttributes, "m01-device-shell");
    let content = body.replace(/<div\b([^>]*\bclass="[^"]*\bscreen-frame\b[^"]*"[^>]*)>/g,
      (_, attrs) => `<div${addClasses(attrs, "m01-device-shell")}>`);
    content = content.replace(/<a\b([^>]*\bhref="\/images\/current-app\/[^>]+)>/,
      (_, attrs) => `<a${addClasses(attrs, `m01-device-frame${hero ? "" : " m01-device-frame--compact"}`)}>`);
    content = content.replace(/(<figcaption\b[^>]*>)([\s\S]*?)(<\/figcaption>)/, (_, open, caption, close) =>
      open + caption.replace("Genuine app example.", "Genuine Cytrea app screenshot. Demo data.")
        .replace("Actual Cytrea screen · Select to enlarge", "Genuine Cytrea app screenshot · Demo data · Select to enlarge") + close);
    return `<figure${figureAttributes}>${content}</figure>`;
  });
  result = result.replace(/<div\b([^>]*\bclass="[^"]*\bm01-proof\b[^"]*"[^>]*)>/g,
    (_, attrs) => `<div${addClasses(attrs, "m01-device-scene")}>`);
  // The retained Product tour uses sibling HTML captions rather than figcaption.
  result = result.replace(/(<p\b[^>]*\bclass="[^"]*\bimage-caption\b[^"]*"[^>]*>)([\s\S]*?)(<\/p>)/g,
    (_, open, caption, close) => open + caption.replace("Actual app screen · Select to enlarge", "Genuine Cytrea app screenshot · Demo data · Select to enlarge") + close);
  return result;
}

const deviceProvenance = Object.freeze({
  source: "Existing privacy-reviewed Cytrea application images and enlargement links",
  presentation: "One shared CSS device frame, compact gallery variant and lightweight abstract scene",
  integrity: "No image bytes, image attributes, original-image destinations or underlying product interface changed",
  reference: "Owner-supplied Cytrea Provider Jobs App Showcase.png is visual inspiration only"
});

module.exports = {decorateProductFrames, deviceProvenance};

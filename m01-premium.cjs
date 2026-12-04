"use strict";

// Build-time presentation only. The approved page copy, links, forms, gallery
// state and screenshot sources remain owned by their existing modules.
const {hiringIcons} = require("./m01-hiring-icons.cjs");
const paths = Object.freeze({
  caregiver: hiringIcons.caregiver,
  provider: hiringIcons.provider,
  profile: '<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M4 3h3M17 3h3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 10.5h5M10.5 8v5"/>',
  message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9.4 9.4 0 0 1-4-.9L3 21l1.9-5.5a9.4 9.4 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8 8 0 0 1 8 8v.5Z"/><path d="M8 10h9M8 14h6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12a20 20 0 0 0 18 0M10 13h4"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6M22 21v-2a6 6 0 0 0-4-5"/>',
  check: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 12l3 3 5-6"/>',
  store: '<path d="m3 9 2-6h14l2 6M3 9v12h18V9M3 9h18M9 21v-7h6v7"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4M11 19h2"/>',
  school: '<path d="m2 9 10-5 10 5-10 5ZM6 11v7c4 3 8 3 12 0v-7M22 9v8"/>',
  book: '<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2ZM12 6v15"/>',
  help: '<path d="M3 14v-2a9 9 0 0 1 18 0v2M3 12H2v6h4v-6ZM21 12h1v6h-4v-6ZM18 18v2a2 2 0 0 1-2 2h-4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  vision: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  access: '<circle cx="12" cy="4" r="2"/><path d="M3 9h18M12 7v7M8 22l4-8 4 8"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/>',
  idea: '<path d="M9 18h6M9 21h6M8 14a6 6 0 1 1 8 0l-1 2H9Z"/>',
  home: '<path d="m3 10 9-7 9 7v11H3ZM9 21v-7h6v7"/>'
});

const articleMap = Object.freeze({
  index: {
    "Put your experience to work": ["caregiver", "caregiver"],
    "Make room for the right conversation": ["provider", "provider"],
    "Vendor partners": ["store", "vendor"],
    "Training schools": ["school", "school"],
    "AFH Resource Center": ["book", "resource", "cta"]
  },
  caregivers: {
    "Build your profile": ["profile", "caregiver"],
    "Compare the opportunity": ["search", "caregiver"],
    "Keep the conversation moving": ["message", "caregiver"]
  },
  providers: {
    "Describe the role": ["briefcase", "provider"],
    "Review the people who apply": ["people", "provider"],
    "Talk, screen and decide": ["check", "provider"]
  },
  schools: {
    "Tell us about your school": ["school", "school"],
    "Share the caregiver pathway": ["book", "school"],
    "Help students take ownership": ["profile", "school"]
  },
  resources: {
    "Prepare a caregiver profile": ["profile", "caregiver"],
    "Make your opening clear": ["briefcase", "provider"],
    "Ask for account help safely": ["help", "resource", "cta"]
  },
  about: {
    Mission: ["compass", "resource"], Vision: ["vision", "resource"],
    Purpose: ["heart", "caregiver"], Accessibility: ["access", "caregiver"],
    Transparency: ["vision", "resource"], Trust: ["shield", "resource"],
    Innovation: ["idea", "school"], Community: ["people", "caregiver"],
    Quality: ["check", "provider"]
  },
  product: {
    "Built for AFHs": ["home", "provider"],
    "Direct by design": ["message", "caregiver"],
    "Clear responsibilities": ["check", "resource"]
  }
});

function addClasses(attributes, classes) {
  const extra = classes.split(/\s+/);
  return /\bclass="/.test(attributes)
    ? attributes.replace(/\bclass="([^"]*)"/, (_, value) => `class="${[...new Set([...value.split(/\s+/), ...extra])].filter(Boolean).join(" ")}"`)
    : `${attributes} class="${classes}"`;
}

function outlineIcon(name, tone = "resource") {
  if (!paths[name]) throw new Error(`Unknown premium icon: ${name}`);
  return `<span class="m01-card-icon m01-card-tone--${tone}" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">${paths[name]}</svg></span>`;
}

function premiumCards(html, file) {
  const key = String(file).replace(/\.html$/, "");
  let result = html.replace(/<article\b([^>]*)>([\s\S]*?)<\/article>/g, (element, attributes, body) => {
    if (/\bm01-card\b|\brole="tabpanel"/.test(attributes)) return element;
    const heading = body.match(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/)?.[1]
      .replace(/<[^>]+>/g, "").trim().replace(/\.$/, "");
    const config = articleMap[key]?.[heading];
    if (!config) return element;
    const [name, tone, variant = "light"] = config;
    return `<article${addClasses(attributes, `m01-card m01-card--${variant} m01-card-tone--${tone}`)}>${outlineIcon(name, tone)}${body}</article>`;
  });
  if (["vendor-partners", "schools"].includes(key)) {
    const tone = key === "schools" ? "school" : "vendor";
    result = result.replace(/<aside\b([^>]*\bclass="[^"]*\bm01-info-card\b[^"]*"[^>]*)>/,
      (_, attributes) => `<aside${addClasses(attributes, `m01-card m01-card--light m01-card-tone--${tone}`)}>`)
      .replace(/(<div class="visual-top">)(?!<span class="m01-card-icon)/, `$1${outlineIcon(tone === "school" ? "school" : "store", tone)}`);
  }
  // Decorate existing section titles, not hero/editorial paragraphs or forms.
  result = result.replace(/(<div\b[^>]*\bclass="[^"]*\bsection-heading\b[^"]*"[^>]*>[\s\S]*?<h2\b)([^>]*)(>)/g,
    (_, before, attributes, after) => before + addClasses(attributes, "m01-section-accent") + after);
  result = result.replace(/<div\b([^>]*\bclass="[^"]*\bfaqs\b[^"]*"[^>]*)>/g,
    (_, attributes) => `<div${addClasses(attributes, "m01-faq-group")}>`);
  return result;
}

module.exports = {premiumCards, outlineIcon};

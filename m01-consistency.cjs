"use strict";

const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const {elementByClass, elementById, path} = require("./m01-source.cjs");
const {outlineIcon} = require("./m01-premium.cjs");

const pages = ["vendor-partners", "resources"];
const baseline = "ba1f8338a74472769f159aca67c3744129515d6d";
const arrow = '<span aria-hidden="true">&rarr;</span>';

function replace(html, current, next) {
  if (!current || !html.includes(current)) throw new Error("Expected an approved M01 presentation block.");
  return html.replace(current, () => next);
}

function panel({tag = "div", classes = "", label, title, level = 2, icon, text, content = "", waves = false}) {
  return `<${tag} class="m01-service-panel ${classes}${waves ? " m01-service-waves" : ""}"><div class="m01-service-panel-content">
<p class="m01-service-kicker">${icon ? outlineIcon(...icon) : ""}<span>${label}</span></p>
<h${level} class="m01-service-title">${title}</h${level}><p class="m01-service-lead">${text}</p>${content}
</div></${tag}>`;
}

function cardForm(section, heading = "") {
  return replace(section, section.match(/<div>\s*(?=<form\b)/)?.[0],
    `<div class="m01-service-form-card">${heading ? `<h3>${heading}</h3>` : ""}\n`);
}

function vendors(html) {
  const main = elementById(html, "vendors");
  const directory = elementById(main, "vendor-directory");
  const intake = elementById(main, "vendor-intake");
  const guidance = elementByClass(intake, "partner-introduction");
  const next = elementByClass(guidance, "partner-next-steps");
  const support = elementByClass(guidance, "partner-questions");
  const banner = panel({
    classes: "m01-service-banner", label: "Cytrea Business Network", title: "Find services for your care business.", level: 1,
    text: "Discover businesses and professional services supporting the Adult Family Home community.", waves: true,
    content: `<div class="m01-service-actions"><a class="m01-service-action m01-service-action--gold" href="#vendor-intake">Become a vendor partner ${arrow}</a><a class="m01-service-link" href="#vendor-directory">Browse vendors</a></div>`
  });
  const steps = [
    ["briefcase", "caregiver", "Business &amp; contact", "Share your business and contact details."],
    ["store", "provider", "Services &amp; coverage", "Describe your services and where you work."],
    ["check", "resource", "Additional details", "Add anything else you would like us to know."]
  ];
  const guide = panel({
    tag: "aside", classes: "m01-service-guide", label: "Join the Cytrea Business Network", title: "Introduce your business.",
    text: "Share your services, service area and business contact details. Cytrea reviews applications before adding a listing.", waves: true,
    content: `<ol class="m01-guide-sections" aria-label="Application sections">${steps.map(([name, tone, heading, description], index) =>
      `<li><span class="m01-guide-number" aria-hidden="true">${index + 1}</span>${outlineIcon(name, tone)}<div><strong>${heading}</strong><p>${description}</p></div></li>`
    ).join("")}</ol>${next}<p class="m01-guide-note">A listing does not guarantee inquiries or sales.</p>${support}`
  });
  let application = replace(intake, guidance, guide);
  application = replace(application, 'class="page-width form-layout"', 'class="page-width form-layout m01-service-split"');
  application = cardForm(application);
  const listings = replace(directory, "Search name, category, or service", "Search vendors");
  return replace(html, main, `<section class="screen m01-consistency m01-marketplace" id="vendors"><div class="page-width m01-service-opening">${banner}</div>${listings}\n${application}</section>`);
}

const topics = {
  "resource-caregivers-tab": ["caregiver", "caregiver", "Prepare your profile and explore opportunities."],
  "resource-providers-tab": ["provider", "provider", "Plan a job opening and understand the hiring process."],
  "resource-help-tab": ["phone", "resource", "Find device, account and sign-in help."],
  "resource-faq-tab": ["message", "caregiver", "Find answers to common questions about Cytrea."]
};

function helpLink(classes = "") {
  return `<a class="m01-service-help ${classes}" href="/support/">${outlineIcon("help", "resource")}<span><strong>Need additional assistance?</strong><small>Contact the Cytrea support team.</small></span>${arrow}</a>`;
}

function resources(html) {
  const main = elementById(html, "resources");
  const originalGuide = elementById(main, "resource-guidance");
  const originalHub = elementByClass(main, "resources-section");
  const originalTabs = elementByClass(originalHub, "resource-switch");
  const originalFaq = elementById(originalHub, "resource-faq");
  const originalIntro = elementByClass(main, "plain-hero");
  const onboarding = elementById(main, "early-access-form");
  const accessNote = elementById(onboarding, "onboarding-access-note");
  const hero = panel({
    classes: "m01-service-banner", label: "AFH Resource Center", title: "Knowledge that empowers care.", level: 1, icon: ["book", "resource"],
    text: "Prepare your profile, plan a clear job post or find help with your Cytrea account.",
    content: `<div class="m01-resource-shortcuts"><a href="/caregivers/">${outlineIcon("caregiver", "caregiver")}<strong>For caregivers</strong>${arrow}</a><a href="/providers/">${outlineIcon("provider", "provider")}<strong>For providers</strong>${arrow}</a></div>
<div class="m01-service-actions"><a class="m01-service-link" href="#resource-guidance">Read the getting-started guide</a><a class="m01-service-link" href="/support/">Contact support</a></div>`
  });
  const tabs = originalTabs.replace(/<button\b([^>]*\bid="([^"]+)"[^>]*)>([^<]+)<\/button>/g, (whole, attrs, id, label) => {
    if (!topics[id]) return whole;
    const [name, tone, description] = topics[id];
    return `<button${attrs} aria-label="${label}" aria-describedby="${id}-description">${outlineIcon(name, tone)}<span class="m01-topic-title">${label}</span><span class="m01-topic-description" id="${id}-description">${description}</span>${arrow}</button>`;
  });
  const faqIcons = [["phone", "caregiver"], ["shield", "provider"], ["help", "resource"], ["caregiver", "caregiver"]];
  let count = 0;
  let faq = originalFaq.replace(/<summary([^>]*)>([\s\S]*?)<\/summary>/g, (_, attrs, question) => {
    const glyph = faqIcons[count++];
    if (!glyph) throw new Error("Resource questions changed; review FAQ icons before regenerating.");
    return `<summary>${outlineIcon(...glyph)}<span${attrs}>${question}</span><span class="m01-faq-state" aria-hidden="true"></span></summary>`;
  });
  if (count !== faqIcons.length) throw new Error("Expected the four approved resource FAQs.");
  faq = replace(faq, "<h3>A few common questions.</h3>", panel({
    classes: "m01-faq-intro", label: "We're here to help", title: "Frequently asked questions.", level: 3,
    icon: ["message", "caregiver"], text: "Helpful answers to common questions about Cytrea."
  }));
  faq = faq.replace(/<\/section>$/, () => helpLink("m01-service-help--dark") + "</section>");
  let hub = replace(originalHub, originalTabs, tabs);
  hub = replace(hub, originalFaq, faq);
  hub = replace(hub, '<h2 class="sr-only">Find the right help</h2>', '<div class="m01-service-section-title"><p class="overline">Explore our resources</p><h2>Find the guidance you need.</h2></div>');
  const welcome = panel({
    tag: "aside", classes: "m01-service-guide", label: "Your Cytrea journey", title: "Let&rsquo;s get you started.",
    icon: ["profile", "caregiver"], text: "Tell us your role and how to reach you. We&rsquo;ll help with your next step.", waves: true,
    content: `<ul class="m01-guide-sections">${[["phone", "Getting started with the app"], ["profile", "Profile and account assistance"], ["help", "Help navigating Cytrea"]].map(([icon, label]) =>
      `<li>${outlineIcon(icon, "resource")}<strong>${label}</strong></li>`).join("")}</ul><div class="m01-guide-information">${accessNote}<a class="m01-service-link" href="/#download">Choose your device ${arrow}</a></div>`
  });
  let request = replace(onboarding, elementByClass(onboarding, "form-intro"), welcome);
  request = replace(request, 'class="page-width form-layout support-panel"', 'class="page-width form-layout m01-service-split"');
  request = cardForm(request, "Request onboarding help");
  let result = replace(main, originalIntro, `<div class="page-width m01-service-opening">${hero}</div>`);
  result = replace(result, originalGuide, "");
  result = replace(result, originalHub, hub + originalGuide + `<div class="page-width m01-service-support">${helpLink()}</div>`);
  result = replace(result, onboarding, request);
  return replace(html, main, result.replace('class="screen" id="resources"', 'class="screen m01-consistency m01-resources" id="resources"'));
}

function applyConsistency(html, file) {
  if (file === "vendor-partners") return vendors(html);
  if (file === "resources") return resources(html);
  return html;
}

if (require.main === module) {
  const check = process.argv.includes("--check");
  for (const page of pages) {
    const filename = `${page}.html`;
    const original = execFileSync("git", ["show", `${baseline}:${filename}`], {cwd: __dirname, encoding: "utf8"});
    const generated = applyConsistency(original, page);
    const output = path.join(__dirname, filename);
    if (!check) fs.writeFileSync(output, generated);
    else if (fs.readFileSync(output, "utf8").replace(/\r\n/g, "\n") !== generated) throw new Error(`${filename} differs from the scoped generation.`);
  }
  console.log(`${check ? "Verified" : "Generated"} vendor and resource presentation against ${baseline}.`);
}
module.exports = {applyConsistency};

"use strict";

// Build-time presentation only. Existing support wording and contact contracts
// are reused from the retained support main, rather than rewritten here.
const {elementByClass} = require("./m01-source.cjs");
const {outlineIcon} = require("./m01-premium.cjs");

const topicStyles = Object.freeze([
  ["Account and Login Issues", "profile", "caregiver"],
  ["Caregiver Profile Setup", "caregiver", "caregiver"],
  ["Provider Job Posting", "provider", "provider"],
  ["Applications and Messaging", "message", "provider"],
  ["Hire Offers, Payment, and Contact Unlock", "check", "provider"],
  ["Privacy or Data Requests", "shield", "resource"]
]);
const emailIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';

function inner(element) {
  return element.replace(/^<[a-z][\w:-]*\b[^>]*>/i, "").replace(/<\/[a-z][\w:-]*>\s*$/i, "");
}

function sectionByHeading(main, heading) {
  const sections = [...main.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)];
  const element = sections.find(match => match[0].includes(`<h2>${heading}</h2>`))?.[0];
  if (!element) throw new Error(`Expected retained support section: ${heading}`);
  return element;
}

function supportPresentation(main) {
  const hero = elementByClass(main, "page-hero");
  const contact = sectionByHeading(main, "Contact Support");
  const topics = sectionByHeading(main, "Help Topics");
  const reminder = sectionByHeading(main, "Important Hiring Reminder");
  const emailPanel = elementByClass(main, "side-card");
  if (!hero || !emailPanel || !main.startsWith('<main id="content"')) throw new Error("Expected retained support main and contact panel.");

  const topicCards = [...topics.matchAll(/<div class="topic-card">([\s\S]*?)<\/div>/g)];
  if (topicCards.length !== topicStyles.length) throw new Error("Retained support topic count changed.");
  const cards = topicCards.map(([element, body], index) => {
    const [title, icon, tone] = topicStyles[index];
    if (!body.includes(`<h3>${title}</h3>`)) throw new Error(`Retained support topic changed: ${title}`);
    return `<article class="m01-card m01-card--light m01-support-topic m01-card-tone--${tone}">${outlineIcon(icon, tone)}${body}</article>`;
  }).join("");

  const heroCopy = inner(hero)
    .replace(/<p class="eyebrow">[\s\S]*?<\/p>/, element => `<div class="m01-support-hero-eyebrow">${outlineIcon("help", "resource")}${element}</div>`)
    .replace('<h1 id="support-title">', '<h1 id="support-title" class="m01-presentation-heading">');
  const emailCopy = inner(emailPanel)
    .replace("<h2>", '<h2 id="support-email-title">')
    .replace('class="email-link"', 'class="email-link m01-support-email-action button primary"')
    .replace('>support@cytrea.com</a>', `>${emailIcon}<span>support@cytrea.com</span></a>`);
  const contactCopy = inner(contact).replace("<h2>", '<h2 id="support-contact-title" class="m01-presentation-heading">');
  const reminderCopy = inner(reminder).replace("<h2>", '<h2 id="support-reminder-title" class="m01-presentation-heading">');

  const result = `<main id="content" class="m01-presentation m01-support">
<section class="m01-presentation-hero m01-surface--navy m01-support-hero" aria-labelledby="support-title"><div class="wrap m01-support-hero-grid"><div class="m01-support-introduction">${heroCopy}</div><aside class="m01-support-email-panel" aria-label="Support contact" aria-labelledby="support-email-title">${emailCopy}</aside></div></section>
<section class="m01-surface--aqua-mist m01-support-topics" aria-labelledby="support-topics-title"><div class="wrap"><h2 id="support-topics-title" class="m01-presentation-heading">Help Topics</h2><div class="m01-support-topic-grid">${cards}</div></div></section>
<section class="m01-surface--editorial m01-support-contact" aria-labelledby="support-contact-title"><div class="wrap m01-support-contact-grid"><div class="m01-support-request">${contactCopy}</div><aside class="m01-support-resource m01-surface--navy" aria-labelledby="support-resource-title">${outlineIcon("book", "resource")}<h2 id="support-resource-title">AFH Resource Center</h2><a class="m01-support-resource-action" href="/resources/">Explore the AFH Resource Center</a></aside></div></section>
<section class="m01-surface--ivory-aqua m01-support-reminder" aria-labelledby="support-reminder-title"><div class="wrap"><div class="m01-support-reminder-content">${reminderCopy}</div></div></section>
</main>`;

  // Fail closed if a future retained-page change would lose or rewrite any
  // approved support paragraph, including qualifications, dates and reminders.
  const paragraphs = html => (html.match(/<p\b[^>]*>[\s\S]*?<\/p>/g) || []).map(value => value.trim()).sort();
  if (JSON.stringify(paragraphs(main)) !== JSON.stringify(paragraphs(result))) throw new Error("Support presentation must preserve every retained paragraph verbatim.");
  return result;
}

module.exports = {supportPresentation};

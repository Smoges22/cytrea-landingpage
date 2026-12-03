"use strict";

function informationPanel({ tone = "", label, title, introduction, items, note }) {
  return `<aside class="role-visual ${tone} m01-info-card" aria-label="${label}"><div class="visual-top"><span>${label}</span></div><div class="visual-content"><div class="visual-title">${title}</div><p>${introduction}</p>${items.map(([heading, text]) => `<div class="visual-row"><div><strong>${heading}</strong><small>${text}</small></div></div>`).join("")}</div>${note ? `<p class="visual-caption">${note}</p>` : ""}</aside>`;
}

function faq(items) {
  return `<div class="faqs">${items.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join("")}</div>`;
}

function partnerPages({ views, original, elementById }) {
  const vendorSource = original["vendor-partners.html"];
  const resourcesSource = original["resources.html"];
  if (!vendorSource || !resourcesSource) throw new Error("Original partner and resource pages are required.");

  let directory = elementById(vendorSource, "vendor-directory");
  let intake = elementById(vendorSource, "vendor-intake");
  if (!directory || !intake) throw new Error("The existing vendor directory and intake must be preserved.");
  directory = directory.replace("Existing Vendor Partners.", "Explore vendor partners.");

  // Edit presentation around the form, retaining its fields, transport and adapter.
  // The optional file input had no name and uploaded no bytes. Keep it disabled
  // and hidden for vendor-intake.js compatibility; Logo File Name remains empty.
  const logoPanel = /<div class="logo-panel form-span">[\s\S]*?<\/label>\s*<\/div>/;
  if (!logoPanel.test(intake)) throw new Error("Expected the legacy vendor logo panel.");
  intake = intake.replace(logoPanel, `<div class="logo-panel form-span"><p class="form-help" id="vendor-logo-help">No logo is needed to apply. If we need one for your listing, we’ll ask you directly.</p><input id="vendor-logo-input" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.pdf" aria-describedby="vendor-logo-help" hidden disabled aria-hidden="true" tabindex="-1" /></div>`)
    .replace("Optional: add anything else Cytrea should know, including a public logo file link if helpful.", "Optional: add anything else Cytrea should know.");
  const introduction = /<div class="form-intro partner-introduction">[\s\S]*?<\/div>(?=<div>\s*<form\b)/;
  if (!introduction.test(intake)) throw new Error("Expected the vendor application introduction.");
  intake = intake.replace(introduction, `<div class="form-intro partner-introduction"><p class="overline">List your business</p><h2>Tell providers what you offer.</h2><p class="partner-introduction-lead">Share your services, service area and business contact details. Cytrea reviews applications before adding a listing.</p><div class="partner-next-steps"><h3>What happens next</h3><ol><li>Send your application.</li><li>Cytrea reviews your business information.</li><li>We contact you about next steps.</li></ol></div><p>A listing does not guarantee inquiries or sales.</p><div class="partner-questions"><span>Questions?</span><a class="email-link" href="mailto:support@cytrea.com">support@cytrea.com</a></div></div>`);

  const vendors = `<section class="screen" id="vendors"><div class="role-hero"><div class="wrap role-grid"><div><p class="eyebrow">Vendor partnerships</p><h1>Be discovered by care businesses.</h1><p class="lead">Help Adult Family Home providers understand your services and reach your business directly.</p><div class="actions"><a class="button primary" href="#vendor-intake">Apply for a listing</a><a class="button secondary" href="#vendor-directory">Browse vendors</a></div></div>${informationPanel({
    tone: "vendor-tone", label: "YOUR BUSINESS, CLEARLY PRESENTED", title: "Make it easier to find the right service.",
    introduction: "A useful listing gives providers the information they need to start a conversation.",
    items: [["What you offer", "Your service category and a clear business description"], ["Where you work", "The service area you provide"], ["How to reach you", "Your business website, phone and email"]]
  })}</div></div>${directory}\n${intake}</section>`;

  const schools = `<section class="screen" id="schools"><div class="role-hero"><div class="wrap role-grid"><div><p class="eyebrow">Training school partnerships</p><h1>You train caregivers. We help them take the next step.</h1><p class="lead">Introduce your CNA/NAC, HCA or other caregiver training graduates to Cytrea’s free caregiver app. Help them turn their training and experience into a profile they can use to explore AFH jobs.</p><div class="actions"><a class="button primary" href="/support/">Discuss a school introduction</a><a class="button secondary" href="/caregivers/">See the caregiver journey</a></div></div>${informationPanel({
    tone: "school-tone", label: "A PRACTICAL NEXT STEP", title: "Give graduates a clear place to begin.",
    introduction: "Start with the caregiver information and app walkthrough already available on Cytrea.",
    items: [["Understand the app", "Show how profiles, job discovery and applications work"], ["Prepare to get started", "Help graduates gather their experience, availability and relevant credentials"], ["Let graduates lead", "Each person creates an account and chooses where to apply"]],
    note: "Caregiver access is free. Employment is not guaranteed."
  })}</div></div><div class="wrap block"><div class="section-heading"><div><p class="eyebrow">Getting started together</p><h2>A simple introduction for your graduates.</h2></div></div><div class="steps"><article><h3>Tell us about your school.</h3><p>Contact Cytrea with your school name, training programs and the best person to speak with. We can discuss whether an introduction fits your graduates’ needs.</p></article><article><h3>Share the caregiver pathway.</h3><p>Use the caregiver page and <a class="text-link" href="/walkthrough/?role=caregiver">step-by-step app guide</a> to explain profile setup, job discovery and applying.</p></article><article><h3>Help students take ownership.</h3><p>Graduates download the app and manage their own profiles and applications. They review each job’s requirements and decide which opportunities to pursue.</p></article></div></div><div class="band-soft"><div class="wrap block detail-grid"><div><p class="eyebrow">For school directors</p><h2>Clear expectations from the start.</h2><p>Introductions are free during this initial partnership period. Contact us before presenting Cytrea to a class so we can discuss the right starting point.</p></div>${faq([
    ["What can we share with graduates now?", 'The <a href="/caregivers/">caregiver page</a>, <a href="/walkthrough/?role=caregiver">app guide</a> and <a href="/#download">device download choices</a> explain how to get started.'],
    ["Do we send student records to Cytrea?", "No student records are collected on this website. Each graduate enters their own information in their own app account."],
    ["Does an introduction guarantee a job?", "No. Providers review applications, verify qualifications and make their own hiring decisions."]
  ])}</div></div></section>`;

  const oldMain = elementById(resourcesSource, "content");
  if (!oldMain) throw new Error("The existing resources help and onboarding content is required.");
  const retainedResources = oldMain
    .replace(/^<main\b[^>]*>/, "")
    .replace(/<\/main>\s*$/, "")
    .replace(/^\s*<section class="page-opening[^\"]*">[\s\S]*?<\/section>/, "");
  if (/<h1\b/i.test(retainedResources) || !retainedResources.includes('id="waitlist-form"') || !retainedResources.includes('id="resource-caregivers"')) {
    throw new Error("The existing resource tabs and onboarding form must remain intact.");
  }
  const resources = `<section class="screen" id="resources"><div class="plain-hero"><div class="wrap"><p class="eyebrow">AFH Resource Center</p><h1>Practical support for your next step.</h1><p class="lead">Prepare your profile, plan a clear job post or find help with your Cytrea account.</p><div class="actions"><a class="button primary" href="#resource-guidance">Read the getting-started guide</a><a class="button secondary" href="/support/">Contact support</a></div></div></div><div class="wrap block m01-resource-guidance" id="resource-guidance"><div class="section-heading"><div><p class="eyebrow">Before you begin</p><h2>A little preparation helps.</h2></div></div><div class="steps"><article><h3>Prepare a caregiver profile.</h3><p>Gather your work experience, availability, preferred work locations and credentials relevant to the roles you want. Add your information in the app, then review each job’s qualifications, schedule and pay before applying.</p><a class="text-link" href="/caregivers/">Caregiver guidance</a></article><article><h3>Make your opening clear.</h3><p>Describe the role, location, schedule, compensation and required qualifications. Review the information applicants share with you, confirm their credentials and complete your own screening before making a hiring decision.</p><a class="text-link" href="/providers/">Provider guidance</a></article><article><h3>Ask for account help safely.</h3><p>Use the help options below for profile, application or sign-in questions. Do not send passwords, credential documents or someone else’s private information through the website help form.</p><a class="text-link" href="/support/">Find support</a></article></div><p class="scope-note">Cytrea helps people connect. Providers remain responsible for screening and employment decisions. This app guidance is not legal, regulatory or clinical advice.</p></div>${retainedResources}</section>`;

  // Preserve the approved first-person story and identity. The CTO directed
  // omission of unconfirmed degree wording; do not replace it with new claims.
  const degreeParagraph = "<p>My professional background combines healthcare and technology. I earned a bachelor's degree in Pharmacy and later completed a master's degree in Cybersecurity and Computer Engineering.</p>";
  if (!views.about.includes(degreeParagraph)) throw new Error("Expected the approved founder paragraph for the scoped title omission.");
  const about = views.about.replace(degreeParagraph, "<p>My professional background combines healthcare and technology.</p>");
  return { vendors, schools, resources, about };
}

module.exports = { partnerPages };

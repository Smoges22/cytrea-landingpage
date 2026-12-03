"use strict";

function appendToView(view, content) {
  if (!/<\/section>\s*$/.test(view)) throw new Error("Expected a complete M01 view section.");
  return view.replace(/<\/section>\s*$/, `${content}</section>`);
}

function informationPanel(view, { tone = "", label, title, introduction, items, note }) {
  const visual = /<div class="role-visual[^\"]*">[\s\S]*?<p class="visual-caption">[\s\S]*?<\/p><\/div>/;
  if (!visual.test(view)) throw new Error(`Missing expected partner visual: ${label}`);
  const panel = `<aside class="role-visual ${tone} m01-info-card" aria-label="${label}"><div class="visual-top"><span>${label}</span></div><div class="visual-content"><div class="visual-title">${title}</div><p>${introduction}</p>${items.map(([heading, text]) => `<div class="visual-row"><div><strong>${heading}</strong><small>${text}</small></div></div>`).join("")}</div><p class="visual-caption">${note}</p></aside>`;
  return view.replace(visual, panel);
}

function partnerPages({ views, original, elementById }) {
  const vendorSource = original["vendor-partners.html"];
  const resourcesSource = original["resources.html"];
  if (!vendorSource || !resourcesSource) throw new Error("Original partner and resource pages are required.");

  let vendors = informationPanel(views.vendors, {
    tone: "vendor-tone",
    label: "VENDOR PARTNERSHIPS",
    title: "Help providers find your business.",
    introduction: "Share useful information about the services you offer to Adult Family Homes.",
    items: [
      ["Your business", "Business name, service category and service area"],
      ["Relevant information", "A clear description of your products or services"],
      ["Business contact options", "Existing website, phone and email links"],
    ],
    note: "Listing applications are subject to review. Visibility does not guarantee inquiries or sales.",
  });
  vendors = vendors
    .replaceAll('href="#vendor-inquiry"', 'href="/vendor-partners/#vendor-intake"')
    .replace("Explore partnership inquiry", "Apply to join the directory")
    .replace("Preview vendor inquiry", "Start a vendor application")
    .replace("Example categories only. No fictional companies or promises of leads, sales or paid visibility.", "Explore service categories and the existing partner directory below.");
  const directory = elementById(vendorSource, "vendor-directory");
  const intake = elementById(vendorSource, "vendor-intake");
  if (!directory || !intake) throw new Error("The existing vendor directory and intake must be preserved.");
  vendors = appendToView(vendors, `${directory}\n${intake}\n`);

  let schools = informationPanel(views.schools, {
    tone: "school-tone",
    label: "TRAINING SCHOOL PARTNERSHIPS",
    title: "A conversation about your graduates.",
    introduction: "Explore how your school can introduce caregivers to the existing Cytrea app.",
    items: [
      ["Tell us about your program", "Contact Cytrea through the existing support channel"],
      ["Introduce the caregiver pathway", "Share how profiles, applications and conversations work"],
      ["Keep students in control", "Graduates choose opportunities and apply through their own accounts"],
    ],
    note: "No student records are collected on this page. Employment is not guaranteed.",
  });
  schools = schools
    .replaceAll('href="#school-inquiry"', 'href="/support/"')
    .replace("Explore school partnership", "Discuss a school partnership")
    .replace("Initial partnership intake and review.", "Contact Cytrea through the existing support channel.")
    .replace("No individual student data is shared by this prototype.", "No student information is collected or shared through this page.");

  let resources = informationPanel(views.resources, {
    label: "APP HELP &amp; RESOURCES",
    title: "Find your next step.",
    introduction: "Start with the existing app help and role-specific guidance below.",
    items: [
      ["Caregiver onboarding", "Profile setup, credential sharing and the application workflow"],
      ["Provider hiring", "Job posts, applicant review and screening responsibilities"],
      ["Account support", "Device availability, sign-in help and privacy information"],
    ],
    note: "Educational topics are previews. They are not regulatory, legal or clinical advice.",
  });
  resources = resources
    .replace("Explore clear starting points for caregiver onboarding, AFH recruitment and official Washington resources.", "Explore clear starting points for caregiver onboarding, AFH recruitment and app support.")
    .replace("Content structure preview. Not regulatory or clinical advice.", "Topic previews, with app help and FAQs below. Source-reviewed educational articles are not yet available. This is not regulatory or clinical advice.")
    .replace("Choose your device or use existing verified support channels. This preview does not change availability.", "Choose your device or use the existing support channels below for current app availability.");
  const oldMain = elementById(resourcesSource, "content");
  if (!oldMain) throw new Error("The existing resources help and onboarding content is required.");
  const retainedResources = oldMain
    .replace(/^<main\b[^>]*>/, "")
    .replace(/<\/main>\s*$/, "")
    .replace(/^\s*<section class="page-opening[^\"]*">[\s\S]*?<\/section>/, "");
  if (/<h1\b/i.test(retainedResources)) throw new Error("The retained resources must not duplicate the page heading.");
  if (!retainedResources.includes('id="waitlist-form"') || !retainedResources.includes('id="resource-caregivers"')) {
    throw new Error("Existing resources tabs and onboarding form must remain intact.");
  }
  resources = appendToView(resources, retainedResources);

  // Keep the owner-approved narrative verbatim. Publication still requires the
  // separate academic-title/leadership confirmation recorded in the handoff.
  const about = views.about;
  return { vendors, schools, resources, about };
}

module.exports = { partnerPages };

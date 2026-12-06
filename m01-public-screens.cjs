"use strict";

// Owner/CTO privacy delta 7369313407. Original pixels are archived privately;
// these files must not be displayed, enlarged or included in public output.
const portraitFamilies = [
  "caregiver/caregiver-dashboard",
  "provider/provider-applicant-review",
  "provider/provider-checks-applicants"
];
const excludedPaths = portraitFamilies.flatMap(family => [
  `images/current-app/${family}.png`, `images/web/${family}.webp`,
  `images/responsive/${family}-320.webp`, `images/responsive/${family}-560.webp`
]).concat([
  "images/current-app/caregiver/caregiver-profile.png",
  "images/web/caregiver/caregiver-profile.webp"
]);
const replacements = {
  "caregiver/caregiver-dashboard": "caregiver/caregiver-builing-profile",
  "provider/provider-applicant-review": "provider/provider-dashboard",
  "provider/provider-checks-applicants": "provider/provider-review-applicants"
};
const replacementAlt = {
  "caregiver/caregiver-dashboard": "Caregiver work preferences in the Cytrea app",
  "provider/provider-applicant-review": "Provider hiring overview in the Cytrea app",
  "provider/provider-checks-applicants": "Provider applicant-review entry point in the Cytrea app"
};
const {elementById} = require("./m01-source.cjs");
function editById(html, id, edit) {
  const element = elementById(html, id);
  return element ? html.replace(element, edit(element)) : html;
}

function publicScreens(html) {
  let result = html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g, figure => {
    const family = Object.keys(replacements).find(key => figure.includes(key));
    return family ? figure.replace(/(<figcaption\b[^>]*>)[\s\S]*?(<\/figcaption>)/, `$1${replacementAlt[family]}. Genuine demo screen. Select to enlarge.$2`) : figure;
  });
  result = editById(result, "product-tour-caregiver-dashboard", block => block
    .replace("Your next step, within reach.", "Set your work preferences.")
    .replace("Find your profile, applications, and conversations in one place.", "Add your shift preferences and skills to your caregiver profile.")
    .replace('class="overline">Dashboard', 'class="overline">Work preferences')
    .replace("Profile and applications", "Shift preferences").replace("Conversations", "Skills and preferences"));
  result = editById(result, "product-tour-caregiver-dashboard-tab", block => block.replace("</span>Dashboard", "</span>Work preferences"));
  result = editById(result, "product-tour-provider-applicants", block => block
    .replace("Move from application to conversation.", "Start your applicant review.")
    .replace("Review applicants and reach out directly from your hiring workflow.", "Open applicant review from your provider dashboard, then review shared information in the app."));
  result = editById(result, "product-tour-provider-profile", block => block
    .replace("Discover caregivers in one place.", "Keep hiring activity in view.")
    .replace("Browse the caregiver list and choose a profile to learn more.", "Return to the provider overview to see open roles and application activity.")
    .replace("Caregiver list", "Hiring overview").replaceAll("Available caregivers", "Provider hiring overview")
    .replace("View caregiver profiles", "Hiring activity"));
  result = editById(result, "product-tour-provider-profile-tab", block => block.replace("</span>Caregiver list", "</span>Hiring overview"));
  result = editById(result, "caregiver-experience", block => block
    .replace("Your next step, within reach.", "Make your preferences clear.")
    .replace("Keep your profile, applications, and conversations close as you look for your next role.", "Set your shift preferences and share the skills you bring to your next role."));
  result = editById(result, "applicant-review", block => block
    .replace("See the person behind the application.", "Start with the hiring overview.")
    .replace("Review applicant cards, open a caregiver profile, or start a conversation from the same place.", "Open applicant review from your provider dashboard. Review profiles and shared credentials privately in the app."));
  result = editById(result, "walk-provider-step-3", block => block
    .replace("See the caregivers who applied to your opening and review their applicant cards.", "From the provider overview, open applicants for the role and review their submitted information in the app."));
  result = editById(result, "walk-provider-step-4", block => block
    .replace("Open View Profile from a caregiver card to learn more before moving forward.", "Review each caregiver’s profile and shared credentials in the app before moving forward. The related screen shows the provider hiring overview."));
  result = result.replace(/<img\b[^>]*>/g, tag => {
    const family = Object.keys(replacements).find(key => tag.includes(`/images/web/${key}.webp`) || tag.includes(`/images/responsive/${key}-`));
    return family ? tag.replace(/alt="[^\"]*"/, `alt="${replacementAlt[family]}"`) : tag;
  });
  result = result.replace(/<a\b[^>]*>/g, tag => {
    const family = Object.keys(replacements).find(key => tag.includes(`/images/current-app/${key}.png`));
    return family ? tag.replace(/aria-label="[^\"]*"/, `aria-label="Enlarge: ${replacementAlt[family]}"`) : tag;
  });
  for (const [before, after] of Object.entries(replacements)) result = result.split(before).join(after);
  return result;
}

module.exports = {portraitFamilies, excludedPaths, replacements, replacementAlt, publicScreens};

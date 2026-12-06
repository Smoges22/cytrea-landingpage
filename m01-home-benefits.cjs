"use strict";

// Homepage presentation only. These are the four existing public benefit claims.
const {hiringIcons} = require("./m01-hiring-icons.cjs");
const benefits = Object.freeze([
  {
    label: "Washington AFH focus", tone: "aqua",
    path: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'
  },
  {label: "Free caregiver access", tone: "mint", path: hiringIcons.caregiver},
  {
    label: "Direct conversations", tone: "gold",
    path: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9.4 9.4 0 0 1-4-.9L3 21l1.9-5.5a9.4 9.4 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8 8 0 0 1 8 8v.5Z"/><path d="M8 10h9M8 14h6"/>'
  },
  {
    label: "One reusable profile", tone: "aqua",
    path: '<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M4 3h3M17 3h3"/>'
  }
]);

function homeBenefits() {
  return `<section class="m01-home-benefits" aria-label="Cytrea benefits"><div class="wrap"><ul class="m01-home-benefits-grid" role="list">${benefits.map(({label, tone, path}) => `<li class="m01-home-benefit m01-home-benefit--${tone}"><span class="m01-home-benefit-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">${path}</svg></span><span class="m01-home-benefit-label">${label}</span></li>`).join("")}</ul></div></section>`;
}

module.exports = {homeBenefits};

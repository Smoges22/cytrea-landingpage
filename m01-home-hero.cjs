"use strict";

// Reuse approved screenshot pixels and the shared device/enlargement system.
function homeHeroProof({screen, proof}) {
  const device = (role, image, caption, eager) => screen(role, image, caption, eager)
    .replace('class="m01-phone screen-frame"', `class="m01-phone screen-frame m01-hero-device--${role}"`)
    .replace(/sizes="[^"]*"/, 'sizes="(max-width: 359px) 250px, (max-width: 699px) 280px, 260px"')
    .replace('<a ', '<a aria-describedby="hero-screen-disclosure" ')
    .replace(/<figcaption>[\s\S]*?<\/figcaption>/, `<figcaption><strong class="m01-hero-role-label">${role === "caregiver" ? "Caregivers" : "Providers"}</strong><span>${caption}</span></figcaption>`);
  return proof([
    device("caregiver", "caregiver-job-search", "Discover caregiver jobs", true),
    device("provider", "provider-jobs", "Manage your job posts", false),
    '<p class="m01-hero-disclosure" id="hero-screen-disclosure">Genuine app screenshots · Demo data · Tap or select to enlarge.</p>'
  ], "m01-hero-proof m01-hero-dual");
}

module.exports = {homeHeroProof};

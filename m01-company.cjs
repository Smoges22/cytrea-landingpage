"use strict";

// Corporate copy from the owner-approved public narrative at 84799f35203ba099362ed96ea809e455c7aa462d.
// Personal biography belongs exclusively to the dedicated Founder page.
const {outlineIcon} = require("./m01-premium.cjs");

const companyHead = `<title>About Cytrea | Our Mission and Care Community</title>
<meta name="description" content="Cytrea is a healthcare workforce platform connecting caregivers, Adult Family Home providers, vendors and training schools.">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="https://cytrea.com/about/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Cytrea">
<meta property="og:title" content="About Cytrea | Our Mission and Care Community">
<meta property="og:description" content="Building a stronger care community through a connected healthcare workforce platform.">
<meta property="og:url" content="https://cytrea.com/about/">
<meta property="og:image" content="https://cytrea.com/images/social/cytrea-social-preview.png" data-download-social="image">
<meta name="twitter:card" content="summary_large_image">`;

const audiences = [
  ["Caregivers", "Discover employment opportunities, build professional profiles and connect directly with Adult Family Home providers without paying to access jobs.", "caregiver", "caregiver"],
  ["Providers", "Organize recruitment, review caregiver profiles and connect with potential employees through a platform designed around Adult Family Home needs.", "provider", "provider"],
  ["Vendors", "Connect businesses and service professionals with the Adult Family Home community.", "store", "vendor"],
  ["Training schools", "Build partnerships that help caregiver students transition from education into meaningful employment opportunities.", "school", "school"]
];
const foundations = [
  ["Our Mission", "Simplify caregiver hiring and create accessible employment opportunities through technology built for the care community.", "compass", "resource"],
  ["Our Vision", "Become a trusted, connected workforce ecosystem supporting caregivers, providers, training schools and industry partners.", "vision", "resource"],
  ["Our Purpose", "Strengthen care communities by improving the way people find work, recruit talent and connect.", "heart", "caregiver"]
];
const values = [
  ["Accessibility", "Employment opportunities should remain free for caregivers.", "access", "caregiver"],
  ["Transparency", "Clear expectations, pricing and hiring processes.", "vision", "resource"],
  ["Trust", "Responsible handling of information and honest communication.", "shield", "resource"],
  ["Innovation", "Practical technology that solves real problems.", "idea", "school"],
  ["Community", "Sustainable relationships across the care industry.", "people", "caregiver"],
  ["Quality", "Supporting stronger care teams through better connections.", "check", "provider"]
];

const companyBody = `<section class="screen m01-company m01-presentation" id="about">
<div class="plain-hero m01-presentation-hero m01-surface--navy"><div class="wrap m01-company-intro m01-company-hero-grid"><div class="m01-company-hero-copy"><p class="eyebrow">About Cytrea</p><h1 class="m01-presentation-heading">Building a stronger care community</h1><p class="lead">Cytrea is a healthcare workforce platform designed to simplify caregiver recruitment, create accessible employment opportunities and connect the businesses that support Adult Family Homes.</p><p>Founded in Washington State, Cytrea was created to address the real challenges caregivers and providers experience in a fragmented hiring system.</p><p>We believe technology should make recruitment simpler, communication more transparent and employment opportunities more accessible.</p></div><figure class="m01-company-ecosystem" aria-labelledby="company-ecosystem-caption"><svg class="m01-ecosystem-connectors" viewBox="0 0 440 276" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M220 138 100 32M220 138 340 32M220 138 100 244M220 138 340 244"/></svg><div class="m01-ecosystem-center" aria-hidden="true"><strong>Cytrea</strong><span>ONE PLATFORM</span></div><ul class="m01-ecosystem-list" role="list">${audiences.map(([title, , , tone]) => `<li class="m01-ecosystem-node m01-ecosystem-node--${tone}"><span>${title}</span></li>`).join("")}</ul><figcaption class="sr-only" id="company-ecosystem-caption">Cytrea brings together four essential parts of the care community:</figcaption></figure></div></div>
<section class="m01-surface--ivory-aqua" aria-labelledby="company-platform-title"><div class="wrap block"><div class="section-heading"><div><h2 id="company-platform-title" class="m01-presentation-heading">One connected platform</h2><p>Cytrea brings together four essential parts of the care community:</p></div></div><div class="feature-duo m01-company-audiences">${audiences.map(([title, copy, icon, tone]) => `<article class="m01-card m01-card--light m01-card-tone--${tone}">${outlineIcon(icon, tone)}<h3>${title}</h3><p>${copy}</p></article>`).join("")}</div></div></section>
<section class="m01-surface--ivory-aqua" aria-labelledby="company-afh-title"><div class="wrap block m01-company-editorial m01-company-afh"><div class="section-heading"><div>${outlineIcon("home", "provider")}<h2 id="company-afh-title" class="m01-presentation-heading">Built specifically for Adult Family Homes</h2></div></div><div class="m01-company-afh-copy"><p>Unlike general employment platforms, Cytrea began with a focused understanding of the Adult Family Home industry.</p><p>Our approach is shaped by practical experience in residential care, caregiver recruitment, healthcare and technology.</p><p>We understand that behind every job opening is a care team, a caregiver seeking opportunity and residents who depend on quality care.</p></div></div></section>
<section class="wrap block m01-company-foundations" aria-label="Mission, vision and purpose"><div class="steps">${foundations.map(([title, copy, icon, tone], index) => `<article class="m01-card m01-card--dark m01-card-tone--${tone} m01-company-foundation m01-company-foundation--${index}">${outlineIcon(icon, ["caregiver", "provider", "resource"][index])}<h2 class="m01-presentation-heading">${title}</h2><p>${copy}</p></article>`).join("")}</div></section>
<section class="m01-surface--editorial" aria-labelledby="company-values-title"><div class="wrap block"><div class="section-heading"><div><h2 id="company-values-title" class="m01-presentation-heading">Our Core Values</h2></div></div><ul class="steps m01-company-values" role="list">${values.map(([title, copy, icon, tone]) => `<li class="m01-card m01-card--light m01-card-tone--${tone}">${outlineIcon(icon, tone)}<p><strong>${title}:</strong> ${copy}</p></li>`).join("")}</ul></div></section>
<section class="m01-surface--navy m01-company-closing" aria-labelledby="company-local-title"><div class="wrap block m01-company-editorial"><div class="section-heading"><div><h2 id="company-local-title" class="m01-presentation-heading">Starting locally. Thinking bigger.</h2></div></div><p>Our journey began in Washington State. Our long-term ambition is to build a sustainable platform that creates lasting value for the broader care community.</p><div class="m01-company-next"><p><strong>Built from industry experience. Designed around real needs.</strong></p><p><strong>Cytrea — One Platform. More Opportunities.</strong></p><a class="button primary" href="/meet-the-founder/">Meet the Founder</a></div></div></section>
</section>`;

const companyProvenance = Object.freeze({
  authorityCommit: "84799f35203ba099362ed96ea809e455c7aa462d",
  source: "CYTREA-PUBLIC-COMPANY-FOUNDER-NARRATIVES-v1.0.md: Page 1 — About Cytrea",
  wording: "All approved corporate narrative paragraphs, headings, audience labels and six colon-labeled values retained verbatim.",
  separation: "Corporate voice only; the personal narrative is linked on /meet-the-founder/.",
  additions: "Page-navigation label and factual metadata only; no new public narrative, portrait, credential or executive designation."
});

module.exports = {companyBody, companyHead, companyProvenance};

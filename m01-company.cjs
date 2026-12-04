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

const companyBody = `<section class="screen m01-company" id="about">
<div class="plain-hero"><div class="wrap m01-company-intro"><p class="eyebrow">About Cytrea</p><h1>Building a stronger care community</h1><p class="lead">Cytrea is a healthcare workforce platform designed to simplify caregiver recruitment, create accessible employment opportunities and connect the businesses that support Adult Family Homes.</p><p>Founded in Washington State, Cytrea was created to address the real challenges caregivers and providers experience in a fragmented hiring system.</p><p>We believe technology should make recruitment simpler, communication more transparent and employment opportunities more accessible.</p></div></div>
<section class="wrap block" aria-labelledby="company-platform-title"><div class="section-heading"><div><h2 id="company-platform-title">One connected platform</h2><p>Cytrea brings together four essential parts of the care community:</p></div></div><div class="feature-duo m01-company-audiences">${audiences.map(([title, copy, icon, tone]) => `<article class="m01-card m01-card--light m01-card-tone--${tone}">${outlineIcon(icon, tone)}<h3>${title}</h3><p>${copy}</p></article>`).join("")}</div></section>
<section class="wrap block m01-company-editorial" aria-labelledby="company-afh-title"><div class="section-heading"><div><h2 id="company-afh-title">Built specifically for Adult Family Homes</h2></div></div><p>Unlike general employment platforms, Cytrea began with a focused understanding of the Adult Family Home industry.</p><p>Our approach is shaped by practical experience in residential care, caregiver recruitment, healthcare and technology.</p><p>We understand that behind every job opening is a care team, a caregiver seeking opportunity and residents who depend on quality care.</p></section>
<section class="wrap block m01-company-foundations" aria-label="Mission, vision and purpose"><div class="steps">${foundations.map(([title, copy, icon, tone]) => `<article class="m01-card m01-card--light m01-card-tone--${tone}">${outlineIcon(icon, tone)}<h2>${title}</h2><p>${copy}</p></article>`).join("")}</div></section>
<section class="wrap block" aria-labelledby="company-values-title"><div class="section-heading"><div><h2 id="company-values-title">Our Core Values</h2></div></div><ul class="steps m01-company-values" role="list">${values.map(([title, copy, icon, tone]) => `<li class="m01-card m01-card--light m01-card-tone--${tone}">${outlineIcon(icon, tone)}<p><strong>${title}:</strong> ${copy}</p></li>`).join("")}</ul></section>
<section class="wrap block m01-company-editorial" aria-labelledby="company-local-title"><div class="section-heading"><div><h2 id="company-local-title">Starting locally. Thinking bigger.</h2></div></div><p>Our journey began in Washington State. Our long-term ambition is to build a sustainable platform that creates lasting value for the broader care community.</p><div class="m01-card m01-card--cta m01-company-next"><p><strong>Built from industry experience. Designed around real needs.</strong></p><p><strong>Cytrea — One Platform. More Opportunities.</strong></p><a class="button primary" href="/meet-the-founder/">Meet the Founder</a></div></section>
</section>`;

const companyProvenance = Object.freeze({
  authorityCommit: "84799f35203ba099362ed96ea809e455c7aa462d",
  source: "CYTREA-PUBLIC-COMPANY-FOUNDER-NARRATIVES-v1.0.md: Page 1 — About Cytrea",
  wording: "All approved corporate narrative paragraphs, headings, audience labels and six colon-labeled values retained verbatim.",
  separation: "Corporate voice only; the personal narrative is linked on /meet-the-founder/.",
  additions: "Page-navigation label and factual metadata only; no new public narrative, portrait, credential or executive designation."
});

module.exports = {companyBody, companyHead, companyProvenance};

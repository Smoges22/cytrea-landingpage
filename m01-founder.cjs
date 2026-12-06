"use strict";

// Exact owner-approved public Page 2, with the CTO-gated credential sentence
// withheld pending publication fact-check. No private legacy copy or portrait.
const {outlineIcon} = require("./m01-premium.cjs");
const founderHead = `<title>Meet the Founder | Samuel Moges | Cytrea</title>
<meta name="description" content="Meet Samuel Moges, founder of Cytrea, and learn how healthcare, technology and Sosena Mekuria’s clinical expertise shape the platform.">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="https://cytrea.com/meet-the-founder/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Cytrea">
<meta property="og:title" content="Meet the Founder | Samuel Moges | Cytrea">
<meta property="og:description" content="The first-person story of Adult Family Home experience, technology and nursing expertise behind Cytrea.">
<meta property="og:url" content="https://cytrea.com/meet-the-founder/">
<meta property="og:image" content="https://cytrea.com/images/social/cytrea-social-preview.png" data-download-social="image">
<meta name="twitter:card" content="summary_large_image">`;

const founderBody = `<section class="screen m01-founder m01-presentation" id="meet-the-founder">
<div class="plain-hero m01-founder-hero m01-presentation-hero m01-surface--navy"><div class="wrap m01-founder-hero-grid"><p class="eyebrow">Meet the Founder</p><h1 class="m01-presentation-heading">Built from lived experience, not theory.</h1><div class="m01-founder-identity"><div class="m01-founder-initials" aria-hidden="true"><span>SM</span></div><div><p class="lead">Samuel Moges</p><p class="m01-founder-introduction">Founder, Cytrea</p></div></div><ul class="m01-founder-disciplines" aria-label="Experience shaping Cytrea" role="list"><li>${outlineIcon("heart", "caregiver")}<span>Healthcare</span></li><li>${outlineIcon("shield", "resource")}<span>Technology</span></li><li>${outlineIcon("briefcase", "provider")}<span>Entrepreneurship</span></li></ul></div></div>
<div class="m01-surface--editorial">
<div class="wrap block m01-founder-layout m01-founder-layout--narrative">
<article class="m01-founder-story" aria-label="Samuel Moges’s story">
<section aria-labelledby="founder-background"><div class="m01-founder-section-heading">${outlineIcon("heart", "caregiver")}<h2 id="founder-background" class="m01-presentation-heading">Where healthcare meets technology</h2></div>
<p>My professional journey brings together three areas that have shaped my vision for Cytrea: healthcare, technology and entrepreneurship.</p>
<p>My healthcare education gave me an understanding of patient care, medical responsibilities and the importance of quality healthcare. My engineering and cybersecurity background provided the technical knowledge to develop digital solutions with an emphasis on security, reliability and scalability.</p>
<p>Together, these disciplines gave me a unique perspective on how technology could address challenges within the healthcare industry.</p></section>
<section aria-labelledby="founder-experience"><div class="m01-founder-section-heading">${outlineIcon("briefcase", "provider")}<h2 id="founder-experience" class="m01-presentation-heading">Experience beyond technology</h2></div>
<p>As an Adult Family Home owner, I experienced firsthand how difficult it can be to recruit qualified caregivers while managing the daily responsibilities of providing quality care.</p>
<p>I also saw caregivers navigating a fragmented hiring system, sometimes paying recruitment fees simply to access employment opportunities.</p>
<p>Having experienced these challenges directly, I believed there had to be a better way.</p></section>
<section class="m01-founder-clinical m01-surface--aqua-mist" aria-labelledby="founder-clinical"><div class="m01-founder-clinical-copy"><h2 id="founder-clinical" class="m01-presentation-heading">The Clinical Expertise Behind Cytrea.</h2><div class="m01-clinical-identity">${outlineIcon("heart", "caregiver")}<div><h3>Sosena Mekuria, RN</h3><span>Registered Nurse</span></div></div>
<p>An important part of my journey has been the support and professional insight of my wife, <strong>Sosena Mekuria</strong>, a <strong>Registered Nurse</strong>.</p>
<p>Her nursing experience, clinical knowledge and understanding of residential care have brought an essential healthcare perspective to the development of Cytrea.</p>
<p>Together, we operate Adult Family Homes and experience the realities of caregiver recruitment, resident care, workforce management and the responsibilities of healthcare providers.</p>
<p>While my background in technology helps me develop the platform, her clinical expertise helps me understand the practical needs of caregivers and providers.</p>
<p>Her contribution has helped shape my approach to designing Cytrea around real healthcare needs rather than technical assumptions alone.</p>
<p>This combination of healthcare knowledge, nursing expertise, engineering and firsthand business experience is fundamental to what makes Cytrea different.</p></div><div class="m01-founder-expertise" role="group" aria-label="Complementary expertise"><div>${outlineIcon("shield", "resource")}<h3>Technology and engineering</h3><span class="m01-expertise-name">Samuel</span></div><div>${outlineIcon("heart", "caregiver")}<h3>Nursing and clinical insight</h3><span class="m01-expertise-name">Sosena</span></div></div></section>
<section aria-labelledby="founder-purpose"><h2 id="founder-purpose" class="m01-presentation-heading">Why I built Cytrea</h2>
<p>I wanted to create a platform that makes caregiver employment opportunities more accessible while helping providers recruit and build dependable care teams.</p>
<p>Cytrea is designed to connect caregivers and providers directly, reduce unnecessary barriers and support more transparent recruitment.</p>
<p>We began in Washington State with Adult Family Homes because that is where our experience began.</p></section>
<section aria-labelledby="founder-vision"><h2 id="founder-vision" class="m01-presentation-heading">My vision for the future</h2>
<p>My ambition is to build more than a hiring application.</p>
<p>I envision Cytrea becoming a connected workforce ecosystem where caregivers, providers, training schools, vendors and industry professionals can create meaningful opportunities and grow together.</p>
<p>I believe the best technology begins with understanding the people it serves.</p>
<p>Cytrea is not simply a technology project. It is a platform shaped by people who live and work in the care industry every day.</p></section>
<figure class="m01-founder-quote m01-surface--navy"><blockquote><strong>We understand the challenges because we have lived them. We are building Cytrea because we believe there is a better way.</strong></blockquote><figcaption>— Samuel Moges<br>
Founder, Cytrea</figcaption></figure>
</article></div></div>
<div class="wrap m01-founder-next-wrap"><div class="m01-card m01-card--cta m01-founder-next"><a class="button primary" href="/about/">About Cytrea</a></div></div>
</section>`;

const founderProvenance = Object.freeze({
  authorityCommit: "84799f35203ba099362ed96ea809e455c7aa462d",
  source: "docs/website-v2/CYTREA-PUBLIC-COMPANY-FOUNDER-NARRATIVES-v1.0.md: Page 2 — Meet the Founder",
  rendering: "Exact approved public wording, including the clinical contribution section and closing attribution; inline emphasis does not change text",
  withheld: "One academic-credential sentence pending exact designation confirmation, as required by the CTO publication gate",
  exclusions: "Private Legacy Edition, portraits and invented executive or co-founder titles are not used"
});

module.exports = {founderBody, founderHead, founderProvenance};

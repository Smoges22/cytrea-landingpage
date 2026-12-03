"use strict";

// Public founder narrative reused from the accepted About page at 5f4238c.
// No private dedication, portrait, degree or additional leadership claim.
const founderHead = `<title>Meet the Founder | Samuel Moges | Cytrea</title>
<meta name="description" content="Meet Samuel Moges, the founder of Cytrea. Discover how his Adult Family Home experience and background in healthcare and technology shaped the platform.">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="https://cytrea.com/meet-the-founder/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Cytrea">
<meta property="og:title" content="Meet the Founder | Samuel Moges | Cytrea">
<meta property="og:description" content="The public story behind Cytrea, built from lived experience in Adult Family Homes.">
<meta property="og:url" content="https://cytrea.com/meet-the-founder/">
<meta property="og:image" content="https://cytrea.com/images/social/cytrea-social-preview.png" data-download-social="image">
<meta name="twitter:card" content="summary_large_image">`;

const founderBody = `<section class="screen m01-founder" id="meet-the-founder">
<div class="plain-hero m01-founder-hero"><div class="wrap"><p class="eyebrow">THE PERSON BEHIND CYTREA</p><h1>Meet the Founder.</h1><p class="lead">Samuel Moges</p><p class="m01-founder-introduction">An Adult Family Home owner with a background in healthcare and technology.</p></div></div>
<div class="wrap block m01-founder-layout">
<aside class="m01-founder-signature" aria-label="About the founder"><p class="eyebrow">BUILT FROM LIVED EXPERIENCE</p><h2>Samuel Moges</h2><p>Founder, Cytrea</p><p class="m01-founder-principle">One Platform. More Opportunities.</p></aside>
<article class="m01-founder-story" aria-label="Samuel Moges’s story">
<section aria-labelledby="founder-hiring"><h2 id="founder-hiring">The hiring challenge I knew firsthand</h2><p>As an Adult Family Home owner, I experienced firsthand how difficult it can be to find qualified caregivers while managing the daily responsibilities of providing quality care.</p><p>At the same time, I saw caregivers navigating a fragmented hiring system, sometimes paying recruitment fees simply to access employment opportunities. I believed there had to be a better way—one that served both caregivers and providers.</p></section>
<section aria-labelledby="founder-background"><h2 id="founder-background">Where healthcare meets technology</h2><p>My professional background combines healthcare and technology.</p><p>This combination of practical healthcare experience and technical expertise became the foundation for Cytrea.</p></section>
<section aria-labelledby="founder-purpose"><h2 id="founder-purpose">Why we created Cytrea</h2><p>Cytrea was created to connect caregivers and providers directly through a platform designed specifically for Adult Family Homes.</p><p>We believe caregivers should never have to pay simply to access employment opportunities, and providers deserve a simpler way to recruit and build dependable care teams.</p></section>
<section aria-labelledby="founder-vision"><h2 id="founder-vision">Starting locally. Thinking bigger.</h2><p>We began in Washington State with a focus on Adult Family Homes because that is where our experience began.</p><p>Our long-term vision is to build a connected workforce ecosystem that brings together caregivers, providers, training schools, vendors and the broader care community.</p><p>By combining industry experience with thoughtful technology, we aim to create lasting value for the people and businesses that make quality care possible.</p></section>
<figure class="m01-founder-quote"><blockquote>We understand the challenges because we have lived them. We are building Cytrea because we believe there is a better way.</blockquote><figcaption>Samuel Moges, Founder, Cytrea</figcaption></figure>
</article></div>
<div class="wrap m01-founder-next-wrap"><section class="m01-card m01-card--cta m01-founder-next" aria-labelledby="founder-next-title"><div><h2 id="founder-next-title">Get to know Cytrea.</h2><p>Explore the mission, vision and values that guide the platform.</p></div><a class="button primary" href="/about/">About Cytrea</a></section></div>
</section>`;

const founderProvenance = Object.freeze({
  acceptedSourceCommit: "5f4238c6eb09ccd343b3284656aab5b58978567b",
  source: "about.html: approved public first-person founder narrative",
  reused: "Adult Family Home ownership, healthcare/technology background, direct hiring purpose, Washington origin, long-term vision and exact approved closing quote",
  omitted: "Academic degree wording, family paragraph and any private dedication; no image or additional title"
});

module.exports = {founderBody, founderHead, founderProvenance};

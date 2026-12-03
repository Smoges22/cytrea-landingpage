"use strict";

// Shared M01 presentation only. Download availability remains in download-config.js.
const site = require("./site-config.js");
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const arrow = '<span aria-hidden="true">→</span>';
const internalChevron = `<span class="m01-internal-chevron" aria-hidden="true">${icon('<path d="m9 5 7 7-7 7"/>')}</span>`;
const links = [
  {key:"caregivers", href:"/caregivers/", label:"Find work", title:"Find caregiver jobs", description:"Discover your next opportunity", path:'<path d="M3 10 12 3l9 7v10H3Z M9 20v-6h6v6"/>'},
  {key:"providers", href:"/providers/", label:"Hire caregivers", title:"Hire caregivers", description:"Build your care team", path:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M16 11h6m-3-3v6"/>'},
  {key:"vendors", href:"/vendor-partners/", label:"Vendors", title:"Vendor partners", description:"Grow your business", path:'<path d="m3 9 2-6h14l2 6 M3 9v12h18V9 M3 9h18 M9 21v-7h6v7"/>'},
  {key:"schools", href:"/schools/", label:"Training schools", title:"Training schools", description:"Connect your graduates", path:'<path d="m2 10 10-5 10 5-10 5Z M6 12v6c4 3 8 3 12 0v-6 M22 10v7"/>'},
  {key:"resources", href:"/resources/", label:"Resources", title:"AFH Resource Center", description:"Knowledge and practical support", path:'<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Z M12 6v15"/>'}
];

function routeKey(active) {
  const key = String(active || "home").replace(/^\/+|\/+$/g, "").replace(/\.html$/, "");
  return key === "vendor-partners" ? "vendors" : ["", "index"].includes(key) ? "home" : key;
}

function brand(className = "") {
  return `<a class="m01-brand ${className}" href="/" aria-label="Cytrea home"><img src="/images/branding/cytrea-wordmark-web.png" width="360" height="144" alt="Cytrea" decoding="async"></a>`;
}

function header(active = "home") {
  const key = routeKey(active);
  const download = key === "home" ? "#download" : "/#download";
  const rows = links.map(link => `<a class="m01-nav-link" href="${link.href}"${key === link.key ? ' aria-current="page"' : ""}><span class="m01-desktop-label">${link.label}</span><span class="m01-nav-icon">${icon(link.path)}</span><span class="m01-nav-copy"><strong>${link.title}</strong><small>${link.description}</small></span><span class="m01-nav-arrow" aria-hidden="true">›</span></a>`).join("");
  return `<header class="m01-header"><div class="wrap m01-head">${brand()}<div class="m01-header-actions"><a class="button primary m01-get-app" href="${download}">Get Cytrea ${arrow}</a><button class="m01-menu-toggle" type="button" aria-label="Open navigation" aria-controls="m01-nav" aria-expanded="false" hidden><span class="m01-menu-bars" aria-hidden="true"><i></i><i></i><i></i></span></button></div><nav id="m01-nav" class="m01-nav" aria-label="Primary navigation"><div class="m01-nav-panel"><div class="m01-nav-content"><div class="m01-menu-heading"><span>Explore Cytrea</span></div>${rows}<div class="m01-menu-extra"><a href="/about/"${key === "about" ? ' aria-current="page"' : ""}>About Cytrea ${internalChevron}</a><a href="/support/"${key === "support" ? ' aria-current="page"' : ""}>Help &amp; support ${internalChevron}</a></div><div class="m01-menu-footer"><a class="button primary" href="${download}">Get Cytrea ${arrow}</a>${socialMarkup(true)}<p>One Platform. More Opportunities.</p></div></div></div></nav></div></header>`;
}

function socialMarkup(menu = false) {
  const social = site.resolveSocial();
  const items = social.map(item => `<a class="social-link social-link--${item.key}" href="${escape(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="Cytrea on ${escape(item.name)} (opens in a new tab)">${item.icon ? `<img src="${escape(item.icon)}" width="24" height="24" alt="" aria-hidden="true" loading="lazy">` : `<span aria-hidden="true">${escape(item.monogram)}</span>`}</a>`).join("");
  const block = `<div class="${menu ? "m01-menu-social" : "footer-social"}" ${menu ? "data-m01-social" : "data-social-links"} role="group" aria-label="Follow Cytrea"${social.length ? "" : " hidden"}>${social.length ? `${menu ? "" : '<p class="footer-social-label">Follow Cytrea</p>'}<div class="social-row">${items}</div>` : ""}</div>`;
  return menu ? block : `<!-- cytrea-social:start -->${block}<!-- cytrea-social:end -->`;
}

function footerSocialMarkup() {
  const tiktokComingSoon = site.SOCIAL_COMING_SOON.tiktok && !site.resolveSocial().some(item => item.key === "tiktok");
  const placeholder = tiktokComingSoon ? '<div class="m01-social-placeholder m01-social-placeholder--tiktok" data-social-coming-soon="tiktok" role="img" aria-label="TikTok — coming soon"><span class="m01-placeholder-icon"><img src="/images/social-icons/tiktok.svg" width="24" height="24" alt="" aria-hidden="true" loading="lazy"></span><span class="m01-placeholder-label">Coming soon</span></div>' : "";
  return `<div class="m01-footer-socials"><p class="footer-social-label">Follow Cytrea</p><div class="m01-social-icons">${socialMarkup()}${placeholder}</div></div>`;
}

function footer() {
  return `<footer class="m01-footer"><div class="wrap"><div class="m01-footer-grid"><div class="m01-footer-brand">${brand("m01-footer-logo-plate")}<p class="m01-tagline">One Platform. More Opportunities.</p>${footerSocialMarkup()}</div><div class="m01-footer-group m01-footer-platform"><h2>Platform</h2><nav class="m01-footer-links" aria-label="Platform"><a href="/caregivers/">For caregivers</a><a href="/providers/">For providers</a><a href="/vendor-partners/">For vendors</a><a href="/schools/">For schools</a><a href="/product/">Product overview</a><a href="/showcase/">App screenshots</a><a href="/walkthrough/">Step-by-step guide</a></nav></div><div class="m01-footer-group m01-footer-company"><h2>Company</h2><nav class="m01-footer-links" aria-label="Company"><a href="/about/">About Cytrea</a><a href="/resources/">AFH Resource Center</a></nav><a class="button primary m01-footer-download" href="/#download">Get Cytrea ${arrow}</a></div><div class="m01-footer-group m01-footer-support"><h2>Support</h2><nav class="m01-footer-links" aria-label="Support and legal"><a href="/support/">Contact &amp; support</a><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms of service</a><a href="/delete-account/">Account deletion</a><a href="/pricing/">Access &amp; pricing</a></nav></div></div><div class="m01-footer-bottom"><p>© 2026 Cytrea LLC. All rights reserved.</p><p>Web Design by Sam</p></div></div></footer>`;
}

const assetsHead = '<script>document.documentElement.classList.add("m01-enhanced")</script>\n<link rel="icon" type="image/png" sizes="64x64" href="/images/branding/cytrea-icon-web.png">\n<link rel="preload" href="/fonts/plus-jakarta-sans-latin-variable.woff2" as="font" type="font/woff2" crossorigin>\n<script src="/site-config.js" defer></script>\n<script src="/m01.js" defer></script>';

module.exports = {header, footer, assetsHead};

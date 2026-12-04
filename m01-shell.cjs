"use strict";

// Shared M01 presentation only. Download availability remains in download-config.js.
const site = require("./site-config.js");
const {hiringIcons} = require("./m01-hiring-icons.cjs");
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const arrow = '<span aria-hidden="true">→</span>';
const internalChevron = `<span class="m01-internal-chevron" aria-hidden="true">${icon('<path d="m9 5 7 7-7 7"/>')}</span>`;
const paths = Object.freeze({
  home: '<circle cx="12" cy="12" r="8.5"/><path d="m14.8 9.2-1.7 3.9-3.9 1.7 1.7-3.9Z"/>',
  caregiver: hiringIcons.caregiver,
  provider: hiringIcons.provider,
  explore: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  vendor: '<path d="m3 9 2-6h14l2 6 M3 9v12h18V9 M3 9h18 M9 21v-7h6v7"/>',
  school: '<path d="m2 10 10-5 10 5-10 5Z M6 12v6c4 3 8 3 12 0v-6 M22 10v7"/>',
  product: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4 M11 19h2"/>',
  resource: '<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Z M12 6v15"/>',
  company: '<path d="M4 21V5l8-3v19 M12 8h8v13 M2 21h20 M7 7v1m0 4v1m0 4v1m8-7v1m3-1v1m-3 4v1m3-1v1"/>',
  founder: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
  support: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6m5.6 5.6 3.6 3.6m-3.6-9.2 3.6-3.6m-9.2 9.2-3.6 3.6"/>'
});
const exploreLinks = [
  {key:"caregivers", href:"/caregivers/", title:"Caregivers", description:"Find Adult Family Home opportunities that fit your life.", tone:"aqua", path:paths.caregiver},
  {key:"providers", href:"/providers/", title:"Providers", description:"Build your care team with a direct hiring workflow.", tone:"gold", path:paths.provider},
  {key:"vendors", href:"/vendor-partners/", title:"Vendor partners", description:"Connect trusted services with the AFH community.", tone:"aqua", path:paths.vendor},
  {key:"schools", href:"/schools/", title:"Training schools", description:"Help graduates discover their next opportunity.", tone:"gold", path:paths.school},
  {key:"product", href:"/product/", title:"Explore the app", description:"See Cytrea's genuine mobile experience and workflows.", tone:"mint", path:paths.product},
  {key:"resources", href:"/resources/", title:"AFH Resource Center", description:"Find practical guidance for caregivers and providers.", tone:"mint", path:paths.resource}
];
const companyLinks = [
  {key:"about", href:"/about/", label:"About Cytrea", tone:"aqua", path:paths.company},
  {key:"meet-the-founder", href:"/meet-the-founder/", label:"Meet the Founder", tone:"gold", path:paths.founder},
  {key:"support", href:"/support/", label:"Help &amp; Support", tone:"mint", path:paths.support}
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
  const primaryLink = (item, label, tone) => `<a class="m01-primary-link m01-icon-tone--${tone}" href="${item.href}"${key === item.key ? ' aria-current="page"' : ""}><span class="m01-primary-icon">${icon(item.path)}</span><span>${label}</span></a>`;
  const home = {key:"home", href:"/", path:paths.home};
  const caregiver = {key:"caregivers", href:"/caregivers/", path:paths.caregiver};
  const provider = {key:"providers", href:"/providers/", path:paths.provider};
  const resources = {key:"resources", href:"/resources/", path:paths.resource};
  const exploreCurrent = ["vendors", "schools", "product"].includes(key) || companyLinks.some(link => link.key === key);
  const cards = exploreLinks.map(link => `<a class="m01-explore-card m01-icon-tone--${link.tone}" href="${link.href}"${key === link.key ? ' aria-current="page"' : ""}><span class="m01-nav-icon">${icon(link.path)}</span><span class="m01-nav-copy"><strong>${link.title}</strong><small>${link.description}</small></span><span class="m01-nav-arrow" aria-hidden="true">${internalChevron}</span></a>`).join("");
  const companies = companyLinks.map(link => `<a class="m01-company-link m01-icon-tone--${link.tone}" href="${link.href}"${key === link.key ? ' aria-current="page"' : ""}><span class="m01-company-icon">${icon(link.path)}</span><span>${link.label}</span>${internalChevron}</a>`).join("");
  const mobileHome = `<a class="m01-explore-card m01-mobile-home m01-icon-tone--aqua" href="/"${key === "home" ? ' aria-current="page"' : ""}><span class="m01-nav-icon">${icon(paths.home)}</span><span class="m01-nav-copy"><strong>Home</strong><small>Return to the Cytrea homepage.</small></span><span class="m01-nav-arrow" aria-hidden="true">${internalChevron}</span></a>`;
  return `<header class="m01-header"><div class="wrap m01-head">${brand("m01-brand--plate")}<nav id="m01-nav" class="m01-nav" aria-label="Primary navigation"><div class="m01-desktop-nav">${primaryLink(home, "Home", "aqua")}${primaryLink(caregiver, "Caregivers", "aqua")}${primaryLink(provider, "Providers", "gold")}<button class="m01-explore-toggle${exploreCurrent ? " is-current" : ""}" type="button" aria-expanded="false" aria-controls="m01-explore-panel"><span class="m01-primary-icon m01-icon-tone--gold">${icon(paths.explore)}</span><span>Explore</span><span class="m01-toggle-chevron" aria-hidden="true">${icon('<path d="m7 9 5 5 5-5"/>')}</span></button>${primaryLink(resources, "Resources", "mint")}</div><div id="m01-explore-panel" class="m01-explore-panel"><div class="m01-explore-surface"><div class="m01-mobile-menu-title"><span>Explore Cytrea</span><small>Choose where you would like to go.</small></div>${mobileHome}<div class="m01-explore-intro"><p>Explore Cytrea</p><span>Purpose-built pathways for the Adult Family Home community.</span></div><div class="m01-explore-grid">${cards}</div><div class="m01-company-section"><p>Company</p><div class="m01-company-links">${companies}</div></div><div class="m01-mobile-menu-footer">${socialMarkup(true)}<p>One Platform. More Opportunities.</p></div><span class="m01-menu-waves" aria-hidden="true"></span></div></div></nav><div class="m01-header-actions"><a class="button primary m01-get-app" href="${download}">Get Cytrea ${arrow}</a><button class="m01-menu-toggle" type="button" aria-label="Open navigation" aria-controls="m01-nav" aria-expanded="false" hidden><span class="m01-menu-bars" aria-hidden="true"><i></i><i></i><i></i></span></button></div></div></header>`;
}

function socialMarkup(menu = false) {
  const social = site.resolveSocial();
  const items = social.map(item => `<a class="social-link social-link--${item.key}" href="${escape(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="Cytrea on ${escape(item.name)} (opens in a new tab)">${item.icon ? `<img src="${escape(item.footerIcon || item.icon)}" width="24" height="24" alt="" aria-hidden="true" loading="lazy">` : `<span aria-hidden="true">${escape(item.monogram)}</span>`}</a>`).join("");
  const block = `<div class="${menu ? "m01-menu-social" : "footer-social"}" ${menu ? "data-m01-social" : "data-social-links"} role="group" aria-label="Follow Cytrea"${social.length ? "" : " hidden"}>${social.length ? `${menu ? "" : '<p class="footer-social-label">Follow Cytrea</p>'}<div class="social-row">${items}</div>` : ""}</div>`;
  return menu ? block : `<!-- cytrea-social:start -->${block}<!-- cytrea-social:end -->`;
}

function footer() {
  const heading = (id, label, path, tone) => `<h2 id="${id}" class="m01-footer-panel-title">${path ? `<span class="m01-footer-heading-icon m01-footer-heading-icon--${tone}">${icon(path)}</span>` : ""}<span>${label}</span></h2>`;
  const linkIcon = (path, tone) => `<span class="m01-footer-link-icon m01-footer-link-icon--${tone}">${icon(path)}</span>`;
  const link = (href, label, path, tone = "aqua") => `<a href="${href}">${linkIcon(path, tone)}<span>${label}</span></a>`;
  const paths = {
    care: hiringIcons.caregiver,
    team: hiringIcons.provider,
    vendor: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M3 12a24 24 0 0 0 18 0 M12 11v4"/>',
    school: '<path d="m2 9 10-5 10 5-10 5Z M6 11v6c4 3 8 3 12 0v-6 M22 9v8"/>',
    product: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4 M11 19h2"/>',
    gallery: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    guide: '<path d="M4 4v16h16 M4 16h5v-5h5V6h6"/>',
    company: '<path d="M4 21V5l8-3v19 M12 8h8v13 M2 21h20 M7 7v1m0 4v1m0 4v1m8-7v1m3-1v1m-3 4v1m3-1v1"/>',
    founder: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    resource: '<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Z M12 6v15"/>',
    support: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6m5.6 5.6 3.6 3.6m-3.6-9.2 3.6-3.6m-9.2 9.2-3.6 3.6"/>',
    privacy: '<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6Z m-4 10 3 3 5-6"/>',
    terms: '<path d="M14 2H5v20h14V7Z M14 2v5h5 M8 12h8m-8 4h8"/>',
    deletion: '<path d="M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7m4-7v7"/>',
    pricing: '<path d="M20 13 12 21 2 11V2h9l9 9a1.4 1.4 0 0 1 0 2Z"/><circle cx="7" cy="7" r="1"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4 M4 16v5h16v-5"/>'
  };
  return `<footer class="m01-footer m01-premium-footer"><div class="wrap">
<div class="m01-footer-brand-row"><div class="m01-footer-brand-lockup"><a class="m01-footer-brand" href="/" aria-label="Cytrea home"><span class="m01-footer-symbol" aria-hidden="true"><img src="/images/branding/cytrea-wordmark-web.png" width="360" height="144" alt="" decoding="async"></span><span class="m01-footer-wordmark">Cytrea</span></a><p class="m01-tagline">One Platform. More Opportunities.</p></div></div>
<div class="m01-premium-footer-grid">
<section class="m01-card m01-card--dark m01-footer-panel" aria-labelledby="footer-follow-title">${heading("footer-follow-title", "Follow Cytrea", "", "aqua")}<p class="m01-footer-follow-copy">Stay connected with opportunities, resources and platform updates.</p>${socialMarkup()}</section>
<section class="m01-card m01-card--dark m01-footer-panel" aria-labelledby="footer-platform-title">${heading("footer-platform-title", "Platform", '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', "gold")}<nav class="m01-footer-links" aria-label="Platform">${link("/caregivers/", "For caregivers", paths.care, "aqua")}${link("/providers/", "For providers", paths.team, "gold")}${link("/vendor-partners/", "For vendors", paths.vendor, "aqua")}${link("/schools/", "For schools", paths.school, "gold")}${link("/product/", "Product overview", paths.product, "mint")}${link("/showcase/", "App screenshots", paths.gallery, "aqua")}${link("/walkthrough/", "Step-by-step guide", paths.guide, "gold")}</nav></section>
<section class="m01-card m01-card--dark m01-footer-panel" aria-labelledby="footer-company-title">${heading("footer-company-title", "Company", paths.company, "aqua")}<nav class="m01-footer-links" aria-label="Company">${link("/about/", "About Cytrea", paths.company, "aqua")}${link("/meet-the-founder/", "Meet the Founder", paths.founder, "gold")}${link("/resources/", "AFH Resource Center", paths.resource, "mint")}</nav><a class="button primary m01-footer-download" href="/#download">${linkIcon(paths.download, "action")}<span>Get Cytrea</span>${arrow}</a></section>
<section class="m01-card m01-card--dark m01-footer-panel" aria-labelledby="footer-support-title">${heading("footer-support-title", "Support", paths.support, "mint")}<nav class="m01-footer-links" aria-label="Support and legal">${link("/support/", "Contact &amp; support", paths.support, "aqua")}${link("/privacy/", "Privacy policy", paths.privacy, "mint")}${link("/terms/", "Terms of service", paths.terms, "gold")}${link("/delete-account/", "Account deletion", paths.deletion, "aqua")}${link("/pricing/", "Access &amp; pricing", paths.pricing, "gold")}</nav></section>
</div><div class="m01-footer-bottom"><p>© 2026 Cytrea LLC. All rights reserved.</p></div></div></footer>`;
}

const assetsHead = '<script>document.documentElement.classList.add("m01-enhanced")</script>\n<link rel="icon" type="image/png" sizes="64x64" href="/images/branding/cytrea-icon-web.png">\n<link rel="preload" href="/fonts/plus-jakarta-sans-latin-variable.woff2" as="font" type="font/woff2" crossorigin>\n<script src="/site-config.js" defer></script>\n<script src="/m01.js" defer></script>';

module.exports = {header, footer, assetsHead};

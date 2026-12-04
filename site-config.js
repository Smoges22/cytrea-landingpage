/* Website-only social / announcement configuration.
 * For M01, regenerate menu/footer fallbacks with:
 * node build-m01.cjs <path-to-approved-v0.5.html>
 * Download availability remains owned by download-config.js. */
(function (root, factory) {
  "use strict";
  const site = factory();
  if (typeof module === "object" && module.exports) module.exports = site;
  else root.CYTREA_SITE = site;
})(typeof window === "undefined" ? globalThis : window, function () {
  "use strict";
  // Owner-supplied Facebook, Instagram and YouTube identities were verified
  // against primary destination metadata on December 2, 2026.
  const SOCIAL_LINKS = Object.freeze({
    facebook: "https://www.facebook.com/CytreaApp",
    instagram: "https://www.instagram.com/cytreaconnect/",
    linkedin: "",
    youtube: "https://www.youtube.com/@Cytrea",
    tiktok: ""
  });
  const SOCIAL_VERIFIED = Object.freeze({
    facebook: true,
    instagram: true,
    linkedin: false,
    youtube: true,
    tiktok: false
  });
  // Premium UI Standard v1.0 supersedes the earlier placeholder instruction.
  const SOCIAL_COMING_SOON = Object.freeze({ tiktok: false });
  const SITE_BANNER = Object.freeze({ enabled: false, kind: "public-launch" });
  const platforms = Object.freeze({
    facebook: { name: "Facebook", hosts: ["facebook.com", "www.facebook.com"], icon: "facebook", footerIcon: "facebook" },
    instagram: { name: "Instagram", hosts: ["instagram.com", "www.instagram.com"], icon: "instagram", footerIcon: "instagram" },
    linkedin: { name: "LinkedIn", hosts: ["linkedin.com", "www.linkedin.com"], monogram: "in" },
    youtube: { name: "YouTube", hosts: ["youtube.com", "www.youtube.com"], icon: "youtube", footerIcon: "youtube" },
    tiktok: { name: "TikTok", hosts: ["tiktok.com", "www.tiktok.com"], icon: "tiktok" }
  });
  function resolveSocial(links = SOCIAL_LINKS, verified = SOCIAL_VERIFIED) {
    return Object.entries(platforms).flatMap(([key, platform]) => {
      const value = links[key];
      if (verified[key] !== true || typeof value !== "string" || !value.trim()) return [];
      try {
        const url = new URL(value);
        if (url.protocol !== "https:" || !platform.hosts.includes(url.hostname) || url.username || url.password || url.port || url.pathname === "/") return [];
        return [{ key, name: platform.name, url: url.href, icon: platform.icon ? `/images/social-icons/${platform.icon}.svg` : "", footerIcon: platform.footerIcon ? `/images/social-icons/outline/${platform.footerIcon}.svg` : "", monogram: platform.monogram || "" }];
      } catch { return []; }
    });
  }
  function resolveBanner(downloads, banner = SITE_BANNER) {
    if (!banner.enabled || banner.kind !== "public-launch" || downloads?.apple.status !== "public" || downloads?.android.status !== "public") return null;
    return { text: "Cytrea is now available on the App Store and Google Play.", label: "Get Cytrea", href: "/#download" };
  }
  return Object.freeze({ SOCIAL_LINKS, SOCIAL_VERIFIED, SOCIAL_COMING_SOON, SITE_BANNER, resolveSocial, resolveBanner });
});

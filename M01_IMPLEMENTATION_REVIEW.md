# Cytrea Website V2 — M01 implementation review

Historical receipt for delivered c4672e0. The bounded successor and current acceptance are documented in `M01_FINISHING_REVIEW.md`; the original evidence remains retained for comparison.

Prepared December 2, 2026 Pacific for Claude Phase B. Implementation only; no merge or public deployment authorized.

## Authority and source

- Master Directive v2, CTO Decision 08 and social addenda, and CTO execution comments `7363790604` / `7363840533` on `Smoges22/cytrea#1`.
- Reuse Claude's Phase 0 PASS on `32f5eb42edf29f7fdb2e723003422a2ba85349b1`. No architecture review or mobile readiness suite repeated.
- Exact original v0.5 artifacts recovered from `Cytrea_M01_v0.5_Engineering_Handoff.zip` and checked against the included SHA-256 manifest. The committed Git blobs were read back and independently hashed.
- Private design branch `docs/website-v2-m01-ux`, commit **`e1eedc4d5267be8c8ab1a855934ef2539f3a553a`**. The same commit adds unchanged v0.5 originals and marks retained v0.6 as superseded/history only in `DESIGN-AUTHORITY.md`.
- HTML: 93,604 bytes, SHA-256 `233c4b1a5aa7e9480a2ffb409c6878eff7f4e8943396a3efa701d14cdee83ea8`.
- UX specification: 30,474 bytes, SHA-256 `f5fb303f91afe7985576df19b3e9bdf88181cd9533c9b9e62e62a2e482b19972`.
- Website base **`31aa7984f462f130c616cff0d0b3eff4c3ccb336`**, isolated branch **`codex/website-v2-m01`**. The existing dirty website generator/motion work and all mobile/frozen release worktrees were left unchanged.

## Implemented experience

The approved v0.5 composition supplies the homepage, caregiver, provider, vendor, school, resource, product and About experiences. The official wordmark/icon, self-hosted Plus Jakarta Sans, approved tokens and existing genuine application screenshots replace prototype placeholders. Mission, vision, purpose, six values, founder narrative and **One Platform. More Opportunities.** are preserved. No fabricated testimonials, counts, customers or app UI.

Shared navigation is a sticky, nonmodal mobile disclosure with outlined role icons/descriptions, Get Cytrea, About/support and social links. It supports normal Tab order, Escape/focus return, outside/focus-leave closure, navigation/same-route closure, breakpoint reset, comfortable targets and reduced motion. No focus trap or new dependency.

Facebook, Instagram and YouTube are supplied by the single existing `site-config.js`; menu/footer static fallbacks and runtime configuration agree. Unsafe/missing links fail closed. TikTok remains configured but blank/hidden; no private WhatsApp invitation is published. There are no embedded social trackers.

The existing vendor directory, onboarding/vendor form markup, adapters, endpoints and consent fields are retained. Schools use the existing support channel without collecting student records. Resource topic previews remain explicitly distinguished from source-reviewed educational content; the existing help tabs, FAQs and onboarding form are retained. The product gallery, role query context, showcase and walkthrough remain available.

Privacy, Terms, Support and Account Deletion main content are preserved exactly after Git EOL normalization. Access/Pricing copy and destinations are unchanged; its two device-link accessible names now include their visible platform text, with nonvisual whitespace preserving word boundaries. Two existing vendor contact accessible names now begin with their visible Eastside/Seattle labels. `payment-return/index.html`, store configuration, form scripts/configuration, Apps Script handlers, CNAME and all original image/font bytes remain unchanged. The historical chat screenshot is retained as a source asset but no longer displayed: its payment-confirmation wording contradicts launch-free access. A truthful text panel describes the supported conversation workflow instead. No artificial replacement screenshot was created.

Smaller transparent PNG derivatives of the genuine logo and icon reduce their combined transfer from 678,120 to 36,326 bytes. `optimize-m01-assets.cjs` reproduces these through installed Windows image tooling; it does not alter the originals or invent artwork. The 360×144 wordmark and 64×64 icon are separately pinned in the scoped asset checks.

## Acceptance and evidence

The scoped scripts are `verify-m01.cjs` (browser/static/accessibility), `verify-m01-pages.cjs` (built artifact/HTTP GET) and `verify-m01-performance.cjs` (bounded synthetic mobile/desktop measurements). They use installed Chrome/Playwright/axe/Lighthouse and offline Jekyll; no package installation. Full raw reports and desktop/mobile/menu PNGs are retained privately under `.verification/m01/` and in the private evidence handoff linked from the tracker.

Final results are recorded in the private evidence receipt and coordination comment, with the exact implementation SHA and report hashes. Browser tests block external traffic and all non-GET/HEAD requests; they do not submit real forms or execute billing/payment-return. Existing accepted form transport/store-state tests are reused through unchanged source/form contracts plus fresh runtime-attachment checks. No mobile tests are represented as website tests. This static repository has no TypeScript or npm lint project; the accepted mobile TypeScript diagnostic baseline remains out of scope, unchanged.

Final scoped result: **1,282 browser/static checks pass**, 36 responsive page/width cases, 23 primary axe states plus six targeted polish states, 25 PNG captures; **132/132 built-artifact checks pass**, with exactly 94 allowed public files and no private source/tooling leaks. No browser errors, broken local resources, external requests or writes were observed. Previously passing checks were reused; follow-ups targeted changed contrast, semantics, assets and labels. Original failed runs and corrective receipts are retained privately rather than erased.

Final Lighthouse 13.5.0 homepage measurement on the local uncompressed Jekyll artifact: mobile **89** performance / **100** accessibility / **100** best practices / **100** SEO; desktop **100/100/100/100**. Simulated mobile LCP **3.6s**, TBT **0ms**, CLS **0**; desktop LCP **0.7s**, TBT **0ms**, CLS **0**. Transfer **426 KiB**, down from 1,052 KiB before branding optimization. A prior optimized sample scored 91 mobile, illustrating run variance; 89 is the final recorded sample, not a selectively retained best score. Mobile synthetic LCP remains above the 2.5s production p75 goal; inherited CSS/render blocking and oversized full-resolution proof assets remain optimization opportunities. This local result neither proves nor certifies production p75 LCP/INP. Assess compressed delivery and real-device behavior before public release; no hosting changes were made.

## Reproduction and manual review

1. Check out this implementation branch. Obtain the exact HTML from the pinned private design commit; do not use the superseded v0.6 or copy private source artifacts into the Pages root.
2. `node build-m01.cjs <absolute-path-to-approved-v0.5.html>` regenerates checked-in pages/styles from the hash-pinned source and accepted website base. No Node build is needed for publication: GitHub Pages continues its existing Jekyll build. Use this generator to refresh both menu/footer social fallbacks after a central configuration edit; older page-generation scripts are historical sources, not the M01 presentation build.
3. `node preview-server.js` starts source preview at `http://127.0.0.1:4173/`. For a production-shaped local preview, build with the installed offline Jekyll 3.10.0 + redirect plugin, then set `CYTREA_PREVIEW_SITE_ROOT` to that output before running the same server. It binds loopback only and serves the explicit public allowlist with no-store caching.
4. Review homepage and each role at 320/390/768/1440px; use only keyboard to open/close the mobile menu, follow a role and reach the device choices. Test Escape, backward Tab, same-route selection, resize and reduced motion. Verify product role tabs, screenshot enlargement and walkthrough steps. Inspect all three menu/footer social destinations. Check support, legal and deletion links. Do not submit production forms or activate payment-return during review.
5. Scripts accept the installed local tooling described in their headers; no dependency download is required. The independent Phase B review should assess remaining UX/manual accessibility evidence, not repeat Phase 0 infrastructure acceptance.

## Release limits and remaining decisions

- **Ready for private Phase B review, not public release.** Claude review and separate owner release authorization remain required. Synthetic checks are not WCAG certification, real-user conversion validation, Safari/VoiceOver/device certification, INP or production p75 Core Web Vitals.
- Before publication, verify the owner-supplied Facebook, Instagram and YouTube identities/destinations. Anonymous web retrieval was unavailable; no independent account verification is claimed. The URLs are owner-attested, not fabricated.
- Preserve the v0.5 publication hold for exact academic-title wording/formal leadership designations. The approved founder story is implemented for private review; no portrait or additional credential/title is invented. Confirmation is a public-release requirement, not a new design approval request.
- GitHub Pages publishes static output publicly if main is later released. Exclusions/allowlists prevent private artifacts, scripts and review material from entering the build; they are not authentication. A private branch alone does not create a protected hosted preview. Current review is loopback only.
- Pages cannot provide arbitrary response security headers, authenticated private routes, server-side secret handling, backend writes or immediate revocation. No claim is made that local preview headers, caching or redirects prove the live CDN configuration. No production build credentials, secrets or new staging/billing access are introduced. Any later staging/billing tool access must be separately authorized, scoped to least privilege, and must not enable live payments.
- Public job publication is out of M01: no live listings, job schema, precise AFH address/name publication, free-text job intake or withdrawal surface is introduced. A future publication path must retain Phase 0 default AFH-name suppression, coarse regional location options, free-text screening, withdrawal/tombstone handling and cache/search-index invalidation limits. Static copies/CDN/search caches cannot guarantee instantaneous withdrawal.
- Owner analytics are not introduced. Reuse approved definitions at `5552b800` and the November 22 access policy for future work: full financial analytics only `super_admin`; marketplace users receive no owner analytics.
- No unapproved commercial amounts, purchase controls, checkout, subscription activation or mandatory payment enforcement. Caregiver access remains free and provider launch access remains free. Current deployed billing behavior and future approved commercial pricing remain separately authorized sources of truth.
- Existing `.html` redirect aliases preserve query/hash with JavaScript; their static no-JavaScript fallback cannot carry those values. Canonical slash routes remain the supported direct query/hash path. Existing Apps Script iframe transport cannot prove receipt from an opaque cross-origin load. Neither inherited limit is newly claimed as resolved.

No merge, deployment, production configuration/credential change, live payment activation, new backend write, owner analytics access or mobile release modification was performed.

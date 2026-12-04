# Premium UI Standard v1.0 — scoped implementation receipt

December 2, 2026 Pacific. Bounded successor to verified draft PR #1 head `5f4238c6eb09ccd343b3284656aab5b58978567b`, on `codex/website-v2-m01`. Authority: [owner-approved master standard](https://github.com/Smoges22/cytrea/blob/adb879e34987f50c5612b075a84fb4a8deb67da4/docs/website-v2/CYTREA-UI-DESIGN-STANDARD-v1.0.md) and [CTO directive 7370222464](https://github.com/Smoges22/cytrea/issues/1#issuecomment-7370222464). The retrieved standard content has SHA-256 `7b3018b2a8a3d0b28ce8e87a9d71f68240dd1a6d51fe31fce75533967bf87656`. Exact successor and private evidence provenance are pinned in the coordination tracker after commit.

The standard is a visual addendum to the approved v0.5 experience. Phase 0, existing architecture and accepted navigation/form/privacy evidence are reused. This does not authorize future dashboards or other product modules.

The owner's subsequent three screenshots guide role-tinted surfaces, small colored outline footer-link icons, compact panel headings and Company CTA placement. They are visual references rather than product facts or replacement brand assets. Their illustrative TikTok/dashboard content does not override the master standard's visibility and scope restrictions.

## Design to implementation

| Approved requirement | Implementation |
| --- | --- |
| Reusable modular surfaces | Shared light feature, dark premium and highlighted CTA card variants, consistent spacing/radii, fine borders and restrained shadows. Applied to meaningful feature/customer/FAQ/next-step groupings, preserving open heroes and long-form founder reading. |
| Brand tokens and icons | Existing official artwork and Plus Jakarta Sans; reusable navy, teal, aqua, champagne and border tokens. Local decorative outline SVGs identify role/task meaning and remain hidden from assistive technology. Accent rules use dark contrast-safe colors on light surfaces and champagne on navy. No icon font or dependency. |
| Hero | Lightweight abstract CSS treatment and genuine photo-free application screenshot, with accurate demo caption and accepted enlargement. No artificial product imagery, portrait, testimonial or product claim. |
| Header and mobile disclosure | Existing header generator, direct role paths and mobile navigation scripts preserved. No new menu behavior or animation. |
| Footer | Four dashboard-style Follow Cytrea / Platform / Company / Support panels, colored outline icons, thin borders, champagne heading accents and aqua details. All existing support/legal/product/download routes remain; Company adds the founder route. Official logo uses the allowed restrained light backing. |
| Latest footer authority | Sole centered `© 2026 Cytrea LLC. All rights reserved.` and official `One Platform. More Opportunities.` tagline. Remove design credit and retired Washington-roots phrase. The new standard supersedes prior credit and TikTok placeholder orders. |
| Social accounts | Preserve the three verified centralized Facebook, Instagram and YouTube URLs and existing local icons. Reuse prior primary-page verification receipts. TikTok URL stays empty, verification false and coming-soon presentation false; no placeholder or account link. No private community invitation or tracking embed. |
| Founder | Add `/meet-the-founder/`, linked from homepage founder story and Company footer. New metadata, canonical, alias, sitemap and public allowlist entries. Ten public narrative/quote excerpts match the accepted About source. No portrait, private dedication, degree or additional leadership claim. Corporate About and its mission/vision/purpose/values remain. |
| Static architecture and loading | Build-only component CSS compiles into the existing `m01.css` request using the accepted shell CSS as a pinned input. New build modules and review/source CSS are excluded from output. No framework migration, runtime package or backend endpoint. |

## Protected contracts and review boundary

Compare protected legal/support/account-deletion/pricing main content, existing forms and their transport/field contracts, adapters/endpoints, mobile store/download configuration, domain, navigation scripts and payment-return main/all script blocks against 5f4238c. The shared footer/stylesheet remains the explicit payment-return presentation exception; no return script is executed by acceptance tooling.

Preserve the photo-free public presentation and all existing image/font bytes. Previously denied portrait originals, derivatives and enlargement URLs remain absent from output. The prior private portrait archive, already-excluded historical sources and pre-existing store exposure remain separately recorded in the accepted owner UI receipt. This task does not revisit stores, release packages or historical removal.

## Changed-area validation

- **223/223 premium checks PASS**: 36 responsive states across nine routes at 320/390/768/1440, six scoped axe runs with no violations, eight navigation cases, founder provenance, card tokens/variants, decorative icons, footer content/contrast, no-JS and protected contracts.
- **74/74 reference/compatibility checks PASS**: eight focused states, two scoped axe runs with no violations, role tints, 16 decorative footer-link/CTA icons, compact headings, Company CTA and two payment-return footer states with scripts disabled. Supporting copy measures at least 14px; minimum final measured text contrast is 5.38:1 and outline-icon contrast is 6.36:1. The special return page's body/main/scripts remain unchanged; the reusable component selector also applies inside its footer without adding a page-body class. Initial 223-check evidence is preserved.
- **142/142 artifact checks PASS**: 17 canonical routes, 15 aliases and the exact 113-file public allowlist. New founder canonical/OG/sitemap/alias and links resolve. Build modules, component authoring CSS, review and private evidence are absent from output.
- Thirty-one existing main cards, the founder CTA and 21 distinct outline icon identities are checked. Header source/navigation logic remains unchanged; Get Cytrea repetition, founder cross-page arrival/focus, menu Escape/closure, FAQ and screenshot enlargement/focus restoration pass. No browser/resource errors, external requests or submissions occurred.
- Syntax/whitespace checks pass. Regeneration is byte-identical across all 98 public source files; authored component CSS has one source and introduces no extra public CSS request. Accepted owner UI 207/64/135 evidence remains unchanged and is reused rather than repeated.

## Equivalent synthetic performance

Reuse the accepted 5f4238c before evidence, with the same Lighthouse 13.5.0, Chrome 158, Node 24.16, uncompressed loopback server and mobile/desktop configurations. Three mobile navigations and one desktop navigation, with no concurrent QA browser.

| Measure | Accepted 5f4238c | Premium standard candidate |
| --- | --- | --- |
| Mobile median LCP | 2.2562 s | 2.4063 s |
| Individual mobile LCP | 2.2553 / 2.2562 / 2.2573 s | 2.4063 / 2.4070 / 2.4059 s |
| Mobile performance | 98 / 98 / 98 | 98 / 98 / 98 |
| Median mobile FCP | 1.3562 s | 1.3563 s |
| Mobile transfer | 216,882 bytes | 238,180 bytes |
| Desktop performance / LCP | 100 / 0.5076 s | 100 / 0.5071 s |
| Mobile median / maximum CLS | 0 / 0 | 0 / 0.00142 |
| Total blocking time | 0 ms | 0 ms |

The added visual system increases mobile transfer by 21,298 bytes and synthetic median LCP by approximately 0.15 s. Scores are unchanged and all mobile LCP measurements remain below the 2.5 s target. Accessibility, best-practices and SEO scores are 100 in all four runs. No external requests or runtime errors occurred. Reports retain modest CSS/JS/image-delivery opportunities; no broad optimization rewrite was added. These are synthetic results, not field Core Web Vitals, INP or measured conversion gains.

Responsive captures, raw performance and hash receipts are in the final private evidence package. Automated accessibility evidence does not establish full WCAG certification or real-device VoiceOver/TalkBack assurance; manual gradient/assistive-technology review remains explicitly limited. The preview is local to the owner's machine and is not a public release.

No merge, public deployment, new collection/backend write, credential change, billing/payment activation, dashboard module or mobile release modification is authorized or performed. Owner preview acceptance, Claude's targeted independent review and any later deployment authorization remain separate.

Manual review: inspect homepage feature and CTA cards at desktop/mobile widths; inspect all four footer panels and their links; open the founder page from homepage and footer; compare corporate About; repeat Get Cytrea after scrolling away; use mobile menu Tab/Escape and screenshot enlargement/focus return. Do not submit live forms or execute payment-return flows during UI review.

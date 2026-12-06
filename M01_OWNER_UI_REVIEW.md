# M01 owner UI refinement — scoped Phase B handoff

December 2, 2026 Pacific. One targeted successor to `e4e9d21d76717660101cb3ad15c5a3fb5e5cdf32`, on `codex/website-v2-m01` and the existing draft landingpage PR #1. Authority: CTO decision [7369313407](https://github.com/Smoges22/cytrea/issues/1#issuecomment-7369313407), the owner's final UI order and Claude's scoped findings in [7369263717](https://github.com/Smoges22/cytrea/issues/1#issuecomment-7369263717). Exact successor, private evidence receipt and preview provenance are recorded in the coordination tracker after commit.

Approved v0.5 design freeze `e1eedc4d5267be8c8ab1a855934ef2539f3a553a`, genuine logo, Plus Jakarta Sans, corporate identity, founder story and existing static/Jekyll architecture are preserved. Phase 0 PASS, accepted M01 assurance and prior finishing evidence are reused. No architecture review, mobile release investigation or broad redesign was repeated.

## Findings to resolution

| Authorized finding | Resolution checked in the candidate |
| --- | --- |
| Heavy dark hero surround | Pale teal radial/neutral treatment, restrained border/shadow and separate readable caption. Genuine screenshot and original-image enlargement remain. |
| Applicant photographs could imply real customer endorsement or consent | Replace the three portrait-bearing screenshot families across heroes, product tabs, Showcase and Walkthrough with existing photo-free application screens. Match captions, alt text and surrounding copy to the actual preferences, jobs and provider-overview screens. No portrait editing, invented interface or synthetic evidence. |
| Direct URLs, derivatives and enlargement could retain portraits | Remove 14 originals/derivatives from the website branch and explicitly deny them in the public manifest/Jekyll exclusions. Twelve were previously published artifact files; two legacy profile images were already excluded. Candidate artifact has 111 files, with none of the denied paths or HTML references. |
| Preserve source evidence | Preserve all 14 removed files byte-for-byte in the private `Smoges22/cytrea` evidence branch, with SHA-256 receipts checked against e4e9d21. No portrait archive is included in the public website source successor or build. Existing public Git history is unchanged. |
| Desktop header finish | Refine spacing, logo alignment, sticky presentation, hover/current-page underline and restrained shadow. Existing direct role navigation remains. Mobile disclosure behavior and `m01.js` are unchanged. |
| Premium footer | Navy background, genuine unchanged logo on a contrast-safe white plate, Platform/Company/Support navigation and the official tagline. Exact two centered lines: `© 2026 Cytrea LLC. All rights reserved.` and `Web Design by Sam`. Owner's later order supersedes the previous credit-removal instruction. Remove `Washington roots. People first.` |
| Official social links and latest owner addendum | Read-only HTTPS checks now return 200 and identity-bearing Cytrea metadata at all three supplied destinations. Enable Facebook, Instagram and YouTube through the existing centralized verification gates and genuine local icons. The owner's later instruction adds a clearly noninteractive TikTok `Coming soon` footer icon; its URL remains empty and its verified flag false. No invented account, tracking embed or private WhatsApp invitation. |
| Minor typography and icons | Bind final word and period and tighten their optical spacing on marketing headings. Replace About/Support's external-looking arrows with internal chevrons. |
| Vendor metadata | Description and Open Graph description now explain actual directory contact and listing inquiry, replacing the stale founding-partner framing. Existing vendor form contract and adapter are unchanged. |
| School free-access wording | Use `Introductions are free.` Remove the unapproved initial-period qualifier. No future price or charge implication. |
| Narrow retained galleries | Scoped grid-track/frame containment fixes verified Showcase and Walkthrough at 320px, without hiding overflow or changing navigation. Supporting screenshot captions are at least 14px. |

## Changed-area validation

- Owner UI harness: **207/207 PASS**, zero failures; 32 responsive states at 320/390/768/1440, 12 axe executions, 9 navigation cases and 14 screenshots. Only the two failed 320px gallery states were rerun after the containment correction; earlier passing evidence was retained.
- Latest social addendum: **64/64 PASS**, six focused states, four scoped axe executions with no violations and five footer/menu screenshots. All 16 static footer fallbacks contain the three verified destinations. Local icons, 44px link targets, accessible new-tab labels/rels, TikTok's noninteractive state, 14px supporting text, contrast, 320/390/1440 fit, mobile-menu Escape and no-JS fallback pass. The prior 207 checks were preserved rather than repeated.
- Navigation: repeated same-fragment Get Cytrea, mobile menu close/Escape, cross-page download arrival, target focus, breakpoint reset, no-JS links and genuine screenshot enlargement/focus restoration pass. No navigation behavior code changed.
- Reused artifact verifier: **135/135 PASS**, exact 111-file public artifact, canonical routes/aliases, internal resources/fragments, metadata and public exclusions. Build/tooling/review/private evidence files are not published.
- Protected contracts checked against e4e9d21: legal/support/deletion/pricing main content, resource and vendor forms, adapters/endpoints, download/store configuration, source application scripts, CNAME and payment-return main/all script blocks. The explicitly authorized payment-return exception is its shared footer plus the footer stylesheet; no return handler changed or executed.
- Genuine remaining image assets and official logo are unchanged. No new dependencies, external requests, backend writes, collection, commercial prices or purchase actions were introduced. Existing local SVG icons supply the social presentation. No browser/console errors or broken local resources were observed in the scoped checks. CJS/JavaScript syntax and Git whitespace checks pass.
- Axe found no confirmed A/AA violations in tested states. Gradient contrast items still require manual judgment; the new footer text contrast was measured independently and supporting text checked at 14px. These results are not full WCAG certification or real-device VoiceOver/TalkBack assurance.

## Equivalent synthetic performance

The accepted e4e9d21 measurements are reused as the before evidence. The candidate uses the same Lighthouse 13.5.0, Chrome 158, Node 24.16, uncompressed loopback server and unchanged mobile/desktop configurations; three mobile navigations and one desktop navigation. No concurrent QA browser ran during measurement.

| Measure | Accepted e4e9d21 | Owner UI candidate |
| --- | --- | --- |
| Mobile LCP, median of three | 2.2575 s | 2.2562 s |
| Mobile LCP, individual | 2.2555 / 2.2575 / 2.2582 s | 2.2553 / 2.2562 / 2.2573 s |
| Mobile performance score | 99 / 99 / 99 | 98 / 98 / 98 |
| Mobile FCP, median | 1.0575 s | 1.3562 s |
| Mobile transfer | 216,593 bytes | 216,882 bytes |
| Desktop performance / LCP | 100 / 0.4468 s | 100 / 0.5076 s |
| CLS / total blocking time | 0 / 0 ms | 0 / 0 ms |

The LCP target remains met under these synthetic conditions. The one-point mobile score decrease and approximately 0.30 s FCP increase are reported, not hidden; LCP is effectively unchanged and mobile transfer increases by 289 bytes with the final social presentation included. Accessibility, best-practices and SEO scores remain 100 on all four candidate runs. No external requests or runtime errors occurred. Reports retain small CSS/JS/image delivery opportunities; this order does not authorize a broad optimization rewrite. No production Core Web Vitals, field INP, CDN or real-user claim is made.

## Privacy boundary and release state

Owner confirmation that Emma Brown and Amanda Mike are fictional test accounts resolves the account-origin question; it is not independent permission to publish their portrait sources. The candidate therefore displays no applicant portraits. The additional Maria Lopez portrait visible in one removed screen is covered by the same exclusion.

Existing store exposure is recorded separately in the prior release inventory: `audit/release-2026-10-04/SCREENSHOT-INVENTORY.md`, row 07, and frozen `app-store-assets/app-store-connect/1.0.1-premium-flat-final/{iphone-6.5,iphone-6.9}/07-review-applicants.png` plus its provider-checks-applicants source. This task does not alter store metadata, mobile packages, prior public Git history or the current live website. No global removal claim is made.

Already-excluded historical source copies also remain in `images/social/cytrea-og-image.png` and `images/mockups/{caregiver-dashboard-mockup,provider-applicant-review-mockup,candidate-profile-mockup}.png`. Existing folder/file exclusions and the explicit artifact allowlist keep all of these out of public output. They are recorded separately from candidate presentation; no history rewrite is performed.

No remaining material blocker was found in this owner UI delta. Claude's final scoped Phase B review remains the next assurance step. Existing real-device assistive-technology assurance is not replaced. No merge, public deployment, production credential/configuration change, live payment activation or mobile release modification was performed. Dirty/frozen external worktrees remain preserved.

Manual review on the pinned private preview: inspect desktop header/hero/footer; repeat Get Cytrea after scrolling away; open/close the mobile menu with touch/keyboard/Escape; enlarge a photo-free screenshot and return focus; inspect Showcase and Walkthrough at 320px. Do not submit live forms or execute payment-return flows for this UI review.

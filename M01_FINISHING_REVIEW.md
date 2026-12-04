# M01 final premium finishing — Phase B handoff

December 2, 2026 Pacific. One bounded successor to delivered `c4672e03a6224615c089c3d50ff15230aef0cd1b`, on the existing `codex/website-v2-m01` branch and draft landingpage PR #1. Controlling authority: coordination comments `7368678249` and `7368645261`, plus the owner's consolidated finishing order. Exact successor SHA and private-preview provenance are pinned in the tracker and private evidence receipt after commit.

The approved v0.5 source/design freeze remains `e1eedc4d5267be8c8ab1a855934ef2539f3a553a`; v0.6 remains superseded/history only. Static/Jekyll architecture, official identity and typography remain. The unrelated dirty b52c14d website working copy, production and mobile/release trees were not used or modified. Claude's Phase 0 PASS and applicable delivered M01 evidence are reused.

## Consolidated findings to resolution

| Finding checked against c4672e0 | Final resolution |
| --- | --- |
| Genuine identity, prior logo optimization, decorative-number contrast and historical payment-prompt image | Already corrected in c4672e0. Preserved, not reinvestigated. All 69 delivered image/font assets remain unchanged. No artificial screenshots, logo, customer evidence or traction claims. |
| Repeated same-hash Get Cytrea fails after scrolling away | Same-page fragments always resolve their real target, close the menu, update URL when needed, focus and scroll. Same-route H1 handling is reserved for links without a fragment. Arrival/hashchange focus works across routes and role queries. |
| Homepage repeats workflows and adjacent download pitches | Removed duplicate text-only workflow/differentiator blocks and separate final CTA. Each remaining section serves role choice, founder credibility, community links, practical FAQ or one device-selection destination. 390px height is 5,524px versus 8,122px (32.0% shorter); desktop 3,985 versus 5,765px. Supporting text was enlarged, not compressed. |
| Small paired phone screens and unclear enlargement | One genuine workflow per hero, approximately 240–250px phone width; responsive 320/560px WebP derivatives plus existing originals. Visible enlargement instruction, native keyboard-accessible dialog, Escape/focus restoration, original-image no-JS fallback. Product keeps its useful real gallery rather than a duplicate text walkthrough. |
| Generic/internal copy and separated headline punctuation | Natural customer-facing copy and balanced headline typography. Caregivers get eligibility/preparation/free access/application guidance; providers get job-posting/candidate-review/shared-credential/screening/current-access answers. Both have local device choices instead of returning to the homepage. |
| Vendor repetition and misleading optional logo selector | Directory directly follows concise hero. Clear application/review/follow-up description. No visible filename-only picker or unsupported logo-URL prompt. Legacy unnamed file input remains hidden and disabled for adapter compatibility; optional named filename metadata stays empty. All 17 named controls/IDs/required/value/type contracts, consent fields, action/method/target and adapter are preserved. No upload, URL field or endpoint introduced. |
| School offer unclear / future promises | Describes currently available caregiver information, app guide, support introduction and graduates' individual onboarding. No referral kit, QR, reporting, employment or student-record-transfer promise. |
| Resource Center consists of proposed articles | Three useful app-based preparation/support guides replace planned-topic placeholders. Existing help tabs, FAQs and onboarding form remain. No unreviewed regulatory advice, fabricated articles or official-resource links represented as verified. |
| Founder credibility / collective and first-person voice / unconfirmed degrees | Homepage attributes the founder's real AFH experience and exact approved quote to Samuel Moges. About preserves first-person story and mission/vision/purpose/values. Only unconfirmed degree wording is omitted; no replacement qualification, portrait or leadership claim invented. |
| FAQ/footer/menu/text finishing | Shared chevrons and FAQ composition; clear footer Product overview / App screenshots / Step-by-step guide with routes retained; design credit and meaningless navigation numbering removed. New supporting text targets at least 14px, with four scoped overrides for legacy captions. Header fit checked at 851/900/1024px as well as normal test widths. |
| Public credit on special payment-return page | Only the literal attribution anchor is removed. Every other normalized byte and all script blocks remain identical; return behavior is never executed by acceptance tooling. This is the sole explicit protected-file exception. |
| Social identity unverified | Owner URLs retained centrally, with explicit verification flags false. Facebook, Instagram and YouTube anonymous retrieval could not confirm identities; links are hidden as directed. TikTok remains blank/hidden. No private community link. Verification is required before enabling a link, rather than a blocker while hidden. |
| Mobile critical path / initial navigation shift | Homepage omits unused legacy page/gallery styles, retaining a 2,983-byte extracted font/dialog dependency layer plus approved design/shell styles. Other routes retain their existing style layers. Single prioritized responsive hero and native lazy loading reduce transfer. Tiny prepaint enhancement marker prevents expanded-menu first paint; no-JS fallback remains available. No broad CSS rewrite, framework or runtime dependency. |

## Changed-area validation

- `verify-m01-finish.cjs`: **205 grouped checks PASS**, zero failures; **32 page/viewport cases** at 320/390/768/1440, **24 axe executions** (including six targeted typography rechecks), **21 navigation regression cases**, **18 screenshots**. Confirmed repeated header/menu activation, cross-route and role-query arrival, keyboard focus/next Tab, default/reduced motion, Escape/menu closure, screenshot enlargement/return, FAQ keyboard behavior and no-JS navigation.
- Unchanged contracts are checked against c4672e0: all 69 delivered assets, legal/Support/Deletion/Pricing main content, resource form, store configuration, form scripts/adapters/endpoints, Apps Script handlers and CNAME. Vendor presentation and payment-return credit exceptions are narrowly tested as above. No real form submission or payment-return execution.
- Existing artifact verifier reused with an output-path parameter: **135/135 PASS**, exact **123-file** allowlist, 16 public routes/aliases, metadata/canonicals/sitemap/internal resources/fragments, public exclusion of design/review/tooling/provenance files. No public or production host is certified.
- No page/console errors, broken local resources, external requests or write attempts observed in scoped browser acceptance. JavaScript/CJS syntax and Git whitespace checks pass. No new packages installed. This is a static repository, not the mobile TypeScript/lint project; its accepted mobile diagnostic baseline remains untouched.
- Axe reports no confirmed violations in the tested states. Some contrast items over gradients/images remain incomplete for manual review. Real Safari/VoiceOver/device assurance and final Claude Phase B are not replaced by automated scores.

The initial finishing pass's small-text failures were corrected with scoped selectors. Navigation/FAQ test observation timing was stabilized against actual finished native/smooth-scroll state; all final cases pass. Initial failed evidence remains archived; already passing checks were reused rather than rerun wholesale.

## Equivalent before/after performance

Lighthouse 13.5.0, same installed Chrome/Node, default mobile throttling/desktop configuration, three mobile navigations and one desktop navigation each, same loopback server without compression. Before uses the untouched delivered c4672e0 artifact; after uses the finished artifact. All samples are retained, including the baseline layout-shift outlier.

| Measurement | Before c4672e0 | Final |
| --- | --- | --- |
| Mobile LCP, three runs | 3.610 / 3.307 / 3.307s | 2.256 / 2.257 / 2.258s |
| Median mobile LCP | **3.307s** (original single reported sample 3.6s) | **2.257s**, below 2.5s synthetic target |
| Mobile performance scores | 89 / 91 / 67 | **99 / 99 / 99** |
| Mobile CLS | 0 / 0 / 0.693 | **0 / 0 / 0** |
| Mobile page transfer | 436,609 bytes | **216,593 bytes** (50.4% lower) |
| Desktop performance / LCP | 100 / 0.685s | **100 / 0.447s** |
| Final mobile accessibility / best practices / SEO | — | **100 / 100 / 100** |

Final TBT is 0ms. Remaining modest unused CSS/image opportunities are recorded, not hidden; no field p75 LCP/INP or guaranteed production result is claimed. Current CSS layering/naming and deeper vector optimization remain P2, not grounds for a rewrite.

## Reproduction and preview

`node build-m01.cjs <exact-approved-v0.5-HTML>` regenerates the checked-in static output from the pinned source, existing contracts and scoped finishing modules. Responsive derivatives are already committed; `node optimize-m01-screens.cjs` reproduces them with installed sharp 0.35.5 (`CYTREA_SHARP_PATH` can point to an existing installation). Source/output hashes are in excluded `m01-responsive-assets.cjs` and the private evidence asset-provenance receipt.

Run `node verify-m01-finish.cjs` for this successor's changed-area acceptance. The earlier `verify-m01.cjs`/c4672e0 receipts are historical scope; changed social/content expectations are intentionally superseded. `verify-m01-pages.cjs` accepts `CYTREA_PAGES_SITE`/`CYTREA_PAGES_REPORT`; the equivalent performance runner accepts `CYTREA_PERF_SITE`, `CYTREA_PERF_OUTPUT`, `CYTREA_PERF_MOBILE_RUNS=3`. No new dependency download is needed.

The final isolated private preview uses a distinct loopback port and exposes its source commit in a local response header. Its exact URL, source SHA, artifact hashes, HTTP check and full evidence are pinned in the coordination receipt after commit, avoiding confusion with the unrelated old port 4173 working copy. Preview is local only, not a protected remote deployment.

## Remaining release position

Ready for Claude's final Phase B against the exact successor, followed by separately authorized public release. No material owner-intervention blocker is known in this finishing scope. Unverified social links and unconfirmed academic wording are withheld, not published. Final independent/manual accessibility/device assurance and release authorization remain outstanding process gates. Genuine customer/coverage evidence stays deferred until available; none is invented.

Inherited Pages security-header/caching/withdrawal/build-secret limitations, opaque form-receipt limits and no-JS legacy alias query/hash limitation remain recorded in the earlier Phase 0/M01 receipts. No new backend, public vacancies, analytics, credentials, billing, payments, production, mobile release, merge or public deployment changes.

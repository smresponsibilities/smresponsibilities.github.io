# Batch 15 — priority product qualification

Reviewed 2026-12-09. Follow-up to [master register](master-register.json) and [batch 14](batch-14-master-register.md). Five existing route IDs advanced; no new route discovery.

## Actual browser-test evidence for Bouquet Studio

- Merged [PR #138](https://github.com/smresponsibilities/smresponsibilities.github.io/pull/138), PR head `833fac085476387d7c1e7a84dbd1b3ca0830550d`, merge `6fc557cd263b946bd0968f50a93cf97dcb8e24d1`.
- [Bouquet browser regression run 47654979259](https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/47654979259): success; all five job results retrieved (Chromium, Firefox, WebKit, woodland benchmark, blind asset review). Chromium's SVG catalog/export regressions and candidate exhaustive browser audit steps succeeded.
- [Actual test source at tested PR head](https://github.com/smresponsibilities/smresponsibilities.github.io/blob/833fac085476387d7c1e7a84dbd1b3ca0830550d/tests/bouquet-audit-browser.test.mjs), blob `18accd3f61f9175547b0b4e0fcddbb804abc0b45`: waits for actual downloads; checks individual lychee SVG contains #lychee-art; selects story aspect, downloads story.svg, checks width="450" height="800". Same blob at current main `f981d10bccb0f5ed284bf85ba869c9b2fb43b468`.
- Merge-to-main comparison: two commits ahead; no changed file matching bouquet, floral, package.json or lock in returned file list. This is source/CI provenance, not a fresh live browser test.
- [Live Bouquet Studio](https://shivammahajan.com/bouquet/) returned self-canonical and actual editor controls, last-modified Tue 08 Dec 2026 14:38:14 GMT, ETag W/"6b181656-1ff03". Live extraction confirms reachable interface, not execution of all features.
- Attempt to run new public browser audit failed before start with insufficient browser service credits. No retry or top-up. Actual raw deployed homepage JSON-LD, llms.txt MIME, new live export and native interactive duplicate checks remain unverified. The current-main push workflow query returned no runs; no claim of newly verified deployment. No screenshot or downloaded SVG artifact created in this pass.

## Priority route decisions

| ID | Channel | Qualification improvement | Remaining gate |
| --- | --- | --- | --- |
| R058 | SVGShip | Strong actual historical SVG download test evidence; exact target https://shivammahajan.com/bouquet/; [14-resource tools category](https://www.svgship.com/en/tools) had no name/domain match in sampled text. [Intake](https://www.svgship.com/en/submit) explicitly accepts SVG tools. | Explicit free-publication policy not established (free resources does not mean free submission); actual live export, full native duplicate, owner rights/terms. |
| R003 | Web Apps Directory | Choose Bouquet Studio as concrete primary candidate, Design & Creative, rather than Flight Sun Tracker case-study landing page. [Official requirements](https://webapps.directory/about) confirm browser operation and HTTPS; PWA manifest/offline support optional. Free standard review about 32 days; [published estimate](https://webapps.directory/launches) Jan 10 2027 for Dec 9 submissions, not guaranteed. | Actual live operation, native duplicate, owner terms/email/form, no fake offline claim. |
| R004 | Upfynd | Bouquet Studio exact same URL proposed, truthful design-tool category. [Official submit rules](https://upfynd.com/submit), [listing fields](https://upfynd.com/faq/what-does-a-listing-need-before-i-can-submit) and [terms](https://upfynd.com/terms) verify free listing, human review, logo, real screenshot, pricing/type/maker, account, initial domain duplicate check. | Confirm multiple products on same host allowed or choose correct existing claim, actual category/pricing/rights, owner login and native domain check. Do not substitute portfolio landing page. |
| R030 | Arche | [Developer category](https://arche.directory/personal-portfolios/developers), 25 sites, returned no matching name/domain in sampled text. | Full native duplicate and owner rights/consent/login. |
| R031 | Portfolios.here | [Public llms.txt](https://portfolios.here/llms.txt) returned no matching name/domain in sampled text; live portfolio self-canonical and readable, last-modified 08 Dec 2026 14:38:14 GMT. Source JSON-LD confirmed earlier. | Full native duplicate, raw deployed Person JSON-LD and MIME, owner site checker/terms. |

Public indexed searches for portfolio domain and relevant product name at five directories returned no matching results; this is scoped negative evidence, not proof of novelty or no prior submission.

## Owner-review field suggestions (not submitted)

For SVGShip: Bouquet Studio; https://shivammahajan.com/bouquet/; Tools; "Arrange digital flowers, adjust individual stems, and export the composition as an SVG image." For Web Apps Directory: same name/URL; Design & Creative; "A browser-based bouquet editor for arranging flowers and exporting images." For Upfynd: same product and factual tagline, choose actual design category and pricing verified by owner. Real screenshot/logo and owner terms/rights required; no image fabrication, paid priority, account creation or automatic form.

Alternative [Wordle simulator](https://shivammahajan.com/wordle-simulator/) returned self-canonical, index/follow and WebAssembly interface text, not actual runtime test. Hold as separate possible educational/game tool, not a duplicate portfolio listing. [Flight Sun Tracker case study](https://shivammahajan.com/projects/flight-sun-tracker/) still links externally hosted actual app; don't confuse case study URL with working app for directories. Earlier accuracy concerns remain.

## Accounting

98 route records, 94 normalized channel groups, 16 preferred ordinary-peer channels and nine historical existing own-link hosts unchanged. All five route updates retain owner_review, no READY promotions, submissions, acquisitions or spend. No production source, project release, automation or scheduler change. Next: actual remaining gates and owner decisions, not repeated discovery.

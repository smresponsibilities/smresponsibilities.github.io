# Batch 06 — individual peer anchors and owner-review queue

Reviewed 2026-12-09. Follow-up to [batch 05](batch-05-anchor-verification.md). No new domain discovery counted.

## Individual listing results

| Peer page | Exact href | rel | Metadata / evidence |
| --- | --- | --- | --- |
| [Arche: Emil Kowalski](https://arche.directory/sites/emil) | https://emilkowal.ski/?ref=arche.directory | noopener | Three actual visit anchors, hero/viewer/facts; self-canonical, robots max-image-preview:large. |
| [SVGShip: SVGator](https://www.svgship.com/en/tools/svgator) | https://www.svgator.com | noopener noreferrer | Self-canonical; robots not returned. |
| [SVGShip: SVGDraft](https://www.svgship.com/en/tools/svgdraft) | https://svgdraft.com | noopener noreferrer | Self-canonical; robots not returned. |

Extracted HTML anchor evidence, not raw HTTP response/header audit. Correct prior category-page uncertainty: individual detail pages do expose ordinary direct links. Arche peer link was initially missed by a string filter because the destination query contains the referring domain; inspecting the actual anchor tags resolved this. Compare URL hostname, not substring inclusion across the whole URL. No nofollow/sponsored/ugc on sampled anchors. No claim of ranking impact or current indexing.

[Arche submission](https://arche.directory/suggest): explicitly free now and later, no paid placement, human review, dedicated page/link/credit if accepted. Google sign-in and terms/privacy consent required. Portfolio category, optional explanation and affiliation checkbox. Do not sign in or consent automatically. Criteria include typography, deliberate layout, purposeful motion, honest copy and speed.

[SVGShip submission](https://www.svgship.com/en/submit): name, site URL, category and description required; tags/email optional. Valid SVG-related tool/resource required; duplicates may be rejected. No payment field in retrieved form, but explicit free-publication rule still missing; do not mark free conclusively. Native duplicate, AI/rights, fee and form confirmation pending.

## Portfolio and Bouquet source validation

GitHub default-branch source inspected:
- [Homepage](https://github.com/smresponsibilities/smresponsibilities.github.io/blob/main/src/pages/index.astro), blob 36de2ba8324c9289acf96e2ff52c9965199bda6b: Person node inside @graph contains name, url, description and sameAs; passes structuredData into Base layout.
- [Base layout](https://github.com/smresponsibilities/smresponsibilities.github.io/blob/main/src/layouts/Base.astro), blob d1b7b83e1d05c86d8f7c72e430262744e11e45d9: emits normalizedStructuredData with inline application/ld+json script and JSON.stringify. Strong source-level evidence of server/build rendering; deployed raw HTML and MIME still not independently checked.
- [Bouquet export source](https://github.com/smresponsibilities/smresponsibilities.github.io/blob/main/public/bouquet/export.js): SVG branch serializes cloned SVG into image/svg+xml Blob and invokes download. [Live app](https://shivammahajan.com/bouquet/) self-canonical with SVG download/save controls in extracted content. Actual generated file correctness, live execution and rights not tested.
- Portfolios.here already researched Dec 3; source audit advances existing gate, not new discovery. No schema edit necessary on current source evidence.

## Owner review queue — not READY

| Priority | Channel | Truthful target | Remaining gate |
| --- | --- | --- | --- |
| 1 | Portfolios.here | https://shivammahajan.com/ | Raw deployed server HTML and Person JSON-LD, llms.txt MIME, native duplicate/receipt, terms and site checker. |
| 2 | Arche | https://shivammahajan.com/ | Native duplicate/receipt, rights and AI eligibility, owner Google sign-in and terms. Design fit subject to curator. |
| 3 | SVGShip | https://shivammahajan.com/bouquet/ | Live SVG download test, native duplicate, explicit fee and rights/AI confirmation; owner submission. |
| 4 | Upfynd | Actual working product URL | App category, pricing, account, screenshot, native duplicate and exact destination host. |
| 5 | One Mile at a Time | https://shivammahajan.com/projects/flight-sun-tracker/ | Accuracy and functionality fix/test, reproducible comparisons and appropriate invited editorial contact. No generic pitch. |

## Suggested factual form values (owner review only)

Arche: Portfolio; website https://shivammahajan.com/. Optional rationale: "A Pokédex-inspired developer portfolio built with Astro, with selectable handheld generations, project case studies and a public developer roster." Owner confirms affiliation and IP rights.

SVGShip: name Bouquet Studio; URL https://shivammahajan.com/bouquet/; category Tools; short description "Build a digital flower bouquet and export the composition as an SVG image." Tags SVG, editor, illustration (only if supported by live form). Owner verifies actual downloaded SVG, terms and rights before submission. No unverified free/premium claims.

Portfolios.here: website https://shivammahajan.com/; optional note: "An interactive Pokédex-inspired engineering portfolio with project case studies and a daily coding journal." Owner runs checker and confirms existing-listing status. No unnecessary reciprocal link, tracking or source change.

These are internal factual field suggestions, not sent copy. Do not publish until target rules permit assistance and owner reviews. No external submission, accounts, consent, email or spend. Five ordinary-direct-peer channels now observed cumulatively: Portfolios.here, Arche, SVGShip, Upfynd, One Mile at a Time. Inventory remains 70 research records; zero fully qualified promotions or acquired links. Full canonical domain register and mail/native duplicate audit still pending.

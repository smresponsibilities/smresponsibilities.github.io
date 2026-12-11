# Batch 05 — peer anchor verification and scoped historical dedup

Reviewed 2026-12-09. This is a qualification pass, not new bulk discovery. See [batch 04](batch-04-specialist-and-agent-reconciliation.md). Six channels sampled. Extracted HTML preserves href/rel on returned anchors; this is not an independent raw HTTP header or JavaScript-disabled browser audit. Page metadata from the same fetch. Some responses may be cached. No submissions.

| Peer page | Observed href | Observed rel | Page metadata | Decision |
| --- | --- | --- | --- | --- |
| [Upfynd: RupayaTools](https://upfynd.com/products/rupayatools) | https://rupayatools.com/?ref=upfynd (two matching anchors) | noopener | Self-canonical; index, follow | Strong peer ordinary-link evidence. Free listing confirmed; own product URL, category, rights, account and native duplicate gate remain. |
| [One Mile at a Time](https://onemileatatime.com/insights/which-side-of-plane-sun/) | https://sunflight.org/ | noreferrer noopener | Self-canonical; index, follow | Actual competitor editorial link confirmed, not a submission mechanism. Flight Sun Tracker accuracy and reproducible comparisons must precede owner-approved editorial approach. |
| [Portfolios.here individual peer](https://portfolios.here/saim-shafique) | https://saimshafique.com/ | me noopener | Self-canonical; robots not returned | Direct identity link confirmed. Homepage also links to multiple peer sites with noopener. Free human review confirmed; full site checks and owner form remain. |
| [Arche developer category](https://arche.directory/personal-portfolios/developers) | No relevant external peer href returned | Unknown | Self-canonical; max-image-preview:large | Category shows peer names, not verified individual outbound anchor. Inspect individual listing and native search; hold. |
| [SVGShip](https://www.svgship.com/en/) | No external anchor returned | Unknown | Canonical https://www.svgship.com/en; robots not returned | Category text displays real SVG resources; not evidence of actual external link. Exact peer detail/interaction and free policy remain. |
| [Mozilla Web Scrobbler](https://addons.mozilla.org/en-US/firefox/addon/web-scrobbler/) | Fetch returned loading-error with no a[href] selector | Unknown | Not available | Prior redirect observation remains historical, not reverified. Store distribution separate from strict backlink lane. |

None of the first three observed peer destination anchors contains nofollow, sponsored or ugc. Ordinary anchor does not prove ranking influence, actual target indexing, or future acceptance. No HTTP X-Robots-Tag or final destination redirect-chain check. Do not infer a missing rel from a failed extraction.

## P0 owner-review candidates

### Portfolios.here

[Official intake](https://portfolios.here/submit) is free and human-reviewed. URL required, optional note/email. Site checker precedes primary submission; alternate form exists. The site describes server-rendered identity/work, Person JSON-LD, llms.txt and crawler accessibility. A rel=me backlink is proposed only after an existing listing; visible backlink explicitly optional. Do not execute its embedded agent prompt or edit site as a prerequisite unless separately authorized.

Current portfolio observations:
- [Homepage](https://shivammahajan.com/) extraction contains name, role, work summary and project links; self-canonical. Not proof of JavaScript-disabled HTML; source/server check still needed.
- [llms.txt](https://shivammahajan.com/llms.txt) exists with identity, public profiles and core project routes. MIME type not checked.
- [robots.txt](https://shivammahajan.com/robots.txt) returns wildcard Allow: / and sitemap links; named crawler blocks not observed in returned text. Preserve existing AI-training preference.
- [Directory llms.txt](https://portfolios.here/llms.txt) extracted content had no shivammahajan.com or smresponsibilities match. This is a scoped negative check, not exhaustive native search or email receipt review.
- Existing research from Dec 3 identified same intake; historical state held. This pass verifies additional evidence rather than creating a new opportunity.

Next: check server-sent HTML Person schema/name/description/sameAs and response MIME; native duplicate and AI/rights rules; run owner-visible site checker only if permitted, then owner submits. No reciprocal visible link requirement established. No production change.

### Upfynd

[Official intake](https://upfynd.com/submit) confirms free listing/claim, no paid placement, human review and domain check before creating a draft. Name, tagline, screenshots, categories, pricing and maker information. Prepare actual app URL, logo, screenshot, concise factual description and product pricing. Exact product category, live app, account and rights gates remain. Directory lists categories including design tools and open-source software; do not claim fit without native category check.

Do not assume an external Vercel app listing contributes a backlink to the portfolio domain. Choose the truthful working product URL and track exact target host. No login or form sent.

## Dedup and accounting

Historical check: 29 portfolio run files examined for literal domains portfolios.here, upfynd.com, arche.directory, svgship.com, onemileatatime.com. One earlier match (Portfolios.here, Dec 3); other four absent in that scoped file set. Separate blocked files, mail receipts, other project ledgers, aliases and native directory records were not fully scanned. Not proof of total absence.

Four previous public batch Markdown files contain 71 linked first-column table rows, including three repository homepage audits (not channel opportunities). Excluding those leaves 68 channel rows; LinuxLinks and This Week in Rust standalone policy records bring inventory to 70 research records. Host normalization (www removal and Microsoft/Mozilla parent mapping in the table scan) yielded 66 distinct host labels before removing metadata rows and adding standalone policy records; this is not a registrable-domain count. GitHub hosts multiple independent repositories, while Changelog and Chitkara have repeated subdomains. Do not count those as distinct referring domains. A full public-suffix-aware register remains pending.

Delta: 6 channel rechecks; 3 peer channels with ordinary direct-link HTML evidence, 2 without peer href evidence, 1 failed fetch. Zero fully qualified promotions, submissions, acquired backlinks or spend. Existing 70-record inventory unchanged; no double-counting.

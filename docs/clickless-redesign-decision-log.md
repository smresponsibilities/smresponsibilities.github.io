# Clickless redesign decision log — 2026-12-06
## Evidence and limitations
100 distinct product sources inspected through text retrieval; both research ledgers explicitly mark visual fields unverified. Twenty-five requested direct visual inspections remain open. Three standalone HTML concepts rendered at 1440 and 390 px. A additionally tested at 1280, 768, 430 and 320 px; grid/refinement/click/Escape/Tab passed, no horizontal overflow or page errors under Chromium. These are exploratory browser prototypes, not production screenshots.

A: precision utility; preferred for immediate connection between proposition, tasks and workspace. B: editorial; strong serif identity but interaction below headline. C: workstation; immersive, but risks revisiting the rejected dark SaaS look. These judgments are based on the rendered concepts rather than a direct visual audit of reference sites. A is provisional, not final approved production design.

## SEO
Keep distinct existing homepage, Windows how-to, installation, WarPD and Mouseless comparison intents. Validate Mousemaster intent before adding a page. Competitor search results establish alternatives, not search volume. The prior PR notes reportedly found 346 query rows and 758 page rows with no relevant matches; raw December 5 GSC ZIP not recovered, so counts not independently recomputed. No ranking, traffic or volume invented. Keep native installation source-only until accepted public binaries exist.

## Regression and next gates
Production commit eb299591b819ca3ae38f9be229283422aba9ebe2 handles matching in-bounds touch/pen pointerup on the center button, retains native click and guards duplicate dispatch. Original WebKit failure run 47565082645; candidate fix run 47568871191. No model or regression assertion changes. Cross-browser CI not yet certified. Finish direct visual audit, integrate chosen design into original production markup/behavior, run full cross-browser regression, Astro build and SEO audit, obtain real native screenshots/artifacts, screenshot-derived 1200×630 social card and raw GSC evidence. No merge or deployment.

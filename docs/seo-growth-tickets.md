# Portfolio SEO growth tickets

One PR per implementation ticket. Review and merge in numerical order. No Worker, production endpoint, deployment, or indexing commands in SEO-00/01. Treat the changes as index selection, not evidence of crawl-budget pressure, authority transfer, or ranking gains.

| Ticket | State | Targets and acceptance | Verification |
| --- | --- | --- | --- |
| SEO-00 | Done | Record owners, scope and checks for the sequence in this ledger. | Review the markdown diff. |
| SEO-01 | Merged, PR #187 | Keep exactly the milestones linked by /blog/milestones/ indexable among day routes. Keep monthly browsing, 13 chapters, blog hubs and standalone engineering articles in XML. Noindex the hiring guide; preserve all pages for readers. Fix the Wordle, Gamehub and FEETODOWEBSITE fallback aliases and clean legacy archive text without changing source exports. | npm run build (includes audit-seo and test-blog-output), npm test. |
| SEO-02 | Merged, PR #188 | Edit the two Productivity Caller project pages, SM’S DEX, Postie, Clickless, project catalog, 404 and daily template. Replace unsupported copy and counts; check the actual Kotlin and portfolio sources; remove obsolete FAQPage markup while keeping visible answers. | Build with copy/metadata checks and existing Playwright regression tests. |
| SEO-03 | Merged, PR #189 | Update public/bouquet/index.html, its OG asset, tools/projects entries and navigation. Add accurate app/breadcrumb schema, snippets boundaries, occasion guide and appropriate external link qualifiers. | Add test-bouquet-seo to postbuild; run bouquet export/catalog tests and verify link/asset targets. |
| SEO-04 | Merged, PR #190 | Update public/postie/index.html and tools/games hubs, simulator and Wordle metadata, and LinkedIn animator studio snippet boundaries. Check configured online play separately from previews. | Run tools/games tests, audit-seo, Playwright Postie GET/history and existing browser suites. |
| SEO-04B | Merged, PR #192 | Normalize head metadata and source-backed schema across the 143 indexable routes. Keep all noindex directives, route identities and canonical/sitemap behavior intact. No Worker, deployment, indexing, gameplay, design or SEO-05 changes. | Run preview and configured full builds, npm test, and generated-HTML audit against every sitemap location; prove all retained noindex pages and 143/0 unique indexable URLs. |
| SEO-05 | Merged, PR #193 | Update Gem Bluff snippet content/assets and probability article, production-aware Pour Duel copy and snippet boundaries, Clickless guide schema and social images. Preserve production endpoint and transport behavior. | Full Gem Bluff local/Miniflare suite, Pour Duel preview and configured SEO/browser checks, Clickless browser matrix and full build. |
| SEO-06 | Merged, PR #194 | Resolve PR #174 imagery provenance, then host the Flight Sun Tracker calculator at /flight-sun-tracker/ with preset, seat guidance, app schema and hub/case-study links. | Run route/calculation Playwright and generated canonical/sitemap checks. |
| SEO-06B | Merged ([#199](https://github.com/smresponsibilities/smresponsibilities.github.io/pull/199), `c75862c`) | Canonical project catalog, truthful Day 1200 headline and probability article metadata, archive index selection, browser snippet guards, current site reference files. | Full preview and inert configured Pour Duel builds, npm test, and SEO-06B generated-page regression checks. |
| SEO-07 | Active (Pour Duel listed; indexing held) | Only after previous tickets deploy: verify live pages, sitemap and two-phone Gem Bluff before any separately authorized indexing or directory actions. Qualify external submissions, honor platform rules and deduplicate. | Live HTTP checks, zero sitemap duplicates, tracked Search Console clicks/impressions at days 7, 14 and 30 if accessible. |

## SEO-01 release notes

Merged #187 at `f1fd3d23bc4542c68cb5d54705b49d41a8cbc677`.

- The reviewed baseline contains 1,405 sitemap URLs. The generated SEO-01 sitemap contains 143 URLs: 1,405 minus 1,297 daily URLs, plus all 36 explicitly featured milestones, minus the hiring guide. Generated checks: 0 duplicate URLs, 0 noindexed routes in XML; 13 chapter roots and 44 monthly archives retained.
- Exact retained days: 1, 30, 46, 100, 101, 141, 200, 296, 300, 371, 400, 500, 515, 527, 600, 666, 681, 700, 764, 800, 801, 822, 841, 900, 939, 989, 1000, 1036, 1100, 1141, 1184, 1200, 1219, 1228, 1294, 1300.
- Changed the old Ahrefs minimum of 1,200 URLs and hiring-guide membership expectation to the new explicit index policy; canonical and reachability checks remain.
- Monthly pages remain because they provide date-based browsing distinct from day-range chapters. This change does not remove any page or block crawlers via robots.txt.
- Noindex can remove existing pages from search once crawled, including pages that currently receive traffic. Review this as an explicit search-visibility tradeoff. If needed, revert SEO-01 or add a genuinely useful day to the editorial milestone list, rebuild, and verify robots and sitemap membership before rollout.
- Do not disable standalone Wordle, Gamehub or FEETODOWEBSITE Pages until the replacement portfolio build is live. After the owner disables each, confirm the corresponding fallback serves redirect HTML and its destination is HTTP 200. The legacy redirects were present in the repository; this is not evidence that live users already hit a loop.
- PR #186 also touches scripts/audit-seo.mjs. Reconcile both sets of assertions if that PR lands first.
- The existing deploy workflow on a merge to main has a production Pour Duel Worker step. The draft PR does not run it and does not change any workflow. Coordinate any eventual merge with that release behavior.

## SEO-02 release notes

Merged #188 at `f4a85892819f6813543c4017e49baa7d1f2807be`.

## SEO-03 release notes

- Bouquet Studio now describes the local editor, gift-link sharing and export modes separately from optional hosted functionality. The guide is outside editor controls and hidden on recipient and locked views.
- Recreate the committed 1200 × 630 PNG with `node scripts/generate-bouquet-og.mjs` after installing the locked Playwright Chromium. Set `CHROMIUM_PATH` to use an existing Chromium executable. The script serves only local assets, selects the real Relief Romance arrangement, uses the app’s PNG export, and requires two matching fresh renders.
- `npm run build` includes `scripts/test-bouquet-seo.mjs`. The preview checks count 143 unique sitemap URLs, with one Bouquet URL and its own last-modified date. `npm test` retains the catalog and export tests.
- Don’t treat a local build as a deployment or evidence of indexing. SEO-04 is a separate ticket.

## SEO-04 review notes

- SEO-03 merged as `c6de62e58505536b70e1b1837fb8f97bd142a618`. This isolated change does not deploy Workers or request indexing.
- `npm run build` verifies six hub cards, five free application schemas, three JPEG social previews under 250,000 bytes (all 1200×630), and indexability and snippet boundaries. Playwright `npm run test:postie-browser` runs against the local built Postie pages using a loopback GET fixture; use `CHROMIUM_PATH` if Chromium is not installed in Playwright's default location.
- The local capture scripts preserve actual application imagery. The Postie workbench displays a fixture response, the caller card shows the simulator's incoming call state, and the Bouquet card re-encodes the actual Bouquet Studio render.

## SEO-04B review notes

- SEO-04 merged as `373945ea52be122599d48a5ebcb76f3d2310836b`.
- Clickless version and dual licensing were checked against the [v0.1.3 release](https://github.com/smresponsibilities/clickless/releases/tag/v0.1.3), its [Cargo manifest](https://github.com/smresponsibilities/clickless/blob/v0.1.3/Cargo.toml) and [tagged license notice](https://github.com/smresponsibilities/clickless/tree/v0.1.3#license--attribution-notes). The icon attribution is separate. The tagged release describes a release candidate, not a stable production guarantee.
- The free browser Phone Call Reminder Simulator is separate from the native Android app. Native price and public availability were not verified, so the canonical native-app node does not claim a free release and the comparison refers to that same node.
- Preserve existing sourced article dates; leave unavailable dates absent. Curated sitemap dates reflect material hub/tool/game and guide updates, not current time at build.
- Verified the shared pixel landscape and peony illustration visually; metadata describes those files as art, not app screenshots or a personal photograph.

## SEO-05 review notes

- SEO-04 merged at `373945ea52be122599d48a5ebcb76f3d2310836b`; SEO-04B merged at `9b427d8b125929797a9d322021f6252b527258e4`.
- Gem Bluff retained the exact Worker URL and preconnect. Its social artwork and the Clickless card are actual UI captures reproducible with `node scripts/capture-game-and-clickless-social.mjs` (set `CHROMIUM_PATH` for a system Chromium). The captured Clickless grid is a simulated desktop, not a native-app screenshot.
- Preview Pour Duel remains local-only. The existing endpoint configuration step turns on the online title and both-mode copy only when supplied the validated endpoint. The test fixture is local/isolated and doesn't contact the deployed Worker.
- No SEO-06, no indexing, and no production deployment or Worker source/config changes in this ticket.

- Gem Bluff’s shipped asset directory shrank from 2,847,773 to 556,010 bytes (80.5% smaller). The six WebP gem sprites retain identical RGBA pixels. The cover shrank from 2,237,630 to 16,236 bytes; its 112×162 output is sized for a 23×32 CSS image. The actual rendered Gem and Clickless social cards are 214,424 and 120,561 bytes at 1200×630. The existing Pour Duel card stays 65,798 bytes at 1200×630.

## SEO-06 review notes

- SEO-05 merged as `072b549750e8cdc3da78c2dee3664d47c3e1348a`. This ticket implements the on-domain prototype from the gates in [planning PR #174](https://github.com/smresponsibilities/smresponsibilities.github.io/pull/174); do not close that plan or redirect the old service before separate approval and production parity.
- The [original Flight Sun Tracker revision 5e8543cb28f6fdbf45eb52b801a9b1ccf9a370cf](https://github.com/smresponsibilities/flight-sun-tracker/tree/5e8543cb28f6fdbf45eb52b801a9b1ccf9a370cf) pins the source ephemeris, geodesic conventions, 99-airport snapshot and JFK–LHR/LAX–NRT fixtures. The new app preserves Shivam Mahajan's project MIT and the separately verified mwgg/Airports MIT notice. See `public/flight-sun-tracker/SOURCES.md`.
- The actual JFK–LHR example (2024-03-15 08:00 UTC, 420 min) derives 5,539.6 km, 297 minutes of sun to the right and a left-seat shade recommendation. The interpolated geometric sunrise is approximately 10:03 UTC.
- Dependency-free browser controls and original SVG route/timeline; no fonts, Earth textures, stock imagery, globe renderer, routing service, weather service or analytics request. The original Next.js globe and API are not being moved by this draft.
- Navigation CI runs the calculator in Chromium, Firefox and WebKit without publishing anything. For a local smoke test run `npm run build` then `npm run test:flight-sun-browser -- chromium`. To regenerate the real social image, use the same browser command plus `--write-card` after an Astro build.
- No Worker changes/deployment, redirect, indexing or SEO-07.
- The four JFK/LHR and LAX/NRT fixture airports independently match the OurAirports code records, with all coordinates within 0.5 km of the pinned snapshot. The 61,875-byte 1200×630 social card reproduced byte-for-byte in fresh Chromium contexts.

## SEO-06B review notes

- Audit baseline: `37ec885`; this patch also preserves the subsequent Clickless updates on main. The sitemap moves from 144 to 100 URLs by excluding 44 overlapping monthly views; all remain readable and linked, with `noindex, follow`. The 36 featured day pages, 13 chapter archives, milestones, and timeline stay indexable. This is deliberate index selection, not a ranking or crawl-budget claim.
- The project catalog describes 18 same-domain canonical destinations. Real third-party launch and repository links still work where intended; old Pages aliases are no longer primary catalog routes.
- The build verifies actual markup, JSON-LD, page-level snippet guards, and the plain-text site references. Preview and configured tests use no production Worker. No indexing request, live workflow dispatch, merge, or deployment was performed.

## SEO-06B release verification

- Merge: `c75862ca2461a019c6c6dfd2e0cd2ce4e564a41b`. [Production Pages deploy and live Pour Duel two-browser check](https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/50049062938) passed.
- Production checks (2026-12-17 UTC): sitemap has 100 URLs and zero duplicates; Day 1200 displays 1,970 LeetCode questions; `llms.txt` includes the new hubs, tools and games. Both Worker health endpoints returned HTTP 200.
- Gem Bluff physical two-phone acceptance and indexing were tracked separately from this deployment; see the launch evidence below.

### SEO-07 — partial launch evidence (2026-12-17)

- Pour Duel: owner-published [Foundplay listing](https://foundplay.io/games/fill-the-cup-game-for-2-players-online-pour-duel), independently verified live by exact play-URL lookup. Foundplay recorded publication at 12:32:35 UTC. Do not resubmit.
- Private offline ZIP review candidates for both games built from `c75862c`; narrow-viewport Firefox smoke tests started Gem Bluff solo/pass-and-play and Pour Duel's first pour, with no failed loads, page errors, external requests, or WebSockets. These are not publisher embed tests or physical-device acceptance. Subsequently, Pour Duel alone was uploaded to an owner-only itch.io draft.
- Pour Duel itch.io draft (2026-12-17 UTC): desktop browser embed loaded the 844,354-byte offline ZIP, SHA-256 `03ae99fa95f664b571baa330d049d5533cf19e659d61f0ea7bf21245c4490a07`. A complete three-round match verified private handoff, reveal after both confirm, overflow losing to a valid pour, the final winner and reset via Play Again. The cover derives from the existing gameplay social card; generated watercolor artwork was disclosed. This is a draft, not a public listing or physical mobile test.
- Gem Bluff: Shivam confirmed the physical two-phone test passed on December 17 at 18:29 IST. The [automated live Worker verification](https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/49952501306/job/153967617018) had also passed. No Worker redeploy.
- IndexNow: one POST at 2026-12-17T13:00:57Z returned HTTP 200 for exactly 100 unique canonical URLs. The live sitemap matched both local builds and the published key file matched. Receipt confirms delivery, not indexing. Do not resend this batch.
- Search Console and the remaining directory/community submissions are tracked separately; they are not implied by the IndexNow response.

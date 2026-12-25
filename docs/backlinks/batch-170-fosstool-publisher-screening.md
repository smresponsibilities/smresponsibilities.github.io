# Batch 170 — FossTool publisher screening

2026-12-11. R2079–R2087. Nine screened routes, eight new provisional groups; deps.dev grouped with existing Google publisher. No new acquisitions or submissions. Four category pages and audio/mobile category routes inspected; only first 50 items per category available without JS; no full inventory extraction claimed.

Discovery: https://fosstool.com/categories/developer-tools, https://fosstool.com/categories/system-tools, https://fosstool.com/categories/linux-macos, https://fosstool.com/categories/career-productivity, https://fosstool.com/categories/audio, https://fosstool.com/categories/mobile.

35 selected identifiers checked against full previous record JSON; 12 represented identifiers not recounted: R083 Uses This, R2071 Free for Developers, R2074 Tiny Helpers, R438 Tiny Tools Directory, R2072 Free For Life, R2075 WebdevHome, R396 Free Stuff for Developer, R2077 Addy's Web Dev Toolkit, R2073 Prototypr, R180 Lorik Roo, R068 desktoplab.org FOSS, R192 Awesome Tools. Last three came from related search results rather than FossTool category rows. Additional alias checks included Browserling, Google, dxsrc, Meiert and Libraries.io ownership tokens.

## R2079 — Tech Blogs

Status: `excluded_current_route`. Group: `tech-blogs.dev`.

The maintainer README explicitly closes new submissions; older launch descriptions are stale.

Gate: Do not open a listing PR unless maintainer explicitly reopens intake.

Sources: <https://tech-blogs.dev/>, <https://github.com/markodenic/awesome-tech-blogs>.

## R2080 — dxsrc (formerly Frontend Dogma)

Status: `distribution_or_low_seo_priority`. Group: `dxsrc.org`.

Native legacy URLs redirect to dxsrc; editorial link proposals accepted, ordinary archive links default to nofollow, paid domain whitelisting offered. UITest.com predecessor and WebGlossary sister publication identified.

Gate: Only consider genuinely useful original web-development content via editorial route; no paid whitelisting; verify current anchor attributes.

Sources: <https://frontenddogma.com/about/>, <https://dxsrc.org/about/>, <https://dxsrc.org/posts/2026/promote-your-work-with-frontend-dogma/>.

## R2081 — Hackertab

Status: `research_only`. Group: `hackertab.dev`.

Native README lists aggregated sources, custom RSS and issue requests for new data sources, not individual product directory submissions.

Gate: Use only a genuine sustained developer-news feed if appropriate; do not request a one-product backlink.

Sources: <https://www.hackertab.dev/>, <https://github.com/medyo/hackertab.dev/blob/master/README.md>.

## R2082 — Libraries.io

Status: `distribution_or_low_seo_priority`. Group: `libraries.io`.

Native ingestion docs show registry-derived project metadata including Cargo homepage and repository mapping. Direct homepage and attempted DIYPets package page retrieval failed.

Gate: Verify actual DIYPets record and anchor destination when accessible; correct genuine crate metadata only, no duplicate submission.

Sources: <https://github.com/librariesio/libraries.io/blob/main/docs/add-a-package-manager.md>, <https://libraries.io/cargo/diypets>.

## R2083 — Open Source Insights (deps.dev)

Status: `distribution_or_low_seo_priority`. Group: `google.com`.

Google service documents automated indexing of Cargo and six other package ecosystems, plus public repository hosts. Attempted DIYPets page retrieval failed.

Gate: Verify actual package page and external links; maintain accurate registry metadata rather than request manual inclusion.

Sources: <https://docs.deps.dev/>, <https://deps.dev/cargo/diypets>.

## R2084 — OpenSourceFeed guest posts

Status: `excluded_current_route`. Group: `opensourcefeed.org`.

Native policy requires USD 40 per post and advertises followed links without paid/sponsored labeling.

Gate: Exclude paid guest-post route; do not purchase or negotiate undisclosed links. Separate software directory policy remains unverified.

Sources: <https://www.opensourcefeed.org/guest-post-guidelines/>.

## R2085 — Remote In Tech

Status: `excluded_current_route`. Group: `remoteintech.company`.

Native contribution rules require verifiable direct employers with genuine remote jobs and an own careers page; product listings do not qualify.

Gate: Do not list personal portfolio or software as an employer without meeting every condition.

Sources: <https://remoteintech.company/contributing/>, <https://github.com/remoteintech/remote-jobs>.

## R2086 — Cofolios

Status: `excluded_current_route`. Group: `cofolios.com`.

Native site specializes in design intern portfolios at major tech companies; generic developer portfolio intake and owner eligibility not established.

Gate: Use as design inspiration only unless eligible design internship and native inclusion route are established.

Sources: <https://www.cofolios.com/>.

## R2087 — DevURLs

Status: `research_only`. Group: `devurls.com`.

Native aggregator feedback form explicitly permits suggestions of news sources; operated by Browserling. No individual product listing route verified.

Gate: Consider only a relevant sustained news source; no one-off product pitch. Reconcile Browserling family if additional routes discovered.

Sources: <https://devurls.com/>.

## Remaining gates

Full paginated inventory, current product-page anchors, actual DIYPets presence in package indexes, separate software directory intake, historical submissions and global publisher ownership remain unverified. Next: inspect mobile, audio and travel directory/community candidates; do not count individual tools as publishers.

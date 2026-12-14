# Phase 07 — Round wins and conversion-first SEO

## Rules correction
Each round gives one point to the player catching more mL. Tied rounds award no points. Three rounds, alternating starting player, then compare round wins. Total collected volume is retained only for regression checks, never as the match tiebreaker. User specified round winner; three rounds and zero points for ties preserve current match length and fairness. No remote multiplayer claims. No rejected table or new unapproved artwork.

## Research
Edward Sturm's November 23, 2026 [on-page checklist](https://edwardsturm.com/articles/on-page-seo-checklist/), [Compact Keywords](https://edwardsturm.com/compact-keywords/), [down the funnel](https://edwardsturm.com/articles/seo-down-the-funnel/). Optimize for the intent to play, not article traffic. Core phrase water pouring game; 2 player / free / browser / same device qualifiers are truthful. [Last Drop](https://alexlanka.com/games/last-drop/) and [Tap & Spill](https://sky-playground.com/games/tap-and-spill/) show adjacent competitive pouring intent; [Water Sort for Two](https://togethera.app/games/water-sort/) demonstrates the distinct sorting-puzzle intent. [Cone Pour](https://app.recesscleveland.com/games/cone-pour) documents higher captured-volume scoring. No measured search volumes or direct TikTok analytics. No claim that all viral variants use identical rules.

## Applied
- Primary query in slug/title/H1/first sentence naturally; short opening, no pre-game SEO essay; primary action before canvas and above fold on tested viewport targets (actual CI pending).
- Canonical, index/follow, robots sitemap existing, explicit title/description, matching OG and Twitter tags. Home and projects crawlable contextual anchors, collection structured data includes game. Existing portfolio-wide breadcrumbs left untouched; none on game page or schema.
- WebPage + VideoGame/SoftwareApplication, free Offer, two players, browser platform. No invented ratings/reviews or rich result promise. Visible FAQs, not FAQPage markup; Google restricts FAQ rich results to eligible health/government sites. See https://developers.google.com/search/docs/appearance/structured-data/software-app and https://developers.google.com/search/blog/2023/08/howto-faq-changes .
- No keyword stuffing, duplicate doorway pages, meta keywords, invented claims, or forced redirects. Existing game-specific sitemap entry retained. No new trackers or network calls. Idle canvas skips redundant draws.
- Existing portfolio OG PNG remains an honest branding placeholder. Need real browser capture, visual approval and game-specific social image before final release. No fabricated screenshots.
- Tests cover round winner vs cumulative volume, ties, duplicate completion, reset, metadata, canonical, internal anchors, no breadcrumbs; browser checks both players and first-viewport CTA.

## Post-deployment gates (not performed)
Check production 200 and canonical, rendered HTML, robots and sitemap inclusion; validate schema and social cards; assess Lighthouse/Core Web Vitals on real mobile; Google Search Console URL inspection/request indexing and Bing Webmaster Tools sitemap submission after deployment; measure impressions, CTR, queries and actual play starts only through permitted analytics. No guarantee of ranking or indexing. No merge, production deploy, external submissions or paid SEO tools authorized.

## Built-output and screenshot evidence
Dedicated CI builds the actual Astro site, retains existing global postbuild audits, and checks the generated game route, canonical, OG asset existence, sitemap, robots and inbound anchors. Chromium additionally captures a real running-game scene as a 1200×630 PNG social-preview candidate. That artifact is not yet approved or published; the committed OG tag continues to use the existing brand image until an actual capture can be reviewed and committed. Direct execution of the committed simulation verified 2–1 round wins despite 4–162 mL cumulative volume, all-tied and split-tie matches, and all six equal-input physics turns. Browser and build CI results remain pending.

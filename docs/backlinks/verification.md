# Verification, measurement and owner handoff

## Qualification gates

For each candidate collect canonical referring domain, exact intake, project/target URL, date, source URL, actual accepted peer URL, extracted href and rel, redirect chain, HTTP status, indexability/canonical, cost/free queue, reciprocal requirement, category eligibility, AI/rights rules, account needs and duplicate evidence. Keep unknown as unknown. A parsed link from a search tool is weaker than raw rendered anchor evidence. Verify source and final destination independently.

For real peer HTML inspect the actual link, not the platform's FAQ. A simple local audit can use browser DevTools: select the link, inspect its href and rel, open it and check redirects. Inspect page-level robots and canonical, plus HTTP X-Robots-Tag. Check whether the destination is the project website, an internal tracking redirect, repository or another host. A rel absent/ordinary link does not guarantee indexing or ranking impact. Nofollow, sponsored and UGC links may still help real users but are separate from the direct ordinary-link lane.

### Evidence states

DISCOVERED -> VERIFIED -> READY -> SUBMITTED -> ACCEPTED -> LINK_VERIFIED -> DISCOVERED_BY_INDEX / REFERRAL_OBSERVED (independent outcomes). BLOCKED / REJECTED can apply at each stage; record exact reason, date and next trigger. VERIFIED requires full eligibility and duplicate checks; READY requires action authorization. Receipt is not acceptance; acceptance is not a live link. Index discovery and referral visits are separate.

Dedup registrable domain for domain counts, canonical page/action for work records; keep multiple genuine project placements separately, don't inflate unique domain totals. Search prior logs, mail receipts, native directory, all relevant repository issues/PRs and project aliases. Don't infer absence from a failed web search.

## Measurement

- GSC: export Links > Top linking sites, Top linked pages, Latest links and More sample links; capture export date and property. GSC is a sample, not a census, and includes historical links.
- Ahrefs: export referring domains and backlinks for exact domain/subdomain scope, current DR, new/lost, target URL and link attribute; include date and scope. DR is an Ahrefs metric, not a Google ranking factor. Do not compare mismatched tools or scopes.
- Analytics: 28 complete days versus previous 28, per real source/medium and landing page, plus relevant app actions if already instrumented. Don't add tracking merely to create a vanity metric. No current exports available in this pass.
- Record distinct discovered, verified, submitted, accepted and live links; track referral visits and actual usage. Separate self-controlled from editorial references. No guaranteed lift.
- Monthly reclaim: compare lost/redirected destinations; verify exact old URLs; ask for correction only when appropriate and owner approved. Avoid unnecessary disavow; follow Google guidance.

## Owner handoff

No automated forms, accounts, emails, votes, reviews, public comments, legal consent or paid placements. First resolve existing receipt history. Then use the verified app URL for AppDirectory or Web Apps Directory if eligible; owner handles form and CAPTCHA. Upfynd requires review of account and rights terms before consent. For OSS intakes check actual repo rules and permitted action before any PR. Do not submit a second time if an earlier review is pending.

Draft field text (not submitted; verify against live app): Flight Sun Tracker — Estimate which side of an airplane faces sunlight for a route, departure date/time and duration. Uses modeled flight geometry and solar position; not a guarantee of actual cabin conditions. Choose category according to the live form and exact app URL, not a guessed URL.

For editorial contact, prepare a specific evidence-backed reason a published article's readers benefit; use only an invited channel and owner approval. No bulk template campaigns or forced links. A named article is a research lead, not an invitation to email.

## Research sources

[Google Search Console Links report](https://support.google.com/webmasters/answer/9049606), [Google crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [Google link spam policy](https://developers.google.com/search/docs/essentials/spam-policies). See opportunity register for exact sources. Current phase: documentation only. Automated tests and raw HTML anchor checks NOT_RUN; no source/production/CI changes.

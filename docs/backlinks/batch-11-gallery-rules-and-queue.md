# Batch 11 — gallery rules, activity and submission queue

Reviewed 2026-12-09. Follow-up to [batch 10](batch-10-github-gallery-preflight.md). Four previously recorded channels rechecked; no new discovery count.

| Repository | Stars | Latest push | PR activity in returned sample | Decision |
| --- | ---: | --- | --- | --- |
| [PersonalSit.es](https://github.com/xdesro/personalsit.es) | 989 | 2026-12-09 | 21 open, 45 merged since Nov 9 among latest 100; latest merge Dec 9 | Human-led intake only; respect explicit maintainer opposition to glaringly AI-generated PRs. |
| [Awesome Dev Portfolios](https://github.com/Kiran1689/Awesome-Dev-Portfolios) | 274 | 2026-11-15 | 9 open, 4 merged since Nov 9 among latest 100; latest merge Nov 15 | Held: mandatory issue with real 1900x900 screenshot before PR; no automatic issue or screenshot fabrication. |
| [Portfolio Inspiration](https://github.com/SofiDevO/portfolio-inspiration) | 40 | 2026-10-31 | 3 open, 0 merged since Nov 9 among 17 returned; latest merge Oct 31 | Lower priority; requires compressed screenshot and README entry. Deployed gallery canonical points to example.com, diminishing confidence in search indexing. |
| [One Person One Site](https://github.com/realchendahuang/one-person-one-site) | 41 | 2026-10-31 | 3 open, 0 merged since Nov 9 among 6 returned; latest merge Sep 27 | Held; issue intake preferred, or PR with full Python validator/generators/tests. Real personal original work required; no SEO content farm. |

All four non-archived and not forks. PR counts based on retrieved lists, not guaranteed totals when 100 returned. All-state scoped PR searches for domain, name and handle returned no matches. This does not establish full issue/history or native deduplication. No prior rejection overridden.

## Evidence and exact rules

- PersonalSit.es main tree at 8a2bd0b4fb9199eba1296021f677bdb03bb89b98 contains 1,206 site YAML files, no filename matching Shivam or smresponsibilities. Full content scan not performed. [README](https://github.com/xdesro/personalsit.es/blob/main/README.md) explicitly says conspicuously AI-generated PRs are closed. This is not a blanket claim that all AI use is prohibited; choose owner-authored intake rather than trying to bypass editorial preference. [Official issue form](https://github.com/xdesro/personalsit.es/issues/new?template=submit-site.yml); human review then automation opens PR. Schema accepts developer, portfolio, blog, open source and typescript tags. Live page fetch timed out; actual peer href not reverified.
- Awesome Dev Portfolios main at 75d7a29bae663abc41d98daa18712b0a42ef6ee4: [CONTRIBUTING](https://github.com/Kiran1689/Awesome-Dev-Portfolios/blob/main/CONTRIBUTING.md) requires prior issue, screenshot exactly 1900x900, actual image URL, per-user JSON, PR closes the issue. Optional personal/social fields can use dash; do not disclose private email or phone. Actual tree has src/profileData/ JSON entries; guide describes profileData. Verify correct exact path and build before PR. No matching filename, full JSON content not checked. Live gallery extraction yielded no external anchor.
- Portfolio Inspiration main at 3a39c55134794fa4842e3ee3c389266a4e1ba14b: README explicitly accepts compressed screenshot plus name, live site, repo and stack. Actual live gallery [homepage](https://portfolio-inspiration.vercel.app/) exposes href https://gahmed.com and https://yorben.me with no rel attribute; canonical https://example.com/ is wrong for the page. Do not count as a preferred indexable link prospect. README no own-domain match; actual component data still requires verification.
- One Person One Site main at 635cae770f9f57dd75b48ca50c890ed80dfb71a6: full data/sites.json checked for name/domain/handle; no match. [Live directory](https://realchendahuang.github.io/one-person-one-site/directory/) self-canonical; direct links to https://jask.dev/ and https://justmao.com/ with rel=noopener noreferrer. Robots metadata unknown. [CONTRIBUTING](https://github.com/realchendahuang/one-person-one-site/blob/main/CONTRIBUTING.md) prefers owner issue; PR must edit data/sites.json and generated DIRECTORY.md, README.md, README_EN.md, run validate.py, generate_directory.py, generate_site.py, test_validate.py and test_build.py. No GitHub Actions. English and international sites permitted; no need to misrepresent locale. Do not submit AI-generated content farms or generic promo. Owner issue: https://github.com/realchendahuang/one-person-one-site/issues/new?template=submit-site.yml .

## Resume queue

1. Keep Awesome GitHub Pages Portfolios (batch 10) highest PR candidate pending fork, actual tests and consent. Do not retry unavailable fork action.
2. PersonalSit.es: owner-authored issue is efficient and welcomed, but native/receipt duplicate and terms remain; respect AI preference.
3. One Person One Site: ordinary direct-link peer verified; owner-authored issue after full native duplicate/eligibility review. PR route requires actual local checks.
4. Awesome Dev Portfolios: capture actual live portfolio screenshot only with proper tools; owner issue and actual required build. No fabricated artifact.
5. Portfolio Inspiration: lower priority due canonical defect and low recent merge activity.

Four existing channel rechecks; one additional preferred ordinary peer-link channel (One Person One Site), cumulative 12. Portfolio Inspiration anchor evidence separately noted but not counted in preferred channel tally due bad canonical. Inventory remains 81 research records. No external PR, issue, form, account, screenshot, acquisition, or spend.

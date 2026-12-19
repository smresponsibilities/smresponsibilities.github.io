# Branded search: which profiles to maintain

## What the Short suggests, and how to apply it

In Edward Sturm’s [Reputation Management Hack](https://www.youtube.com/watch?v=KyrIoqq5mD8), the practical exercise is to search for a cohort of people in the same line of work, note the domains that repeatedly surface, and improve your own eligible profiles on those domains. For Shivam, compare developers rather than CEOs. Use the results to help a recruiter distinguish the right Shivam Mahajan and verify his work, not to fill search results with duplicates.

The Short’s suggestions serve different professions. A listing on a directory is not automatically a profile of the person, and a same-name result is not evidence of identity. In particular, do not create a Yelp listing for a developer portfolio, use journalist or film-credit platforms without genuine eligibility, treat a wiki user page as an independent endorsement, or create a network of duplicate bios. [Google’s ProfilePage documentation](https://developers.google.com/search/docs/appearance/structured-data/profile-page) explains the markup; [Google’s spam policies](https://developers.google.com/search/docs/essentials/spam-policies) explain why duplicate doorway and scaled pages are a poor substitute for useful original material.

### Source check: what is verified

- [The exact Edward Sturm Short](https://www.youtube.com/watch?v=KyrIoqq5mD8), “Reputation Management Hack,” is 48 seconds. The official auto-generated transcript was accessible via **Show transcript** in the expanded description. Paraphrased timeline:
  - **0:00–0:17:** Search for reputation-management companies, identify 15–20 CEOs, search their names, and log domains and subdomains that appear.
  - **0:18–0:24:** Look for recurring platforms, then improve profiles or pages on suitable ones.
  - **[0:25–0:33](https://www.youtube.com/watch?v=KyrIoqq5mD8&t=25s):** Credits Steve Toth and directs viewers to screenshot the list. The transcript does not mention a tweet, give an X URL, or read out the platform names; those names are verified in the official description.
  - **0:34–0:48:** Says this can shape what people find about you and claims AI draws on those sites. The transcript confirms he said it, not that the sites reliably drive AI citations.
- [Steve Toth's public LinkedIn Activity](https://ca.linkedin.com/in/stevetothjr) contains his matching first-person post and Sturm’s matching post. Toth describes searching for reputation firms, identifying their CEOs, inspecting the pages on page one for each name, and keeping the domains that recur. The video description credits Steve Toth and says to sample 15–20 CEOs. No exact X/Twitter status or standalone LinkedIn permalink was verified; don't cite one as the original.
- The examples fall into three groups: free hosted pages (GoDaddy, Weebly, Webnode, Webflow); profile databases and business/media pages (Yelp, EverybodyWiki, IMDb, Muck Rack, The Org); and third-party article/byline pages (Good Men Project, CEOWORLD, Discover Walks). These are observed examples for those CEOs, not evidence that those sites are available to any developer, improve a portfolio’s rankings, or get cited by a particular AI system.
- For a repeatable validation run, use **15–20 comparably placed developers**; log name, exact branded query, target city/device, date, rank, URL, normalized domain, whether the person owns it, and whether there is an editorial or maintainer gate. Deduplicate the host per person; exclude aggregators with no real attribution, scraped mirror profiles, platform duplicates and wrong people. Check the first page signed out in the target market and treat the resulting tally as a snapshot, not guaranteed ranking. The mixed four-plus-eleven pilot below and above did not use that methodology uniformly, so no pooled rank tally is reported.

## Discovery sample, not a ranking report

Snapshot: 17 December 2026 IST. Exploratory web search, not Google Search Console or a controlled, location-locked SERP study. Compared people with public project portfolios. Queries used a quoted full name plus role/location or a handle to disambiguate; recorded host once per person, normalized regional LinkedIn domains, and counted only primary, person-specific results in the table. A missing host means it was not confirmed in this sample, not that it never ranks. No personal contact details were collected.

| Comparable developer | Disambiguated query | Primary surfaces found |
| --- | --- | --- |
| CH Dhanya | `"CH Dhanya" "software developer" Bengaluru` | [Portfolio](https://chdhanya20.github.io/portfolio/) |
| Sudhir Kumar | `"Sudhir Kumar" "sudhirkr2003" Bengaluru` | [GitHub profile](https://github.com/sudhirkr2003/), [LinkedIn](https://in.linkedin.com/in/sudhir-kumar-dev), [Himalayas profile](https://himalayas.app/%40sudhirkumar3); GitHub links to his portfolio |
| Raksha R.D | `"Raksha R.D" developer Bangalore GitHub LinkedIn` | [Portfolio](https://rakshard.github.io/), [LinkedIn](https://in.linkedin.com/in/raksha-r-d-147b6425a) |
| Aryan Kumar Singh (more experienced cross-check) | `"Aryan Kumar Singh" "fiercearyan" backend Bangalore` | [LinkedIn](https://in.linkedin.com/in/aryan-singh07), which links to his GitHub and portfolio |

Three of these four searches surfaced LinkedIn. Developer-owned portfolio pages or GitHub profiles with portfolio cross-links also recur. The single Himalayas result is interesting, not enough to justify a new public account. An experienced-developer cross-check found the same portfolio/GitHub/LinkedIn pattern, plus legitimate editorial or speaker credits: [Addy Osmani (O’Reilly)](https://www.oreilly.com/people/adnan-osmani/), [Una Kravets (A List Apart)](https://alistapart.com/author/unakravets/), and [Kailash Nadh (IDR)](https://idronline.org/contributor/kailash-nadh/). Those credits are evidence earned through work, not directories to submit to.

For Shivam, search `"Shivam Mahajan" software developer Bengaluru Morgan Stanley portfolio`, then `"Shivam Mahajan" "smresponsibilities"` and `"Shivam Mahajan" Peerlist`. Results included his portfolio, résumé, LinkedIn, Peerlist and a portfolios.here entry. Open the candidate pages and compare portfolio and GitHub links; do not treat search snippets or a matching name as proof. Some results led to different people named Shivam Mahajan or GitHub mirrors. Keep those out of profile markup. The Org appeared in discovery with a role label that did not match the site's dated résumé; treat that as an unverified identity match, not a claim or signup target.

## Do these first

| Priority | Existing site | Why and what to do |
| --- | --- | --- |
| 1 | [GitHub](https://github.com/smresponsibilities) | Public profile already links the portfolio and LinkedIn. Retain this account, keep the role and portfolio link consistent, and pin maintained work. Use dated evidence instead of hard-coded “current” counts where possible. [Profile README docs](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme). |
| 2 | [LinkedIn](https://www.linkedin.com/in/mahajanshivam/) | Official profile is linked from GitHub and the portfolio; a public regional search preview surfaced, but the direct page could not be fully checked in this pass. Use [existing Contact Info](https://www.linkedin.com/help/lms/answer/a570132) and [Featured links](https://www.linkedin.com/help/linkedin/answer/a1589641) for the portfolio and one relevant project. Preserve actual dates; verify signed-out visibility with the owner. |
| 3 | [Peerlist](https://peerlist.io/shivammahajan) | Existing public profile reciprocally links the portfolio and GitHub and has a [Pokédex project card](https://peerlist.io/shivammahajan/project/pokedex-portfolio). Update the existing listing if necessary instead of creating another launch. |
| 4 | [DEV](https://dev.to/shivammahajan) | Existing public author profile links the portfolio. Publish only useful, original technical writing; a true repost can specify the original using [DEV’s canonical URL setting](https://dev.to/help/writing-editing-scheduling). A blank new bio or pasted portfolio copy adds little. |
| Later, if eligible | Product-specific profiles, conference bios, publication bylines | Use a verified maker account only for actual projects. Ask a legitimate outlet to correct an existing factual mismatch where needed; do not imply endorsement, invent a talk or open accounts simply because a domain appeared in the Short. |

The existing bio page links directly to the four identity profiles above. Other profiles already linked elsewhere are not declared as equivalent identities without a current corroboration pass. GitHub and Peerlist public pages show the reciprocal links; DEV shows the portfolio link. GitHub’s public bio also calls Morgan Stanley the last role. The portfolio résumé remains the source for dates.

## On-site ownership

- `/`: interactive project portfolio and the entry point for the exact-name search.
- `/blog/shivam-mahajan/`: concise biography and official identity profile links; keep this one URL rather than creating an alternate About/bio route.
- `/resume/`: experience, education, dates, work samples and PDF for recruiters; no copy of the biography or unsupported current employer claim.
- `/blog/shivam-mahajan-software-developer/`: engineering work guide and links to technical evidence, not a second profile or a funnel to noindexed city pages.
- `/projects/`: case studies and working demos that back up the profile. No changes to existing noindex hiring pages, sitemap rules, deployment, or indexing.

One version of the facts for each profile, adapted to what people do there:

```
Name: Shivam Mahajan
Short bio: I build backend services, data pipelines and browser tools.
Portfolio: https://shivammahajan.com/
Work history: Use the dated résumé; do not infer a current employer from an old headline.
Evidence: One existing case study or source repository relevant to that platform.
```

## Verify and measure

Before merge, run `npm run build` through postbuild. Check that the rendered homepage, biography, résumé and a project page each have one identical Person node. Check that profile markup references that node, that the bio’s visible links match `sameAs`, and that each page remains self-canonical. No index requests are part of this PR.

After merge, repeat the same signed-out branded queries in your actual target market. Record date, location, device, first page that disambiguates the person, eligible profiles actually present, and stale or misattributed results. Compare branded Search Console impressions/clicks when access is available. For off-site profiles verify public visibility and the actual outbound URL. Do not infer guaranteed rankings, visits or verification from schema changes.

## Developer authority: 18 routes, ranked by what they can prove

A recognizable domain is not itself an endorsement. An editor selecting an original article, a maintainer accepting a useful patch, and a person filling out a profile are three different signals. Use the following classifications when measuring progress. No audience estimate, followed link, publication, or ranking is implied by a submission.

| Priority | Venue and route | Best fit and artifact | What counts; gate |
| --- | --- | --- | --- |
| 1 | [ClickHouse technical writing](https://clickhouse.com/community) | ClickHouse ingestion: a fresh article on resuming a partial CSV import, with a tiny dataset, failure injection, and per-key reconciliation | Editor-published article with byline. Use their writing application; check current originality and terms. Do not count the existing portfolio write-up as an external publication. |
| 1 | [Smashing Magazine: Write for Us](https://www.smashingmagazine.com/write-for-us/) | Clickless Browser Lab: a new keyboard-navigation tutorial with a runnable example, focus restoration, and a cross-browser keyboard test matrix | Editorial selection and byline. Pitch original, non-promotional work; no product endorsement or WCAG conformance claim. |
| 1 | [FOSS United maintainer series](https://platform.fossunited.org/blog/maintainers/maintainers-may) and [written volunteering route](https://docs.fossunited.org/volunteering/) | DIYPets: what a solo maintainer learned from testing releases on Windows, Linux, and Apple Silicon, with evidence and known limitations | The publication shows actual guest maintainers. The volunteering route is for contribution, not a guaranteed guest-post form; use a verified editorial invitation rather than guessing a contact. |
| 1 | [ClickHouse examples](https://github.com/ClickHouse/examples) | Contribute a genuinely missing runnable ingestion example with reviewable output and no promotion | Merged contribution, not an editorial byline. Check issue history and maintainer requirements. Prepare only until separate permission for an external PR. |
| 1 | [WebAIM newsletter](https://webaim.org/newsletter/) | Existing Clickless Browser Lab contribution; compare the real keyboard exercise against their resource coverage | Independent mention only if published. Existing contribution is already submitted; track it rather than send it again. |
| 2 | [Changelog News](https://changelog.com/news/submit) | Share one public write-up with a substantive technical lesson or a meaningful released tool | Curated mention only if accepted. A link dropped in an intake queue is not coverage. Sign-in may be required. |
| 2 | [This Week in Rust](https://github.com/rust-lang/this-week-in-rust) and [category restriction](https://github.com/rust-lang/this-week-in-rust/issues/8575/) | Original DIYPets Rust article on one reproducible engineering problem | Do not submit a Projects/Tooling launch PR; editors source that section from r/rust; an eligible original article is a separate lane. Follow current community rules; don't post just to seek a newsletter mention. Do not open an external PR in this campaign. |
| 2 | [Console.dev selection criteria](https://console.dev/selection-criteria) | A released tool with a clear developer workflow, working install and honest limitations | Product editorial, not an author profile. Current route is invited contact; draft and obtain separate approval before any email. Release-gated products wait. |
| 2 | [A List Apart: Contribute](https://alistapart.com/about/contribute/) | An original, testable article on accessible keyboard interaction, different from any exclusive pitch | Independent editor and byline if accepted. A strong alternate to Smashing, not a simultaneous submission of the same draft. |
| 2 | [FOSS United written Project Showcase](https://forum.fossunited.org/c/project-showcase/14) | An owner-written DIYPets project note sharing a reproducible release or contribution problem with Indian FOSS maintainers | Community publication, not a curated byline. Check for an existing thread, post only if topical, and keep supporting evidence public. |
| 2 | [MDN writing and contribution guidelines](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines) | Fix a real keyboard-event, focus, or web API documentation issue with source citations and tests | Accepted documentation contribution. No promotional link, no affiliation claim, no external PR in this pass. |
| 2 | [W3C WAI participation](https://www.w3.org/WAI/about/participating/) | Send an actionable accessibility-resource correction or reproduce an issue the project actually tracks | Accepted contribution or correctly attributed feedback, not a badge or institutional endorsement. No affiliation claim. |
| 2 | [Microsoft WinGet packages](https://github.com/microsoft/winget-pkgs) | An accurate manifest for an eligible released desktop package under its current installer and verification rules; match vendor, version, installer and checksum | Maintainer/package credit or install pathway, not independent coverage. Reconcile existing DIYPets/Clickless records before considering updates; external PRs deferred. |
| 2 | [FOSS Hack 2027](https://fossunited.org/fosshack/2027) | Participate in an actual eligible FOSS project, produce a public contribution or written project record | Separate event/project record only if project and participation qualify; do not register a project as a proxy for a mention. |
| 3 | [Astro Showcase](https://astro.build/showcase/) | SM’S DEX, with a concrete Astro implementation story | Real discovery if selected, not a publisher byline or equivalent person identity. Check prior submission and route before acting. |
| 3 | [DEV](https://dev.to/help/writing-editing-scheduling) | Maintain the existing author profile. Publish original technical work or set canonical for an eligible repost | Self-published proof and distribution. Do not repost an exclusive editorial draft; follow platform rules. |
| 3 | [Stack Overflow promotion rules](https://stackoverflow.com/help/promotion) | Independently useful answer to a real keyboard, Rust, or data tooling question | Community participation, not outreach. Answer in full, disclose affiliation if mentioning own work, do not post just for a link. |
| 3 | [Peerlist](https://peerlist.io/shivammahajan) | Keep the existing project evidence, source and correct portfolio link | Self-managed identity and practical discovery. Update existing cards; do not create a duplicate launch. |

### What peers actually earned

Supplementary exploratory sample, not a rank or traffic study. These are precedents for **types of credit** after actual work, not sites promising acceptance. The initial four local searches above and these eleven observations are distinct research passes; do not combine frequencies or infer ranking effects.

| Developer | Public evidence | Transferable lesson |
| --- | --- | --- |
| Kailash Nadh | [FOSS United team](https://fossunited.org/team), [public source work](https://github.com/knadh) | An institutional mention comes from actual community work; don't copy the role. |
| Anurag Hazra | [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats) | A useful, maintained project gives people something specific to cite. |
| Saurabh Daware | [DEV articles](https://dev.to/saurabhdaware), [personal portfolio](https://srbh.dev/) | A real body of technical work supports the identity across sites. |
| Nikita Prokopov | [Fira Code](https://github.com/tonsky/FiraCode) | Use public source, releases, and install docs as durable proof. |
| Raph Levien | [Linebender article](https://linebender.org/blog/towards-fearless-simd/) | A narrow technical problem and demonstrable tradeoffs earn a substantive byline. |
| Josh Triplett | [Inside Rust contributor coverage](https://blog.rust-lang.org/inside-rust/2026/06/04/how-josh-helps-rust-manage-code-across-multiple-repositories/) | Real upstream maintenance can earn independent documentation of the work. |
| Alice Ryhl | [Rust for Linux project roadmap](https://goals.rust-lang.org/2026/roadmap-rust-for-linux.html) | Public project responsibility is stronger evidence than a profile on an unrelated site. |
| Eric Bailey | [Smashing Magazine byline](https://www.smashingmagazine.com/author/eric-bailey/), [A List Apart byline](https://alistapart.com/author/ericbailey/) | Accessibility writing and examples can demonstrate expertise without on-camera promotion. |
| Adrian Roselli | [Technical accessibility notes](https://adrianroselli.com/) | Document reproduction conditions, tested combinations and known exceptions. |
| Wes McKinney | [Software portfolio](https://wesmckinney.com/software) | Organize maintained artifacts so editors and readers can verify them. |
| Simon Willison | [Public GitHub work](https://github.com/simonw) | Give writers and users a first-party source for implementation and releases. |

### First three artifacts (written only)

1. **ClickHouse, start here:** a small, repeatable partial-CSV import failure, with expected outputs, version, retry boundary, and when that boundary fails. Prepare a short private outline for the writing application. Don't reuse the existing public section as unpublished work.
2. **Clickless:** a licensed minimal keyboard-only demo, annotated focus sequence, and one spreadsheet-sized browser/AT matrix with dates. Submit the original instructional angle only where editorial terms allow it; track the existing WebAIM contribution separately.
3. **DIYPets:** a public packaging postmortem backed by release checksums, first-run evidence, and one cross-platform issue that the reader can reproduce. Then choose one eligible curator or a real written FOSS United contribution. No interview, camera, or speech required for the proposed artifact.

Keep the readable implementation, release or case study on the portfolio, then link to the tested artifact or canonical project where it supports the reader. Pursue one outlet per draft until exclusivity rules are known. Do not add speculative venues to `sameAs`. When evidence is live, record origin URL, wording/byline or merged commit, link target and observed attributes, date checked, and whether it is editorial, maintainer, or self-published. Report observable referral visits or clicks only when analytics supports them. A receipt is not a publication; DA/DR is a vendor metric, not evidence of Google trust. See [Google's link-spam policy](https://developers.google.com/search/docs/essentials/spam-policies#link-spam) and [outbound-link guidance](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links).

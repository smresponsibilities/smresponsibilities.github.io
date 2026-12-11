# Batch 07 — submission reconciliation and peer audit

Reviewed 2026-12-09. Follow-up to [batch 06](batch-06-owner-review-queue.md). No new bulk discovery or external submission. Distinguish directory acceptance, actual link, indexability and search-engine discovery.

## Existing submissions: do not resubmit

Owner receipt history was checked privately for the previously researched design galleries. The public documentation deliberately excludes mail identifiers, private addresses and tracking links.

| Channel | Reconciled state | Next action |
| --- | --- | --- |
| Landbook | Historical acceptance confirmed, November 13 2026 | Locate exact public listing and inspect actual link. Do not resubmit. |
| SiteSee | Receipt confirmed, October 7 2026 | Native status and public listing check; no acceptance established. |
| A1 | Receipt confirmed, October 7 2026; original estimated review four weeks | Native status check; no acceptance/rejection established in targeted mail search. Do not pay for queue priority or resubmit. |

Public indexed searches for the portfolio name and domain across these galleries, Arche and Portfolios.here returned no result. That does not prove absence. The Landbook acceptance message contains tracked links rather than a plain public listing URL; they were not followed or published. Targeted search of both connected mail accounts since September 1 found no matching receipts for Portfolios.here, Arche, SVGShip or Upfynd. Native duplicates, aliases and non-email submission history still require review.

## Peer-link evidence

| Peer page | Extracted destination | rel | Metadata / decision |
| --- | --- | --- | --- |
| [Web Apps Directory: Giftwise](https://webapps.directory/directory/giftwise) | https://getgiftwise.com/ (two primary links) | noopener | Self-canonical. Robots not returned for peer page. Submission page explicitly free standard review, currently about 32 days; paid fast-track unnecessary. |
| [Tool Commons: Merview](https://toolcommons.org/) | https://merview.com (two anchors) | noopener | Canonical https://toolcommons.org. Single-purpose, static-hostable, OSI-licensed, no-login, local-first tools only; anonymous aggregate analytics allowed. Candidate requires actual runtime/data-flow and license verification. |
| [FOSS Index: Flameshot](https://fossindex.org/tools/flameshot/) | https://flameshot.org/docs/installation/installation-linux/ and Windows/macOS documentation | absent on sampled links | Self-canonical. Genuine contextual links to project documentation, not necessarily a homepage backlink. |
| [FOSS Index: Voxtype](https://fossindex.org/tools/voxtype/) | GitHub project, releases and docs | absent on sampled links | Self-canonical. No portfolio-domain link type established by this peer; do not treat GitHub links as a project website backlink. |
| [BuildForPeople: Espanso](https://buildforpeople.dev/p/espanso) | https://espanso.org | noopener | Self-canonical but robots **noindex**. Demote to referral/distribution-only until an indexable relevant peer is demonstrated. Optional badge, not mandatory. |
| [Framalibre intake](https://framalibre.org/contribuer/) | No relevant peer website inspected | unknown | Actual form accepts MIT and Apache among other licenses; admission rules and peer href still needed. |
| [AppDirectory intake](https://appdirectory.org/get-listed) | No relevant external anchor extracted | unknown | Extraction limited to header/navigation. Do not infer form availability, fee or eligibility from this check. |

These are extracted anchor attributes and page metadata, not independent raw HTTP header audits. Missing robots metadata is unknown. The three additional positive peer channels (Web Apps Directory, Tool Commons, FOSS Index) are separate from the five previously verified ordinary-direct-link channels. FOSS Index evidence is contextual documentation, not an established general homepage listing. BuildForPeople is not counted among the preferred indexability prospects.

## Revised queue

1. Portfolios.here and Arche: confirmed free and direct peer links. No matching mail receipt in scoped search. Native duplicate, rights/terms and deployed response checks remain; owner-only submission.
2. SVGShip: actual direct peer links and Bouquet source export implementation; runtime download and explicit free policy remain.
3. Upfynd and Web Apps Directory: first-party free routes and ordinary peer links; match a working product URL, verify exact destination, category and native duplicate status.
4. Tool Commons: validate actual license, single-purpose fit and local-first/no-login/no-tracking requirements. Do not submit a multi-purpose portfolio or misrepresent hosted/network features.
5. FOSS Index and Framalibre: owner-lane research for real released open-source software; record exact website destination and complete eligibility before any action.
6. Landbook, A1 and SiteSee: receipt reconciliation only, no duplicate submissions.
7. BuildForPeople: referral lane, not a high-priority search-indexable backlink prospect.

Inventory remains 70 research records. Eight cumulative channels have relevant ordinary peer website/documentation links in sampled HTML, excluding BuildForPeople's noindex peer; not eight fully qualified routes or acquired backlinks. Three old submission outcomes reconciled (one accepted, two receipt-only). No new submissions, payments, external PRs or production edits. Public listing lookup, raw response headers, live SVG export and comprehensive native deduplication remain outstanding.

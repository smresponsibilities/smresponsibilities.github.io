# Job description and public resume research (V15)

## Choose the intake mode
Accept the user's choice, or infer it from the supplied material. Do not force a JD upload for a general review.

| Mode | Input | Output |
|---|---|---|
| General audit | Resume alone | Technical writing, evidence and layout audit; JD fit NOT TESTED. Offer optional web research. |
| Exact vacancy | Pasted JD, uploaded JD (PDF/DOCX/TXT/image), or employer job URL | Vacancy-specific requirement map, eligibility, evidence gaps, proposed edits. |
| Search exact vacancy | Employer, role, location, and requisition if known | Browse official career site and verify the specific posting. If not located, label it unavailable, ask for the original text or offer a proxy. |
| Market benchmark | Role family, stage, region; optional employer list | Representative JD patterns with per-posting denominators, no claim about an exact vacancy. |
| Resume benchmark | Role/stage/region and optional target employers | Public originals, publisher-redacted originals, composite examples, recruiter critiques and aggregate evidence kept separate. |
| Combined | Candidate resume plus one or more JDs, optional web research | One master fact bank, separate maps and recommendations for each exact vacancy, public benchmark observations. |

Accept multiple pasted/uploaded/link JDs. Run one vacancy manifest per exact posting with a shared private fact bank; cross-job market research is a separate manifest. Never silently modify the master or average away a hard requirement.

## Web JD discovery
1. Define role family, stage, country/region and search time. Use role synonyms (graduate, campus, junior, SDE I) without assuming equivalence. Never include the candidate's name, contact details, confidential employer details, or full resume in a search query.
2. Search primary employer careers pages and employer-controlled ATS pages first; job-board results are discovery leads. Open each individual posting. Confirm employer, role, region, requisition ID, original posting/update date if visible, full qualifications and responsibilities, and whether an application is visibly available. Record unknown dates/status as unknown. An application button is not a guarantee the vacancy remains available. Recheck before submission.
3. If the exact posting is missing, inaccessible, expired or only indexed as a snippet, say so. Request the original text when decisive. Never substitute a related department's JD and call it exact. Closed postings are historical examples. A user-provided complete JD can be the exact requested text, while current vacancy availability remains unknown.
4. For representative research default to 10 distinct relevant postings across at least 5 employers if available; expand or reduce per user request and report the actual count. Keep local versus international, intern versus graduate versus experienced, and company categories separate. Deduplicate employer+requisition, redirected/tracking URLs, repeated mirrors, and same role reposts where identity is confirmed. Keep a query-based job ID if it distinguishes postings. Record exclusions; do not pad the count with unsuitable roles.
5. Extract required, preferred, eligibility, responsibility and unclear items with stable IDs and short verbatim anchors from the full text. Preserve AND/OR, acceptable equivalences, degree dates, minimum non-internship experience, visa/work authorization, campus restriction and language/location rules. Do not convert responsibilities into mandatory qualifications, or treat a single example technology as universally required. Report role-specific skill frequency only as n/N of independently inspected comparable postings, not market prevalence.
6. Map each requirement to candidate facts: supported, partial, missing, unknown, restricted. Verify scope, negation, recency and evidence. Report eligible/ineligible/unknown separately. Relevance and literal keyword coverage are not qualification or hiring probability.

## Web resume discovery
Search public author-posted resumes, consented/redacted examples, substantive recruiter annotations and documented application outcomes separately. Prefer matching role, stage, region and timeframe over famous company names. Start with 5–10 relevant full examples if available; expand toward 100 only when actually inspected. For original PDFs inspect extracted text and every page render; for HTML inspect full visible content. Never bypass access controls, scrape private data, download bulk private datasets, or reproduce somebody else's bullets/metrics as candidate facts. Keep direct personal resume URLs, text, page images, identities and contacts in the private research register only. In public skill documentation publish aggregate counts and anonymized, non-identifying lessons; general publisher URLs are allowed.

Classify every example: original, redacted-original, composite, template, aggregate or excerpt. Distinguish full-text and full-render inspection from partial/blocked access. A composite may be a useful example but does not count as an individual resume. Deduplicate multiple versions of the same person by privately assigned personId. A claimed interview/offer/hire needs source and basis (self-report, publisher-report, documented); unknown remains unknown. Employment on a resume does not establish that the same resume won the job. Do not infer causality or reviewer identity.

Compare structure, role-relevant engineering proof, testing, deployment, personal scope, measurement quality, links and readability; capture one strength and one limitation per example. Derive patterns, not copyable facts or universal rules. Use independently commissioned recruiter review only when actually obtained. See V15-RESULTS.md for a small executed research pilot.

## Local intake preflight
Create a private JSON manifest outside the repository. The CLI is offline and does not itself fetch web pages or prove semantic truth. It checks the agent's recorded research provenance, literal requirement anchors and counting rules. No raw text is printed in its output.

```json
{
  "schema": 1,
  "asOf": "2026-12-10",
  "mode": "vacancy",
  "targetRole": "Software Engineer",
  "targetStage": "early-career",
  "targetRegion": "India",
  "selectedJobId": "J1",
  "jobs": [{
    "id": "J1", "employer": "Example Employer", "title": "Software Engineer",
    "region": "India", "stage": "early-career", "sourceKind": "user-text",
    "access": "full", "text": "Required: Python or Java. Preferred: Docker.",
    "checkedOn": "2026-12-10", "availability": "unknown", "relation": "exact"
  }],
  "requirements": [{
    "id": "R1", "jobId": "J1", "category": "required",
    "quote": "Python or Java.", "summary": "At least one language."
  }],
  "resumes": [],
  "claimedFullResumes": 0
}
```

For web sources record url, sourceKind employer-page/employer-ats/aggregator/search-result, requisitionId where known, optional postedOn, access full/excerpt/unavailable, availability open/closed/unknown and relation exact/proxy/comparison. Only same-day inspected full primary postings can declare open in the manifest; the CLI cannot independently verify that declaration. For market mode omit selectedJobId and use proxy/comparison. For general mode empty jobs and requirements are valid. For each resume record id, url, checkedOn, kind, access, outcome, outcomeBasis, outcomeSource if nonunknown, and private personId for individual originals; full-render also needs pageCount and all distinct one-based pagesInspected. No personId for composites/templates/aggregates.

```sh
node research_intake_cli.mjs /private/research.json
node research_intake_tests.mjs
```

Exit 0 REVIEW (structural preflight only), 1 FAIL, 2 NOT TESTED. If no JD/resume access is available, report missing evidence rather than inventing. Do not store private manifests or search queries in this public repository. Continue with WORKFLOW.md and contract_cli.mjs for actual candidate claim validation. External job-description, benchmark-resume, recruiter-review, template and market-article facts cannot authorize candidate claims. The CLI is not a web scraper, job application service, ATS score or semantic verifier.

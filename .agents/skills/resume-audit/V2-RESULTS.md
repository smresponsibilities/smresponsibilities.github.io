# Structured contract evidence

40 cases passed in a JavaScript isolate with strict equality/boolean assertion adapter and inlined module. Native Node execution not performed. No independent agent or competitor run.

- clean: PASS (expected PASS)
- missing checks: PASS (expected NOT TESTED; missing-checks)
- duplicate fact: PASS (expected FAIL; duplicate-fact)
- unknown fact: PASS (expected NOT TESTED; unknown-fact)
- invalid fact: PASS (expected FAIL; invalid-fact)
- missing metric context: PASS (expected FAIL; incomplete-metric)
- unknown requirement reference: PASS (expected FAIL; unknown-fact-reference)
- unsupported requirement: PASS (expected FAIL; unsupported-match)
- duplicate requirement: PASS (expected FAIL; duplicate-requirement)
- claim no source: PASS (expected FAIL; invalid-claim)
- duplicate claim: PASS (expected FAIL; duplicate-claim)
- confidential: PASS (expected FAIL; confidentiality)
- approved confidentiality: PASS (expected PASS)
- evidence upgrade: PASS (expected FAIL; evidence-upgrade)
- metric changed: PASS (expected FAIL; metric-drift)
- unit changed: PASS (expected FAIL; metric-drift)
- window changed: PASS (expected FAIL; metric-drift)
- ownership upgrade: PASS (expected FAIL; ownership-upgrade)
- removed lock: PASS (expected FAIL; lock-drift)
- unapproved edit: PASS (expected FAIL; lock-drift)
- approved edit: PASS (expected PASS)
- approved removal: PASS (expected PASS)
- bad approval: PASS (expected FAIL; invalid-approval)
- unknown lock approval: PASS (expected FAIL; unknown-approved-lock)
- pass without proof: PASS (expected FAIL; unsubstantiated-pass)
- failed check: PASS (expected FAIL; failed-check)
- not tested check: PASS (expected NOT TESTED; check-not-tested)
- public leak: PASS (expected FAIL; public-private-input)
- public synthetic: PASS (expected PASS)
- research duplication: PASS (expected FAIL; research-overclaim)
- research excerpt: PASS (expected FAIL; research-overclaim)
- research valid: PASS (expected PASS)
- malformed entry: PASS (expected FAIL; invalid-fact)

Null input: PASS (expected FAIL). Additional hardened cases: no checks, no claims, empty evidence, unknown claim source, invalid claim metric and research-only public exposure all produced their expected status and flag. PDF evidence recorded separately.

## Actual local PDF regression

Executed `python scripts/test_pdf_check.py` in the local test environment against eight generated PDFs. All eight expected flag sets matched exactly.

| Fixture | Findings expected and observed |
|---|---|
| clean | none |
| wrong-order | missing-or-out-of-order-text |
| no-text | empty-text-page, missing-link, missing-or-out-of-order-text |
| small-font | small-text |
| tight-margin | tight-text-margin |
| missing-link | missing-link |
| placeholder-link | missing-link, placeholder-link |
| extra-page | page-count |

Local tested Git blob IDs: pdf_check.py 9e9e56ffd786bbb78b41dfb8a2048c7547ce9e97; test_pdf_check.py 31b3ce06031463c2cbe39ee8a4f72fee1e0f7993. No real resume, network access, visual grading or ATS validation in these tests.

## Remaining gates
Paired live agent trials, commercial parser tests, full competitor execution and subjective writing quality remain NOT TESTED. Do not claim state-of-the-art superiority without these measurements.

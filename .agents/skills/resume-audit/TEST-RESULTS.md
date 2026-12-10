# Regression evidence

Ten intentionally flawed synthetic resumes and ten repaired controls were evaluated with the exact committed audit rules in a JavaScript isolate using a strict JSON-array equality adapter in place of Node's assert import. All 20 assertions passed. Run the Node command in SKILL.md to reproduce; native Node execution was not performed in this session. This tests deterministic rule detection, not independent model reviews, real ATS parsing, PDF rendering, or hiring outcomes.

| Case | Detected | Result | Repair |
|---|---|---|---|
| 01-filler | filler | PASS | Replace promotional language with a specific supported contribution. |
| 02-fabricated-speed | unsupported-metric | PASS | Do not invent a baseline; use an evidenced implementation statement. |
| 03-downloads-as-users | metric-semantics | PASS | Label downloads as download events, never unique users. |
| 04-analytics-and-tests | metric-semantics, suspect-analytics | PASS | Exclude unresolved analytics; distinguish assertions and tests. |
| 05-roadmap | unshipped-claim | PASS | Describe planned or experimental capability accurately. |
| 06-duplicates | duplicate-award, repeated-verb | PASS | Use distinct natural verbs and retain the award once. |
| 07-skills | unsupported-skill | PASS | Remove speculative skills; keep skills supported by work. |
| 08-layout-links | layout, placeholder-link | PASS | Use readable layout and verify the actual destination; synthetic link only. |
| 09-research | research-overclaim | PASS | Report exact inspected count and screening outcome. |
| 10-privacy | confidentiality, privacy | PASS | Remove private fields and unapproved employer information. |

## Handoff
Built: reusable audit instructions, release checklist and regression fixtures. Deviated: no production site changes, no private resume, no personal data. Watch out: semantic and visual audits still require actual source inspection; never claim these smoke tests validate ATS behavior.

## V37 follow-up

The original smoke test now has actual native execution evidence (20/20 assertions). See [V37-RESULTS.md](V37-RESULTS.md) and its per-script inventory for cumulative regression coverage across V36/V37. Native and isolate-only evidence remain separate; this is not a complete clean-checkout run or independent model comparison.

## V38 follow-up

All six remaining native script-level gaps were closed. The cumulative 37/37 coverage across V36–V38 is recorded in [V38-RESULTS.md](V38-RESULTS.md) and [V38-COVERAGE.json](benchmarks/V38-COVERAGE.json). Not a single clean-checkout run or independent model evaluation.

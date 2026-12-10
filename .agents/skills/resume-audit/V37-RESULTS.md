# V37 — close regression gaps without overstating execution

Base f72386147a7d1a40bb2e3c0b9eb9db0d3f3ccff1. This round changes evidence documentation only. Previous temporary reconstruction absent, GitHub DNS still unavailable in the new native environment, so seven previously outstanding test scripts and five dependencies were manually copied and verified against their exact Git blob IDs. Native Node v22.16.0, Python 3.13.5, Linux, PyMuPDF 1.26.7. Each script passed twice, including a consolidated real subprocess run; exact raw summary blob 0680bf82d5d48778ddb55a8c14661f5cf4c6723f, with stdout SHA-256 values and source pins.

| Native script | Reported checks |
|---|---:|
| keyword_tests.mjs | 14 |
| scorecard_tests.mjs | 14 |
| quality_tests.mjs | 50 |
| jd_logic_tests.mjs | 68 (50 truth-table, 18 edge) |
| scripts/test_layout_check.py | 10 actual synthetic PDF geometry cases |
| tests.mjs | 20 (10 bad fixtures and 10 repaired controls) |
| research_intake_tests.mjs | 39 |
| Total reported checks | 215 |

All seven exit zero. The PDF tests exercise geometry cues, not visual certification of a candidate resume. The historical smoke test's one-page condition is not current layout policy. None of these tests are independent resumes or hiring outcomes.

Four additional existing scripts passed in a JavaScript isolate. The exact retrieved source functions and fixture JSON were used, with ESM import/export adaptation, a structural assertion adapter and in-memory fixture reads (not the native Node runtime or filesystem). No simulated detector predictions. Metric safety 350 reported checks; metric semantics 58 unit cases, 30/30 authored primary cases, exact-text paraphrase flag 4/10 vs priority proxy 10/10 (historical known fixture; no new accuracy claim); blind logistics 26; ten-competitor logistics 13. The latter uses mock outputs and mock grades; zero real generation or independent grading. Exact source pins and reported metrics in V37-ISOLATE-RESULTS.json.

## Cumulative coverage accounting

Across recorded V36 and V37 rounds: 31/37 required scripts have native exit-zero evidence (24 V36 including its new ownership test, seven V37). Four more have current isolate evidence only. Two scripts remain unexecuted in these rounds: scripts/test_approval_boundary.py and scripts/test_link_parity.py. Thus six still need native execution. This is not a full single-checkout, single-revision run. V36 itself recorded 22 existing scripts before its ownership patch, reran source gate and approved delivery after the patch, and ran the original contract and new ownership challenge after the patch. V37 does not modify executable code. See V37-COVERAGE.json for every required script. Prior full test runner and independent evaluation limitations remain in force.

Next native priorities: the two unexecuted Python integrations plus the four isolate-only JavaScript scripts, then run the exact clean-checkout suite in one operation. No new pretrained inference, external competitor generation or independent grades; counts remain 0/96, 0/192, 0/288. No claim of current SOTA, no production changes, no private candidate data, no merge.

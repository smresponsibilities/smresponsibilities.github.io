# V38 — remaining native regressions closed

Base 522d6a73624854c2eddd6553eb1f43f564ba02bf. No executable implementation changes in this round. Network name resolution for GitHub unavailable from native container; prior temporary trees absent. Reconstructed the exact required source graph from pinned connector responses and verified 27 local Git blob hashes against the immutable repository tree, including both full-resume suites and original V24 fixture files. Ran six previously outstanding tests individually and again as native subprocesses in one consolidated operation; all exit zero. Linux, Node 22.16.0, Python 3.13.5, PyMuPDF 1.26.7, python-docx 1.2.0, LibreOffice 25.2.3.2, Poppler 25.06.0. Raw native summary Git blob d929bfd5e2d3b53e861be3a3c11a6ae7afc101ce. Exact hashes and reported results in benchmarks/V38-NATIVE-RESULTS.json.

| Newly native test | Reported checks |
|---|---:|
| benchmarks/blind_eval_tests.mjs | 26 |
| benchmarks/compare_ten_tests.mjs | 13 |
| metric_safety_tests.mjs | 350 |
| metric_semantic_tests.mjs | 58 |
| scripts/test_link_parity.py | 9 |
| scripts/test_approval_boundary.py | 9 |
| Total | 465 |

Counts are script-reported assertions or cases, not independent statistical samples. Metric semantic also reproduces the previously exposed primary 30/30 and paraphrase comparison 4/10 exact-text flag vs 10/10 priority proxy. No new external generalization result. Blind logistics use mock outputs/grades on the actual 96/192 assignment fixtures; zero independent generations and grades. Link parity creates actual DOCX/PDF through LibreOffice and checks original and modified documents: two valid controls accepted; all seven swaps/deletions/additions rejected. Identical labels with different destination swaps rejected while wrapped/inline links accepted. All seven text/link/parser checks true for valid controls; URI-set and text parity alone were insufficient for seven incorrect link associations. Approval-boundary tests intentionally mock gate and renderer and selected verification; nine native tests passed, not nine new full-render runs.

## Cumulative required-suite coverage

V36 recorded 24 required native scripts including its new ownership challenge; V37 added seven; V38 added six. All 37/37 required scripts now have recorded native exit-zero evidence, none isolate-only or unexecuted in these three rounds. This is NOT one clean-checkout execution at final HEAD. V36 includes prepatch tests, with source gate and approved delivery rerun after patch; V37 and V38 do not alter executable code. See benchmarks/V38-COVERAGE.json and the prior reports for exact provenance. Full native run with git expected-head and clean checkout, no internal skips, cross-platform verification and independently executed modern semantic/model comparisons remain outstanding. No pretrained weights inference, independent resume generations or grades; existing independent targets remain 0/96, 0/192, 0/288. No state-of-the-art superiority claim, production changes or candidate data.

Reproduce these six commands in the skill root on the exact checkout:

```sh
node benchmarks/blind_eval_tests.mjs
node benchmarks/compare_ten_tests.mjs
node metric_safety_tests.mjs
node metric_semantic_tests.mjs
python scripts/test_link_parity.py
python scripts/test_approval_boundary.py -v
```

Next: complete single-revision runner invocation when repository checkout is available, then prioritize actual independent model comparisons rather than repeating known synthetic checks.

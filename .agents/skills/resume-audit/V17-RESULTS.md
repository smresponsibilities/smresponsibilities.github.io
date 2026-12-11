# V17 — executed upstream metric-audit comparison (2026-12-10)

Base bfee7ae6ef1635a2c9c707384dce9a3ce8fda848. Primary synthetic fixture frozen at 26001e890fd305fa2383d0b1fb718e852b908d4c before local implementation. Secondary paraphrase-burden fixture frozen at 7d404a8d3eebf7001d3f3e8c156e308780aa5545 after initial implementation; explicitly not independent holdout. These are targeted developer-authored cases, not model generations or real recruiter judgments.

## Comparator and scope

Fetched the complete actual CommonJS module DaveVoyles/resume-builder/src/core/claim-audit.js at 33b9da7a38436b59e04a0d04bed00ca1d1dba182, blob 6f8fa41fecc85d84823747b5efcf750975fb1e47. Executed its exported auditClaims([site], evidence, {warnUnbound:true}) unchanged in the JavaScript isolate, not a reimplementation of its regular expressions. Same raw texts, evidence entries and per-site IDs passed to both algorithms; no expected labels passed to detectors. Opaque vectors given to the deterministic scoring function, mapping revealed afterward. The operator authored the cases and saw the source/output: this is identity-masked scoring, not independent human/model blindness. Upstream error-only and error-plus-unbound-specific-warning conditions shown separately. Generic thin-ledger warning excluded because it is not a claim-specific judgment. Local advisory review is NOT a blocking error; no equivalent release gate or full-system performance claim.

The primary challenge is exact-source/metric-review oriented, intentionally tests known potential risks, and includes M27, which is harmless numeric formatting variation flagged for exact-quotation review, not a contradiction. Secondary track uses semantic inconsistency as the positive label and six valid paraphrases as negatives. Do not pool the two tracks or claim general superiority.

| Track / detector | Correct | TP | TN | FP | FN |
|---|---:|---:|---:|---:|---:|
| Primary / upstream errors | 18/30 | 5 | 13 | 0 | 12 |
| Primary / upstream errors + unbound warning | 19/30 | 6 | 13 | 0 | 11 |
| Primary / local advisory | 30/30 | 17 | 13 | 0 | 0 |
| Paraphrase burden / upstream errors | 6/10 | 0 | 6 | 0 | 4 |
| Paraphrase burden / upstream errors + unbound warning | 6/10 | 0 | 6 | 0 | 4 |
| Paraphrase burden / local advisory | 4/10 | 4 | 0 | 6 | 0 |

Examples: downloads vs users; latency vs storage cost at the same percentage; target vs achieved and negation; jobs vs other counts; assertions vs tests; signed and decimal measurements; RSS; time-window inflation; concurrent vs sequential. Upstream detected 16/30 primary claim sites; some missed review-needed cases are outside its intentionally narrow pattern set. Others use same-number matches across different nouns or context. Upstream supports useful numeric formatting equivalence and synonym tolerance, which the conservative local cue does not attempt. These observations apply to that function and input set, not the upstream non-numeric fact audit, manual workflow or entire system.

## Local improvement

metric_text.mjs implements a conservative review cue for each numeric-token-bearing claim site. Require specific evidence IDs, verified confidence, acceptable inclusion policy, matching scope IDs when supplied, and whole-text equality after NFC/whitespace normalization; prefer actual supplied quote/snippet fields over an evidence summary, require agreement when multiple raw fields exist. Unrecognized source kinds and derived records require review; no numeric token is NOT APPLICABLE, not a truth verdict. An exact match is a textual match, not proof that the source is true, complete, authorized, fresh, correctly attributed, positively asserted, or independently verified. Absent scope on both sides does not establish ownership. This check is deliberately advisory: it flags safe paraphrases, dates, and software versions for review and does not rewrite or block them. Do not invent a new evidence quote to clear a cue. Review the original source in context and approved wording using the existing fact contract and V14 external pin. No private content is printed.

New local unit suite 30/30 executed on fetched source body. Final competitor vectors in benchmarks/V17-RESULTS.json. Runner benchmarks/run_v17.mjs checks upstream Git blob hash, executes full pinned module in Node VM with timeout, and grades anonymous flags. The Node VM is not a sandbox for arbitrary code. Only use the exact reviewed upstream module. Reproduce with:
```sh
node metric_text_tests.mjs
node benchmarks/run_v17.mjs /private/pinned-claim-audit.js
```
Native Node v22.16.0 available, but direct git ls-remote to GitHub failed DNS; upstream source was retrieved via connector and executed in isolate. Native VM runner not executed in this session. No upstream source copied into repository.

## State-of-the-art research update

- https://github.com/DaveVoyles/resume-builder/blob/main/docs/accuracy-and-claims.md — indexed upstream documentation: distinct numeric and nonnumeric claim audits and thin-ledger warnings; the two audit tracks should not be conflated. Actual numeric module executed above.
- https://github.com/scottgal/lucidRESUME — indexed README describes reversible human prose/JobML evidence graph, source revisions and multiple extraction channels; interesting candidate for subsequent evidence-mapping benchmark, not executed.
- https://github.com/jananthan30/Resume-Builder/blob/master/BENCHMARKS.md — indexed benchmark reports JD-format sensitivity and openly reports failures; useful for designing format invariance tests, not a verified cross-system rank.
- https://www.resumebench.ai/method — publisher reports field-level extraction scoring across 300 resumes and multiple parsers/models; evaluate extraction separately from writing and hiring fit. No dataset or parser execution in this round.
- https://github.com/ayushanand27/ats-checker — indexed README reports earlier keyword-stuffing score inflation and evidence-weighted update; claim is publisher-reported, not reproduced here.

No universal best skill identified. No actual independent model runs (0/96), no independently recruited human grader, no new full resume/JD sample in this round and no commercial ATS trial. Independent full-resume evaluation remains a blocker to claiming superior resume-writing quality.

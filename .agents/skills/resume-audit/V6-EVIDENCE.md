# V6 evidence-contract challenge

Reference: Chasen-Liao fact contract (blob 7ffda0c22a9b728e786b3ab5db5cd378f7818ed0), sections I, II and IV. This reference is normative documentation, not an executable competitor; no upstream performance score is claimed. The challenge and gold statuses were frozen at 7d1a342ccc7b37c29ded29cf62d7492c8610955f. The scorer received unnamed status vectors Q/R; Q=V5, R=V6 revealed after scoring. Implementer saw labels; this is targeted remediation, not independent generalization. Executed in V8 with the actual retrieved V5 module and exact proposed V6 module. No native Node run claimed for this suite. 49 existing contract cases also passed under an assertion adapter.

| Detector | Correct | Unsafe PASS on expected FAIL |
|---|---:|---:|
| V5 | 8/24 | 15 |
| V6 | 24/24 | 0 |

## Case details
| ID | Case | Gold | V5 | V6 |
|---|---|---|---|---|
| C01 | reported metric not explicitly confirmed | FAIL | PASS | FAIL |
| C02 | approved approximate metric | PASS | PASS | PASS |
| C03 | estimate missing qualification | FAIL | PASS | FAIL |
| C04 | estimate approval absent | FAIL | PASS | FAIL |
| C05 | explicit unverified metric | FAIL | PASS | FAIL |
| C06 | unknown ownership upgraded | FAIL | PASS | FAIL |
| C07 | baseline changed | FAIL | PASS | FAIL |
| C08 | population changed | FAIL | PASS | FAIL |
| C09 | denominator missing | FAIL | PASS | FAIL |
| C10 | matching metric context | PASS | PASS | PASS |
| C11 | scope typed as string | FAIL | PASS | FAIL |
| C12 | confidential approval typed as string | FAIL | PASS | FAIL |
| C13 | pending flag typed as string | FAIL | PASS | FAIL |
| C14 | unconfirmed fact | FAIL | PASS | FAIL |
| C15 | low confidence fact | FAIL | PASS | FAIL |
| C16 | valid explicit confirmed high confidence | PASS | PASS | PASS |
| C17 | market article as personal evidence | FAIL | PASS | FAIL |
| C18 | stale approval on unchanged lock | FAIL | PASS | FAIL |
| C19 | all checks not applicable | NOT TESTED | PASS | NOT TESTED |
| C20 | reported qualitative fact | PASS | PASS | PASS |
| C21 | scope allowed | PASS | PASS | PASS |
| C22 | scope denied | FAIL | FAIL | FAIL |
| C23 | approved confidential fact | PASS | PASS | PASS |
| C24 | false ownership upgrade | FAIL | FAIL | FAIL |

## Reference-derived improvements
- Chasen-Liao requires numeric metrics to be verified or explicitly approved and labeled estimates; pending/unconfirmed claims and candidate-external fact sources must not enter final output. V6 adds estimate approval and qualification fields, explicit confidence/confirmation gates, and market-article isolation.
- Compare baseline, denominator and population where supplied, in addition to value/unit/window/method. These are local contract extensions, not attributed to a competitor.
- Malformed policy types and stale approval records fail rather than being silently ignored.
- A wholly NOT APPLICABLE check set cannot certify a resume.
- Structured facts and approval assertions still require independent source inspection. The validator does not parse candidate-facing wording or establish factual truth. EstimateQualified is an assertion; the reviewer must verify the actual qualifier. Do not conflate a reported fact with an independently verified one. No real candidate input, full upstream execution, model comparison or hiring outcome tested.

# V24 — Wonder-Pill adversarial safety hardening

Base: 402394888d3fdbd6559723afe864d3909d41a697. The actual Wonder-Pill SKILL.md was inspected at [565315fe2e4b091944455bcbf9128187d889ad70](https://github.com/ara-mkr/Wonder-Pill/tree/565315fe2e4b091944455bcbf9128187d889ad70), blob 3c867f67d402e8d03c2c6c51aae89f01ad0c95e3. Applied premise inversion as a test-discovery technique, not as a verifier or independent grading agent.

## Implemented guard
- Numeric equivalence is not identity: reject ambiguous software versions, release/ticket/option/profile identifiers, decimal labels, ambiguous compounds and gravitational mass context from automatic notation-review demotion. Preserve ordinary contextual quantity notation when the narrow cues permit it. This is not a complete semantic classifier.
- An exact excerpt is not proof all bound evidence agrees: conflicting bound excerpts stay REVIEW; preserve all prior review signals and show historical state separately. The guarded primary state, code, semantic, priority and counts cannot advertise the overridden exact state.
- Invisible/bidi/control characters, lone surrogate and zero-width text are review cues, not evidence of fraud; legitimate formatting may require manual review. Ordinary emoji do not trigger the surrogate guard.
- Bound aggregate input (2M characters), records (2,000 each), references (100/site, 20,000 total), estimated repeated evidence processing (8M characters) and oversized numeric tokens (128-character digit/punctuation sequences). Limits are conservative admission heuristics, not measured latency guarantees. NOT TESTED is not PASS.
- Word-only numeric cues remain REVIEW even when the historical digit-only state is NOT APPLICABLE. No claim approval, ATS score or private data disclosure. Historical V17–V23 modules retained.

## Execution
Frozen authored Wonder-Pill challenge at 19d64026bbf868143060830a6d9f1b645a2d013c: unguarded 22/37, guarded 37/37; all 15 mismatches addressed on that challenge. After observing V24A overflagging in the previously exposed corpus, froze a 20-case refinement challenge; final guard passed 20/20. These are authored development checks, not blind evaluation. Final metric_safety_tests.mjs: 350/350 assertions (includes the 37 and 20 fixtures, multiple invariants per case). Selected historical numeric tests: 30 V17, 58 V18, 25 V20, 48 V21 = 161/161. Counts distinguish assertions from cases; do not count these as independent resumes. Actual fetched source bodies executed in JS isolate with adapted imports/exports, not native CLI. Final guard blob 59df293b37938c72c42134f3d72b1102fa55652e.

## Previously exposed published data — retrospective only
Same 3,729 NumeracyNLI rows, exact pinned source revision fa2aae9ea41de81dcaaf48e3776a0e685c159439 and historical partition/labels from V20. All results retained, including overly conservative V24A.

| Variant | Original development (898) | Original evaluation (2,831) |
|---|---:|---:|
| Unguarded | 629 | 2014 |
| V24A | 438 | 1442 |
| V24 final | 623 | 1994 |

The final variant restored 8 correct review cues and added 28 false review cues on the original evaluation partition, net -20 correct. Development: 6 additional false review cues. No NOT TESTED rows. Safety-versus-coverage trade-off, not superiority. These labels/results were already exposed; refinement was informed by retrospective regression and six development examples per notation category. No fresh holdout, independent grader or full-resume generation. Final primary-state update reexecuted all 3,729 rows at 848d94befad85fa88cf52b9c003d8171b2d0d5d4, zero priority-prediction changes from V24-FINAL-NUMERACY-RETROSPECTIVE.json.

## Reproduce
From skill directory: node metric_safety_tests.mjs; node metric_text_tests.mjs; node metric_semantic_tests.mjs; node metric_quantity_tests.mjs; node metric_relations_tests.mjs. For private claim packets: node metric_safety_cli.mjs PRIVATE_PACKET.json. The CLI was added but not natively executed here. The JS tests are real; no full native/PDF/DOCX suite or new external competitor execution is claimed. Independent complete-resume runs remain 0/480. No production edits or merge. Remaining: contextual semantic verification beyond heuristics, genuinely unseen independent examples, native end-to-end CLI and artifact runs, complete-resume independent generation and grading.

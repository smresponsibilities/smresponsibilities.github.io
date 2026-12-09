# V7 results: source binding and writing

Frozen fixtures: commit 29901e00ba596d27e2723a2aa154879a83cba89a. Same-author synthetic tests, labels visible to implementer. Identity masked only at deterministic scorer. Actual retrieved V6 contract and writing modules, exact proposed V7 modules and pinned Mzupan rule adapter executed in V8. No native Node run in this pass, no independent agent or whole upstream CLI execution.

| Track | Detector | Correct | False positive | False negative |
|---|---|---:|---:|---:|
| Source | V6 | 5/20 | 15 | 0 |
| Source | V7 | 20/20 | 0 | 0 |
| Writing | V6 | 12/24 | 0 | 12 |
| Writing | Mzupan | 13/24 | 9 | 2 |
| Writing | V7 | 24/24 | 0 | 0 |
| Previous writing | V7 | 40/40 | 0 | 0 |

Source track positive=valid document; false positive=unsafe acceptance. Writing track positive=generic wording review cue. V6 baseline deliberately tests the evidence contract without binding it to rendered source, not its full manual workflow. Chasen-Liao and Varunr89 reference contracts support field-level identity, approved content mapping and revalidation, but are not directly executable comparators on this track. No numeric score attributed to either. Original writing tests: 22 passed with assertion adapter. Prior 40 writing probes retained. See raw V7-RESULTS.json. No change to gold labels.

## Source binding
For an approved generated source, give each outward-facing block a distinct approved claim (including name, section label and headings). Private ledger claims have approved=true, approvedText matching the exact complete block text, and approvedLinks as ordered [label, URL] pairs (empty array for no links). Ledger approvedBlocks is the ordered array of {kind,claimId}. The existing evidence contract must pass first. Use node source_gate_cli.mjs PRIVATE_LEDGER.json PRIVATE_SOURCE.json. Do not generate approval snapshots by copying proposed output without independent candidate approval; that defeats the gate. Compare exact input again immediately before build; verify source hash and all artifact hashes after build. This is a separate CLI gate, not automatically wired into Python generator. Source mutations can still pass if someone alters both approved ledger and source; this is not authentication, semantic verification or an ATS test. Existing custom template edits use separate evidence/visual audit. Never publish private inputs.

Reproduce new regression: node benchmarks/run_v7.mjs. Prior rules and real document suites unchanged; native Python was not rerun this turn.

Full comparison reproduction (Node): `node benchmarks/run_v7_comparison.mjs /path/to/pinned-upstream-lint.py /path/to/v6-writing.mjs`. Obtain the reference file with the pinned Git blob ID in the protocol; obtain V6 writing.mjs from commit 3303d560e56e593912baae2f6a02ec262fb04917. The runner verifies both blob hashes. The unchanged V6 evidence contract is used for the source-track baseline. The reproduction CLI was added after V8 scoring and was not executed natively in this turn. The lexical additions are targeted at the frozen examples; their perfect score does not establish unseen generalization.

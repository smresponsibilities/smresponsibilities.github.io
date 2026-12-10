# V21 — explicit bounds and external MED negative result

Status: experimental, no general semantic improvement established. Baseline V20 HEAD 9afb1498395f7a3ae824ef102e0a1bf40f8af1ac. Candidate frozen at 6b3f508bee20ef973289bd46073942efd41ebc1f before external V21 execution.

## Independent data and sequence
Yanaka et al., Can neural networks understand monotonicity reasoning?, BlackboxNLP 2019, https://aclanthology.org/W19-4804/; repository verypluming/MED, revision 860ba36ce95ecba9f1ebe348d3d8cf1b3cba435a, MED.tsv blob 64da6b9de78c4aeed663d984169403a0aad19598. CC BY-SA 4.0; raw text not redistributed. 5382 source records; 1 same-label duplicate discarded, 2 records forming one conflicting-label pair excluded, 5379 scored. Original protocol 934636c; first baseline attempt aborted on conflict without scores; amendment 91856cf before rerun explicitly excluded both conflicting occurrences and preserved IDs/labels. Baseline opaque vectors committed 3aa2f4d; no individual examples or aggregate scores viewed by implementation author before freeze. Public dataset, not secret; independent source, not independent model/human grading. Unknown overlap with earlier corpora. Entire MED reserved for external evaluation, no MED development tuning. Do not treat it as unseen for V22.

Actual unchanged pinned DaveVoyles/resume-builder src/core/claim-audit.js revision 33b9da7a38436b59e04a0d04bed00ca1d1dba182 blob 6f8fa41fecc85d84823747b5efcf750975fb1e47 executed alongside local V17/V18/V20; V21 run after freeze on identical inputs. JS isolate with import/export adaptation; not native Node, model inference or full-resume execution. Raw predictions and IDs: benchmarks/V21-MED-BASELINE.json and benchmarks/V21-MED-FINAL.json. Opaque scoring before mapping; no independent grader. Full per-tag scores, confusion, coverage, precision, recall, specificity, FPR/FNR, F1 retained. Labels not passed to detectors.

## Results (positive = review, MED neutral combines contradiction/neutral)
| Method | TP | TN | FP | FN | Accuracy | Cue coverage |
|---|---:|---:|---:|---:|---:|---:|
| V17/V18 |247|2686|18|2428|54.53%|4.93%|
| V20/V21 |371|2596|108|2304|55.16%|8.91%|
| Upstream |0|2704|0|2675|50.27%|0%|

Legacy no-numeric/no-flag mapping is a binary proxy, not evidence support. Upstream no flag counted conservatively as abstention; cue coverage is not reasoning coverage. Numeric subset n=265: local all flag, 247/265 correct, specificity 0%, upstream none flag, 18/265 correct. V21 explicit bounds 0 entailment, 0 contradiction, 5379 abstain, no demotions; false-demotion rate undefined (zero denominator). No gain; do not claim success on general comparison reasoning. 4900/5379 V20/V21 proxy abstentions, 5114/5379 V17/V18, 5379/5379 upstream. No timing or memory benchmark measured.

## Implementation and regression
Optional metric_relations.mjs/CLI: exact BigInt rational interval inclusion/disjointness, count-domain integer strict bounds, explicitly stated nonnegative quantities, same recognized wording and units; no implicit exact counts, scope inference, arithmetic, general NLI, date/version inference, percentages, ownership inference or currency conversion. Original REVIEW stays REVIEW; policy/scope/excerpt checks run first. Contradiction advisory only, no automatic factual approval. Explicit count/measurement grammar is deliberately narrow and failed to cover MED. V17 30, V18 58, V20 25, V21 48 authored assertions passed (161 unit cases total) in JS isolate with assertion adapter; V18 familiar 40-case comparison also checked by existing test. Full native regression suite not rerun. Reproduction runner written, native invocation not tested due to network-disabled native runtime.

Run from skill root: node metric_relations_tests.mjs; node metric_relations_cli.mjs PRIVATE_PACKET.json; node benchmarks/reproduce_v21_med.mjs /outside/MED.tsv /outside/claim-audit.js. The latter verifies exact Git blob SHA-1 pins, IDs and every recorded prediction. Fetch original files using pinned revisions; do not commit private inputs.

## External research and next gate
- EQUATE alternative https://huggingface.co/datasets/tasksource/equate (mirror located, not downloaded/executed); original Git LFS blocker remains.
- HANS https://github.com/tommccoy1/hans, LoNLI https://github.com/microsoft/LoNLI (363-template zip), SIGA https://github.com/Rashid-Ahmed/SIGA-nli, NumGLUE https://github.com/allenai/numglue, ANLI https://github.com/facebookresearch/anli: source/README discovery only, no test execution.
- Careerflow ResumeBench https://huggingface.co/datasets/Careerflow/ResumeBench advertises 20 public documents and gated remainder; ApplyU https://github.com/ApplyU-ai/ResumeBench multilingual parsing corpus, CC BY-NC 4.0; neither downloaded or tested. Parsing is distinct from rewrite quality.
- Local model candidates cross-encoder/nli-deberta-v3-xsmall and nli-deberta-v3-small (Hugging Face model cards, three-way NLI, ONNX available). Embedding similarity is not entailment; calibrate threshold on separate development corpus, preserve neutral and low-confidence abstention, do not upload resumes. No model weights retrieved or inference performed; accuracy and latency unknown. Prefer offline predownloaded weights and exact revision; no paid API requirement. Do not replace evidence gates.
- Next independent evaluation should prioritize whole-resume quality, not optimization against MED. Existing ten-competitor plan remains 0/192 development, 0/288 holdout, original 0/96, zero independent grades. Need isolated equal-budget generation contexts and separate judges; no current tool executes these workflows independently. No claim of state of the art, no merge, no production edits.

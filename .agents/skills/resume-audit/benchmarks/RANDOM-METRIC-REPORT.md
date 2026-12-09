# Randomized metric challenge — 2026-12-10

Frozen generator commit 592ebfccaefe06382d4829e44e319c6e3820c261 before detector execution. Seed 0x7c34a192; 12 matched-pair families x 12 numeric draws x 2 = 288 cases (144 supported and 144 misleading). Gold by construction, no expected labels passed to detector. Same-author randomized development challenge, NOT independent holdout or genuinely blinded human/model evaluation. Random numbers within one template are correlated; effective semantic variety is 12 families, not 288 independent cases. No confidence interval or general superiority claim. The challenge includes intentionally unfamiliar prose and some known failure families. No detector changed after freezing and before scoring.

Actual exact remote local source plus actual DaveVoyles/resume-builder numeric claim-audit CommonJS module (revision 33b9da7a38436b59e04a0d04bed00ca1d1dba182, blob 6f8fa41fecc85d84823747b5efcf750975fb1e47) executed in JS isolate. Scorer receives only opaque flags and gold. Mapping shown after scores; operator knew mapping and authored challenge. Four conditions represent two implementation families, not four independent competitors. V18 prioritization is not factual approval. The other ten pinned full-resume skills were not executed.

| Opaque | Correct | TP | TN | FP | FN |
|---|---:|---:|---:|---:|---:|
| P8 | 180/288 | 144 | 36 | 108 | 0 |
| N6 | 168/288 | 144 | 24 | 120 | 0 |
| Q3 | 156/288 | 12 | 144 | 0 | 132 |
| D2 | 156/288 | 12 | 144 | 0 | 132 |

Reveal: P8 local V18 unresolved-only priority; N6 local V17 exact review; Q3 upstream errors and claim-specific unbound warnings; D2 upstream errors. V18 sensitivity 100%, specificity 25%, precision 57.14%; upstream sensitivity 8.33%, specificity 100%, precision 100% in this synthetic balanced challenge. V18 flagged 108/144 valid claims even at unresolved priority; all V17 review states retained. Prior 10/10 paraphrase triage did not generalize. V18 only recognizes notation equivalence for these new variants and abstains on all 9 unfamiliar paraphrase families. The upstream numeric whitelist intentionally does not attempt many semantic distinctions. No overall winner. The complete-resume independent trials remain 0/192 and 0/288 holdout.

Family-level scores and all raw pairs, output vectors, source blobs and gold labels are in RANDOM-METRIC-RESULTS.json. Reproduce using node benchmarks/run_random_metric.mjs /private/pinned-claim-audit.js from skill root; this native VM runner was added but not executed in this session. Keep this benchmark frozen; do not tune against its exact wording and later call it blind. Next independent operator should generate a new holdout with more distinct semantic structures and natural evidence paragraphs and use independent judgments. Report abstention, false demotion, precision and recall separately. A conservative cue may intentionally require review rather than declare contradiction; the comparison is therefore only of review priority, not claim truth, end-to-end quality or release safety.

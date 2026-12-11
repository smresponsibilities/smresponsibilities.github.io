# V8 literal keyword comparison

Frozen 30 cases at 57cf3ff568cd7b9f906c320d5b1c036439f06cff. Reference Mzupan verify.py blob d1f1927b399840528f27cf905a7a4b7e8e504d9d, term_re only. Source-derived JS adapter executed in V8 using its ASCII boundary and automatic plural behavior; not the native Python CLI. Gold policy intentionally requires exact terms (NFKC, whitespace, Unicode token boundaries) and explicit aliases. Some reference misses are policy differences, not intrinsic bugs. Identities masked from scorer only; author saw labels.

| Detector | Correct | FP | FN |
|---|---:|---:|---:|
| Reference adapter | 18/30 | 10 | 2 |
| V8 | 30/30 | 0 | 0 |

14 separate controls passed in V8. Per-probe outputs in benchmarks/V8-KEYWORD-RESULTS.json. Exact/alias-only presence, skills-only placement, required/preferred totals and artifact losses reported separately; every hit requires semantic review (negation and ambiguous acronyms included). No employer ATS threshold. Run node keyword_tests.mjs and node benchmarks/run_v8_keywords.mjs. Private manifest: requirements [{id,importance,term,aliases:[]}], sections [{id,kind,text}], artifacts [{id,text}]. Section kinds skills, experience, projects, education, other. Use actual extracted text. IDs must be nonidentifying. Whole-skill comparison not performed.

## Native confirmation
Node v22.16.0 executed the exact committed keyword module, test file, frozen fixture and runner (local Git blobs 3913637695ba9b388071fb5e1c73b26d60992c6b, abf680ad7daf86795faca76190f9ccae4015834b, 89d739a5dea47f9056ad79e630ea0c31f8cd2e8d, 8c98b8d275978b7d3dbe4907923b7b2e49ce8f8e). All 30 literal probes and 14 control cases passed. The four-line term_re function extracted verbatim from the retrieved pinned Mzupan verify.py was separately executed in native Python against the same fixture. It reproduced 18/30, 10 false positives, 2 false negatives; Node reproduced 30/30. No full upstream CLI execution or independent agent review. These are reruns, not additional unique cases.

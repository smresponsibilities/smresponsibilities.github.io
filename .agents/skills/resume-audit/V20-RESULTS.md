# V20 — external numeracy evaluation and bounded quantity notation triage

Published source: Mahendra, Spina, Cavedon and Verspoor (2025), Evaluating Numeracy of Language Models as a Natural Language Inference Task, Findings of NAACL, https://aclanthology.org/2025.findings-naacl.467/. Four actual complete CSV files fetched at rmahendra/numeracyNLI revision fa2aae9ea41de81dcaaf48e3776a0e685c159439. The original EQUATE dataset files were Git LFS pointers through the connector; no EQUATE execution claimed. This benchmark is not a resume-writing dataset. No raw third-party corpus redistributed.

Protocol and parser frozen at 640197d442e3371d5f33e2752661230eb311de05 before any detector execution. Exact duplicate (premise,hypothesis,label) rows deduplicated within each file; exact-premise deterministic FNV1a modulo 4 split (0 dev, otherwise holdout). 3,729 total unique-within-file pairs (898 dev, 2,831 held out). No labels passed to detectors, no label-based sampling, published gold unchanged. Not a truly independent holdout operator: same author knows the implementations; public corpus may be familiar to models, and premise variants/templates can recur across splits. Out-of-domain binary review-priority proxy: contradiction or neutral = review required; no flag including NOT APPLICABLE counted negative, not factual approval. Keep applicability and original review states separate.

V17/V18 and actual pinned upstream CommonJS module DaveVoyles/resume-builder (revision 33b9da7a38436b59e04a0d04bed00ca1d1dba182, blob 6f8fa41fecc85d84823747b5efcf750975fb1e47) executed on 898 development rows; baseline output committed at 6d3ee0ad71df9704b763c62c8a9d1b2f27745b7f. V20 quantity triage implemented using development findings only, frozen at 5c300e18fb43f9e6eb6ddaa9ff11b89a1c8ef028, then evaluated alongside unchanged baselines on both splits; raw opaque vectors and row numbers in ONLINE-NLI-FINAL.json. Same-author operator and deterministic identity masking, not independent human/model blind evaluation.

| Split | V18 priority | V20 priority | Upstream |
|---|---:|---:|---:|
| Development | 437/898 | 629/898 | 455/898 |
| Held-out | 1443/2831 | 2014/2831 | 1392/2831 |

Held-out category counts:
| Category | V18 | V20 | Upstream |
|---|---:|---:|---:|
| Measurement | 472/984 | 682/984 | 514/984 |
| Numeration | 369/734 | 730/734 | 366/734 |
| Comparison | 372/744 | 372/744 | 372/744 |
| Arithmetic | 230/369 | 230/369 | 140/369 |

Held-out V20 TP 1032, TN 982, FP 386, FN 431; V18 TP 886, TN 557, FP 811, FN 577; upstream TP 97, TN 1295, FP 73, FN 1366. 744 comparison hypotheses are NOT APPLICABLE for every local version because no recognized numerical token; their 50% proxy score is not a capability. V20 has 748 total NOT APPLICABLE held-out rows vs V18 1113. Arithmetic still has zero supported predictions distinguished from review. The narrower method uses exact rational decimal normalization with BigInt, bounded English integer words (0–9999), and explicit SI length/mass/time units in otherwise identical ordered context. No arbitrary paraphrase, arithmetic, comparative reasoning, or factual approval. No original V17 REVIEW removed; V18 priority remains separately available. Word-only number detection adds a cue. Units can be ambiguous (e.g., g, ms), so QUANTITY NOTATION REVIEW is a candidate for manual examination, not a lower safety gate.

Important adverse finding: V20 newly demotes 36 held-out measurement rows labeled contradiction relative to V18. Post-freeze source review found all 36 are otherwise byte-identical text pairs after replacing kilograms/kilogram with kg in both texts. This suggests published label anomalies; do not silently relabel or claim corrected accuracy without independent adjudication. Raw gold, vectors and scores remain unchanged. Other false flags and misses remain. No model-based NLI, no end-to-end recruiter evaluation.

Actual isolate regression re-execution on remote source: V17 30/30, V18 58/58, V20 25/25 (113 unit cases). The earlier frozen 288 randomized challenge V20 180/288 with 108 false flags, zero misses, unchanged relative to V18 priority; no claimed general paraphrase improvement. Full previous native regression suite not rerun. Native runner and optional CLI added, not executed in this session. Independent full-resume comparisons against the ten skill repositories remain 0/192 development and 0/288 holdout. No state-of-the-art claim.

Reproduce from skill root after independently downloading exact pinned source files to a private directory, preserving bytes:
```sh
node metric_quantity_tests.mjs
node metric_quantity_cli.mjs PRIVATE_PACKET.json
node benchmarks/run_online_nli.mjs /private/csv-directory /private/pinned-claim-audit.js
```
Do not use reviewed source similarity to clear policy, scope or independent approval checks. Keep this public benchmark frozen; future improvements require a separately selected untouched evaluation set.

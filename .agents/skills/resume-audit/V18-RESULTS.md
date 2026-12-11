# V18 — numeric paraphrase triage (2026-12-10)

Baseline: 9d85c10bcbeb16b13baf93f18cbd500c6ae09779. Exact V17 source and tests unchanged. V18 adds a separate optional triage layer, not a semantic proof system or a release gate. Narrow ordered whole-phrase grammars preserve count, metric, sign (signed forms abstain), direction, currency scale, memory unit and literal qualifiers; do not sort words or use fuzzy matching. Decimal normalization uses strings, not floating point. No arbitrary unit conversion, multi-claim inference, arithmetic, or full-language entailment. Dollar scale abbreviations and trailing decimal zeros can be FORMAT EQUIVALENT; handled/processed, customers/clients and resident memory/RSS are only ALIAS REVIEW, since their actual operational definitions may differ. Any differing raw excerpts, multiple evidence bindings, unrecognized text, or policy/scope issue remains unresolved. Every V17 REVIEW remains REVIEW even if formatting is equivalent or an alias is suggested. Exact matching is not truth. Never use unresolved-only priority as an approval gate.

## Actual execution

Fetched exact remote V18 source at 3c58b35adbacb9fe5c2b2c332587afd0f805f0a8, reran 30 existing V17 unit cases and 58 new V18 unit cases in JavaScript isolate with assertion adapter, and reran actual upstream CommonJS module (DaveVoyles/resume-builder revision 33b9da7a38436b59e04a0d04bed00ca1d1dba182, blob 6f8fa41fecc85d84823747b5efcf750975fb1e47) with identical original 40 fixture inputs. No replacement regex implementation. Both existing V17 fixture blobs unchanged. Raw vectors in benchmarks/V18-COMPARISON.json; local triage outputs in benchmarks/V18-RESULTS.json.

| Track | V17 exact review (unchanged) | V18 unresolved-only priority | Upstream errors + specific warning |
|---|---:|---:|---:|
| Primary exact-source challenge | 30/30 | 30/30 | 19/30 |
| Secondary paraphrase triage | 4/10 | 10/10 | 6/10 |

Secondary: 2 notation-equivalent, 4 alias-review candidates, 4 unresolved; 0 misleading cases assigned to the lower-priority groups on these ten familiar cases. All ten still have their original REVIEW state. This is triage separation, **not** a reduction in required review or improved factual verification accuracy. M27 intentionally retains its original exact-review classification. Upstream has different intended semantics and is not an entire competing resume-writing system. New unit cases authored with implementation, not independent holdout; no genuine blind human/model assessment. New native CLI not executed and whole prior regression suite not rerun. Independent complete-resume evaluations remain 0/96; no commercial ATS test. Do not claim overall superiority.

Run from skill root: `node metric_semantic_tests.mjs` and `node metric_semantic_cli.mjs PRIVATE_PACKET.json`. Use V17 runner separately for exact-source competitor comparison. No private candidate material should be committed.

## Research basis

- EQUATE (https://aclanthology.org/K19-1033/): numerical reasoning requires contextual inference; motivates explicit quantity and qualifier preservation.
- NAACL 2025 numeracy evaluation (https://aclanthology.org/2025.findings-naacl.467/): entailment accuracy does not imply robust contradiction or neutral prediction; motivates abstention rather than uncalibrated pass.
- PAWS (https://aclanthology.org/N19-1131/) and HANS (https://aclanthology.org/P19-1334/): high lexical overlap can hide changed relationships; motivates preserving word order and full matching rather than bag-of-words similarity.
- lucidRESUME (https://github.com/scottgal/lucidRESUME): publisher describes semantic embeddings and source-linked structured evidence; not executed here.

These are inspected source descriptions, not executed benchmark datasets or independently sourced resume test inputs. No new competitor family executed this round. Next: evaluate separately sourced, held-out full claim pairs with explicit human gold and an independent run operator; report coverage, false demotion rate and mandatory-review burden separately. Do not optimize only for the six known aliases. Independent whole-resume comparison remains a release blocker.

# V5 detector benchmark and remediation

The 38 frozen original probes were executed before revisions; the 30 disjoint holdout probes were committed before detector changes. Both sets were authored in the same session, and the holdout labels were visible to the implementer. This is a held-out fixture set, NOT an independent unseen test or independent blind agent evaluation. The deterministic grader received anonymous booleans and revealed identities only after scoring. No gold labels changed.

| Suite | Track | Detector | TP | TN | FP | FN | Accuracy | Mismatches |
|---|---|---|---:|---:|---:|---:|---:|---|
| originalV5 | writing | mzupan regex-table adapter | 12 | 5 | 7 | 0 | 70.8% | W16, W17, W18, W19, W20, W21, W22 |
| originalV5 | writing | local writing module | 12 | 12 | 0 | 0 | 100.0% | none |
| originalV5 | textQuality | local PDF regex adapter | 8 | 6 | 0 | 0 | 100.0% | none |
| originalV5 | textQuality | chasen extracted-text adapter | 6 | 5 | 1 | 2 | 78.6% | T04, T10, T13 |
| holdoutV4 | writing | mzupan regex-table adapter | 6 | 1 | 7 | 2 | 43.8% | H04, H07, H09, H10, H11, H12, H13, H15, H16 |
| holdoutV4 | writing | local writing module | 2 | 8 | 0 | 6 | 62.5% | H01, H02, H04, H06, H07, H08 |
| holdoutV4 | textQuality | local PDF regex adapter | 2 | 6 | 0 | 6 | 57.1% | J03, J04, J05, J06, J07, J08 |
| holdoutV4 | textQuality | chasen extracted-text adapter | 6 | 5 | 1 | 2 | 78.6% | J02, J07, J09 |
| holdoutV5 | writing | mzupan regex-table adapter | 6 | 1 | 7 | 2 | 43.8% | H04, H07, H09, H10, H11, H12, H13, H15, H16 |
| holdoutV5 | writing | local writing module | 8 | 8 | 0 | 0 | 100.0% | none |
| holdoutV5 | textQuality | local PDF regex adapter | 8 | 6 | 0 | 0 | 100.0% | none |
| holdoutV5 | textQuality | chasen extracted-text adapter | 6 | 5 | 1 | 2 | 78.6% | J02, J07, J09 |

V4 original results remain in benchmarks/V4-RESULTS.json. All individual cases and anonymous outputs are in V5-RESULTS.json. To reproduce the V4 original result, check out commit eff54de4c47d6bcafd32a82573fff14d45479b57 in an isolated directory and use its runner; current runner uses current local detector code. Upstream files are not vendored; fetch pinned source outside any candidate workspace. Current runner takes paths to exact upstream lint.py and validate_resume.py and optionally holdout-probes.json. It checks Git blob IDs before using their rule tables. Executed source-based comparison in V8, not native upstream CLIs. The reference adapters cover lexical or text quality rules only, not whole tools.

## Implementation
Expanded contextual promotional cues without banning legitimate technical terms, e.g. robust covariance estimation or a specific use of Redis. Expanded PDF text-quality reviews to include private-use and radical ranges, replacement characters, zero-width space/word joiner, template artifacts and placeholders. Kept existing flag code for compatibility. Ordinary minus signs, normal CJK, accented text and conventional markup are not rejected merely by this rule. Contextual review required: these cues are not proof of AI authorship, corruption or fraud. Existing strict generator fails on cues, so a legitimate flagged source may need a separately reviewed export; do not strip valid language simply to satisfy a heuristic.

Native Python execution: 14/14 direct extracted-text-rule cases and 5/5 actual PDF integration cases passed. Existing native suite rerun: 8 PDF + 12 DOCX + 10 geometry + 14 pipeline = 44/44. The custom ToUnicode experimental fixture did not reproduce the intended corrupted text in PyMuPDF and was discarded; no claim that every Unicode corruption case was reproduced as actual PDF. Native Node v22.16.0 execution: writing_tests.mjs passed all 22 original cases against the V5 writing module. Both local Git blob hashes matched remote content. Independent whole-skill grading remains NOT TESTED. Tested source blobs: writing.mjs 46b856456a6c83e964f0192d1d324e8052d5fd0d (native Node-tested module); pdf_check.py abe34724c77eba8c3481a688997cd9914be0686c; test_text_quality.py f2ed1206f6ed10cbb09a4a41bba709f08d432ff9.

No candidate data used. No claims about hiring, ATS, model lift, or universal superiority.

Native Node test script blob: 885ddd366d05bc1721a97674cf4b2776bed5d148. This rerun is not an additional 22 unique regression cases.

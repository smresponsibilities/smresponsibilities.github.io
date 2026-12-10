# V22 — writing cues and independent editorial examples (2026-12-10)

Status: incremental improvement to writing diagnostics; **no demonstrated improvement on the external editorial contrast**. No automatic rewriting, scoring of hiring probability, AI-authorship inference, or evidence approval. All V21 numeric and semantic validation retained.

## Implementation

- Add explicit first-person opener, narrow self-attributed passive constructions and additional duty-style openings as review cues. Preserve US country abbreviations, I/O, technical identifiers, collaboration, actual ownership and quoted examples. No blanket passive-voice prohibition or verb substitution.
- Existing diagnostics retain line locations, not candidate content. No required metric quota. The editorial pass still must inspect action, method, context, purpose, result, evidence and project-specific ownership.
- Regression execution on exact retrieved source bodies in a JavaScript isolate: existing writing suite 22/22, V13 text challenge 20/20, new V22 tests 26/26 (68/68 selected cases). Not a native Node CLI or whole repository regression run.
- Implementation frozen at b8be0efa52b189bf6c3ec1a13e08eaafd188d3f4; writing.mjs blob 2abee378e72ef3feec754e80def992a5c2353af0.

## External competitor execution

ResumeMatch (ayushanand27/ats-checker), revision a2da5f2f3445fdf83a49de72c4a30ee0387057a6, content_quality.py blob 80f5b989a7743d22b6682933837809fd557c5c1f. Exact source transferred to native Python environment and verified before execution. Independently authored upstream writing test fixture: test_scoring.py blob f22d3fc6a85606d0854f7ee002a481c99d1be4b4. Four bullets (two weak, two strong); all methods 4/4 on this known development fixture. Upstream group scores 45 and 100; both upstream group assertions passed. This is not blind or an independent complete-resume workflow.

Additional source inspection: VeriWorkly/ats-engine provides deterministic writing and requirement-level diagnostics, with documented distinctions from ATS simulations. No execution of this second implementation; do not count it as an executed competitor.

## Fresh editorial contrast after candidate freeze

Protocol committed at 6709af5dc72c2b9f6990cd327944ddacd74b4345 before source lookup. University of Minnesota Duluth Career Center, [How to Write a Resume or CV](https://career.d.umn.edu/students/resume-cover-letter/how-write-resume-or-cv), Before & After Examples section; retrieved 2026-12-10. First search result had Basic/Bullet plus labels rather than explicit Before/After or weak/strong labels. Second result met the protocol; all four explicitly labeled bullets included. No source text committed, input SHA-256 values and source locator preserved. This is a mutable web source, not an immutable academic dataset; hashes allow verification of exact input if available.

The contrast labels indicate that a career center prefers one version of each bullet. They are not labels for the specific lint cues, fact verification, hiring decisions or recruiter outcomes. Exact retrieved local code and native upstream were run on identical bullet text, without gold labels in the detector inputs.

| Method | Correct | TP | TN | FP | FN | Recall | Specificity |
|---|---:|---:|---:|---:|---:|---:|---:|
| V21 | 2/4 | 0 | 2 | 0 | 2 | 0% | 100% |
| V22 | 2/4 | 0 | 2 | 0 | 2 | 0% | 100% |
| Actual upstream | 2/4 | 1 | 1 | 1 | 1 | 50% | 50% |

Local precision undefined (no positive decisions), F1 0; upstream precision and F1 50%. Local abstention from positive cues is not semantic proof that the bullets are strong. No review-priority gain. Upstream caught one weak bullet but also penalized one improved bullet. All three are equally accurate on the four examples. No generalization claims from this small sample; this is a fresh external source selected after candidate freeze, **not independent blind grading or a secret holdout**. Never tune on this sample and call it unseen.

Raw evidence: [baseline fixture](benchmarks/V22-WRITING-BASELINE.json), [fresh contrast protocol](benchmarks/V22-EDITORIAL-EXTERNAL-PROTOCOL.json), [fresh contrast results](benchmarks/V22-EDITORIAL-EXTERNAL-RESULTS.json).

## Next evaluation priorities

- Evaluate context, method, and impact as distinct editorial dimensions. A short accurate bullet can be excellent; missing numeric outcomes must not cause an automatic failure. Ask for specific missing evidence only when it changes the rewrite.
- Public career-center examples and published resume extraction datasets are not independently graded complete-resume generation benchmarks. Do not conflate parsing, rewriting, claim integrity, and hiring outcomes. Continue the twelve-condition full-resume protocol using independent generation and grading contexts.
- Full-resume independent runs remain 0/192 development, 0/288 holdout, and original 0/96. No independent grades. No native whole-repository suite. No private resume uploads, production website edits, or PR merge.

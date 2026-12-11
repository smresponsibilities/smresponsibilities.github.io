# V23 — generic-task clarification and external validation

Base: ac2b61b2237f705bf5eaa67d63aad952faf86210. Development fixture frozen at a7733debc76bf3e04893e24db17e0db92b471200; original predictions at 6857684efbd8d2c6d724ff6b334c55f76045c107; candidate frozen at 572cec8a0a025c2404b7d5dbc89c9c9fde9d872a.

Research: [UC Davis](https://careercenter.ucdavis.edu/resumes-and-materials/resumes/accomplishment-statements), [UIC Engineering](https://ecc.uic.edu/career-tools/resume/), [Ohio State Engineering](https://www.ecs.osu.edu/news/2024/01/quick-tips-writing-strong-resume-bullets), and [Princeton](https://careerdevelopment.princeton.edu/resume-guide/action-oriented-accomplishment-statements) emphasize context, purpose, method, and/or results. A purpose is not proof of an observed result. Do not require a number or invent an achievement.

Implementation: bullet_context.mjs accepts explicitly identified work/project bullets with opaque IDs and an operator-provided detail-evidence availability state. It retains original writing review cues on each individual bullet, detects only narrow whole generic task phrases, and distinguishes existing evidence inspection, one material question, or retaining honest qualitative wording. It does not establish evidence availability itself or override privacy or source approval. No candidate text is returned in diagnostics; do not use identifying IDs. No group-level repeated-opener comparison: run existing writing CLI on the full document separately.

Development: 30 authored cases; V22 21/30, V23 30/30 (10 generic tasks, 20 specific/qualified bullets). 34 additional unit checks passed, including invalid input, policy states, qualification preservation, and output redaction. Execution in JavaScript isolate, actual fetched source and adapted imports/exports, not native Node CLI. No full native suite or fresh upstream competitor execution. Raw baseline and candidate vectors retained.

External protocol frozen at 5e60cd79620139432afe5fa71bcbe3d5490f921e before fresh source lookup. First eligible result: [McMaster University Careers & Experiential Education, Accomplishment Statements](https://socialsciences.careers.mcmaster.ca/career-planning/job-search/applications/resumes/resume-bullets/), Example Accomplishment Statements, all six labelled before/after bullets, retrieved 2026-12-10. Three before and three after examples; two example situations. Source not previously inspected in this version; no tuning after reveal. Public mutable source, not independent grading or secret holdout, not technical resume examples. No raw source text committed; IDs/labels/vectors in V23-EXTERNAL-RESULTS.json. Exact source texts manually transcribed into the detector calls. Source input hashes not computed; no immutable page snapshot.

| Method | Correct | TP | TN | FP | FN | Recall | Specificity | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| V22 |4/6|1|3|0|2|33.33%|100%|50%|
| V23 |4/6|1|3|0|2|33.33%|100%|50%|

Both precision 100% (one positive cue), false-positive rate 0%, false-negative rate 66.67%, positive cue rate 16.67%. No new detail cue on any external example; 0/6 new cue coverage. No improvement, no factual approval, no claim of semantic generalization. Missing a cue does not mean strong writing. No independent full-resume trials (0/192, 0/288, original 0/96), no independent grades. Preserve external failures and do not reuse as unseen. Next prioritize semantic review and genuinely independent complete-resume generation; no more claims of superiority from small self-authored challenges.

Reproduce local tests: node bullet_context_tests.mjs. CLI: node bullet_context_cli.mjs PRIVATE_PACKET.json, with sites array of {id,text,kind,detailEvidence}, kind experience/project/other; detailEvidence unknown/available/unavailable. Native CLI not executed in this continuation. Keep input/output outside repository. Run original document writing and source gates independently.

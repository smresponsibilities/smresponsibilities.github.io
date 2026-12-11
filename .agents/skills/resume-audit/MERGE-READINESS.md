# Skill merge and validation checklist

Repository merge readiness, not approval of any candidate resume. The operational [CHECKLIST.md](CHECKLIST.md) contains 73 unchecked verification items; evaluate applicable items per candidate, never precheck unknowns.

## Verified development evidence
- [x] Positive/negative instructional examples linked from skill entry.
- [x] Synthetic bad-resume input and actual repair frozen before mechanical checks.
- [x] Stress test and phrase-boundary tests executed in JavaScript isolate; initial and final results retained.
- [x] Historical 37-script native pass evidence recorded across V36–V38, not a current-head run.
- [x] Comparison with employer guidance and two public engineering resume texts, access limits disclosed.
- [x] No private candidate data, production changes or automatic factual approval added in V43.

## Before merge
- [ ] Obtain clean-checkout full native run at exact reviewed HEAD; inspect failures, internal skips and missing dependencies.
- [ ] Confirm final PR skill-only scope, no conflicts, required repository reviews/checks satisfied.
- [ ] Review the large 200+ commit change set and explicitly accept experimental/advisory limitations.

## Before independent superiority claims
- [ ] Run isolated complete-resume generations for exact pinned current skill, no-skill baseline and competitor workflows.
- [ ] Obtain blinded independent grades and actual artifact checks on held-out cases.
- [ ] Execute pinned offline pretrained model if claiming semantic inference capability.

From skill root: `python scripts/run_native_suite.py --expected-head FULL_REVIEWED_HEAD`. Replace the placeholder with the exact reviewed commit SHA; do not derive it from an unreviewed checkout. Dependencies must be installed. Exit-zero is not independent quality proof or assurance of no internal skips.

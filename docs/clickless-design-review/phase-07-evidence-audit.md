# Phase 7 — reference evidence audit

Scope: evidence only. PR #156 remains open, draft, unmerged, with original head 6b04cdeecf3cc8e3bf5cc17e625a8af6dbd8ff2f. No production changes or design approval.

## Manual screening

Re-examined 56 previously flagged URL pairs (112 viewport records) using enlarged screenshot boards: 67 partial, 40 excluded, 5 visibly usable preliminary. These are static capture assessments, not complete manual interaction tests.

The consolidated register preserves 627 URLs / 1,254 viewport records. Its independent review statuses: 646 not manually verified, 228 missing, 162 visibly usable preliminary, 102 partial, 64 direct assets (not interactive), 40 excluded, 12 automated caution. Five prior product-capture reviews were not carried forward because the current capture differed or had newly become available. Original phase-4 image hashes matched in 187 of 188 previously captured cases.

R498: archived twelvelabs.dev/research.html redirected to unrelated gambling content at both widths. Exclude both captures; current official research page https://www.twelvelabs.io/research is text-verified, not yet screenshot-verified. No claim about cause or ownership of redirect.

R162: original W3C browser capture HTTP 403; published guidance remains available at https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ and official source https://github.com/w3c/aria-practices/blob/main/content/practices/keyboard-interface/keyboard-interface-practice.html.
R009: official selection docs https://shortcat.app/docs/features/selection. This is text verification, not replacement interaction evidence.

## Expanded browser run

https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/48882710022
Workflow commit 8ca9a57d0fa5b242c5207c39604fa30dc8d035ce.

Checkpoint: six of eight jobs completed. Returned artifacts:
- 16572995940, 16572774026, 16572713703, 16572173305, 16571973987, 16571574549.

184 viewport records, 170 completed, 12 blocked, 2 failed. 522 screenshots, 1,360 Tab observations; 1,297 :focus-visible, 1,262 centers inside viewport, 1,187 center hit. Remaining two jobs not yet complete at checkpoint. Font readiness wait disabled in retry; any unloaded fonts must be treated as evidence limitation. Tab/focus/scroll probes are limited non-mutating heuristics, not WCAG conformance, full reference behavior or native utility testing. No access controls bypassed.

Next: reconcile remaining two job artifacts; validate recovered captures visually; continue full-resolution reference examination and targeted motion research, keeping static illustrations/documentation distinct from interactive evidence.

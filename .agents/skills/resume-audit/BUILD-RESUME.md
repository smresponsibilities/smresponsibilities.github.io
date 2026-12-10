# Local document generation and delivery

Use this optional pipeline only for a new single-column resume or with explicit permission to change the candidate's existing template. For targeted LaTeX/layout edits, preserve the original source and compile it locally instead. This tool renders approved content; it does not select facts or rewrite text.

## Dependencies
Python 3.10+, Node.js 18+, python-docx, PyMuPDF, LibreOffice/soffice on PATH, Liberation Sans (or an installed compatible fallback); Poppler pdftotext for independent extraction. Install dependencies only with user authorization. Tested with python-docx 1.2.0 and PyMuPDF 1.26.7. No remote parser, runtime downloads or application submissions.

## Private input
Use a private directory outside any Git working tree. Create source JSON with schema 1 and ordered blocks. Each block has kind (name, contact, section, heading, body, bullet) and runs. Each run has text and optional bold boolean or url. The first block is the sole name. Put contact and role dates in body paragraphs. Example (fictional):

```json
{"schema":1,"blocks":[{"kind":"name","runs":[{"text":"Example Candidate"}]},{"kind":"contact","runs":[{"text":"example.org/project","url":"https://example.org/project"}]},{"kind":"section","runs":[{"text":"PROJECTS"}]},{"kind":"bullet","runs":[{"text":"Repaired a queue failure and added regression tests."}]}]}
```

Before rendering, validate the approved evidence contract and compare all source blocks against candidate facts and revision locks; the renderer cannot establish that the approved input is truthful. Source-to-output extraction checks use the approved block content, not a second manually transcribed subset.

```sh
python scripts/build_resume.py /private/source.json /private/new-delivery --ledger /private/approved-ledger.json --approval-pin /reviewer-private/approval-pin.json --max-pages 1 --paper letter
python scripts/build_resume.py /private/source.json /private/new-delivery --ledger /private/approved-ledger.json --approval-pin /reviewer-private/approval-pin.json --max-pages 1 --verify
python scripts/test_build_resume.py
```

Output directory must not exist. A successful build contains editable DOCX, derived PDF, every page preview, and delivery.json with exact source/artifact/preview SHA-256, renderer version, page count and extraction outcomes. Inspect all images and actual links before delivery. HASH MATCH only detects changes against the existing manifest; it is not a signature or visual approval. Do not hand-edit the manifest to pass verification. Re-export invalidates review. A missing optional second extractor is null, not pass. Format checks use normalized whitespace and NFC, preserve case and punctuation, and compare distinct external link destinations, exact ordered DOCX label-to-target pairs and ordered PDF non-whitespace label streams. PDF fragments with consecutive identical destinations are coalesced for line wrapping; exact geometric coverage is not certified. Manually inspect hyperlink labels and target associations.

The renderer uses 10pt body, consistent spacing, 0.55/0.65 inch margins, Letter or A4, and no automatic font shrinking. Multi-page candidates may request an explicit page limit. Excess pages or extraction mismatch cause rejection and no published output. Tight margins, tiny text and direct OOXML flags also block the build. Visual review remains NOT TESTED on every machine report. Do not pad short resumes merely to fill space. This pipeline does not render arbitrary HTML/LaTeX, verify inherited Word styles exhaustively, or promise ATS compatibility.

Exit 0: build requires review, or hash match only. Exit 1: detected failure. Exit 2: invalid or unavailable inspection; never treat as release approval. The repository-path check is a guardrail, not a sandbox; use a trusted private directory and do not run on untrusted symbolic links or manifests. Avoid committing candidate files even if ignored.

Reproduce the V6 hyperlink regression with `python scripts/test_link_parity.py`; see V6-LINKS.md. A clean document must pass ordered pair/stream checks; do not override an unexplained mismatch.

## V8 mandatory approval boundary
The public generator and --verify now require --ledger, using the independently approved V7 claim mapping. They snapshot both private inputs, invoke the actual Node source gate, render only the validated snapshot and block final publication if the original inputs change during the operation. Verify requires the original ledger hash, checks source/artifact hashes and rechecks content parity. Reverify with the agreed page limit. Native build() and verify_bundle() remain low-level helpers for fixture tests, not approved delivery APIs. A previous V4-V7 bundle without approval hashes must be regenerated; do not hand-edit the manifest. Node absence or gate failure blocks output. This is not a security sandbox, tamper-proof signature, or proof of truthful candidate approval. Use a trusted private folder; no adversarial concurrent file-system guarantees. Visual review remains mandatory.

## V14 independent snapshot pin (required)
The public CLI and approved_delivery API now require a third input: a small JSON pin file retained by the candidate or a separate approving operator, outside the repository and separate from editable draft custody. Only after reviewing the exact source AND ledger, that operator computes the SHA-256 of the original file bytes (e.g. `sha256sum /private/source.json /private/approved-ledger.json`; Windows PowerShell: `Get-FileHash -Algorithm SHA256 <path>`). Record the lowercase hex values, not the candidate content:

```json
{"schema":1,"source_sha256":"<64 lowercase hex characters>","ledger_sha256":"<64 lowercase hex characters>"}
```

The placeholders above are not valid hashes. Do not have the generation agent construct a fresh pin from its own revised files. For any approved change, obtain a newly reviewed pin. Missing, malformed, duplicate-key or mismatched pin blocks the public pipeline before the source gate and renderer; changing source, ledger, or pin during the operation blocks publication on the final snapshot check. Verification also requires the pin file's exact-byte digest from delivery.json. Old bundles without that digest require regeneration, never hand-editing the manifest. The private source-gate CLI remains a structural preflight, not final approval. Hash match verifies exact-byte integrity relative to a trusted external reference; it does not authenticate the approving person, prove the factual content, stop an attacker who controls the pin as well, or prevent all filesystem races. Manual visual review and factual source review remain required.

Reproduce native unit tests with `cd scripts && python -m unittest test_approval_pin test_approval_boundary`; the boundary suite mocks the source gate and renderer. For actual document integration run `python scripts/test_approved_delivery.py` from skill root. See [V14-RESULTS.md](V14-RESULTS.md) for exact executed scope.

## V27 native regression runner

From a clean skill checkout run `python scripts/run_native_suite.py --expected-head FULL_EXPECTED_SHA` to execute the local 28-script minimum test set and discovered additional tests. Supply a separately retained SHA; `--only` is partial. Review individual script output for assertion counts or skips. See [V27-RESULTS.md](V27-RESULTS.md) for actual partial native execution and remaining gates; process exit-zero is not a release certificate.

## V28 source approval input policy

`source_gate_cli.mjs` now requires a regular UTF-8 JSON object file, at most 1,000,000 bytes per ledger/source; malformed input exits 2 (NOT TESTED), and invalid approved content exits 1 (FAIL). Lone surrogates and U+FFFE/U+FFFF are not allowed in approved source text. Both non-PASS states block public delivery. The mandatory native runner now includes 29 test scripts. See [V28-RESULTS.md](V28-RESULTS.md) for exact native gate results; full Python delivery and visual verification remain separate gates.

## V29 byte snapshot hardening

The Python approved-delivery input snapshot reader now opens once, rejects non-regular descriptors, and bounds reading to the existing 1,000,000-byte limit. It preserves exact input bytes for independent pin and later JSON checks. Symlinks to regular files remain allowed; trusted private directories and manual review remain necessary. See [V29-RESULTS.md](V29-RESULTS.md) for reader-only Linux evidence; actual artifact integration is a separate gate.

## V31 exact PDF-to-preview binding

Verification now additionally checks the real PDF page count and exact 2x RGB PNG pixel equality for every corresponding page. Omitted, substituted, swapped, blank, malformed or extra previews fail even if the unsigned manifest has matching file hashes. Reverify in a compatible PyMuPDF rendering environment; rendering differences may require rebuilding and renewed review. This does not authenticate the manifest or certify visual quality. Run `python scripts/test_preview_binding.py` for the actual synthetic end-to-end regression; see [V31-RESULTS.md](V31-RESULTS.md). Never edit a manifest to bypass verification.

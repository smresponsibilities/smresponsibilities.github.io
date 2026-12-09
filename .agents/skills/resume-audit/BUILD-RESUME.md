# Local document generation and delivery

Use this optional pipeline only for a new single-column resume or with explicit permission to change the candidate's existing template. For targeted LaTeX/layout edits, preserve the original source and compile it locally instead. This tool renders approved content; it does not select facts or rewrite text.

## Dependencies
Python 3.10+, python-docx, PyMuPDF, LibreOffice/soffice on PATH, Liberation Sans (or an installed compatible fallback); Poppler pdftotext for independent extraction. Install dependencies only with user authorization. Tested with python-docx 1.2.0 and PyMuPDF 1.26.7. No remote parser, runtime downloads or application submissions.

## Private input
Use a private directory outside any Git working tree. Create source JSON with schema 1 and ordered blocks. Each block has kind (name, contact, section, heading, body, bullet) and runs. Each run has text and optional bold boolean or url. The first block is the sole name. Put contact and role dates in body paragraphs. Example (fictional):

```json
{"schema":1,"blocks":[{"kind":"name","runs":[{"text":"Example Candidate"}]},{"kind":"contact","runs":[{"text":"example.org/project","url":"https://example.org/project"}]},{"kind":"section","runs":[{"text":"PROJECTS"}]},{"kind":"bullet","runs":[{"text":"Repaired a queue failure and added regression tests."}]}]}
```

Before rendering, validate the approved evidence contract and compare all source blocks against candidate facts and revision locks; the renderer cannot establish that the approved input is truthful. Source-to-output extraction checks use the approved block content, not a second manually transcribed subset.

```sh
python scripts/build_resume.py /private/source.json /private/new-delivery --max-pages 1 --paper letter
python scripts/build_resume.py /private/source.json /private/new-delivery --verify
python scripts/test_build_resume.py
```

Output directory must not exist. A successful build contains editable DOCX, derived PDF, every page preview, and delivery.json with exact source/artifact/preview SHA-256, renderer version, page count and extraction outcomes. Inspect all images and actual links before delivery. HASH MATCH only detects changes against the existing manifest; it is not a signature or visual approval. Do not hand-edit the manifest to pass verification. Re-export invalidates review. A missing optional second extractor is null, not pass. Format checks use normalized whitespace and NFC, preserve case and punctuation, and compare distinct external link destinations, exact ordered DOCX label-to-target pairs and ordered PDF non-whitespace label streams. PDF fragments with consecutive identical destinations are coalesced for line wrapping; exact geometric coverage is not certified. Manually inspect hyperlink labels and target associations.

The renderer uses 10pt body, consistent spacing, 0.55/0.65 inch margins, Letter or A4, and no automatic font shrinking. Multi-page candidates may request an explicit page limit. Excess pages or extraction mismatch cause rejection and no published output. Tight margins, tiny text and direct OOXML flags also block the build. Visual review remains NOT TESTED on every machine report. Do not pad short resumes merely to fill space. This pipeline does not render arbitrary HTML/LaTeX, verify inherited Word styles exhaustively, or promise ATS compatibility.

Exit 0: build requires review, or hash match only. Exit 1: detected failure. Exit 2: invalid or unavailable inspection; never treat as release approval. The repository-path check is a guardrail, not a sandbox; use a trusted private directory and do not run on untrusted symbolic links or manifests. Avoid committing candidate files even if ignored.

Reproduce the V6 hyperlink regression with `python scripts/test_link_parity.py`; see V6-LINKS.md. A clean document must pass ordered pair/stream checks; do not override an unexplained mismatch.

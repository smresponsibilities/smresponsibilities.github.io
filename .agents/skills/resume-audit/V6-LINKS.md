# V6 generated-document hyperlink regression

Native Python, LibreOffice and PyMuPDF were executed on synthetic documents, not on an applicant resume. The same final fixture implementation ran against the original V5 generator and revised V6 generator; the final test entry point adds a failing exit status unless --record-only is requested. V5 preserved text and the set of distinct URLs but passed seven malformed artifacts. V6 checks ordered DOCX label/target pairs and PDF ordered label streams reconstructed from glyph centers inside link annotations, coalescing consecutive same-target fragments. A prior rectangle-intersection prototype falsely included characters from the previous line on a wrapped link; glyph-center extraction corrected this. Two clean controls include repeated destinations, identical labels, inline links and wrapped links.

| Case | Expected | V5 | V6 |
|---|---|---|---|
| clean | accept | accept | accept |
| swap-docx | reject | accept | reject |
| swap-pdf | reject | accept | reject |
| unlink-docx | reject | accept | reject |
| unlink-pdf | reject | accept | reject |
| extra-docx | reject | accept | reject |
| extra-pdf | reject | accept | reject |
| inline-wrapped-clean | accept | accept | accept |
| identical-label-swap | reject | accept | reject |

V5: 2/9 correct, 7 unsafe accepts. V6: 9/9 correct, 0 unsafe accepts. Existing native generation regression suite: 14/14. Test code blob: 92b45ab0b0dc741150dd53f836a8e435fc65f52f. Tested generator blob: c1c21fc29d210812b9cf7bd49961d30f1b94a186. Baseline generator blob: 551b7319436f38baafbbe93be56c9d5a7ab5bf88.

Reproduce from the skill directory with python scripts/test_link_parity.py and python scripts/test_build_resume.py. The baseline can be reproduced in an isolated copy with the old generator and the same fixtures using --record-only.

Scope: generated single-column documents, external URI annotations and exact DOCX relationship pairs. PDF comparison removes whitespace and coalesces consecutive fragments with the same target, so does not establish exact geometric coverage, arbitrary PDF annotation correctness, or distinguish every identical same-target occurrence. Manual inspection remains required. This is not a competitor run, an independent blind model evaluation, or an ATS result. No private resume data used.

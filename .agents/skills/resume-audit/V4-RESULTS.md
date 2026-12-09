# V4 generation pipeline evidence

Native Python execution: 14/14 pipeline cases passed. Actual LibreOffice DOCX-to-PDF rendering, full text comparison and separate Poppler extraction were executed. The one-page synthetic fixture was rendered and visually inspected; it is intentionally short, not evidence of dense resume typography or every possible page. Multipage A4 case was machine-tested, not visually graded. No private candidate data or commercial ATS used.

Cases: one-page round trip with two parsers and hash check; refuse existing output; changed source; changed preview; reject overflow; allow explicit multipage A4; four unsafe/placeholder URL cases; invisible character; invalid first block; reject Git working tree output; detect changed content. The 14 cases are additional to V3, not a rerun of earlier suites.

Tested Git blob IDs:
- scripts/build_resume.py: 551b7319436f38baafbbe93be56c9d5a7ab5bf88
- scripts/test_build_resume.py: 78a437659adba35ae9a8914aa7a0e469874946a3

Remaining: actual paired live model/competitor evaluation, browser-based layout parity, multiple OS/Word rendering and native Node tests. Do not claim universal superiority.

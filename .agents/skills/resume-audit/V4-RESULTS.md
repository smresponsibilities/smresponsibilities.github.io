# V4 generation pipeline evidence

Native Python execution: 14/14 pipeline cases passed. Actual LibreOffice DOCX-to-PDF rendering, full text comparison and separate Poppler extraction were executed. The one-page synthetic fixture was rendered and visually inspected; it is intentionally short, not evidence of dense resume typography or every possible page. Multipage A4 case was machine-tested, not visually graded. No private candidate data or commercial ATS used.

Cases: one-page round trip with two parsers and hash check; refuse existing output; changed source; changed preview; reject overflow; allow explicit multipage A4; four unsafe/placeholder URL cases; invisible character; invalid first block; reject Git working tree output; detect changed content. The 14 cases are additional to V3, not a rerun of earlier suites.

Tested Git blob IDs:
- scripts/build_resume.py: 551b7319436f38baafbbe93be56c9d5a7ab5bf88
- scripts/test_build_resume.py: 78a437659adba35ae9a8914aa7a0e469874946a3

Remaining: actual paired live model/competitor evaluation, browser-based layout parity, multiple OS/Word rendering and native Node tests. Do not claim universal superiority.

## Geometry and native rerun
Ten additional synthetic geometry cases passed: gap, tight margin, overlap, stranded heading, heading spacing, empty page, short wrap tail, dense pitch, white text and invisible text. Assertions check required flags, not exhaustive absence of extra advisory flags. The generated one-page fixture also returned a vertical-balance cue because its deliberately short content leaves ample bottom space; no padding or fact invention. Actual DOCX preview inspected after an independent container render. Native Python rerun: PDF 8/8, DOCX 12/12, pipeline 14/14, geometry 10/10 = 44 cases. The earlier PDF/DOCX cases are reruns, not additional cases. Exact tested blob IDs: layout_check.py 54ce2c0f73e35c32c15861f7f95b498c05f247e7; test_layout_check.py 42c23d04fd72a6966abb0117b1558d3a26cadc1a. Geometry does not certify visual appearance.

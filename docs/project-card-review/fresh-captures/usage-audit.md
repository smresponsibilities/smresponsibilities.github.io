# Approved capture usage audit

| Project | Home featured card | Projects index | Case study | OG and Twitter | Article JSON-LD |
| --- | --- | --- | --- | --- | --- |
| ClickHouse | Yes | Yes | /projects/clickhouse-ingestion/ | Yes | Yes |
| JobScraper | Not featured | Yes | /projects/jobscraper-hourly/ | Yes | Yes |
| Postie | Not featured | Yes | /projects/postie/ | Yes | Yes |
| Gamehub | Not featured | Yes | /projects/python-game-arcade/ | Yes | Yes |
| Wordle | Yes | Yes | /projects/wordle/ | Yes | Yes |

The static Wordle simulator also uses the approved screenshot in its social metadata; its interactive game stays intact. The original ClickHouse source-selection image remains in its own section because it shows a different step; the new screenshot illustrates import setup. Homepage and projects index retain site-level branding in social metadata because they cover multiple projects. Redirect-only routes /Gamehub/, /Postie/, /Wordle/ retain their canonical destinations. External repositories are outside this portfolio PR. The ClickHouse export tutorial is about export, not the approved import screenshot, so it is not duplicated there. Original screenshots, caption semantics and image paths are shared by a single capture registry; no extra binary copies or changes to unrelated cards. Browser acceptance covers all five case studies and both responsive widths plus simulator metadata.

The standalone Wordle, Productivity Caller and Clickless simulators also display original application captures after their interactive workspace. Redirect-only Gamehub and Postie routes remain redirects; their case-study screenshots remain on the portfolio. Browser tests verify DOM order, dimensions, local image URLs and mobile bounds.

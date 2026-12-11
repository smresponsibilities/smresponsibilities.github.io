# V11 execution evidence — 2026-12-10

## Scope and actual results
Baseline d1a4c90db2ddb9bb4adbd30286098894edf3773e. Existing PR #145; production untouched. No candidate inputs used. No commercial ATS, independent model or human reviewer executed. These are implementation tests, not quality preference results.

| Test | V10 | V11 | Execution |
|---|---|---|---|
| Original scorecard assertions | 14/14 | 14/14 | Native Node v22.16.0; exact blobs |
| New document quality assertions | API absent | 50/50 | Native Node; synthetic arithmetic/input tests |
| Experienced stage | rejected | accepted | Native |
| Sparse blocker array | accepted as editorial review (release blocked) | invalid input | Native |
| Blind logistics assertions | 20/20 | 26/26 | JS isolate; fetched exact module and test bodies, assertion adapter, not native CLI |
| Missing explicit baseline, altered shuffle assignment, empty persisted rubric | accepted | rejected | JS isolate |
| Independent generation | 0/96 | 0/96 | Unavailable |
| Unseen holdout and external recruiter grading | 0 | 0 | Unavailable |

Native source Git blobs: scorecard baseline 326d6fc62103bd3bfb09160a4d7400d6e17eeb4b; original tests b6bea4f58864ad033fc6cca7e4d074bd296ddff0; revised scorecard b59b4172bca5a5c3da13642cff396a7faa6e0d89; quality tests a909e3495c354b093279ebe8798099a1d75d4587; parser probe 1fa854aebfdbf3eb260f2388728e7eaa0a747376. Local hashes matched remote Git blobs. Harness revised blobs 6d659cd75932b0fe2fb904508322927a199fabe9 and 20415b006e4341a18577e624f69c6545b67fd66a. Whole repository regression not rerun: network-disabled native runtime cannot clone; connector supports text fetch/write, not a native checkout. Plan mutation remains possible if an operator edits valid labels/criteria and related input coherently; preserve external immutable hashes and separate custody. Grade independence and model settings remain unauthenticated. Counterfactual human/model fairness is not established by identical arithmetic inputs.

## Native parser experiment
Python 3.13.5, PyMuPDF 1.26.7, pypdf 5.9.0, Poppler pdftotext 25.06.0, ReportLab 4.4.9, python-docx 1.2.0, LibreOffice 25.2.3.2. Run `python benchmarks/parser_probe.py`; dependencies listed above. Temporary synthetic documents only. Five PDFs / six pages plus one source DOCX rendered locally and every page viewed in a reduced montage; not normal-size production visual certification. Repetitive bullets and generous whitespace make these stress fixtures, not polished candidate resumes.

| Probe | Result |
|---|---|
| Letter one-page, A4 two-page | All ten expected literal tokens found in all three engines (also PyMuPDF sort=True); one link annotation each; exact page count 1 and 2 |
| Two-column row-interleaved drawing | All three engines produced LEFT_ONE, RIGHT_ONE, LEFT_TWO, RIGHT_TWO, rather than intended independent column order |
| White text | All three engines extracted HIDDEN_SENTINEL, despite invisibility in rendered page |
| Header-only contact in DOCX | python-docx body paragraph extraction missed contact; rendered PDF recovered nine expected present tokens in all three engines |

A literal-token match is not correct field association, contextual parsing, link-target verification or ATS ranking. No commercial ATS was accessed. No image-only PDF, corrupted ligature, actual LaTeX compilation, Windows/macOS rendering or realistic dense resume generation in this round. Artifact SHA-256 of local run (not committed): A4 c533ba2d53b325a844f24100f0d08fd8c0612f380434d8ddb6192387c8a96460; Letter 1dc0f3a4e7b1c16349cdb997ac6cb71bbd21f8162003440c38cd727c4e1632e3; columns 4276e194affaeef1f3771c91059f49b6cf066eb20f74d7b9d4b62005e332ef1f; hidden bed25526996b174fa14ed733a249e0812224f7f4296f05f345f46125a627c71e; header 54b426fbac37b01b82d4d42b124c6192009f9da6bc1875abc3d6a9448751b5d8. PDF metadata can differ per run.

Vendor documentation inspected separately: https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse (formatting and header/footer/text-box risks); https://help.lever.co/s/article/Understanding-Resume-Parsing (text-based parsing and selectable text check). Vendor documentation is not a parser trial.

## Additional direct competitor source observations
Actual SKILL.md contents fetched; inspection scope selected excerpts and headings, not complete workflow or execution. Default-ref blob and separately retrieved most recent commit metadata; not a verified immutable pairing. Adoption and full licenses not rechecked; no performance claims.

| Repo / path | Blob | Observed latest commit / date | Design observation |
|---|---|---|---|
| vignzpie/resume-agent-skills / resume-tailor/SKILL.md | 8c59c0a18ee79eb4af65905b122dd10c13a42795 | 853b3269b1d15bf4da80b0edc624970484550700 / Nov 9 | Reusable career profile, modular intake, multiple output formats; pandoc/Chrome optional, MIT declared |
| vignzpie/resume-agent-skills / career-profile-builder/SKILL.md | 3b3286d0775aa2c1cfa5fa13bed779af53fb76e1 | same collection | Structured reusable profile; not an independent competitor |
| kevin-kuantso/Dev-Agent-Skills / resume-craft/SKILL.md | 31f1e509daf5a0609853bd5bb5a888c704ccd5e9 | f891a8564486fe2979ad1c806043b22e6fc3de1f / Aug 13 | Locale-aware analysis and anti-inflation; simulated recruiter persona not actual reviewer |
| Meowdicine/codex-job-search-skills-template / skills/ats-resume-tailor/SKILL.md | cb231e12abcd379f214415be4b8c13cc85be9286 | cf1e42b6ee3bee89625f3096702a38618d95e580 / Jun 10 | Explicit eligibility hard gates, private config, role lanes and change report |
| SankaiAI/ats-optimized-resume-agent-skill / skills/build-tailored-resume/SKILL.md | b8a5c36bd6777a7fe3096816c3485b3498418e2c | 153209b510e6ca168ab50a6b0d4f19e380979d73 / Apr 11 | Gated workflow, deterministic DOCX render declared, MIT declared; package metadata not retrieved |
| eugeneolsen/resume-builder / SKILL.md | 9c2fd6e145c4491de9a1dbf8a4de83215c74cea0 | 1ac987e78eb2df727e681030b20138c86a26c62c / May 11 | Personal CV-specific template and source hierarchy; not general-purpose |
| karthikkumar27/ats-cv-tailoring / SKILL.md | 9694ef378cc06bb0397d5ba2c0c762a35a9da891 | 9fdc12b69d3c4d7498f28cde30d717a409a651c5 / Nov 27 | Master facts and JD-only rules, mechanical checker |
| amanattar/resume-tailoring-skill / SKILL.md | 2e63c33369741ba6c832e34a88496ec1b732776d | 998ee7e4b70be63887d187eb7ce9e6f7d0c40930 / Mar 18 | Exact same blob as prior Varunr89 source; not independent |
| eigent-ai/agent-skills / skills/productivity-and-tasks/resume-tailoring/SKILL.md | 6f430abf7cd2cffc85ddb4c5f9e84c673f5274b0 | d7d8b468c2eb74fbde1be7a946a3d8f24dd1a558 / Nov 5 | Routes upstream Varunr89; not independent |

Additional referenced source fetched: karthikkumar27 scripts/ats_check.py blob 21dda2bab01c5731e38ee84ec3cb68ae5d001bb0 (regex-based DOCX body text, pypdf/LibreOffice, optional render; not executed); vignzpie resume-tailor/references/bullet-patterns.md blob 1f41bbb7acfff0ea5d2ba005c9ac0161ab781a3a (decision-oriented bullets useful, rigid first-bullet numeric/keyword requirements not adopted). Four source retrieval attempts for chasey-myagi, remotivated and tylergibbs1 failed (404); not counted. Six independent projects in this batch, nine skill entry files including duplicate/route and collection sibling. Earlier source inventory remains separate; 20 independent implementations not achieved. No new complete real resumes or substantive recruiter reviews inspected; no outcome or human endorsement claims.

## Remaining
Independent whole-resume trials, genuinely unseen holdouts, full recruiter corpus, commercial ATS trials with authorization, full regression native run, multi-grader reliability, model runtime/token measurements, broader metric semantic probes and progressive-disclosure refactoring remain open. Do not mark state-of-the-art superiority.

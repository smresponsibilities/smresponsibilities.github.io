# V15 — optional JD intake and web resume/JD research (2026-12-10)

Baseline: 752e26b7f3cb136aab92e6df8344ab4f28323ad5. Scope: skill only.

## Implementation and testing
New research_intake.mjs, research_intake_cli.mjs, research_intake_tests.mjs and JD-RESEARCH.md. Modes general, vacancy and market; exact vacancy requires selectedJobId and exactly one full primary or supplied JD; proxy and comparison records cannot certify an exact vacancy. Checks for literal requirement anchors, chronology, same-day primary availability metadata, source types, duplicate IDs/requisitions/tracking variants (retain query-based job identity), original vs composite/template resume counts, unique person IDs, page coverage and outcome provenance. Outputs only codes and counts. Contract explicitly rejects benchmark-resume and recruiter-review as candidate fact sources. Structural checks do not independently verify the source, anchor semantics, publication status, factual truth, candidate identity, or qualification.

Executed using fetched exact JS source bodies in isolate with assertion adapter: 39/39 intake cases (37 initial, plus two URL identity cases), 51/51 existing/extended contract cases. No native CLI run, no independent model or genuinely unseen holdout. Independent whole-resume trials still 0/96. No native rendering or commercial ATS trial in V15.

## Actual web pilot: job descriptions
Research date 2026-12-10. India entry/early career software engineering as target, with deliberate level/region counterexamples. Three full employer-hosted ATS pages inspected, one Amazon detailed page returned as a rewritten tool summary, and additional indexed listing leads. Not a comprehensive market survey or a candidate match judgment.

| Source | Scope and inspected evidence | Relevance/lesson |
|---|---|---|
| https://job-boards.greenhouse.io/superapp/jobs/8829824002 | Bengaluru, early-career full-stack; complete employer ATS description including responsibilities and qualifications, Apply visible | Degree and CS fundamentals; Python/Go/React/REST alternatives, testing, debugging and AI-code review responsibility. Industry experience and graduation timing are explicitly preferences, not converted into hard exclusions. |
| https://job-boards.greenhouse.io/cleoindia/jobs/4741746005 | Bengaluru, explicitly mid-level; full description and application form | Java/Node/TypeScript/Angular/SQL experience, degree and preferred cloud; reject as direct early-career proxy despite generic title. AI fluency distinguished from required experience. |
| https://job-boards.greenhouse.io/conviva/jobs/8198883003 | Beijing early-career research-focused role, full description and application form | Graduate degree/publication condition and onsite location constrain eligibility; not India general SWE proxy. |
| https://amazon.jobs/en/jobs/10611128/software-dev-engineer-i-amazon-university-talent-acquisition | India multi-city, posted Nov 25, 2026; detailed tool-rendered page summary, redirected to https://atoz.amazon/en-us/jobs/job/10611128; Apply now displayed | Graduation cohort 2025/2026 only; CS fundamentals and programming language knowledge; prior internships and distributed systems preferred. Since fetch explicitly marked rewritten, not a verbatim complete JD snapshot; verify original before exact requirement anchors or current availability claims. |
| Amazon requisition 10623018 | Employer listing snippet, Dec 8, 2026; direct page failed | Do not count as full or infer identical cohort restriction from another requisition. |
| Commvault requisition 5491923008 | Indexed employer ATS snippet; full page failed | New-grad/up to three years is a lead only. |

Counts: 3 full ATS descriptions (one direct target-family proxy, two scope counterexamples); 1 detailed rewritten summary; 2 additional explicitly recorded partial leads. No vacancy selected for any candidate. No role application submitted. Apply button observations are not live availability guarantees. No keyword-frequency market claims from this small mixed sample.

## Actual web pilot: public resumes
Four original public portfolio PDFs viewed using extracted text and page screenshots: 3 one-page student/early-career documents and 1 two-page senior document (5 pages inspected). Outcome unknown for all four; claims and current employment not externally verified. Personal source URLs, names, contact details and exact text omitted from public repository under existing privacy policy. The direct URLs were available in the research session and should be privately recorded by a future operator, not committed here. Do not treat these as independently commissioned recruiter reviews. Anonymized findings:
- R1 student backend/applied AI: detailed protocol and algorithm implementation, but broad skill inventory and a model-loss value without enough evaluation context; separate ongoing work from realized improvement. Dense bottom margin and inconsistent bullet starts are visible.
- R2 student AI/backend: links, tests, award context and architecture specifics are useful; repeated award signals and inconsistent registration versus finalist denominators need review. Distinguish test cases from test suites, and actual technology proficiency from coursework. Dense page with small visual hierarchy.
- R3 early-career Python/full-stack: project implementation and training explicitly separate; no requirement to invent usage or latency metrics. Repeated stack wording and a long summary reduce space for proof; single-column layout readable.
- R4 senior engineering: two pages, differentiated system scale, business impact and leadership scope; dense skills and extensive bolding create scan burden. Revenue, cost and causal ownership claims need original support. A two-page senior resume is not an early-career template.

Publisher source: https://huntr.co/resume-examples/real-resume-examples — inspected entry-level and experienced sections and methodology. The publisher explicitly blends at least three source resumes and changes names, employers, dates and figures per reconstructed example (lines 9273–9287 in retrieved page). These are composites, not original individual full resumes, and must not increment the original-resume count or imply verified candidate-specific outcomes. The publisher's outcomes are logged/self-reported through its platform, not independent causality evidence.
https://igotanoffer.com/blogs/tech/software-engineer-resume-examples — inspected editorial prose and coach commentary for iOS, full-stack and Amazon examples (lines 207–243); images not inspected, count as partial commentary, not additional full originals. Article reports outcomes but no independent verification this round.

Total new original full resumes inspected this round: 4 (5 pages). New independently commissioned recruiter reviews: 0. Do not add the publisher's 100+ composites or 11 advertised examples to this count. This is a small convenience sample, not a calibrated hiring benchmark.

## Remaining
Full original research register and 100 individually inspected public resumes are still incomplete; independent blind generation and human grading remain unavailable. No candidate-specific factual or resume changes made. All public fixtures synthetic.

# V9 provenance, placement and date benchmark
Frozen fixture commit a7e21f729f1d1a8de5b08cf3f543ba53579d0d29. Executed actual fetched V8 modules and proposed V9 modules in V8 JavaScript isolate; Mzupan's date regexes adapted verbatim in behavior for these English ASCII/month probes. Same-author gold labels visible during implementation; identity-masked scorer only. No independent model or human grading. Chasen-Liao and Varunr89 normative reference requirements inspected, not scored as executable tools.

| Track | Baseline | V9 |
|---|---:|---:|
| evidence | 8/30 | 30/30 |
| placement | 5/12 | 12/12 |
| dates | 10/24 | 24/24 |

Prior regressions rerun: original contract 49, V6 evidence 24/24, V7 placement/source 20/20. V9 adds parentFactIds for derived facts, transitive confidentiality/exclusion/confidence/provenance/ownership, no new derived metrics, cycle and depth checks, strict supplied source kinds and numeric context types, explicit private restricted requirement status, actual section and explicit project heading scope validation, date order and future-date review. Scope restrictions on a private JD diagnostic are not permission to publish a fact. No automatic claims about truth or chronology of jobs. Date CLI requires asOf YYYY-MM, entries [{id,text,kind}] with kind point/range/planned; full/abbreviated English months, year or mixed precision, and standard dash variants. Unknown dates are review cues. Planned expected dates must be explicitly supported, not silently converted to completed. Reference date matcher accepts some invalid chronological ranges but was designed for format, not chronology. No universal ranking inferred.

Run node benchmarks/run_v9.mjs from skill root. Actual per-probe vectors in benchmarks/V9-RESULTS.json. Native Node/Python not run this round. No candidate data used.

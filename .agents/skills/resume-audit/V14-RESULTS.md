# V14 — independently retained approval snapshot (2026-12-10)

Baseline: 1c1344bd061a9652082e16f845941c43fb4623e2. Frozen pure-pin unit suite: 75b5b13cdf52c97f1fb5316bf217defb75f9b698, before the pin implementation. No candidate data used.

## Actual reproduced weakness
Executed exact V13 source_gate.mjs (blob 94a5b4f005a56010aa6c56af83587082c357cabb), current contract and existing V9 placement fixture in a JavaScript isolate. Original content PASS; changed source alone FAIL (wording-drift); changed ledger wording alone FAIL (wording-drift); coordinated text edit in source and ledger PASS; substituted underlying fact source reference PASS; changed bold formatting PASS. This was the structural gate, not an executed end-to-end V13 LibreOffice build. The last three are post-approval mutations that the structural gate alone cannot reject. V14 retains the structural gate and adds exact-byte comparison against independent custody. The pin test vectors intentionally include the case where an attacker changes both files AND generates a fresh matching pin: that passes the hash test, as expected. Never describe this as signature authentication or tamper-proof custody.

## Implemented
- Mandatory separate approval pin JSON for public build and verify and approved_delivery API; absent pin is NOT TESTED in the API, argparse rejects missing CLI flag.
- SHA-256 pins exact source and ledger bytes before the structural gate or renderer. Strict schema rejects malformed JSON, duplicate keys, unknown fields, invalid schema and invalid hash encoding; pin size bounded to 4096 bytes in validator.
- Exact pin file digest stored in delivery manifest and verified; old bundles without it must regenerate. Source, ledger and pin snapshots rechecked before output publication. No visual approval inferred.
- Independently retained pin is a trust input, not generated automatically by the rewriting agent. Hashes cannot establish claim truth, approver identity, protection when the pin is also controlled by an attacker, or exhaustive adversarial filesystem-race safety.
- Existing checklist strengthened in place; no added redundant gate. This is a deliberate breaking change to the public generation CLI and approved_delivery API. Migration in BUILD-RESUME.md.

## Executed tests and source matching
Native Python 3.13.5:
- test_approval_pin.py: 12/12 test methods, including 92 single-byte mutation checks (every byte of the two synthetic inputs), malformed inputs, coordinated edits, missing pins and a positive control demonstrating that self-issued pins are not authentication.
- test_approval_boundary.py: 9/9 test methods using actual approved_delivery.py, native temporary files and mocked gate and renderer. Valid publication, missing/malformed pin, coordinated/ledger tampering, source gate refusal, pin mutation during build, missing legacy manifest pin, substituted pin. For this native run the build_resume dependency was an import stand-in and private() used Path.resolve; actual repository path guard, Node source gate process, real LibreOffice rendering and real PDF verification not executed. Do not count this as a full document integration run.
- Exact native-tested Git blobs matched remote: approval_pin.py d2c47c4a2d19a48ab2df3b469e66d24ca517b440; test_approval_pin.py c66c5da958523592219ddf76b1496ad6e875960f; approved_delivery.py 0e505e69129a3f4b4f328f7e4449c6621a00dd7d; test_approval_boundary.py 1d340e4252001d42cf68ea49e8fef14be3f79e9b.
- Updated existing test_approved_delivery.py to require the pin, preserve denial by the actual structural gate (valid pin with denied claim), and check coherent edits and substituted pin. The full updated integration suite was NOT RUN: native git ls-remote failed with DNS resolution error. The public argparse change was source-inspected, not natively invoked in this round.

Selected existing JavaScript suites rerun against fetched latest module bodies in isolate with assertion adapter: 49 contract, 22 writing, 21 V12 challenge, 160 graph permutations, 20 V13 challenge, 26 blind logistics = 298 passing cases/property checks. No native Node CLI claim for this rerun. Full repository regression not executed. Independent whole-resume model trials still 0/96. No independent grading, genuine unseen holdout, commercial ATS execution or new resume-quality preference result.

## Research
- W3C https://www.w3.org/TR/security-guidelines-cryptography/ section 3: integrity from hashing is distinct from authenticity via keyed MAC or digital signature; informs separate custody and explicit limitations.
- NIST https://csrc.nist.gov/glossary/term/digital_signature: actual digital signatures support origin authentication and integrity; no signature mechanism introduced in V14.
- https://www.businessinsider.com/google-software-engineer-resume-cold-reach-out-template-networking-2025-2 (Feb 2025): read article excerpts from candidate describing a Google hiring outcome, concise relevant projects, measurable impact and interview-defensible skills; networking and interviews also contributed. Not a complete resume image inspection or causally isolated resume experiment.
- https://www.businessinsider.com/software-engineer-shares-resume-got-him-hired-magnificent-7-tech-job-2025-5 (May 2025): read article excerpts from an experienced engineer with prior hiring responsibility; reported final rounds at several large tech companies and an accepted offer. Describes changing scope across career stages, concrete outcomes and working projects. No full resume images inspected; outcome is interviewee-reported, not independently verified. One-page preference is not universal.
- DaveVoyles source documentation https://github.com/DaveVoyles/resume-builder/blob/main/docs/accuracy-and-claims.md indexed excerpt corroborates separate numeric and nonnumeric audit limitations. Not a newly inspected independent competitor or competitor execution.

Two candidate interview articles inspected in text, zero new complete resumes, zero independently commissioned human recruiter reviews. No candidate details, images, or quotes copied into test fixtures. Semantic raw-source grounding and genuine independent resume evaluation remain open.

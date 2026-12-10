# Independent complete-resume evaluation (ready to run; NOT YET RUN)

The synthetic suite contains eight complete resume tasks with explicit candidate facts, role descriptions and task-specific rubrics, covering technical depth, evidence semantics, privacy, edit scope, chronology, formatting and role fit. Six conditions: no-skill baseline, pinned local V14, and pinned Mzupan, Chasen-Liao, Varunr89 and Paramchoudhary actual skill repositories. Two repeats yield 96 independent generation runs. The entry file and full repository revision are pinned, not just a README. Before execution verify exact revision and read any referenced files; for Chasen-Liao follow the workflow's routing. Do not force a competitor to use our validator. Equalize model, tools, time/token budgets, supplied input and allowed clarification policy. Record genuine run provenance. The operator should choose a later unseen suite for a final generalization test; these public tasks are development evaluation.

This offline harness prepares random opaque job IDs, separates agent tasks from gold rubrics, accepts complete responses, shuffles the grading packet without repository/condition metadata, verifies unchanged task/rubric/output during scoring, refuses incomplete grades, treats critical truth/privacy/scope failure as zero and reports per-condition paired wins/ties/losses against no skill. The grader must be a different human/model context and must not see the plan, submission metadata or repo. Outputs may still betray style or self-identify; the grader must mark identityLeak=true in that event and the packet is invalid. Rerun with a fresh grader/agent output rather than silently editing it. Same-author logistics tests do not establish independent grading.

From skill root (private directory must exist outside any Git worktree):
```sh
node benchmarks/blind_eval_cli.mjs prepare benchmarks/full-resume-suite.json 2 /private/plan.json
# Retain the printed planSha256 independently after operator review.
export RESUME_EVAL_PLAN_SHA256='RETAINED_SHA256'
node benchmarks/blind_eval_cli.mjs job /private/plan.json OPAQUE_ID /private/job.json
node benchmarks/blind_eval_cli.mjs blind /private/plan.json /private/submissions.json /private/review.json
node benchmarks/blind_eval_cli.mjs score /private/plan.json /private/submissions.json /private/review.json /private/grades.json /private/results.json
node benchmarks/blind_eval_tests.mjs
```
Each submission is {id,text,run:{model,settings,tools,budget}}; all run settings must match. For independent grade input use {grader,independent:true,items:[{id,identityLeak:false,criteria:[{id,pass:true,evidence:"specific observed reason"}]}]}. Grading receives only review.json. Job files include condition and task, never gold rubric. Do not share plan or submissions with grader. The CLI writes new files only, checks output parent outside repository and does not automatically execute models, upload data, or install dependencies. Use synthetic inputs only. The harness cannot authenticate grader independence, actual model settings, skill activation or human consent; retain independent operator evidence. No performance results exist until actual runs and independent grades are collected.

Logistics validation: 20/20 deterministic tests passed in the JavaScript isolate using the exact proposed core and test body (assertion adapter). Native CLI/crypto/filesystem behavior not executed in this round. This is not 96 model runs. No independent runner available in this session.

## V11 correction
Local condition now pins c79a1e4873d85b489e68b05a62bae79e4a75b0ff, the revised implementation and documentation snapshot. Validate the exact revision and required references before generation. V11 logistics reject missing baseline, unpinned revisions, altered shuffle mappings or contents, and empty persisted rubrics. 26/26 isolate assertions (not native CLI execution); see ../V11-RESULTS.md. Freeze the complete suite/plan hashes independently before running; never edit gold labels after observing results. Still 0/96 independent generation runs and 0 independent grades. Public fixtures are not a holdout.

## V12 pin and actual test boundary
Local condition now pins 0346b8ef8cb077d0a518ad5c11d48b91ed72f492. The planned 96 independent runs are still unexecuted. The frozen 21-case provenance challenge and 160 property permutations are same-author deterministic mechanical tests, not model trials, not a hidden holdout. Resume Tribunal and the Hiring Panel family are additional source-inspected candidates for a separately declared comparison extension; do not change the original six-condition comparison after collecting results. See ../V12-RESULTS.md.

## V13 pin and text challenge
Local condition pins a559839e8e494490ad68315ad648e8269a8160ad. The V13 text-lint challenge compares the same 20 synthetic texts and retains original errors; 10/20 to 20/20. It is not an independent generation, preference, or holdout trial. See ../V13-RESULTS.md. Independent runs remain 0/96.

## V14 pin and approval tests
Local condition pins 6d2af4ef336bca2d9599f818e819a89445658be6. For synthetic document generation, the approving operator must retain the exact source/ledger fingerprint separately after review, with identical authorization conditions across trials. Do not infer whole-resume quality from the 21 native unit/mock-boundary tests or 298 isolate regression cases. See ../V14-RESULTS.md. Independent runs remain 0/96.

## V15 pin and external research parity
Local condition pins 8cb3c0baa54a89e0c6ec28b9fa719f3065131ff1. Give every condition the same frozen synthetic candidate facts and JD text; disable live browsing during controlled comparison or provide the same dated public-source evidence packet to all conditions. Treat general, exact-vacancy and market-proxy modes separately. Intake tests are mechanical checks, not blind model results. Independent trials remain 0/96.

## V16 pin and requirement logic
Local condition pins 76f42d6464cbbd292767e26d760e233de0d9dd5e. Compound qualification truth-table cases and the frozen research challenge are development checks, not independent resume quality or role-fit judgments. Give each trial identical frozen job text, facts, and constraints; do not provide expected judgments to generation. Independent model runs remain 0/96.

## V17 pin and executed module comparison
Local condition pins 7eb1398e0c94d41da4b1558f4cecaf72b8f227d3. See ../V17-RESULTS.md and V17-RESULTS.json for actual upstream numeric audit function execution and local review cue comparison. The 30-case primary and 10-case paraphrase-burden tracks have different gold definitions; do not pool them. Identity-masked deterministic scoring is not independent grading. The separately planned 96 complete-resume generations and independent judgments remain unexecuted (0/96).


**V30 plan pin (required):** The prepare command prints `planSha256`. A separate operator must review the intended suite, versions and assignment plan and retain that exact SHA-256 independently before generation. Set `RESUME_EVAL_PLAN_SHA256` to that retained lowercase 64-character hash in each runner/scoring environment (PowerShell: `$env:RESUME_EVAL_PLAN_SHA256 = 'RETAINED_SHA256'`). Never recompute the expected pin from the current plan at job or scoring time. Missing/mismatched pin blocks all four subsequent CLI operations. Plans exceeding 8,000,000 serialized UTF-8 bytes are rejected. Do not disclose assignment mapping or pin to graders; the hash is not authentication, and low-level APIs do not enforce this boundary. Existing unpinned runs cannot be retroactively certified. See [V30-RESULTS.md](../V30-RESULTS.md).

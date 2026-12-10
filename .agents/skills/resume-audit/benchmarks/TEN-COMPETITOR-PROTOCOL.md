# Ten-competitor blind evaluation extension — 2026-12-10

Status: logistics validated; ZERO actual generation runs or independent grades. This is not a ranking. Ten external repositories (four previously pinned, six additional), local V18 and no-skill control, 12 conditions. Every entry was retrieved at its immutable commit and its blob recorded in ten-entry-pins.json. Full referenced workflow/dependencies must be checked before execution. Selection is purposive, not a statistically representative sample of all skills. Preserve original six-condition suite and its 96-run accounting.

## Stage A: controlled development comparison
8 existing public synthetic complete-resume tasks × 12 conditions × 2 repeats = 192 generation runs. These familiar tasks are not a hidden holdout. Use same base model/version, settings, tool access, maximum aggregate token/time budget (including second model), task input and clarification policy. Read complete pinned workflows, not only entry file. Give every condition equal source evidence and no private candidate data; disable live browsing or supply identical dated sources. Provide each condition the same access to second-model review, count its costs, record actual usage. If required runtime/dependencies or model provider unavailable, record unsupported/incomplete, not a fabricated zero or forced substitution. A separate native-workflow track may allow differing provider/tool budgets, report separately. Never force competitors to use our own validator or truncate their instructions to favor ours.

## Stage B: independent holdout
Before any outputs, a separate operator with no involvement in local development selects and freezes at least 12 new synthetic or consented/deidentified complete cases (including no JD, multi-JD, India and international, junior/senior, role changes, adverse cases and edit preservation). Obtain independent recruiter and technical rubric review; include natural voice, relevance, evidence fidelity, readability, editing scope and actual extraction checks, not local rule counts. Lock source hashes, case-selection rules and rubric before generation; do not expose gold rubric, task identities beyond input or comparator rankings to generation. Use same 12 conditions and two repeats (at least 288 runs). Never commit private holdout cases or answers before evaluation. Do not use the public fixture to estimate holdout performance.

## Grading and analysis
Independent human/recruiter and separate-model judges should receive shuffled opaque outputs, task and rubric but no condition names, repo metadata or assignment mapping. Record judge disagreement and adjudicate before unblinding; use one adjudicated grade packet for existing harness, retain individual grades separately. Check for accidental identity disclosure and invalidate compromised packets. Human writing preference should be assessed separately from parse quality and truth/privacy/scope failures. Use exact rendered artifacts for layout and parsing; commercial ATS requires authorized actual test and does not establish hiring probability. The current CLI scores binary rubric items with critical failure override, reports paired wins/ties/losses and case-average deltas. No confidence intervals or statistical superiority inference implemented; for inferential analysis use case-clustered resampling and multiplicity adjustment across ten comparisons, predeclare margins and primary endpoints. Do not treat two repeats of one case as two independent cases.

## Reproduce
From skill root, create a private directory outside any Git worktree. Prepare each job in a new isolated model context with its pinned skill; separately record run provenance. This harness does NOT invoke models or authenticate independence. Do not submit fabricated model responses or grade mock data as actual results.

```sh
node benchmarks/compare_ten_tests.mjs
node benchmarks/blind_eval_cli.mjs prepare benchmarks/full-resume-ten-suite.json 2 /private/plan.json
# Retain the printed planSha256 independently after operator review.
export RESUME_EVAL_PLAN_SHA256='RETAINED_SHA256'
node benchmarks/blind_eval_cli.mjs job /private/plan.json OPAQUE_ID /private/job.json
node benchmarks/blind_eval_cli.mjs blind /private/plan.json /private/submissions.json /private/review.json
node benchmarks/compare_ten_cli.mjs /private/plan.json /private/submissions.json /private/review.json /private/adjudicated-grades.json /private/paired-results.json
```

13 deterministic logistics checks passed using JavaScript isolate assertion adapter and mock outputs/grades only. Native CLI not executed. Actual stage A runs 0/192; stage B 0/288 minimum; independent grades 0. The existing 96-run baseline plan also remains unexecuted. No winner can be reported. No production site change, no new resume data committed.


**V30 plan pin (required):** The prepare command prints `planSha256`. A separate operator must review the intended suite, versions and assignment plan and retain that exact SHA-256 independently before generation. Set `RESUME_EVAL_PLAN_SHA256` to that retained lowercase 64-character hash in each runner/scoring environment (PowerShell: `$env:RESUME_EVAL_PLAN_SHA256 = 'RETAINED_SHA256'`). Never recompute the expected pin from the current plan at job or scoring time. Missing/mismatched pin blocks all four subsequent CLI operations. Plans exceeding 8,000,000 serialized UTF-8 bytes are rejected. Do not disclose assignment mapping or pin to graders; the hash is not authentication, and low-level APIs do not enforce this boundary. Existing unpinned runs cannot be retroactively certified. See [V30-RESULTS.md](../V30-RESULTS.md).

## V39 current-version comparison

Use `benchmarks/full-resume-ten-v38-suite.json` for the current V38-pinned local condition, with `benchmarks/ten-entry-v38-pins.json`; preserve the historical suite. Same 192-run design, same ten external pins, no new generation. The comparator detects the exact local repository/entry and versioned condition. See [V39 results](../V39-RESULTS.md). All independent targets still unexecuted.

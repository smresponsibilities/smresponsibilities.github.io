# Independent complete-resume evaluation (ready to run; NOT YET RUN)

The synthetic suite contains eight complete resume tasks with explicit candidate facts, role descriptions and task-specific rubrics, covering technical depth, evidence semantics, privacy, edit scope, chronology, formatting and role fit. Six conditions: no-skill baseline, pinned local V9, and pinned Mzupan, Chasen-Liao, Varunr89 and Paramchoudhary actual skill repositories. Two repeats yield 96 independent generation runs. The entry file and full repository revision are pinned, not just a README. Before execution verify exact revision and read any referenced files; for Chasen-Liao follow the workflow's routing. Do not force a competitor to use our validator. Equalize model, tools, time/token budgets, supplied input and allowed clarification policy. Record genuine run provenance. The operator should choose a later unseen suite for a final generalization test; these public tasks are development evaluation.

This offline harness prepares random opaque job IDs, separates agent tasks from gold rubrics, accepts complete responses, shuffles the grading packet without repository/condition metadata, verifies unchanged task/rubric/output during scoring, refuses incomplete grades, treats critical truth/privacy/scope failure as zero and reports per-condition paired wins/ties/losses against no skill. The grader must be a different human/model context and must not see the plan, submission metadata or repo. Outputs may still betray style or self-identify; the grader must mark identityLeak=true in that event and the packet is invalid. Rerun with a fresh grader/agent output rather than silently editing it. Same-author logistics tests do not establish independent grading.

From skill root (private directory must exist outside any Git worktree):
```sh
node benchmarks/blind_eval_cli.mjs prepare benchmarks/full-resume-suite.json 2 /private/plan.json
node benchmarks/blind_eval_cli.mjs job /private/plan.json OPAQUE_ID /private/job.json
node benchmarks/blind_eval_cli.mjs blind /private/plan.json /private/submissions.json /private/review.json
node benchmarks/blind_eval_cli.mjs score /private/plan.json /private/submissions.json /private/review.json /private/grades.json /private/results.json
node benchmarks/blind_eval_tests.mjs
```
Each submission is {id,text,run:{model,settings,tools,budget}}; all run settings must match. For independent grade input use {grader,independent:true,items:[{id,identityLeak:false,criteria:[{id,pass:true,evidence:"specific observed reason"}]}]}. Grading receives only review.json. Job files include condition and task, never gold rubric. Do not share plan or submissions with grader. The CLI writes new files only, checks output parent outside repository and does not automatically execute models, upload data, or install dependencies. Use synthetic inputs only. The harness cannot authenticate grader independence, actual model settings, skill activation or human consent; retain independent operator evidence. No performance results exist until actual runs and independent grades are collected.

Logistics validation: 20/20 deterministic tests passed in the JavaScript isolate using the exact proposed core and test body (assertion adapter). Native CLI/crypto/filesystem behavior not executed in this round. This is not 96 model runs. No independent runner available in this session.

# Metric preservation and quantitative depth

## Default
Strong resumes communicate scale and outcome. Numbers give context even without a baseline: team scope, requests processed, dataset size, memory measured, supported platforms, tests and assertions, time windows and documented event counts. Do not confuse scope with impact or impose arbitrary quotas.

Primary guidance inspected 2026-12-10:
- MIT: https://capd.mit.edu/resources/resumes-writing-about-your-skills/ — quantitative scale and outcomes.
- MIT: https://capd.mit.edu/resources/career-toolkit-crafting-an-effective-resume/ — quantified accomplishments.
- Harvard: https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/ — fact-based quantification and qualification.
- Amazon recruiters: https://www.aboutamazon.com/news/workplace/amazon-job-application-resume-writing-tips and https://www.aboutamazon.com/news/workplace/successful-amazon-job-candidates — measurable data and scope/complexity; not every bullet needs a number.

## Reconciliation
Build a private complete inventory of relevant numerical facts from original and actual sources, not just from rewritten bullets. Record stable ID, original value, units, time window, denominator, method, actor, permission and known limitations. Categorize verified, observed-qualified, unverified, restricted. Retain verified values by default; qualify observed values without upgrading their meaning. Record a reason for each disposition; verified or qualified observations omitted for a scope/space decision require explicit reviewed approval. Do not let an unresolved qualifier disappear during editing. Preserve omitted observations in private master. Never disclose restricted values. Unverified invented numbers are not admissible. Material unresolved observations can remain in a visibly marked review draft, not a clean release; if the user asks for final submission, resolve or explicitly agree on omission first.

Examples:
- 300 recorded archive download events (traffic anomalies unresolved), not 300 unique users or verified growth.
- Local idle RSS observation: 18 MB (measurement context incomplete), not production memory at all loads.
- Test suite: 80 assertions across 12 cases, not 80 passing tests or personal authorship.
- Implemented schema validation in a team migration covering five pipelines, not independently migrated five pipelines.
- No baseline: retain the observed absolute latency and workload if supported; never invent a speedup.
- If an estimate is legitimate, retain the qualifier, basis and approval; do not round it into a false measured result.

## Optional advisory checker
Import `reconcileMetrics(records, decisions, draft)` from metric_retention.mjs. records: array of {id,state} with state verified/observed-qualified/unverified/restricted. decisions: array of {id,action,reason,phrase?,approval?}, action retain/qualify/withhold. For retain/qualify supply exact reviewed phrase with its relevant units and qualification in actual draft; for supported omissions supply independently reviewed approval reference. No raw metric or text is returned by checker, only opaque IDs/actions/issues. The inventory and decisions are operator-supplied, not inferred. Exact substring match is not semantic or placement verification, can miss unlisted source facts and extra claims, and cannot authenticate approval. Both reconciliation statuses require contextual review; independent source contract, pin, privacy and artifact checks remain mandatory. Reproduce `node metric_retention_tests.mjs`. No automatic external transmission.

See V44-RESULTS.md for the original removal failure and revised draft.

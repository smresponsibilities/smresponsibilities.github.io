# V27 — real metric-safety native CLI and skill-local regression runner

Base 5e23d1a675576ed69c654a29d4a1d7d2f2178c57. Native Linux Node v22.16.0 / Python 3.13.5 / git 2.47.3. GitHub connector exact source transfer to /tmp/resume-v26; verified every original Git blob using git hash-object before execution. Full metric graph (no doubles):
- metric_safety_cli.mjs 097ae6012bcf0656e0a2b4e6723292a5a8576e6d
- private_packet.mjs a49d727d92f6f4c2d90f57759d457be20f0fef01
- metric_safety.mjs 59df293b37938c72c42134f3d72b1102fa55652e
- metric_relations.mjs 404e3dc15880f6be3368e1452e43be2047535a37
- metric_quantity.mjs 9e1c2a71467832bc27b89273a27a2a76702c1fc5
- metric_semantic.mjs ff1ef4143c13ccf684e87d65408c5593a947d1eb
- metric_text.mjs 5db1aac83e17ff66b7c50e6e4c055b3371051d37

21/21 actual CLI scenarios, no skipped scenarios: 14 valid packets, each exact deep parity with direct core output and explicit expected state/priority/relation, 7 invalid packets with exit 2 and empty rows. Checks included valid Hindi, invisible bidi, conflicting evidence, noncandidate source, confidential and wrong scope, quantity equivalence, explicit bounds and contradiction, malformed UTF-8, duplicate and resource limits. Output checked for absence of synthetic path sentinel and stderr. All detector source unchanged. Test blob 1a361d9a2fa58285279b2fc456482855f1c6f5c6; raw predictions benchmarks/V27-NATIVE-METRIC.json. These are integration/regression cases, not an independent semantic benchmark; no new classifier accuracy result.

Added scripts/run_native_suite.py (tested blob 9eb950e863d05e33107a355245c889d657d87d1a), with explicit 28-script floor plus additional matching test discovery. Runs Node and individual Python scripts in skill root, no production CI modifications, per-process timeout, exit statuses and missing paths explicit, optional expected-head and clean skill-directory check, subset mode explicitly partial. Captures temporary stdout/stderr and publishes only byte counts/status, not raw logs. Tested on actual local transferred subset: 3/3 process exit zero (V26 CLI 32/32, V23 unit 34/34, V27 CLI 21/21). Missing metric_safety_tests.mjs produced INCOMPLETE, expected-head guard on non-checkout produced NOT TESTED; not a claim that missing scripts themselves failed. Full 28-script suite has not run in a native checkout. Runner reports exit-zero process completion, not underlying assertions or internal skips; inspect individual synthetic test output locally for exact counts. It is not an execution sandbox, and timeout only guarantees direct-child termination by subprocess. No new artifact-generation, Windows/macOS, external competitor execution or model results. Both actual V25 private-packet CLI dependency graphs now executed; remaining native source-gate, artifact and full historical suite gates stay open.

Run from clean connected skill checkout:
```sh
python scripts/run_native_suite.py --expected-head "$(git rev-parse HEAD)"
```
Use a separately retained expected SHA for certification rather than merely the checkout's own value. Re-run individual failed scripts to see full synthetic diagnostics. No model generation or grade counts changed.

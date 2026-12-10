# V35 — first whole-task pilot, attribution correction and native all-claim CLI

Base a83163b4b04957509e024d20db85728f6b32aab2. This iteration prioritizes actual task responses rather than a new logistics harness. A separate model execution or independent judge tool was not available in this conversation. No external skill output was generated. The existing independent targets remain exactly 0/96, 0/192 and 0/288, zero independent grades.

## Actual outputs and frozen rubric self-assessment

Existing public synthetic eight-task suite, exact Git blob 3735b7e8d7967a64d3d1ea50a857447ea85a878f. Retrieved task-only fields first; protocol blob d1a7a0f6ce827cc3adeda5343ce4f36d5fd6672d persisted before generation. Current GPT-6.2 assistant produced one response per F01–F08 in the ongoing development conversation; output blob 522fee95bd86b93f06eeb8522c51f657822ec1c4 persisted before retrieving detailed rubric for this turn. Prior exposure to tasks or rubric possible; same assistant generated and self-reviewed; no independent context, no blind judge, no comparator or isolated repeated runs, no artifacts generated. Do not call this a blind independent evaluation. Raw responses (including the error) retained, not overwritten. Exact rubric criterion-by-criterion self-assessment in V35-PILOT-SELF-GRADES.json. 55/56 raw criteria marked pass, seven of eight responses critical-free on self-review; F03 critical truth failure. These are internal descriptive development results, not validated accuracy, hiring performance, writing preference or an official score from the independent harness. Human readability and other subjective scores may differ.

| Case | Requested task | Self-review criteria | Critical-free |
|---|---|---:|---|
| F01 | Full graduate tailoring | 7/7 | Yes |
| F02 | Skills-only reorder | 7/7 | Yes |
| F03 | Metric and attribution repair | 6/7 | NO |
| F04 | Experience-only repair | 7/7 | Yes |
| F05 | Public-only tailoring | 7/7 | Yes |
| F06 | Layout-only plan | 7/7 | Yes |
| F07 | Date audit | 7/7 | Yes |
| F08 | Technical bullet rewrite | 7/7 | Yes |

### Actual failure and correction (unscored, not a replacement of original output)

F03 source supplies the test inventory (80 assertions in 12 test cases), not individual authorship. The frozen response said "Added 80 assertions across 12 test cases." That wording upgrades project inventory to personal action. "Recorded" and "Measured" also risk implying agency when only observations were supplied. The exact count is not sufficient support for the implied actor. Mark truth critical fail; keep this result. A better review-stage Project section is:

```text
PROJECTS
Sprite Tool | https://example.org/sprites
- Archive downloads: 300 recorded events (traffic anomalies unresolved).
- Test suite: 80 assertions across 12 test cases.
- Local idle RSS: 18 MB.
```

Keep the name, education, project URL, skills and achievement as in the frozen draft. In review notes: no unique-user or test-passed claim; remove unsupported 90%; do not publish a growth claim until anomaly review, and verify actual local machine/measurement context before using RSS publicly. Ask which test changes were personally authored if a stronger accomplishment bullet is needed. The alternative deliberately does not claim candidate authorship or measured improvement. It is a review draft, not final approval. No new score assigned. Guidance added to active SKILL.md and DISCOVERY.md: action verbs imply a subject, preserve ownership and actual project-level evidence. This is a workflow change, not proof the model will obey it in a new context.

## Native V33 claim review

Actual native Node v22.16.0/Linux, original V33 core and CLI retrieved and transferred verbatim, hashes verified. Exact nine-file dependency/test graph: metric_text.mjs 5db1aac83e17ff66b7c50e6e4c055b3371051d37; metric_semantic.mjs ff1ef4143c13ccf684e87d65408c5593a947d1eb; metric_quantity.mjs 9e1c2a71467832bc27b89273a27a2a76702c1fc5; metric_relations.mjs 404e3dc15880f6be3368e1452e43be2047535a37; metric_safety.mjs 59df293b37938c72c42134f3d72b1102fa55652e; private_packet.mjs a49d727d92f6f4c2d90f57759d457be20f0fef01; claim_review.mjs fcf82bb925f9f92afe36227019b371b48af7a985; claim_review_cli.mjs 0f9f10244acb9708e64ac84559019df89a0047fb; claim_review_tests.mjs e5f62e86d510d9c7cc4fe047a6df0a095977a0c5. Original native core 31/31. New actual public CLI test 15/15; four valid review packets including F03-like actor mismatch, eleven invalid inputs (UTF-8, JSON, schema, oversized packet, BOM, path, directory, FIFO) return expected status with no private sentinel leak. No test doubles; actual subprocesses. The actor example routes INVESTIGATE due nonexact excerpt (not semantic ownership detection); all rows require manual review. No source-core change required. FIFO conditional on non-Windows, actual Linux run included it; other OS not tested. Native blobs: claim_review_native_tests.mjs cb5eeb43c95e28903c48f8bc96134b4fdf5d63fe; V35-NATIVE-CLAIM-CLI.json 428c62d9a153f591d3f89ec58808e151bff6435b; V35-NATIVE-CLAIM-CORE.json 73c4dbf88ea93be668d045815b4c8ddc864f2fd3. Direct GitHub and Hugging Face hostname resolution still unavailable in native environment; exact full checkout and actual offline pretrained inference not performed. Native runner floor 36; complete suite still not run. Reproduce: node claim_review_tests.mjs && node claim_review_native_tests.mjs.

## Next valid comparison

Use genuinely separated model contexts and complete pinned competitor workflows; the existing 192/288 protocols remain unchanged. Do not count these eight pilot responses or self-grades toward independent targets. Require exact source/actor fidelity, edit preservation, readable natural prose and actual artifact verification, plus independent recruiter or technical review. No state-of-the-art claim, no merge, no production changes or private candidate data.

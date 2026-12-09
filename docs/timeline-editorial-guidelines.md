# LinkedIn-first timeline editorial rules

Status: approval required. The original journal and current production chapter text are unchanged.

## Evidence before prose
- Treat the author's dated LinkedIn post as a record of what was said, not independent verification of every claim.
- Keep publication date, coding-day label and actual event date separate. Never derive completion from a repository creation date.
- Use original journal records by day, date, content hash and exact supporting excerpt. Use GitHub release/PR/commit links for the corresponding event type; external evidence must be inspected manually.
- Record explicit conflicts and duplicate day labels; never overwrite original records or silently renumber them.
- Keep private export data in an offline review. Do not commit connections, messages, restricted post bodies, credentials, raw archives or unrelated personal information. Publicly mirrored journal entries may be referenced; public search snippets are not complete source retrieval.

## Editing
Prefer specific actions, named problems, failed attempts, technical decisions, and dated milestones. First-person voice is appropriate where the source supports it. Avoid converting a single exercise into mastery, a contest attempt into success, an announcement into a release, or internal testing into general availability. Count claims are as reported on a particular date. Do not invent causes, motivations or emotions. No generic promotional language or artificial era progression.

## Review gate
Use scripts/editorial_evidence.py for a read-only stratified audit of the existing journal (first, middle, last records per century). An optional --draft JSON list can validate draft IDs, event types, dates, claim-level references, journal hashes and excerpts. It deliberately cannot publish and cannot establish semantic entailment or external source validity. Review every proposed sentence against its cited evidence; check attribution, event timing, technical accuracy, usefulness and privacy. A human owner must approve the final draft before wiring it into the production component. Do not alter original authored logs.

## References
- https://developers.google.com/tech-writing/one/clear-sentences
- https://developers.google.com/style/tone
- https://reutersagency.com/about/standards-values/
- https://www.w3.org/TR/prov-o/
- https://www.linkedin.com/help/linkedin/answer/a1339364/downloading-your-account-data?lang=en

The approval preview is intentionally offline because the provided export is not a blanket authorization for public publication. The tests cover the validator and journal sampling; they do not certify editorial quality or independent reviewer sign-off.

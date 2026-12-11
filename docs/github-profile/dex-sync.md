# Sync approved portfolio entries to the native GitHub Dex

This workflow watches changes to the approved roster, identity, statistics, and project catalog on main. It sends the exact approved roster and source hashes to the profile repository's `feat/dex-optimized-review` branch. The profile repository validates the source snapshot against approved main and rebuilds both candidate variants. Pull request checks only validate; they never send unapproved content.

## One-time setup

Create a fine-grained personal access token restricted to `smresponsibilities/smresponsibilities`, with repository Contents read/write. In this portfolio repository, add an Actions repository secret named `DEX_SYNC_TOKEN`. No workflow, admin or broad account scope is necessary. Do not paste the token in issues or commits.

Merge this PR after validation. The main push triggers the first notification. Use Actions → Sync approved portfolio entries to GitHub Dex → Run workflow on main to retry failed delivery. Identical source content is deduplicated except on explicit manual retries. The receiver checks approved source and refuses tampered notifications. Delivery success means the receiver was triggered, not that the 5,000-state build passed; inspect the profile repository's Expanded Dex source sync and review workflow.

The destination is intentionally locked to PR #4's branch until the owner approves promotion. Coordinate receiver and sender migration before deleting that branch.

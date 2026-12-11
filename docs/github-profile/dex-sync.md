# Sync approved portfolio entries to the original native GitHub Dex

Portfolio main changes to approved roster, identity, statistics and project catalog trigger validation and delivery of the exact roster and source hashes. The receiver on profile main verifies those inputs against approved history, then renders only the original layout and publishes only after graph and crop checks pass. No optimized layout is used.

Merge profile [PR #7](https://github.com/smresponsibilities/smresponsibilities/pull/7) before this migration. The sender refuses to deliver unless the production receiver workflow exists. Keep the existing `DEX_SYNC_TOKEN` secret (Contents read/write on smresponsibilities/smresponsibilities); no new permission or token is needed. A manual workflow dispatch retries delivery; daily receiver reconciliation covers missed notifications. The previous PR #4 review branch is no longer a destination once this migration merges.

Delivery success is not generation success: verify [profile receiver CI](https://github.com/smresponsibilities/smresponsibilities/actions/workflows/dex-portfolio-sync.yml) separately.

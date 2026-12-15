# Phase 44 — Glass surface and overflow

Baseline: 2d137d51bf0daa2d26eeadcefef618b7c9c2f353 (merged PR #162).

## Renderer
- Actual glass fill mask uses 25 sampled points on the wet cross-section, with wall menisci, a jet-centered depression, bounded traveling/reflected damped wave packets and transient slosh on start/stop. The bottle retains its previous sheared-volume renderer.
- The jet terminates at the same deformed mask and its impact light is clipped to that mask. Watercolor retains the cached wash; current luminous emission, classic/flow fallback, palettes and vessel art remain unchanged. Glass top uses colored transmission bands rather than detached white rings.
- The outer film starts only on positive authoritative excess (missed) while caught is at capacity. It grows from the downstream rim, follows the profile and decays/detaches with a residual bead after excess stops. Reduced-motion mode omits wave packets and moving beads.
- Private visual state is reset on hidden/revealed turns, disconnect, identity change, and backward time/counts. It is never serialized. No rule, score, network protocol, server, checkpoint or artwork changes.

## Approximations and limitations
This is a bounded 2D presentation model, not Navier–Stokes, a 3D refractive surface or an exact conserved 3D spill volume. Mean correction reduces visible area error before vessel clipping; no claim of exact deformed area at brim/floor. Film thickness responds to excess-rate samples rather than simulating every mL. The wall is derived from the existing interior profile, not a measured external 3D contour. Existing local pose/authoritative transfer timing mismatch is outside scope. Physical-device frame time and battery behavior remain unverified.

## Validation and evidence
- Added three native harness tests for all six glass profiles at five fill fractions, jet depression, overflow gating, decay, privacy and reduced motion. Isolated execution of those exact test bodies using a JS harness passed 169 assertions; full native CI not yet observed when this note was written.
- Existing Playwright capture script now serves the exact pinned baseline and candidate HTML with identical assets and deterministic simulation steps. Each engine and both desktop/mobile viewports capture eight named phases per material and version. Chromium mobile additionally records actual canvas PNG sequences at 30 Hz around spill transition and decay. Manifests record quantities, wave/spill diagnostics, and baseline parity; rapid pause/resume and no score mutation are checked.
- CI fetches the exact baseline commit. Browser screenshots, cross-engine outcomes and online regression results must be reviewed from the resulting workflow artifacts before visual approval. No screenshots are claimed before an artifact exists.
- Public preview deployment remains limited to the existing allowlisted branches; this focused PR is not a production deploy.

Evidence artifact names: pour-duel-chromium-screenshots, pour-duel-firefox-screenshots, pour-duel-webkit-screenshots. Look under each engine/watercolor-detail/{desktop,mobile}-surface-overflow.

## Follow-up: spill clear of the glass

The falling sheet now rolls beyond the silhouette and follows an outward gravity path rather than hugging the wall or stem. A painted tabletop puddle starts accumulating after the sheet reaches the table (approximately 380 ms), grows from the authoritative excess amount, and persists after the sheet drains. The same visible excess is represented on reveal, with a smaller pool to fit the result camera. Hidden turns reset the private pool. This is a 2D approximation, not a mass-conserving fluid simulation; no score or protocol changes. Four focused tests passed in the isolated game-script harness (791 assertions, including both sides of all six vessel profiles). Latest browser capture manifests assert no puddle at overflow onset, accumulation during active overflow and final pool equal to excess after settling. Latest CI evidence remains to be reviewed.

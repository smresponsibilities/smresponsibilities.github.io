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


## Phase 45 — Sprite-calibrated 2.5D hybrid transport

Comparison baseline: 6d231dbe38e8e0c49da48d3e560c15f838de9953. All six glass and all six bottle WebP sprites inspected. The new visual-only calibration table estimates normalized rim and foot ellipse landmarks and exterior contours from the actual artwork; these are visually measured estimates, not automated pixel-exact contours.

- Glass body uses a projected front arc plus translucent elliptical top face. Existing canonical interior geometry and scored transfer are untouched.
- Fixed 36-sample airborne jet and 16-droplet pool, gravity integration, tangent-normal extrusion, continuity taper, lower-lip estimate and moving cutoff. Legacy streamGeometry is retained for older diagnostic consumers, not live jet painting.
- Three wet tracks follow calibrated exterior geometry. The coupe primary track releases below the bowl. Pending excess is deposited after track arrival; the back/front puddle halves share the foot geometry. Exterior colors use the existing emission palette.
- Current luminous filament budget is 14, or 8 at adaptive low quality and 6 for reduced motion. The active render-cost monitor checks a 60-draw window and reduces backing-store cap from 2 to 1.5 if CPU draw p95 exceeds 10 ms. No authoritative time-step or input semantics changes. The existing accessible click toggle is retained rather than triggering a scored pour on pointer-down before a gesture completes.
- Opt-in ?perf=1 exposes window.__pourPerfReport(): render/sim/liquid/luminous/overflow/jet/total CPU timings, frame intervals, Event Timing where supported, and click-to-second-rAF proxy. The capture script benchmarks the exact baseline with the same injected probe versus the candidate, desktop/mobile and Chromium 4x CPU throttle. CPU submission timings and rAF proxy are not GPU timings or actual INP. No measurements are claimed until artifacts are retrieved.
- The old static ribbon tests were replaced by transport tests. Eleven focused test bodies ran in the isolated JS harness, 813 assertions passed. All 36 glass/bottle pairs passed the deterministic transport sweep; maximum 35 active jet samples; first wet-track arrival between ticks 356 and 364 in the tested 380-tick pour. The canonical generated physics engine matched byte-for-byte after renderer edits.

### Remaining acceptance work

Actual current-branch browser screenshots/GIFs and live benchmark data have not yet been inspected. Visual landmarks need pixel-level review on all assets; the full strict ten-layer composition, exact per-batch mass transport, full zero-allocation rendering, batched luminous strokes/gradient caching and strict two-clip budget are not claimed. Existing surface-wave packets remain rather than a new coupled spring chain. Physical iOS/Android latency, actual visual approval, public WSS and production release remain outstanding. The local simulation still starts transfer before the visible mouth reaches its emission pose, intentionally unchanged to preserve canonical game physics.


## Phase 46 — Coupled rim and exterior film

Baseline ba343d6b; renderer commit 9f79721b (blob b3d3300a1f48a273d0f7c7a714f2d84c280e6d45). Replaced fixed rivulets with 32 angular sectors × 24 descending rows, conservative downward flux, lateral exchange, rim wetting memory, impact-biased distribution, merged wet-region painting, connected crest and silhouette, and landing-weighted puddle placement. Film plus puddle matches authoritative excess within 1e-8 mL throughout the 36-pair deterministic sweep. Sub-visible residue below .018 mL is consolidated after arrival and release. Existing jet/scoring/server protocol unchanged; canonical extracted physics byte-identical. Exact local renderer and pushed renderer blob hashes matched; 36/36 native local unit tests pass (test blob 5a666e43a08f0c2fdc549d23d31f826e477536bf). Actual Chromium mobile deterministic frames (both modes), 64 frames per animation, zero page errors, 32 mL settled pool.

Measured matched local deterministic overflow draw submissions, Chromium 4× CPU throttle, mobile viewport DPR1, 40 samples per style/revision: watercolor baseline p50 1.10 ms, p95 2.70 ms; candidate p50 2.40 ms, p95 3.70 ms. Luminous baseline p50 6.75 ms, p95 8.90 ms; candidate p50 7.50 ms, p95 9.80 ms. These are CPU submission timings, not GPU time, live INP, or physical-device measurements. Live local timing was blocked by browser localhost policy and opaque-origin storage restrictions; no live latency claim. Luminous exceeds the prior 8 ms target in this test. CI captures now expose wet cell/sector counts, arrival and mass conservation.

Limitations: this is a finite-volume visual approximation, not CFD; the impact drive biases rim weights rather than solving a radial surface field, disconnected regions within a half-wall can merge in the painter, coupe separation is a geometry approximation, and the table is still one merged landing-biased puddle, not an independent 2D spreading-fluid solver. No independent mass-bearing detached overflow particle pool. New cross-browser CI and physical-device acceptance remain outstanding. 

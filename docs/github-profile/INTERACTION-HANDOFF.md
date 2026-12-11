# GitHub Pokédex: source and handoff

## Source lock

Portfolio base: `161b14cc05537e2afa258dd4e8a02fa9c2e8fa71`. Original exported manifest: `public/generation-device/assets/exported/manifest.json`. All geometry, artwork, hardware IDs, and reference URLs come from that manifest and the existing renderer. No new illustrations or fake controls. Generation IV remake is an opt-in `dexRemake=1` extension; the normal nine-generation selector is unchanged.

## Contract

- `/generation-device/?pokedexgen=red&open=1&dexControl=key-2` opens the original Kanto device with its Moves control demonstrated.
- `dexControl` must match a physical control on the chosen device. `dexAction` accepts only the existing reducer actions (including five section shortcuts).
- Links are one-shot initial state demonstrations, not remote clicks. Page/back/confirm demos begin in a meaningful context; ongoing interaction uses real DOM buttons and the same reducer.
- `open=0` ignores action links. `dexReader=1` exposes the readable view; `dexRemake=1` adds the existing HGSS model.
- `dexEffect` accepts the five allowlisted effect button IDs and is ignored if absent or disabled. Reduced-motion preferences remain authoritative.
- No GitHub README scripts, image maps, SVG internal anchors, remote tracking, or shared visitor state. GitHub expands sections and follows links; full interactive hardware lives on the site.

## Evidence and acceptance

`node --test tests/github-dex-entry.test.mjs` checks the manifest/reducer contract. Run `python3 -m http.server 4173 --directory public` then `node scripts/check-github-dex-controls.mjs` with Chromium installed. The browser check attempts all 47 actual hardware keyboard activations and deep links, ten desktop and mobile views, and lock/unlock. Inspect screenshots under `.scratch/github-dex-proof/`. Pointer release/cancel, each effect, screen-row navigation, mobile touch, light/dark GitHub rendering and production URLs require additional acceptance; do not report them passed without evidence.

## Rollout

Merge this website PR first and verify deployment, then merge the profile PR. Preserve the existing 27-second animated preview and reduced-motion PNG. Roll back by reverting each PR, profile first. No changes to official game source art; hidden hardware mechanics remain authored interpretations documented in `assets/CONTRACT.md`.

## Verified first implementation checkpoint

Commit `bfed45a8e8bb06ed8363a3f9306af36e8df1d7e3`: [browser run 48665943890](https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/48665943890) passed 2 reducer tests, all 47 physical keyboard activations and 47 deep links, and all ten desktop and mobile views. [20 screenshot proofs](https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/48665943890/artifacts/16465536047). Profile asset integrity [run 48665960646](https://github.com/smresponsibilities/smresponsibilities/actions/runs/48665960646) passed. A follow-up browser test expands acceptance to pointer, touch, effect links and pointer cancellation; certify its exact HEAD separately.

## Pointer regression discovery and correction

Expanded browser run [48666291231](https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/48666291231) uncovered a real standalone-page issue: the Kanto bezel key was intercepted by the main screen glass. The standalone document did not have the `device-native` scope, including its border-box sizing and contrast rules; screen padding expanded beyond the declared aperture. Apply the existing scope and a standalone shell theme, with no artwork or geometry changes. Re-run the full browser matrix on the corrected head; do not mark pointer/touch acceptance complete until it passes.

## Portfolio fidelity

Removed the added direct-entry and share-selection UI. Profile links use the existing homepage device at `/#device-heading`; no separate navigation scheme. Existing hardware/action/effect query support and standalone aperture fix remain intact.

## Touch-slider acceptance

Added real Chromium CDP touch drags on all ten original devices, under both motion preferences. Tests cover short drag, touch cancellation, close/reopen, retained selection, power and native toggle. Existing 47 keyboard, pointer, touch and deep-link tests remain. No renderer artwork or interaction code changed by this test addition; GitHub's Markdown controls are still page navigation, not these live touch gestures.

Touch slider run 48759829374 confirmed the original 47 keyboard, pointer, touch and deep-link tests and 8 effects still pass. The new touch sequence reached the wrong section after rapid positional row taps. Separate gestures, use named visible controls and assert each intermediate screen; a failure screenshot is retained. The new touch sequence is not certified until a successful run.

## Descriptive hover hints

All authored hardware actions now use explicit reducer-based explanations, including the five section keys and page key. Readable-view controls also use the same explanations. Native custom callouts show labels and details on pointer hover or keyboard focus. The acceptance suite hovers all 47 physical controls, checks rendered tooltip text and dismisses before testing activation. Original artwork and control geometry remain unchanged.

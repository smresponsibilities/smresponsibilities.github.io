# Post-130 audit register — initial implementation checkpoint

Baseline `fdde591eebbe39d181d45be1f9ba709c3d740a2a` (merge #130). PR #129 merge `6fe49dd65fc099af9e9dce7e7c927c9c560f5035`. Production Deploy run 47400038496 succeeded; previous browser run 47392952972 succeeded at PR #130 head 51a041bcf5c79c92e8a6924fb56ffb702ca61fd2. Direct network checkout and live URL fetch failed in audit environment. Do not confuse past CI or a generated harness with executed candidate evidence.

## Confirmed source-level defects and implementation

| ID | Severity | Reproduction / root cause | Files | Fix | Verification / limitations |
|---|---|---|---|---|---|
| BQ-001 | Medium | Search litchi, rabbit, gypsophila: literal asset-name substring filter has no aliases or normalized terms. | studio.js, gallery-search.js | Normalized token matching and bounded curated aliases. | 13 isolated logic cases executed successfully; same cases added to Node suite; browser verification pending. |
| BQ-002 | Medium | No combined original or living filter. | index.html, studio.js, gallery-search.js | Grouped native category options, original and living umbrella filters, explicit empty state; lychee shared without duplication. | Runtime counts/empty state in new browser harness. |
| BQ-003 | Medium | 3D accessories use green external stalk because category equality only recognizes Accessories. | studio.js | Same brown stroke and width as original mounted accessories. | Source fix; full browser and visual verification pending. |
| BQ-004 | High | MP4 loop sleeps 1000/24 after expensive SVG drawing, reducing attainable fps; earlier PR #129 reported ~10.23 average fps. | export.js | Pace against absolute frame boundaries, cap sleep at end; preserve real-time encoder and adaptive GIF palette. | Actual ffprobe output needed; no fixed 24fps claim. |
| BQ-005 | Medium | Existing catalog browser test checks 87 selected assets, not every static entry. | tests/bouquet-audit-browser.test.mjs | Runtime inventory and individual bounds measurements for 89+89 choices, plus 72 contact sheets spanning backgrounds and sizes. | Pending browser execution and human inspection; attachment checks still incomplete. |
| BQ-006 | Medium | Earlier dimensional sheet captures exclude the requested 2D/background/size matrix. | tests/bouquet-audit-browser.test.mjs, bouquet-browser.yml | New contact-sheet and creature-phase capture harness; exact commit manifest; baseline desktop/mobile screenshots. | Pending execution; no visual defects claimed from source inspection. |

## Evidence consulted (initial ledger, not the requested 50-reference completion)

- [Kew botanical illustration history](https://www.kew.org/read-and-watch/botanical-illustrations-history): accurate species detail matters; retain original artwork rather than replacing wholesale.
- [BHL historical flower and butterfly watercolors](https://www.biodiversitylibrary.org/bibliography/211497): authentic historical composition references; no artwork copied or embedded.
- [Floral Diagrams](https://www.cambridge.org/core/books/floral-diagrams/548CF3BFD3EF41773EB5765497BE5732/listing): assess floral parts and species-specific arrangement.
- [Petal patterning review](https://doi.org/10.1111/nph.70370): species-specific microstructure and morphogenesis; generic repeated petals are not sufficient evidence of fidelity.
- [Kew structural plant colors](https://www.kew.org/read-and-watch/plant-colours-not-pigments): surface structure contributes to observed color; later shading review should distinguish materials.
- [Floral morphospace](https://doi.org/10.1111/nph.12969): petal width, length and fusion are useful geometry review dimensions.
- [Butterfly wing shape review](https://pubmed.ncbi.nlm.nih.gov/30793489/): distinct morphology and behavior; avoid universal flap motion claims.
- [Morpho flight behavior and morphology](https://doi.org/10.1111/j.1365-2656.2010.01710.x): gliding differs from other flight behavior; review species separately.
- [MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame): animation timing must use elapsed time and account for hidden tabs.
- [MDN captureStream](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream): capture rate is not a guaranteed encoded output rate; inspect actual output.
- [MDN requestFrame](https://developer.mozilla.org/en-US/docs/Web/API/CanvasCaptureMediaStreamTrack/requestFrame): candidate for future explicit capture scheduling, not proof of deterministic real-time video.
- [W3C Media Capture from DOM](https://www.w3.org/TR/mediacapture-fromelement/): frames may be held when capture is muted; avoid asserting no duplicated frames without decoder evidence.

Prior research exists in docs/bouquet-living-animation.md and related studies; not counted as newly inspected references.

## Handoff

Branch: audit/bouquet-post-130. First implementation commit: `5cd8c7182dec89bac444c20d7e34d74194150e3a`. The commit containing this register adds the evidence harness and workflow. Use the actual branch HEAD and artifact manifest for subsequent work; this document cannot contain its own commit SHA. Main is untouched; no merge authorized. Public standard Ubuntu runner only; no paid service.

Next: inspect exact draft PR CI jobs and failures; fix genuine harness or product defects without weakening existing tests. Download artifact; visually review every static contact sheet (89+89 choices, shared lychee) and 27 creature sequences; record exact commit per image. Inspect GIF/MP4 and performance JSON; measurements are DOM-update timing, not complete render/GPU time. Expand attachment checks to every asset, dense phase/seed continuity, true independent sway and creature identity, share validation and import/export parity, 7 curated compositions, cross-browser/mobile UX, 50-reference implementation ledger, and three real before/after refinement rounds. None of these outstanding tasks is certified by this checkpoint. Do not merge until all required gates and user approval.


## Continuation — actual failed CI and first visual corrections

Run 47425301653: existing catalog/export/living unit tests, Chromium attachment tests and living browser/export tests passed. The new baseline inventory assertion failed because raw keys pearls and charm are shared across static and ornament namespaces (216 raw keys, 218 buttons). This is not a missing asset. Preserve serialized keys; add typed gallery identity and assert 218 unique type:key values, exact two raw collisions and no within-type collisions. Scope static tile lookups to stem type. Existing assertions retained except the incorrect global raw-key assumption.

Downloaded artifact 15889293475 (71 files, 36,307,479 bytes) and inspected six actual relief contact sheets and lychee bouquet from candidate run at PR head 0f992f3. Confirmed BQ-007 (high visual): disconnected upper pedicels on cherry blossom, forget-me-not, jasmine, waxflower, baby's breath and statice; snowdrop and branched lily also show visible gaps. Root cause: main rachis terminates at y=0 while branch roots are placed at negative y. Fix continuous rachis with group-specific extent and clamp every origin to the rachis. BQ-008 (high visual): floating leaves in ivy, trailing vine, arching foliage; approximated sine x/y coordinates differ from actual quadratic path. Fix shared exact quadratic evaluation for petiole roots; straight fruit/seed rachis matches branch origins. BQ-009 (medium visual): green internal florist support persists on dimensional accessories; change only dimensional accessory mount to brown. BQ-010 (medium visual): excessive polygon faceting visible on peony, ranunculus, camellia, gardenia and lisianthus; defer shading change until attachment candidate render reviewed. Lychee visually retains red fruit and thin brown support; unchanged.

Independent artifact decoding: GIF 480x600, 50 frames, 4,000 ms, loop=0 (infinite); MP4 H.264 720x900, 38 decoded frames, 3.894167 s, average 9.758 fps. Pacing change has not demonstrated 24 fps; do not certify it. Existing CI measured 60 DOM updates in 81.3 ms, 7,767 nodes, max joint error 0.00001653 SVG units for the tested scene, not total rendering time. No new MP4 implementation without deterministic timestamps/muxing and browser compatibility evidence.

New research: [Montana Natural Heritage Program botanical terminology](https://mtnhp.mt.gov/resources/botany/terminology) and [UBC E-Flora glossary](https://linnet.geog.ubc.ca/biodiversity/eflora/ifbc_glossary.html) define pedicel, rachis and petiole; translated directly into continuous shared-axis geometry. [W3C SVG paths](https://www.w3.org/TR/svg-paths/) informs exact quadratic coordinate attachment. [SVG paint servers](https://www.w3.org/TR/SVG/pservers.html) supports later smooth shading review. [W3C WebCodecs](https://www.w3.org/TR/webcodecs/) and [MDN VideoFrame timestamp](https://developer.mozilla.org/en-US/docs/Web/API/VideoFrame/timestamp) establish explicit microsecond timestamp approach for future deterministic encoding; no muxer added yet. Total ledger 18 entries, not 50.

Next: inspect new run, compare new browser captures against six actual before sheets. Round 1 is only complete after actual after images inspected. Remaining rounds, all original/background variants, species-specific motion, presets, export parity, performance and browser coverage remain open.

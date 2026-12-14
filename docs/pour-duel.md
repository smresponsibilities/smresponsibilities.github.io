# Pour Duel

Standalone portfolio experiment at `public/pour-duel/index.html`. The projects page links to it. No dependencies, backend, external assets or accounts.

## Research
- [Last Drop](https://alexlanka.com/games/last-drop/) and [Don't Spill](https://devpost.com/software/don-t-spill): turn-based pouring into a shared glass, overflow loses.
- [Tilt-A-Pour](https://apps.apple.com/ie/app/tilt-a-pour/id6812738037): liquid variation and precision.
- [Glug Glug](https://play.google.com/store/apps/details?id=com.digcy.glugglug): particle effects and moving containers.
- [Liquid Pour](https://playinphone.com/liquid-pour/): moving cups and precision.
- [Justito](https://mauspi.itch.io/justito): short precision arcade loop.
- [Happy Glass](https://play.google.com/store/apps/details?id=com.game5mobile.lineandwater): readable liquid feedback.
- [Stop Before It Spills](https://lab.koma-inu.co.jp/afureru/?lang=en): different vessel geometries.
- [Fixed timestep](https://gafferongames.com/post/fix_your_timestep/) and [Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events): simulation and touch controls.

## Design
Each player gets the same 160 mL reservoir, four-second pouring window and cup trajectory per round. Three rounds alternate starting player. One simulated drop represents 1 mL. Catching is based on crossing the moving cup rim, not a random score. The highest collected total wins. Particle motion is ballistic and is not a full fluid solver. Rendering is separate from fixed 120 Hz simulation steps.

## Handoff
Built: standalone game, projects link and Node regression tests for fair conditions, turn order, conservation and duplicate scoring.
Deviated: none from the standalone prototype's design; no online multiplayer or full fluid simulation.
Watch out: browser rendering and touch testing, CI execution, balancing, reduced-motion audit and performance profiling must be verified before release. No merge authorized.

## Checkpoint 2 — CI and rendering

Initial CI found a duplicate lexical declaration in the renderer and missing title/social metadata against the portfolio's existing SEO checks. Both were patched without weakening the checks. The visible stream connects nearby emitted particles using rounded segments; collision and volume calculations remain independent. This is a rendering approximation, not a metaball or SPH solver.

Research: [Clavet et al., Particle-based Viscoelastic Fluid Simulation](https://diglib.eg.org/items/7cad7994-b781-40ce-ad04-0bf61dc94279), [MDN Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), and [SPH implementation reference](https://github.com/hjalgra/sph-fluid-sim). A full pressure solver is deferred until visual and gameplay validation of the small deterministic model is complete.

Validation: seven Node tests cover equal conditions across every round, volume accounting, reset, disabled pouring and settling. Dedicated Playwright smoke checks exercise desktop pointer controls and mobile touch-button controls on Chromium, Firefox and WebKit, with screenshots for ready, pouring and result states. Results must be checked on the latest revision; emulated touch is not a physical device test. Social images currently reuse the existing portfolio image rather than a bespoke game screenshot.

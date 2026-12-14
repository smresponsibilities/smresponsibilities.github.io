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

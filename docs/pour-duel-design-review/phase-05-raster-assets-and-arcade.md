# Phase 05 — artist-created asset candidates and commercial game references

Research only; no generated art, imported assets, design lock, merge, or production changes. Reconcile references against earlier phases before counting lifetime unique sources.

## New and revisited playable-game references

- https://dsmarcade.com/products/perfect-pour — commercial arcade original; manufacturer says launch December 10, 2024. Compare its skill loop and display hierarchy.
- https://dsmarcade.com/products/perfect-pour-pbr — HD redraw while keeping core gameplay; actual product screenshot inspected, multiple vessels and clear liquid silhouettes. https://dsmarcade.com/pages/press provides publisher media. Images are reference only, not production assets.
- https://store.steampowered.com/app/3891400/Mixed_Spirits_Bartender/ — actual screenshot inspected: large glass, dashed target, foam and readable amber stream.
- https://gg.deals/game/overpour/ — actual third-party screenshot inspected: low-poly bar scene and spills.
- https://www.pcgamer.com/the-red-strings-club-review/ — actual gameplay screenshot revisited, pixel-art bottle and stream.
- https://www.culinaryschools.org/kids-games/open-bar/ — gameplay screenshot inspected, tilted mug and fill marker; flat shapes useful as clarity baseline, not art-quality target.
- https://kintsugi-digital.itch.io/a-new-place — screenshot inspected, timing bar above pouring scene; different mechanic.
- https://jurixd.itch.io/cozy-bar-game — developer page inspected, hold and release at target, glow confirmation, credited bar graphics and other assets, AI-assisted code disclosed.
- https://audreya.itch.io/drinks — creator describes solo design/art/code, too much or too little liquid; discovery excerpt.
- https://fylart.itch.io/shot-me — drag bottle toward central glass; pixel game jam reference, discovery excerpt.
- https://tapio.itch.io/pour-me-more — local co-op pixel art, post-jam multiplayer fixes; adjacent reference, discovery excerpt.
- https://store.steampowered.com/app/4121610/Something_to_Drink/ — released 2D bartender pixel art sim; store excerpt.
- https://itch.io/e/41617716/marcelozarate-published-perfect-pour — browser mouse/touch pouring, no-AI tag; discovery excerpt, not verified actual image.

## Strongest technical addition

https://store.steampowered.com/app/3660160 — unreleased To Shake, or Not to Shake; November 9, 2026 developer log #4 "Where Does the Pour Go?" inspected in Steam news archive https://store.steampowered.com/news/posts/?appgroupname=iWin&enddate=1794222500&feed=steam_community_announcements . Describes mouth-pivot rotation to preserve aiming point, proportional capture when stream overlaps rim, first-surface collision, spills down outer wall, liquid continuity between pours, separate glass bowl geometry. These are developer reports, not independent testing. Art in the devlog is described as temporary. Adopt mechanics principles, not imagery.

## Raster assets: source and licensing gates

| Pack | Source | Findings | Decision |
|---|---|---|---|
| Karsiori Bar and Cafe | https://karsiori.itch.io/free-pixel-art-bar-and-cafe-items-pack | CC0 explicitly stated; creator declares no generative AI; glass PNGs 3–7px wide, bottle PNGs 4–10px wide, name-your-price | Best free legal candidate for tiny pixel prototype, not detailed hero sprites |
| SeeOne Kitchen Equipment | https://seeone.itch.io/kitchen-equipment | 60+ side-view sprites, 5 glasses, PNG and Aseprite, creator declares no AI; modification permitted but redistribution prohibited | Reference only for public-source repo pending permission/clarification |
| greenpixels Food Drinks | https://greenpixels.itch.io/food-drinks | CC BY 4.0, $4 minimum, 16x16, no AI declared | Compatible attribution candidate; no purchase authorized |
| Taizenyuki Gimme That Food Pack | https://taizenyuki.itch.io/gimme-that-food-pack | CC BY-ND, explicitly prohibits derivatives and AI use | Reject for editable masks/recolors |
| Pop Shop Bottles | https://pop-shop-packs.itch.io/bottles-pixel-asset-pack | Modification allowed within projects, no asset redistribution or generative-AI upload | Hold public-source licensing, do not send assets to generation tools |
| Kelano Studio World Kitchen 3 | https://kelano-studio.itch.io/world-kitchen-3-drinks-beverages | 32x32, 30 drinks, $2 minimum, no AI declared | License detail not checked; hold |
| Kutejnikov Bottle | https://getassetpack.com/asset/oga-bottle-0 | Mirror says hand-painted 256x256 PNG CC0; original OpenGameArt blocked | Hold pending primary source verification |
| OpenGameArt Bottles / water cup | https://opengameart.org/content/bottles-0 ; https://opengameart.org/content/pixel-art-water-cup | Indexed results say CC0; direct site blocked | Hold until original asset/license verified |
| PHDev2024 Magic Attack Effects | https://phdev2024.itch.io/magic-attack-effects | Indexed page says CC0, no AI, six-frame water splash | Candidate; check full license and actual frames |
| dotdepot Water FX | https://dotdepot.itch.io/pixel-water-fx-vol1 | Creator declares no generative AI, 12 effects | Hold until exact license and price checked |
| Silas Games water animations | https://silasgamedev.itch.io/2d-water-waves-splash-animations-pixel-art | No AI declaration, animated water sheets | Hold pending license and style review |

Explicit author declarations are not forensic provenance guarantees. No files purchased, downloaded, imported, or uploaded into an image model. Free-to-play/commercial use does not necessarily permit redistributing raw assets in a public repository. Prefer CC0 or CC BY with attribution, license manifest and source URL, or commission original art.

## Production pipeline and acceptance

- https://www.aseprite.app/docs/sprite-sheet/ — source layered artwork, PNG atlas and frame timing metadata.
- https://libresprite.dev/docs/animation/ and https://libresprite.dev/docs/export/ — frame tags, onion skin, JSON export; verify tool version on actual installation.
- https://soundspool.com/sounds/water-spill and https://soundspool.com/sounds/pour-water-into-glass — indexed CC0 sound mirrors; verify original Freesound entries before importing.
- https://unity.com/blog/games/get-to-know-dragon-crashers-our-latest-2d-sample-project — flow-map driven painted liquid reference; not a requirement to use Unity.
- https://jettelly.com/blog/a-real-time-potion-shader-breakdown-in-unity — liquid-in-bottle shader reference, discovery excerpt.

Recommended next experiment: compare a legal CC0 low-resolution sprite pack against higher-resolution original commissioned/hand-authored raster assets in an actual interactive pouring stage. Do not upscale tiny icon art and claim high fidelity. Keep simulation and liquid overlays independent of raster art; no text baked into sprites. Mouth pivot, fill geometry, partial stream capture, spill effect, hold/release, handoff and match end must work with either asset set. Browser screenshots and motion captures required before approving a design.

Evidence: six actual screenshot results inspected (including a repeated Red Strings Club reference); developer/store text or indexed excerpts for other games and asset sources. No external games played. No actual asset archive reviewed. OpenGameArt direct access blocked. No new generated visuals.

# Phase 04 — gameplay and material research

No generated artwork, no SVG design concepts, no production design selected. This is a new reference pass, not a count of prior references. Publisher claims are not independent playtests.

## Competitive and mechanical reference additions

| Reference | Evidence and design implication |
|---|---|
| https://bcihleln.itch.io/bubble-please | Full developer description inspected. Two players compete to match foam-to-liquid ratios, first to four wins. Chinese and English text disagree on remaining submission time (5 vs 3 seconds); do not rely on that value. AI-assisted code/sound disclosed, no independent art-provenance check. |
| https://thelemurconspiracy.itch.io/barskthegame | Full developer description inspected. Local competition between two bottles, colored liquid and foam, keyboard thrust and turn. Downloadable desktop game, not played. |
| https://bblegend.itch.io/beer-catch | Full developer description inspected. Moving bottle, move glass, timer, claimed splash/ripple/foam effects; creator declares no generative AI. Direct comparator to current mechanics. |
| https://fiddlydiddly.itch.io/brim | Search excerpt: predicting liquid level after transferring between differently shaped vessels. Geometry matters; height is not equivalent to volume. |
| https://andrewfourm.itch.io/to-the-line | Search excerpt: one-finger hold/release precision. |
| https://mattnot.itch.io/drinkemist | Search excerpt: multiple liquids and clean pouring score, pixel-art tags. |
| https://mjcguada.itch.io/twist-and-shots | Search excerpt: planned co-op core, error tolerances. Do not claim co-op shipped. |
| https://ahadhossain.itch.io/fizzline | Search excerpt: pitch rises with fill level, simple hold-release. |
| https://dartwa.itch.io/tapper-duel | Search excerpt: two-player arcade drink-serving loop. |
| https://kuroski.itch.io/water-bucket | Search excerpt: Godot Rapier 2D water physics, credited art/music. |
| https://starrystuff.itch.io/pour-decisions | Full developer page inspected; flavor dial, timed waves, creator declares no generative AI. |
| https://randomvaryable.itch.io/perfect-pour | Search excerpt: variable glass capacities and accuracy challenge. |
| https://yuki1019.itch.io/perfect-pour | Search excerpt: cozy animal cafe, falling liquid lands after release; fall distance matters. |
| https://nyugc.itch.io/the-pouring-game | Search excerpt: student-made pouring game. |
| https://gabrielcornish.itch.io/drink | Search excerpt: short one-button pixel-art water collection. |

## Actual gameplay stills inspected via image search

- The Red Strings Club, PC Gamer: https://www.pcgamer.com/the-red-strings-club-review/ — side-view bar, bold pixel silhouettes, bottle rotation and liquid stream. Review praises tactile audio but notes controls take practice. Ars Technica https://arstechnica.com/gaming/2018/02/the-red-strings-club-review-cocktail-revolution/ confirms mouse tilt. Emily Short https://emshort.blog/2018/10/09/the-red-strings-club-deconstructeam-and-minigame-conversation/ notes precision control friction.
- Venba, https://waytoomany.games/2023/08/08/review-venba/ and https://www.nintendolife.com/games/switch-eshop/venba — flat painterly food, saturated accents, textured surfaces, overhead camera. Creative director interview: https://blog.playstation.com/2023/06/12/the-story-of-venbas-culinary-and-cultural-roots-from-creative-director-abhi/
- Assemble with Care, official Steam listing https://store.steampowered.com/app/1202900/Assemble_with_Care/ — consistent angled object view, soft directional shadows, large manipulation targets, quiet background. Not a pouring game.
- Pekoe, developer guide https://steamcommunity.com/sharedfiles/filedetails/?id=3005976180 — stylized 3D tea vessels, chunky proportions, controlled tabletop composition. Not a competitive game.

No external screenshots copied or licensed for production.

## Technical art references

1. https://suzyeth.github.io/projects/cocktail-rendering.html — full case study inspected. Important: stationary meniscus deformation rather than horizontally sliding wave texture; cavity mask; refraction; separate wall lighting; painted foam that matches the base art; shared physical fill value for visuals and scoring; bottom-aligned sprite/mask preparation. Case study mentions AI-art inputs in its tooling; use technical principles, not assets or art as provenance reference.
2. https://store.steampowered.com/news/app/1210320/view/3037107931328110264 — Potion Craft developer water-pouring animation devlog. Search excerpt visible; full Steam news body not available in fetched text.
3. https://teufelskreisgame.com/behind-the-wheel/godot-liquid-shader/ — pseudo-fluid slosh, Half-Life Alyx inspired.
4. https://andytech.art/container-water-00 — bottle shader experiments, foam, bubbles.
5. https://blog.yarsalabs.com/stylized-game-art-potions/ — stylized glass/liquid material separation.
6. https://maximegrange.artstation.com/projects/3dl8eA — liquid raymarching from bottle geometry; reference only, too heavy for first pass.
7. https://tanjawaimer.artstation.com/pages/shaderexperiments — world-aligned fill plane.
8. https://github.com/asadm/SPHjs — JS particle fluid simulation and screen-space renderer; code/license not audited this pass.
9. https://github.com/zishaan1911/spillway — SPH with density threshold and foam; C++ reference, not direct browser dependency.
10. https://www.gamedeveloper.com/design/designing-a-playable-ui-that-secretly-teaches-how-to-play — local multiplayer UI doubles as tutorial.
11. https://www.uploadvr.com/alyx-liquid-shaders/ — developer shader breakdown coverage.

## Production requirements derived from references

- Side or shallow three-quarter camera consistent across every asset; no photorealistic fantasy poster. Test a single actual vessel first.
- Raster source layers: back glass, empty bottle shell, cavity alpha mask, lip/foreground glass, contact shadow, painted splash/foam texture. All layers share identical pivot, bounds and scale metadata.
- Dynamic fill remains horizontal in world coordinates; volume maps to the integrated cross-sectional area of the vessel. Tilt changes bottle volume-height mapping; do not rotate a prefilled texture as a rigid sticker.
- Stream has a coherent silhouette, neck attachment and delayed arrival; independent scoring remains deterministic and conserves volume. Render effects never add points.
- Distinct player identity via labels and placement, not only colors. One shared-device handoff screen, a practice turn, persistent totals. Avoid new mechanics until baseline is stable.
- Evaluate hand-painted ordinary kitchenware, pixel cafe and stylized tabletop in actual in-engine motion, not image posters. Original production art must be approved; do not copy the reference games.
- Inspect at 390px mobile and 1440px desktop, full and empty, 25/50/75% fill, upright and tilted, pouring, stopping and settling. Record actual screenshots and video; no visual acceptance claim until captured.

## Evidence limits

15 mechanical reference rows, four visual game references, eleven technical references in this pass. Some overlap with prior research is possible; not an aggregate unique count. Actual gameplay stills are third-party or publisher captures; no external games played, no new sprites made and no production changes. No merge.

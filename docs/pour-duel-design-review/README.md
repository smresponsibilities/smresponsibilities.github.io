# Pour Duel — comparative art direction review

Status: research and original review concepts; no direction approved. Existing playable prototype remains unchanged.

## First-party portfolio audit

- `src/styles/tokens.css`: 2px borders, 4px radius, Departure Mono, water/fire canonical colors. Useful for brand continuity but not mandatory game art.
- `public/clickless/style.css`: #10191d / #18252b / #c7f36c, system sans plus mono diagnostics, large expressive hero, separate interactive workspace, restrained controls. Transfer the shell/game separation, not desktop-tool chrome.
- `public/bouquet/studio.css`: #0b0e12, cyan/gold, bespoke art scene with controls separated. Transfer the canvas-first layout and original asset language.
- `public/wordle-simulator/index.html`: cream editorial shell and dark terminal play surface, strong separation between explanation and interaction.
- Clickless review evidence branch `evidence/clickless-reference-retry-20261212`, phase-08-handoff and phase-09-reconciliation: comparative alternatives, evidence status distinctions, desktop/mobile capture, state sequences; no approved winning design. Do not copy Clickless's research counts into this game's results.

## External reference register

Evidence tags: V = retrieved image visually inspected; T = publisher/documentation text inspected, not interactive test; D = secondary discovery source; B = blocked. A reference does not license copying art.

| Reference | Evidence | Transferable decision | Avoid |
|---|---|---|---|
| [Happy Glass](https://play.google.com/store/apps/details?id=com.game5mobile.lineandwater) / [image listing](https://www.appwereld.nl/app/happy-glass/1425793208) | V/T | Strong blue liquid silhouette, paper grid, outlined container, visible objective | Faces, drawing mechanic, ad/currency UI |
| [Last Drop](https://alexlanka.com/games/last-drop/) | T | Short alternating turns, bottle and rim tension | Shared-glass overflow loss, since our goal is collected volume |
| [Justito](https://mauspi.itch.io/justito) | T | Hold/release, settling drops, quick replay, optional blind precision | Hidden volume as default |
| [Last Drop mobile](https://play.google.com/store/apps/details?id=com.dodolondon.LastDrop) | T | Different vessel silhouettes and liquid personalities | Claiming those materials are already implemented |
| [Party Harder + Party Fever](https://www.nintendo.com/us/store/products/party-harder-pack-plus-party-fever-pack-70070000016798-switch/) | V | Player identity, timer and collected-water feedback in one HUD | Characters, multicolor stage clutter |
| [Pin Strike](https://www.nintendo.com/us/store/products/pin-strike-switch/) | V | High contrast object silhouettes and sparse backdrop | Unrelated bowling mechanic |
| [Date Night Bowling](https://www.nintendo.com/us/store/products/date-night-bowling-switch/) | V | Distinct arcade identity, active action meter | Busy neon scenery during precision aiming |
| [Pongo GUI](https://prinbles.itch.io/pongo) | V | Minimal color hierarchy, compact control glyphs | Copying asset pack without license review |
| [Driftpin devlog](https://devforum.play.date/t/driftpin-devlog-a-new-spin-on-bowling/10994) | V | Small visual tutorial sequences, clear control illustration | Crank-specific hardware assumptions |
| [PICO-8 manual](https://www.lexaloffle.com/dl/docs/pico-8_manual.html) | T | Limited palette, deliberate low-resolution constraints | Fake pixel art made solely by adding a grid |
| [Celeste Classic image study](https://www.gamesradar.com/best-mini-games-in-games/) | V/D | Foreground/background separation and strong silhouettes | Platforming visual language or borrowed sprites |
| [Playdate design guide](https://help.play.date/developer/designing-for-playdate/) | T | Concise instruction and expressive launcher art | Device-specific controls |
| [ROTA](https://play.date/games/rota/) | V (cover)/T | Consistent geometry across identity and gameplay concept | Treating cover as gameplay evidence |
| [KrankShot](https://play.date/games/krankshot/) | T | Precision as core interaction | Unrelated shooter HUD |
| [Dash Arena](https://play.date/games/dash-arena/) | T | Immediate pickup-and-play loop | Hardware crank dependency |
| [WarioWare](https://play.nintendo.com/news-tips/tips-tricks/warioware-microgames-quick-tips/) | T | One short instruction before each microgame | Excessive countdown pressure without practice |
| [Nintendo multiplayer guidance](https://en-americas-support.nintendo.com/app/answers/detail/a_id/71856/p/1095/c/871) | T | Explicit turn-based vs simultaneous modes | Controller-only setup |
| [Tandem Golf](https://spheya.itch.io/tandem-golf) | T | Shared-device aim and release interaction | Golf-specific mechanics |
| [Tiny Golf](https://johnybot.itch.io/tiny-golf) | T | Pass-and-play retro multiplayer | Eight-player scope creep |
| [Local Rules](https://launchwaygames.itch.io/local-rules) | T | Round scorecard and short match modes | Eighteen-hole complexity |
| [Putt Party Panic](https://kushoverlord.itch.io/putt-party-panic) | T | Pass a phone or laptop, themed rounds | Obstacle overload |
| [Lospec palettes](https://lospec.com/palette-list/) | T | Deliberate palette limits | Assuming all user-submitted assets have the same license |
| [Kenney Pixel UI Pack](https://kenney.nl/assets/pixel-ui-pack) | T (search excerpt) | Consistent icon family | Direct fetch blocked; no imported assets |
| [Unity UI design](https://unity.com/blog/video-game-ui-ux-basics) | T | HUD hierarchy, feedback, readability | Generic web dashboard layout |
| [Apple game HIG](https://developer.apple.com/design/human-interface-guidelines/designing-for-games) | T | Safe areas and small-screen controls | Assuming native fullscreen behavior in browser |
| [Xbox readability](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101) | T | Legible scores and instructions | Tiny decorative HUD text |
| [Xbox contrast](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102) | T | Strong figure-ground separation | Color-only identity |
| [Xbox navigation](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) | T | Logical focus and input alternatives | Touch-only gameplay |
| [Xbox objectives](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109) | T | Always know goal and next action | Hidden turn state |
| [Game UI Database](https://www.gameuidatabase.com/) / [coverage](https://www.gamedeveloper.com/design/game-ui-database-relaunches-with-new-features-video-support-and-over-55-000-screenshots) | B/D | Organize research by screen and state | Direct access blocked; no screenshots harvested |
| [Game UI design system](https://canisius-ui.com/fieldnotes/game-ui-design-system) | T | Semantic tokens and reusable state components | Copying example artwork |

31 reference rows; no claim of 31 playable journeys. Retrieved stills are reference observations only. No external images included in committed assets.

## Original directions to compare

A — Instrument lab: restrained Clickless-inspired product shell, dark green, clear aqua water, lime action accent; risk: feels like a tool.
B — Paper physics: cream graph-paper surface, ink outlines, blue liquid, coral secondary identity; risk: too similar to drawing puzzles if copied literally.
C — Pocket arcade: console-like dark shell and stepped pixel silhouettes, limited palette; risk: illegible small sprites.
D — Glass studio: midnight blue, luminous but understated fluid, large bottle and vessel; risk: effect-heavy rendering.
E — Sports duel: bright court, bold score, dual persistent glasses and centered timer; risk: excessive sports graphics.
F — Playdate-like monochrome: bold near-black shapes on warm yellow, identity by label and pattern; risk: less expressive fluid colors.

All six use identical example data and original artwork. Five states: ready, pouring, settling, handoff, match result. Review gallery is a concept prototype, not the real game. Compare on mobile and desktop before selecting a direction.

## Acceptance rubric

Prioritize interaction legibility (25), liquid/material readability (20), turn clarity (20), mobile layout (15), distinctive identity (10), maintainability (10). Score each only after actual rendered evidence and review; do not invent ratings. Common requirements: equal player visibility, explicit player and turn indicators, large touch targets, no essential color-only meaning, no autoplay, reduced decorative motion, persistent round totals, visible settling, rematch, no overflow at 390px. Separate portfolio chrome from arena art. Preserve existing gameplay until owner selects or requests a direction.

## Handoff

Built: comparative reference register and six-direction review gallery.
Watch out: no interaction tests of external games, no screenshot capture verification of the new gallery yet; Game UI Database direct access blocked. No design selected or production changes in this checkpoint.

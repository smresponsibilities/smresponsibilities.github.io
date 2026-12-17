# Gem Bluff — perspective and production asset review

Baseline: 4f8b6fe17ddb76406b827e05e2fa262fb80b2989. Public gameplay is a responsive orthographic board. Current CSS uses two side-by-side tracks, a narrow vertical wall, a column-flow tower grid (up to 30 marbles), privacy covers and a two-column reveal. Do not force a decorative perspective on that system. Do not modify server, rules, privacy, transport or Pour Duel.

## Camera decisions

| Asset | Gameplay camera | Extra view needed? | Decision |
| --- | --- | --- | --- |
| 01 marble | True overhead sphere | No | Same master geometry for all six colors. Sphere already supplies depth; no markings. |
| 02 tray | Overhead | Optional 3/4 | Horizontal long channel can rotate, but current towers wrap into columns. Use modular endcaps/center or CSS multi-lane board; never stretch rims or squeeze 30 marbles into a decorative fixed image. A three-quarter tray only for a later box/marketing scene, not runtime. |
| 03 divider | Edge-on overhead | Yes, priority 1 | Existing output is a broad frontal standing panel, incompatible with the narrow wall in the overhead arena. Request a narrow long coral partition seen from directly above, upper lip, slim base feet. Use front view only as optional handoff illustration. |
| 04 cover | True overhead | Optional raised/tilted | Existing closed lid for private state. Optional raised 30–45 degree lid for reveal animation, but CSS transform is cheaper and must never reveal data before authorization. Generate only if real composition proves necessary. |
| 05 paper | Orthographic tile | No | Verify repeat seams; flatten lighting; keep subtle. |
| 06 turn marker | Overhead | No | Rotate in CSS. Prefer geometry if raster halo remains. |
| 07 score discs | Overhead | No | Split sheet into two cutouts or recolor one master. |
| 08/09 buttons | Overhead | No | Use CSS or nine-slice to preserve rim and responsive width. Pressed state via CSS translation, no extra render. |
| 10 socket | Overhead | No | Use only where a real socket is appropriate; continuous channel and separate socket layout must not conflict. |
| 11 ring | Overhead | No | Transparent center and alpha cleanup; CSS fallback for crisp focus. |
| 12 box | Three-quarter | Already available | Optional hero. No additional angle needed now; add real text separately or omit. |
| 13 identity tile | Overhead | No | Recolor navy to coral; labels HTML. |
| 14 slider thumb | Overhead | No | Native range accessibility; CSS thumb optional. |
| 15 dish | Overhead | No | Reveal only; never leak removed count in silent mode. |
| 16 star | Overhead | No | Optional win celebration, not drawn during tied result. |
| 17 brand | Flat vector | No | Revised question-mark mark; no marks on playing marbles. Rebuild as SVG for favicon legibility if needed. |

## Recoloring and integration

Yes, one master red marble can be recolored into yellow, green, blue, purple and orange without generating five new images. Use deterministic hue/chroma adjustment on the colored body while preserving luminance, alpha, geometry and neutral specular highlights. A hue-only transform is insufficient for equally readable yellow/blue; tune per-color lightness/saturation and verify at actual 20–48 CSS px at DPR 1/2/3. No engraving, labels or extra symbols on the marble. Accessible color names in HTML, visible selection/focus outside the sphere, optional non-color text labels. Palette targets proposed, not user-locked: red #D62C30, yellow #F4C338, green #3B9A55, blue #2679CE, purple #884DB6, orange #F47E28. Preserve the current game color-index order from engine/tower when integrating, not this prose ordering.

Check actual RGBA alpha: several chat previews show apparent glow/edge fringing. Do not assume transparency or reuse visual halos; inspect alpha and composite over light/dark surfaces. Clean detached specks and fringe; crop with common anchor. Preserve masters, create optimized WebP atlas and 1x/2x runtime sizes; measure bytes and verify visual quality. Do not claim any source is a real photograph: these are generated product-style references. Keep raster textures only where they add value. Use semantic HTML/CSS for buttons, score, slider, labels and focus. Do not use entire screenshots as interfaces.

## Next blind prompt — 03B overhead divider

Create exactly one long thin standing partition for a tabletop game, solid matte coral-red molded plastic (#D84B3E). Camera directly overhead, looking at the narrow TOP EDGE of the upright partition, not its broad front face. The silhouette is a straight narrow horizontal bar about 12:1 length to width, with two compact perpendicular stabilizing feet visible beneath it. No visible broad vertical face, no perspective tilt, no wall panel lying flat. Soft upper-left studio lighting, restrained depth, clean transparent background. No marbles, tray, words, symbols, patterns, glow, shadows outside the object or other objects. Authentic functional manufactured component. Generate independently; only this object.

No new perspective generation until user approves prompt. First compose a responsive board with cleaned assets, then decide if an optional three-quarter tray or raised lid is worth the extra files.

## Acceptance

Test 10/15/20/30 gems, 3–6 colors, all modes and viewports; preserve private row boundaries; no horizontal overflow, no nonfunctional decorative controls, no new third-party network requests. Maintain keyboard, touch, reduced motion and screen-reader behavior. Capture actual setup, builder, handoff, play and reveal screenshots before implementation approval. No automatic production deployment.

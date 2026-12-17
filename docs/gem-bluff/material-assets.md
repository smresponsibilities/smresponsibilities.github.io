# Candy direction — original game-ready materials

18 candy-shell sprites (six colors, three physical variations) in a transparent 960×408 atlas. Orthographic ellipsoid intersections, surface-normal lighting, separate specular lobes, subtle roughness and supersampled edges. Separate tabletop, walnut and ceramic tile textures. No interface screenshot or proprietary artwork is baked into assets. CSS retains accessible symbols and authoritative game logic is untouched. Rebuild using `node scripts/render-gem-bluff-assets.mjs`. Initial asset integration requires browser/CI verification.

## Restored candy shells

The six `gem-*.webp` files in `public/candy-elimination-game/assets/` are lossless 160 × 136 crops from the first row of the original 960 × 408 `candy-atlas.png` committed at `0269759` under `public/gem-bluff/assets/`. The user confirmed this generated candy-shell atlas as the approved original. The artwork is shared by the practice tray, builder, color controls, towers, replay, and winner burst. Each crop retains the original alpha and pixels; controls supply color names separately. The browser scales the source down for game pieces, including on 2× displays.

## Sealed tower cover

`sealed-cover.webp` is an image-generated cover approved for the rival tower. The transparent cutout was made from the approved component study. It is decorative: the adjacent screen-reader text still says “Tower hidden,” and no hidden tower pieces are sent or rendered before reveal. The standalone bundle embeds the image. The image was checked beside the original pieces at 320 CSS pixels at 1× and at 390 CSS pixels at 2×; it retains its proportions inside the taller tray.

The live sharing card is a real browser capture of the default practice board. Regenerate it (and the Clickless card) with `node scripts/capture-game-and-clickless-social.mjs`. The older photo-study generator and its 2× inputs are archival, not served by the game. The shipped colored gem sprites are lossless WebP with identical RGBA pixels. The rival cover is resized to 112×162 for its 23×32 px display, preserving a roughly 5× density at the rendered size. The two re-encoded fonts retain their original faces, glyph maps, metrics, and OFL notices.

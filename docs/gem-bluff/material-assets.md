# Candy direction — original game-ready materials

18 candy-shell sprites (six colors, three physical variations) in a transparent 960×408 atlas. Orthographic ellipsoid intersections, surface-normal lighting, separate specular lobes, subtle roughness and supersampled edges. Separate tabletop, walnut and ceramic tile textures. No interface screenshot or proprietary artwork is baked into assets. CSS retains accessible symbols and authoritative game logic is untouched. Rebuild using `node scripts/render-gem-bluff-assets.mjs`. Initial asset integration requires browser/CI verification.

## Restored candy shells

The six `gem-*.png` files in `public/candy-elimination-game/assets/` are lossless 160 × 136 crops from the first row of the original 960 × 408 `candy-atlas.png` committed at `0269759` under `public/gem-bluff/assets/`. The user confirmed this generated candy-shell atlas as the approved original. The artwork is shared by the practice tray, builder, color controls, towers, replay, and winner burst. Each crop retains the original alpha and pixels; controls supply color names separately. The browser scales the source down for game pieces, including on 2× displays.

# Phase 38 — Disney/Pixar research and art-directed motion

## References and applied principles
- Disney Animation, Moana Performing Water: https://www.disneyanimation.com/publications/moana-performing-water/ — water performance, shape and motion as an artistic choice.
- Pixar RenderMan, Stylization at Pixar: https://renderman.pixar.com/stories/stylization-at-pixar — art-directed water silhouettes in Luca and volumes in Elemental.
- Disney Animation, Effects Animation: https://www.disneyanimation.com/process/effects-animation/ — adjustable artistic control and reference-driven effects.
- Disney Animation, Water Caustics: https://www.disneyanimation.com/technology/water-caustics/ — light patterns with artistic control.
- Disney Animation, Technical Direction: https://disneyanimation.com/process/technical-direction/ — illustrative watercolor edge pooling in Wish.
- Adobe, Principles of Animation: https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html — anticipation, staging, ease, arcs, follow-through, secondary action and appeal.

## Implemented first pass
Replace mechanically uniform stroked stream with a connected tapered ribbon with small bounded, time-varying silhouette, fixed mouth and rim anchors, and a light core. Add two restrained clipped impact ripples that decay during the existing 155 ms cutoff; visual only. Reduced-motion uses static shapes. Make the final rest-frame key exact even below quantization. Add tactile press scale, lobby arrival and visible focus; give the original painted crown a restrained landing overshoot. Preserve the approved watercolor palette, vessels, background, crown raster, scores, room protocol, capacity and authoritative physics. Correct capture harness to advance absolute stop time instead of accumulating offsets.
Test deterministic ribbon anchors, variation, reduced-motion stability, taper and conservation. Fresh CI required.

## Next art-direction passes
1. Inspect actual both-material active, cutoff and settled images; approve visual style before changes to assets.
2. Weight-sensitive lift/settle choreography, subtle area-preserving bottle slosh, and animated light refracted inside liquid. Keep all cosmetic movement independent of authoritative score; do not delay user input to fit theatrical anticipation.
3. Stage reveal with identical timing for both players, readable score, original crown, restrained draw treatment, and no competing UI effects. Reduce mobile lobby footprint and keep controls above fold where feasible.
4. Compare screenshot/recording sequences, measure per-material animation frame intervals and CPU, test reduced motion, interruptions, touch, cross-browser WSS. Verify physical devices separately.
No Disney art, character, or code copied; these are original adaptations of general techniques. No merge or production deployment.

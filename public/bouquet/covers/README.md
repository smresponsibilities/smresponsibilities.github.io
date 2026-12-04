# Bouquet cover assets

Copy the five supplied original JPEGs to this folder:

- pink-roses.jpg
- red-pink-roses.jpg
- sunflowers.jpg
- pixel-bouquet.jpg
- pink-tulips.jpg

These are complete illustrations, not editable SVG wraps. The existing editable bouquet remains unchanged. Until the JPEGs are added, the selector reports missing artwork and offers a local image picker. Local selections stay in the browser tab.

Confirm permission to publish the supplied illustrations before adding them to the public repository.

Exports are generated locally: PNG (960×1200), looping GIF (480×600, 50 frames at 80 ms), MP4 (720×900, approximately four seconds, native browser recording where supported). Animated exports use their own looping ambient petals and sparkles, not a screen recording of the live editor. GIF uses a 256-color palette. No backend or third-party encoder.

Run `node --test tests/bouquet-export.test.mjs` for the GIF regression test. Manually verify edited SVGs and all five cover selections in desktop Chrome and iOS Safari, including saving and playing the resulting files.

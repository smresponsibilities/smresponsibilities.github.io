# Bouquet wraps and exports

The Wrap menu contains the original natural mesh and plum satin, plus five new hand-drawn SVG wrappers: folded kraft and twine, layered ivory with a burgundy bow, warm brown paper and gold ribbon, pixel pink paper, and textured beige paper with twine. No uploaded illustration or photo is required.

Each wrap consists of a rear layer before the stems and a front layer after the stems. The blooms remain editable, draggable, and independently selectable. New paper wraps use the existing mesh tie anchor; undo restores the wrap and arrangement. Changing flower presets preserves a custom paper wrap.

Exports are generated locally: PNG (960×1200), looping GIF (480×600, 50 frames at 80 ms), MP4 (720×900, approximately four seconds, native browser recording where supported). Animated exports use their own looping ambient petals and sparkles, not a screen recording of the live editor. GIF uses a 256-color palette. No backend or third-party encoder.

Run `node --test tests/bouquet-export.test.mjs`. Manually verify all seven wrappers, stem dragging and undo, and exported files in desktop Chrome and iOS Safari.

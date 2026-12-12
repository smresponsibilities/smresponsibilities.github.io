# Round 06 — interaction-first craft review

Owner explicitly rejected continued hero-only variations and asked for improvement of interactive experience. Cursor Light was only mildly promising, not approved. OmniScrobbler guide supplies a reference-first process, not a required visual aesthetic. Stop treating cosmetic hero experiments as product UX progress.

## Research applied
- https://vim-adventures.com/ — introduce individual commands through meaningful tasks rather than a dense shortcut reference.
- https://ciechanow.ski/mechanical-watch/ — manipulate the actual thing being explained; isolate detail while retaining system context.
- https://worrydream.com/ExplorableExplanations/ — give the visitor agency to test the explanation.
- https://www.nngroup.com/articles/progressive-disclosure/ — secondary controls stay out of the immediate task.
- https://www.nngroup.com/articles/visibility-system-status/ — show current mode and next operation.
- https://www.nngroup.com/articles/animation-usability/ — motion communicates state and attention, not ambient decoration.
- https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview — purposeful, consistent timing.
- https://www.joshwcomeau.com/animation/css-transitions/ — direct feedback, reduced motion, CSS transition behavior.
- https://mouseless.click/docs/using_mouseless.html — distinguish grid and free-pointer control.
- https://github.com/petoncle/mousemaster — actual hint geometry, labels, recursive navigation, continuous movement.
- https://github.com/rvaiya/warpd — modal keyboard pointer reference.
- https://www.patricksparabox.com/ — each task teaches a new mechanic, avoid filler.
Monkeytype and keybr were opened but returned JS-only or no readable content, not claimed as inspected interfaces. No new full-site visual audit credit.

## Executed local prototype: Practice Studio
A working browser print editor with three original SVG prints, a selectable filmstrip, favourite toggle, square crop and exposure slider. Three progressively different tasks change actual editor state; coordinates are hit-tested against rendered controls, clipped by their container. A separate live 3x clone shows the selected point; it is inert, not a second interactive app. Original 10x30 model from prior round retained. Three presentations: Glass full-label grid, Ink high-contrast grid, Axis edge coordinates with prefix-dependent row labels. Axis is a new information architecture; Glass and Ink are intentionally visual alternatives only. Scoped keyboard handling, immediate next-key feedback, one-pixel nudge, free pointer, Escape/Tab/blur release, assisted selectors/buttons, separate keyboard/assisted counts. Free mode right-click is explicitly illustrative; no native desktop or system input. No generated hero or additional artwork-led landing page. No external assets or dependencies.

## Verified
Chromium: 1440/1280/768/430/390/320; 3 overlays = 18 combinations; 54 successful keyboard task executions including held refinement and nudge, 6 assisted selector tasks, 6 free-pointer movement tests, Escape/Tab, no horizontal overflow or JS errors. At 390 CSS pixels touch emulation passed the first task through three guided keycap taps. At 1440 free pointer selected square crop via actual movement and F, reported illustrative D right-click and changed speed with O. Active initial/prefix/refinement screenshots captured for all three overlays. Fixed focus reset on assisted pointerdown, viewport-dependent simulated hit testing, false progression on unrelated action and mobile artwork sizing. Browser screenshots are local review artifacts. Full production parity, W/S scrolling on overflow, actual physical touch, Firefox/WebKit, screen readers, zoom, formal WCAG, native device verification and production integration not certified. Counts reflect tested guided journeys, not comparative speed/efficiency. No deployment.

## Next gate
Owner review of interactive surface, specifically overlay visual density, edge coordinates, lens placement, tactile feedback, mobile coaching and actual task choice. Do not declare visual approval based on green tests. Axis has a substantially different information layout, not proven better without usability evidence. Existing production branch unchanged outside this design record; preserve all earlier rejection history.

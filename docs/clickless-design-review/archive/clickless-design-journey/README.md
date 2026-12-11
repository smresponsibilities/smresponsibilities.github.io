# Clickless UI craft workflow

Source of process: OmniScrobbler CS-089, recovered artifacts at commit d5de9d0a126aa8e3b4d606c8895e5b63cc90ddd0:
- https://github.com/smresponsibilities/omniscrobbler/blob/d5de9d0a126aa8e3b4d606c8895e5b63cc90ddd0/docs/UI_CRAFT_GUIDE.md
- https://github.com/smresponsibilities/omniscrobbler/blob/d5de9d0a126aa8e3b4d606c8895e5b63cc90ddd0/docs/design-journey/ui-concepts.html
- https://github.com/smresponsibilities/omniscrobbler/blob/d5de9d0a126aa8e3b4d606c8895e5b63cc90ddd0/docs/design-journey/README.md
- https://github.com/smresponsibilities/omniscrobbler/blob/d5de9d0a126aa8e3b4d606c8895e5b63cc90ddd0/docs/implementation_plan.md

The actual OmniScrobbler sheet contains six alternatives and one selected hybrid. Its flight/globe verification screenshot is not proof of the extension's final implementation. Copy the process, not its palette or literal card styling.

## Workflow (repeat until accepted)

1. **Brief and invariants.** One primary job: demonstrate that keyboard addresses reach a screen position. Secondary job: explain and install the utility. Preserve original model, scoped capture, Escape/Tab, assistive paths and separated scores. No new dependencies, remote assets, unverified speed claims, native binaries or platform support. Existing PR 133 stays draft; no merge/deploy.
2. **Reference board.** At least 25 direct visual inspections over the complete research phase, covering exact competitors, desktop tools, physical instruments, editorial/wayfinding systems and precision software. Record URL, actual observed detail, relevant visual mechanism, transfer decision, rejected imitation, and evidence type (text, image, real browser). Prior 100-source text catalog is not a direct visual audit. Never inflate counts. Reference screenshots are not production assets.
3. **Component experiments.** Six structurally distinct studies in one standalone HTML. Use the same real model, same task difficulty, and separate visual philosophies. Compare target selection, next-key cue, region refinement, chrome, typography, states and mobile treatment. Avoid fixed same-wireframe palette variants.
4. **Browser render and blind audit.** Capture initial, prefix, inner/refinement, completion and released states. Desktop 1440/1280, tablet 768, mobile 430/390/320. Open screenshots and critique without the design rationale. Record cropping, alignment, hierarchy, contrast, typography, hit areas, information density and generic elements. Fix reproducible defects then rerender. Use keyboard and touch, focus/blur/Escape/Tab, reduced motion and zoom. Do not label test pass as visual approval.
5. **Component selection.** Record explicit keep/reject/revise per element, with screenshots. Form a Hybrid Study 0 only after useful directions are visible. Owner reviews before production design selection. Keep originals immutable and version follow-ups. Do not ship a hardware imitation, map terrain or fictional software window merely for decoration.
6. **Exact approved anatomy.** Document selected geometry, font roles, actual font files/licensing/fallbacks (no font distribution in review archive), tokens, contrast pairs, state transitions, copy, responsive behavior and explicit exclusions. Write work packages with tests first, preserve existing source contracts and accepted SEO routes.
7. **Implementation packages.** WP1 tokens/typography; WP2 markup/semantic hierarchy; WP3 lab and overlay visual layer; WP4 onboarding/mobile/accessibility; WP5 performance/SEO/social card; WP6 cross-browser and visual regression; WP7 owner review, release decision. Each must record actual changes, exact tested commit, evidence and blockers. Browser support and native release certification are separate.
8. **Exit gate.** Full model/browser/Astro/SEO tests and screenshots; WCAG audit (not claim compliance without evidence), performance measurements, no fabricated stats, no deployment before approval. Record failure recovery and next action in the decision log.

## Round 01: executed

Artifact: [round-01.html](round-01.html), an isolated single-file comparison using the verbatim production model with only its module export removed. No production HTML/CSS/JS changes. Six studies: optical, anodized, cartography, Swiss, native, vector. Local fonts are installed-font stacks, not bundled custom fonts. Reference image sources are not embedded. Target addresses differ to demonstrate positions; difficulty is comparable but no timing study was performed.

Real Chromium rendered 1440, 390 and 320 CSS px; each of six studies passed 300 initial cells, 30 prefix cells, nested selection, keyboard Space center, assisted on-screen button center, Escape and Tab release, zero horizontal page overflow and page errors (18 study/viewport combinations). No Firefox/WebKit, real touch hardware, full native command regression, zoom or screen-reader test of this isolated artifact. Corrected an observed resize-driven reset and outer label overlap by stabilizing status height, guarding resize and sizing labels to actual cells. Screenshots are local review artifacts; source HTML committed separately. The existing production model still needs full cross-browser regression when integrated.

### First visual critique (not approval)
- 01 Optical: actual separate focus-detail pane makes region transition legible. Detail currently displays refinement keys, not a true magnified crop. Dense grid and green HUD still risk a generic sci-fi look.
- 02 Anodized: recessed control well, top edge and tactile key surfaces have a material rationale; faux hardware casing uses too much space. Keep key behavior and material study, not entire casing.
- 03 Cartography: side legend and grid-address typography clarify coordinates; invented topography adds no product meaning. Reject terrain as website background.
- 04 Swiss: editorial title and instructional steps are useful for onboarding/marketing; mini grid is too small to function as the main lab. Keep hierarchy, not miniature display.
- 05 Native: real application context is the strongest way to explain clicking real UI; current static file-window is only illustrative and not convincing enough for release. Retain the production lab behavior and improve target/context contrast.
- 06 Vector: compact inspector explains pointer position; decorative quadrilateral is not a functioning vector edit. Keep readout only if users need it.
- Shared dense rows remain difficult at phone widths. Assisted keys are provided but do not substitute for a complete accessible selector, nor certify mobile visual quality. No hybrid selected yet.

Next design round: component-specific comparison at usable scale: target label, prefix dimming, actual cropped/refined target, key feedback, header/type and real app chrome. Compare at the same desktop and mobile positions. Keep optical focus hierarchy, anodized tactile keys, Swiss instructional hierarchy and native context as candidates, not approved decisions.

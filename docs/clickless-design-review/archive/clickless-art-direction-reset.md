# Clickless art-direction reset — 2026-12-06

Status: all three previous prototypes (A, B, C) rejected by owner. Do not use their layout, artwork, typography or colors as the foundation of the next production redesign. Earlier functionality and green CI remain valid. Research is not visual approval.

## What the existing OmniScrobbler repository actually demonstrates

Sources inspected directly on master:
- https://github.com/smresponsibilities/omniscrobbler/blob/master/RESEARCH.md — Pano Scrobbler and Web Scrobbler are specific working references; broader landscape research distinguishes adjacent UX ideas and direct competitive overlap.
- https://github.com/smresponsibilities/omniscrobbler/blob/master/AGENTS.md — inspect references before implementation; take patterns rather than porting code; write executable acceptance criteria.
- https://github.com/smresponsibilities/omniscrobbler/blob/master/docs/TICKETS.md — CS-057 consolidates shared UI tokens, options navigation and queue visibility. CS-089 names Anodized Cover-Tint, Study 0 and WP-1–WP-7, with acceptance across popup, toast, options and both builds.
- https://github.com/smresponsibilities/omniscrobbler/blob/master/src/ui/cover-tint.ts — deterministic FNV-1a selection from five curated palettes keyed by media kind/title; gradients are title-derived placeholders, not extracted real artwork. Zero network calls. Shared visual behavior across surfaces.
- https://github.com/smresponsibilities/omniscrobbler/blob/master/src/ui/theme.css — dark-first tokens and light parity, shared controls, type roles, state colors, local-only font stacks. Font stack names are not proof that fonts are bundled.
- https://github.com/smresponsibilities/omniscrobbler/blob/master/src/entrypoints/options/App.svelte — desktop rail and mobile tab strip, functional hash navigation rather than decorative navigation.
- https://github.com/smresponsibilities/omniscrobbler/blob/master/src/entrypoints/popup/App.svelte — view/data separation; genuine queue, history, permission and session states.

The referenced implementation_plan.md returned 404 at root and docs/. Original Study 0 research board was not retrieved; do not invent its references or selection process. Transfer the demonstrated principle: choose a product-specific visual mechanism, map it to real UI states, then implement through a coherent shared system. Do not copy OmniScrobbler colors, gradients, or layout.

## Primary design writing and systems consulted

All sources checked 2026-12-06. The following are text-based source inspections unless a visual observation is explicitly stated in the next section. Full article reading depth varied; not an assertion of full visual inspection.

| Source | Extracted principle | Concrete Clickless application |
|---|---|---|
| https://alistapart.com/article/art-direction-and-design/ | Art direction makes meaning, not merely different CSS. | Start with how a screen becomes addressable; reject unrelated wallpaper and slogan-led visual design. |
| https://www.smashingmagazine.com/2018/04/art-directing-web-css-grid/ | Composition expresses the meaning of the subject. | Grid as real mechanism rather than generic bento layout. |
| https://linear.app/now/design-is-more-than-code | Explore problem, concept and execution separately; throwaway code is useful. | Isolate visual interaction studies before production integration. |
| https://linear.app/now/a-design-reset | Redesign foundational hierarchy, balance and density. | Reduce competing UI chrome and inconsistent sizing. |
| https://linear.app/now/how-we-redesigned-the-linear-ui | Establish foundation and test incrementally. | Keep the passing production model and tests intact. |
| https://linear.app/now/behind-the-latest-design-refresh | Iterate on contrast, spacing and action placement. | Create repeatable state/contrast and screenshot review. |
| https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4 | Reference imagery, composition before components, distinct typography roles, one section job. | Do not make another standard hero + cards design; use one dominant functional visual. |
| https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/guidelines | Continuity, contrast, negative space and asymmetry. | Use layout grid for page hierarchy; don't confuse it with native targeting grid. |
| https://www.carbondesignsystem.com/building-blocks/foundations/typography/style-strategies | Productive and expressive typography have different purposes. | Separate display type from compact operational labels and body copy. |
| https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview | Efficient productive motion versus expressive transitions. | Feedback only for selected region, refinement and successful click. |
| https://developer.gnome.org/hig/principles.html | Desktop conventions and focused app structure. | Keep simulated window controls credible and predictable. |
| https://developer.gnome.org/hig/guidelines/ui-styling.html | Consistent Adwaita component styling. | Use restrained native-like hierarchy without implying GNOME/Wayland compatibility. |
| https://developer.gnome.org/hig/guidelines/adaptive.html | Progressive disclosure enables adaptive layouts. | Mobile coordinate practice instead of forcing a tiny desktop into the first viewport. |
| https://learn.microsoft.com/en-us/windows/apps/design/guidelines-overview | Coherent type, materials, layout and icons. | Windows-targeted utility should have coherent desktop affordances, no random unicode chrome. |
| https://developer.apple.com/design/human-interface-guidelines/typography | Typography supports hierarchy and meaningful icon scaling. | Test labels and target legibility at zoom and small widths. |
| https://practicaltypography.com/summary-of-key-rules.html | Body size, leading, measure and face matter together. | Render real copy at mobile widths; avoid 10px marketing paragraphs. |
| https://designsystem.digital.gov/components/typography/ | Typesetting supports readability. | Separate compact coordinate labels from normal readable explanation. |
| https://www.nngroup.com/articles/visual-hierarchy-ux-definition/ | Scale and contrast guide attention. | First glance should reveal active target and next key, not background art or scores. |
| https://www.vitsoe.com/about/good-design | Utility, clarity, honesty and restraint. | Avoid ornamental fake hardware, fabricated stats and meaningless chrome. |
| https://www.figma.com/resource-library/design-tokens/ | Semantic tokens mapped to primitives. | Tokenize active target, next key, completed target, warning and focus. |
| https://www.w3.org/TR/WCAG22/ | Keyboard access, focus and minimum target size. | Scope capture, preserve escape, large-touch alternative to inherently dense cells. |
| https://github.com/IBM/plex | OFL type family including Sans, Mono and Condensed. | Candidate for font evaluation, not a locked choice. Compare actual renders and local self-hosted WOFF2 payload before adoption. |
| https://github.com/monkeytypegame/monkeytype | Immediate unobtrusive practice feedback and focus mode. | Make the first coordinate interaction direct and reduce visual competition. |
| https://shortcat.app/ | Keyboard-driven interaction over existing applications. | Explain real target-selection workflow rather than invent unrelated features. |
| https://github.com/petoncle/mousemaster | Grid hints, continuous movement, click/scroll/drag. | Compare real mechanics, not website style alone. |
| https://teenage.engineering/products/op-1/original/overview | Color-coded controls and symbols communicate operation. | Reserve the signal color for the actual next key/target, not decorative headings. |
| https://jdsimcoe.com/writing/inside-design-at-teenage-engineering | Interview on layered instrument interfaces and color cues. | Explore a software instrument without imitating physical knobs or unnecessary hardware chrome. |

## Visual evidence inspected

These are images inspected through live image retrieval, not full page captures or mobile audits.

- Teenage Engineering OP-1 Field product image: https://assets.teenage.engineering/_img/store/4e13e0389eba1717bf3dcc8d69cf5ae6dc02c9f6f72450f32c78de2212724eb9.webp — tightly aligned keyboard, compact display, color-coded controls, neutral material. Transfer state-linked color and alignment, not the hardware silhouette.
- Braun ET66 reissue: https://onlyonceshop.com/media/pages/product/braun-calculator-white/bb3b46b5b6-1777554760/braun-calculator-white-dieter-rams-04-1017x678-crop-q100.jpg — repeated controls with a single visually distinct equals action. Transfer decisive action hierarchy, not round buttons or retro casing.
- Homerow screenshot (third-party): https://chuhlomin.com/blog/2024/homerow.png — high contrast letter hints attach to existing targets; the OS remains recognizable beneath them. Clickless has a distinct dense grid and must not claim Homerow-like semantic hints.
- Mouseless example (third-party): https://cdn.trendhunterstatic.com/thumbs/554/mouseless.jpeg — simple region division with highlighted target; visual priority is the selection. Do not imply a 3x3 Clickless model.
- Previous Clickless concept A screenshot inspected in container: muted mountain wallpaper, terminal occupying dominant area, tiny operational controls and unrelated orange CTA. The visible first impression was a faux desktop, not keyboard coordinate navigation.

The 25-site direct visual audit requirement is still open. No claim of completion from these four references. No third-party images are included in production or in the new study.

## New experiment: Coordinate Instrument

Visual thesis: a screen becomes an addressable surface. The signature is a live two-letter coordinate plus the transition from whole screen to column to selected region to nested cell and click. Colors have operational meaning; current key and active target use the same signal. Test default/active/prefix/refinement/success/miss/exit, not just idle screenshot.

Initial study uses cool neutral paper, graphite grid and an amber operation signal, standard local fonts. This is a limited interaction study, not an approved design system or final homepage. It uses its own isolated JavaScript and does not replace the production model. Future desktop practice must still include actual existing tasks, free pointer, sharing, accessible selectors and all previously certified functionality. Do not ship the study as a production replacement.

Acceptance for the next production design:
1. Three visual concepts must differ in a product-specific interaction thesis and composition, not only palette. For each, collect initial and active-state screenshots and actual source references.
2. At first glance, a visitor can identify the product, next action and active target; no decorative terminal, wallpaper, score blocks or repeated cards above the key experience.
3. Render font candidates with actual UI labels (I/L/1, O/0, ; , . /) and mobile copy. Check license, actual WOFF2 bytes, fallback and contrast. Do not claim a chosen font based solely on names.
4. Mobile teaching control at least 44px where practical; dense cells must have accessible equivalent. Keyboard capture stays scoped; Escape/Tab, zoom, reduced motion, focus and error states are testable.
5. Verify original grid, nudge, free pointer and challenge suite; preserve source-only install and existing canonical pages; no fake native screenshots or Wayland claims.
6. Owner reviews actual browser-rendered idle and active screens before merge. No public deployment until approval.

## Evidence for the isolated study
Chromium 1440, 390 and 320 px rendered under reduced motion; all three guided coordinate targets completed by keyboard at each width, 300 initial cells, no page errors or horizontal overflow. This does not establish touch, other browser engines, full native parity, production visual quality or final acceptance. The earlier production CI run 47568871191 independently passed the WebKit correction.

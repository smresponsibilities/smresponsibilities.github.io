# Round 07 — Interactive visual-style board

Owner rejected Round 06 (Practice Studio and all overlay directions) and requested real style alternatives, not another redesign based only on tasks. Round 04 B was mildly promising, not approved. No earlier visual foundation is approved.

## Method recovered directly
Read OmniScrobbler's UI_CRAFT_GUIDE.md, implementation_plan.md and design-journey/ui-concepts.html at d5de9d0a126aa8e3b4d606c8895e5b63cc90ddd0. Apply primary job, real references, intentional surface/lighting treatment, typographic hierarchy, real browser screenshot criticism, component selection before production. Do not copy the literal cover tint/popup anatomy into a desktop utility. Its original implementation plan is a post-selection spec, not permission to select a Clickless hybrid without owner feedback.

## Research and application
- https://developer.apple.com/design/human-interface-guidelines/materials — distinguish control and content layers, retain content legibility and transparency accessibility. Opal uses a restrained translucent control frame rather than claiming actual native Liquid Glass.
- https://design.google/library/expressive-material-design-google-research — shape, size, motion, containment and color are coordinated. Color uses asymmetric pastel blocks, dominant document heading and an active-state shape.
- https://spectrum.adobe.com/getting-started/introduction — foundations coordinate across colors, typography, layout, states and components. Use consistent state vocabulary rather than arbitrary decorative cards.
- https://aresluna.org/ui-style-guides/Apple%20Mac/Aqua%20Human%20Interface%20Guidelines%20%282002%29.pdf — historical Aqua push-button reference surfaced in search, not a complete inspected PDF. Aqua studies glossy controls and classic split-pane window proportions; not an OS replica or claim of native support.
- https://www.carbondesignsystem.com/building-blocks/foundations/typography/style-strategies and https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/guidelines — separate productive from expressive type, align functional information. Session emphasizes document tabs and compact horizontal working area.
- https://developer.gnome.org/hig/guidelines/ui-styling.html — visual consistency across controls and appearance modes, no claim of GNOME compatibility.
- https://design-system.service.gov.uk/get-started/focus-states/ — focus needs a visible contrast distinction; not a claim of WCAG certification.
- https://tympanus.net/codrops/2026/07/27/between-print-and-digital-the-making-of-mersis-website/ — print composition, whitespace and material continuity into interactions. Paper applies editorial type and ruled surfaces.
- https://tympanus.net/codrops/2026/09/16/house-of-yellow/ — identity should extend into navigation, buttons and motion. Reuse each style's action vocabulary throughout practice.
- https://tympanus.net/codrops/2026/06/23/podium-building-a-website-where-running-becomes-storytelling/ — restraint and unified visual treatment across type and controls.
- https://tympanus.net/codrops/2026/04/23/building-4wide-turning-distortion-blur-and-motion-into-a-coherent-experience/ — expressive effects balanced against clarity and performance; search excerpt only.
- https://rive.app/use-cases/websites — interactive product explanation; scope demos around real interaction, not passive decorative animation.
- https://uxplanet.org/50-design-styles-every-designer-should-know-for-better-prompting-56c09d55db62 — search excerpt available; full page inaccessible. Not confirmed as OmniScrobbler's original numbered reference.

## Review artifact (local)
Six interactive document-workspace studies and self-contained selector: Opal, Color, Aqua, Session, Paper, Lacquer. Shared tasks: open Field notes, pin it, change reading view. All are actual state changes. Shared original keyboard model, 300 outer regions, 30 prefix regions, inner selection and held refinement with nudge, separate assisted counts, Escape/Tab release. Styles vary surface, type, grouping, chrome, action position and grid-label presentation. They are deliberate style studies with a common comparable task, not six fully distinct production architectures. Lacquer tests the OmniScrobbler optical craft principles without copying its media content. No generated hero, external runtime assets, fake native performance or public release.

Screenshots reviewed: initial, active and refinement desktop comparison; desktop and mobile captured. Local test ledger records 36 style/viewport combinations at 1440/1280/768/430/390/320, 108 keyboard task completions and 36 assisted tasks. Re-executed 1440 and 390 (12 combinations, 36 keyboard tasks, 12 assisted tasks) and switcher; no horizontal overflow or page errors, document overlap assertion passed. These are Chromium simulations, not native validation, real touch, screen-reader, Firefox/WebKit or full production regression. No complete 25-site visual audit in this round. Dense labels and shared layout remain visible weaknesses. Do not claim final visual quality from tests. The next decision is user selection/rejection of visual components and style; no hybrid or production changes before that.

PR 133 remains draft. No deployment.

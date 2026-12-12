# Round 05 — Cursor Light component refinement

Owner feedback: Round 04 Study B (Cursor Light) is "okaysish"; A and C rejected. This is partial directional interest, not approval of the artwork, typography, palette or production design. All earlier directions remain rejected. Preserve the original B for comparison and explore components independently, as OmniScrobbler combined particular elements of Studies 1 and 3 into Study 0. No production replacement or deployment.

Method re-read from pinned OmniScrobbler d5de9d0a126aa8e3b4d606c8895e5b63cc90ddd0 docs/UI_CRAFT_GUIDE.md. Its key mechanics: one primary job, genuine domain references, three optical layers, deliberate typographic roles and pixel inspection. Unlike the initial wide exploration, this round intentionally explores variations within the only promising direction, not three unrelated new identities.

## New research
These observations are based on retrieved text and image references; not complete live website audits. No source art copied into prototype.
- https://developer.apple.com/videos/play/wwdc2025/220/ — layered iconography and gradients that agree with lighting.
- https://developer.apple.com/icon-composer/ — distinct specular highlights, shadow, refraction and layering controls; use believable bevel and directional shadow, not blur everything.
- https://developer.apple.com/design/human-interface-guidelines/app-icons — readable silhouette and optical balance.
- https://m1.material.io/style/icons.html — top-light and contact shadows in product-icon anatomy.
- https://indeed.design/article/building-a-scalable-illustration-system/ — lighting, depth and texture are separate reusable illustration effects.
- https://spectrum.adobe.com/foundations/icons-and-illustrations/illustration — illustrations should form a consistent visual system; make cursor, selection marker and control surfaces agree.
- https://spaces.is/loversmagazine/interviews/sebastiaan-de-with — learn by retracing a designer's process; icons and interface identity are craft, not decorative afterthought.
- https://developer-mdn.apple.com/news/?id=x6bv1a36 — Halide combines digital capability with visual and physical references to manual cameras.
- https://nova.app/ and https://onepagelove.com/nova — a distinctive brand narrative complements actual product presentation; do not invent native screenshots.
- https://www.mixin.agency/cursor-case-study/ — separate company's cursor-shaped visual identity; use the lesson of silhouette consistency, not their logo.
- https://www.janeenser.com/home/2024/8/25/lucid-software-canvas-cursors-brand-marketing-design-system — align marketing cursors with product cursors, retain consistent geometry and accessible variants.
- https://uxplanet.org/50-design-styles-every-designer-should-know-for-better-prompting-56c09d55db62 — style vocabulary, not confirmed original OmniScrobbler article.
- https://obsidianstudio.co/spectral — atmospheric imagery and high-contrast editorial type paired with functional supporting type.
- https://www.undreamstudio.com/projects/black-cream/ — disciplined product imagery and typographic composition.
- https://apps.apple.com/in/app/jumpseat-social-flight-log/id6757955101 — current product description; original archived screenshots remain the verified quality benchmark rather than claiming an exact current visual match.

Additional visual inspection: Nothing Phone (1) campaign screenshot (https://godly.website/website/nothing-838) uses strong negative space, product image and restrained editorial copy; Halide promotional image (https://blakecrosley.com/guides/design/halide) uses an actual camera UI as the visual anchor; Flighty site capture (https://www.supahero.io/hero/flighty) puts actual product screenshot before secondary feature detail; Apple Icon Composer layered image (https://developer.apple.com/cn/download/) distinguishes translucent layers and highlights; Panic Nova screenshot (https://blog.amino.dev/best-ide-for-mac/) ties color and motif to recognizable product identity. These are retrieved images, not verified complete mobile/desktop site captures. The earlier 25-site direct full visual audit remains open.

## New review studies (local artifacts)
- Amber: retains B's dark warm art-centered layout and editorial title, adds explicit extruded faces and inset bevel to the SVG pointer, a controlled metallic reflection, contact shadow and broader ambient shadow. Avoid adopting gold merely for perceived luxury.
- Porcelain: bright gallery layout, cool near-white sculptural pointer, cobalt operational signal, centered serif headline and a horizontal action strip. Different top-to-bottom composition; this is a material/type alternative rather than a claimed new brand.
- Afterimage: cool dark field, spatial trail and selected coordinate motif, sans headline and functional action strip. Grid is illustrative; actual model remains in practice below. Split layout risks generic product marketing; do not select just because it is technically clear.
- Original B retained unchanged in single-file review selector. All three new prototypes share the previously tested lab implementation and original model, not a production replacement. No font files shipped; browser-installed fonts and fallback stacks only. Local Chromium CDP verified Nimbus Roman regular/italic for Amber and Porcelain and Inter Display medium/semibold for Afterimage. User devices can use different fallback faces.

## Verification and decision
Rendered new studies in Chromium at 1440/1280/768/430/390/320px. First expanded run exposed overlapping tablet lab controls (screen intercepted Start). Fixed the practice grid breakpoint to stack at widths <=900px and reran all 18 combinations. Passed 54 guided keyboard task executions, 18 assisted button tasks, 300 initial cells, 30 after prefix, nested region, Space center, Escape and Tab release, no horizontal page overflow or JS errors. Four-view local review selector switching verified. These are browser-simulated tasks, not performance benchmarks; real touch, Firefox/WebKit, WCAG, native and complete production features remain uncertified.

Owner has not approved any material or type choice. Record component-level feedback on cursor shape, material, headline, and layout separately. No Study 0 selected yet. Do not repeat the rejected earlier layouts or merge/deploy. Preserve visual reference history and carry the selected material into actual production interaction only after approval.

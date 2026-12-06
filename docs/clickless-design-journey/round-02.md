# Clickless design journey: round 02 (2026-12-06)

## Owner feedback and decision

Owner rejected all six Round 01 studies. Keep that source as historical evidence only. Do not combine rejected visual directions or declare a hybrid accepted. Production files and approved keyboard behavior stay unchanged.

Round 02 switches from miniature control panels to full-sized homepage experiments. The goal is to compare independent visual identity and product explanation at ordinary website scale.

## Web research: retrieved pages and excerpts

Evidence type: readable web text unless marked image. No full live browser reference audit. These are actual sources consulted in this round; they overlap earlier catalog sources. Inaccessible URLs and JS-only pages are not counted as substantive research. Gallery claims are attributed to third-party publishers, not independently verified.

| Source | Observed mechanism or editorial pattern | Application |
|---|---|---|
| https://panic.com/ | Separate identity for software and game products, short category labels | Avoid one universal SaaS visual language. |
| https://play.date/ | Product presented through its distinctive screen, shape, and playful explanation | One dominant brand visual, not a card collection. |
| https://nova.app/ | Actual editor screenshots and concise native-product proposition | Show product behavior rather than fabricated dashboards. |
| https://culturedcode.com/things/ | Product-first images and distinct introduction/features/install sequence | Quiet surrounding composition. |
| https://raycast.com/ | Keyboard key labels integrated into product presentation | Meaningful keyboard input as visible motif. |
| https://ulysses.app/ | Typographic glyphs foreground a writing product | Derive identity from the product action. |
| https://motion.dev/ | Direct install command and example navigation | Separate technical adoption from the demo. |
| https://figma.com/ | Distinct design and build activities | Explain interaction purpose rather than dumping features. |
| https://cursor.com/ | Concise proposition with real interface imagery and install route | Proof before technical details. |
| https://8bitdo.com/ | Hardware-specific presentation and compatibility copy | Clear platform boundaries, no implied Wayland support. |
| https://keychron.com/ | Physical keyboard catalog and platform labeling | Inspect key form, but don't imitate ecommerce. |
| https://typingclub.com/ | Clear path into practice | First useful action before exhaustive controls. |
| https://superhuman.com/ | In-context product interaction examples | Demonstrate a meaningful pointer action in a familiar context. |
| https://alfredapp.com/ | Keyboard productivity pitch and explicit download/support navigation | Explain shortcut utility directly. |
| https://keyboardmaestro.com/main/ | Automation use cases and overview/trial routes | Separate how it works from installation. |
| https://hammerspoon.org/ | Plain-language explanation of system bridge and exposed capabilities | Accurate native-versus-browser boundaries. |
| https://www.apple.com/pixelmator-pro/ | Product artwork shown in editing context | Real work, not unrelated wallpaper. |
| https://www.inkandswitch.com/ | Interactive Tenfold piece created with research technology | Brand graphic can be interactive using the real model. |
| https://explorabl.es/ | Learning through play | Short guided challenge rather than manual-first onboarding. |
| https://worrydream.com/ExplorableExplanations/ | Active exploration rather than passive reading | Put a usable experiment inside explanation. |
| https://ciechanow.ski/mechanical-watch/ | Mechanism demonstration and color-coded explanation | Explain spatial hierarchy through actual input. |
| https://www.joshwcomeau.com/animation/ | Motion techniques and performance comparisons | Restrict motion to meaningful transitions. |
| https://www.nngroup.com/articles/progressive-disclosure/ | Progressive disclosure article | Show only next action initially. |
| https://www.nngroup.com/articles/first-impressions-human-automaticity/ | First-impression article | Review screenshot before reading explanatory notes. |
| https://www.gov.uk/service-manual/design | Service-design resource index | Use testable task and accessible control patterns; not a brand template. |
| https://www.designsystems.com/space-grids-and-layouts/ | Layout and spacing resource | Consistent alignment and spacing roles. |
| https://crosssonic.com/case-studies/swiftpress-website | Case study describes motion-led explanation of an otherwise invisible keyboard product | Demonstrate overlay behavior before install. |
| https://piermontstudios.com/case-studies/product-development/resend | Case study describes proof paired with prose and documentation navigation | Ground claims in actual behavior. |
| https://blog.spline.design/how-resend-uses-spline-for-3d-design | Case study describes a tangible brand motif | Explore a recognizable pointer motif without copying cube. |
| https://ploy.ai/blog/interactive-website-examples | Curated examples of interaction and actual product demos | One useful interaction, not gratuitous motion. |
| https://tellane.com/examples/interactive-product-demos | Third-party examples organized by demo placement | Decide whether demo belongs in hero or below it. |
| https://screenrove.com/landing-pages?hero_layout=interactive | Catalog filtered by interactive demo | Candidate discovery only; not individual inspection. |
| https://uxplanet.org/ui-design-styles-explained-670cfabdf430 | Explains several visual styles and their origins | Avoid treating style labels as finished identity. |
| https://onepagelove.com/nova | Historical Nova layout case, screenshot listing | Consider full-width product imagery, not a copied starfield. |
| https://opendesignmd.com/designs/nova-app/ | Third-party static capture analysis of typography and contrast | Compare actual measured type and UI; mobile not established. |

Visual image retrieval (five observations across five references; no complete site visual audit):
- https://images.refero.design/styles/refero.design/image/97be8693-cbf8-4654-a05f-f42d47b4667e.jpg — Playdate screenshot: vivid yellow product is dominant against gray; one understandable visual.
- https://csscreme.com/showcase/raycast.png — historical Raycast screenshot: large red diagonal graphic, centered white copy; use identity concept rather than copy glow or composition.
- https://horoguides.com/tw/downloads/bestchose/pic/pic_con/202209/202209191504265976.jpg — Ciechanowski watch article screenshot: plain editorial layout with interactive diagram.
- https://shot.huntscreens.com/ — retrieved Mouseless landing screenshot (third-party): gradient with editor visual; reject generic gradient hero.
- https://images.squarespace-cdn.com/content/v1/607068324bc1a16479086cc3/83662056-92a0-433e-9ffe-70ff602f7941/things3.jpg — Things screenshot: white background, real device screenshots and brief copy.

The 25-site deep direct visual audit is still open. Do not conflate these images, text retrieval and previous rounds with full-page browser inspections.

## Round 02 prototypes

Three isolated standalone HTML review artifacts (poster.html, gallery.html, explainer.html) created locally with a shared verbatim production model minus its module export. Source code, screenshots, test report and comparison supplied as chat artifacts. No design accepted. No third-party images embedded.

1. Poster: warm paper, black heavy display text, yellow illustration of a pointer, three clickable practice targets. Stronger silhouette and brand character, but demo is artificial and giant pointer can be decoration rather than proof.
2. Gallery: cool blue-gray workspace and serif titles; photo-library simulation with original SVG illustrations. Still resembles the rejected faux-desktop approach; mobile label wrapping and target placement need work. Do not carry it forward without substantial structural change.
3. Explainer: white editorial composition, red state color, steps beside a spatial exercise. Clear teaching structure but not yet a distinctive full brand. Candidate educational section rather than assumed homepage.

Shared interaction: real 300-cell geometry, two-character selection, refinement state and center click. Practice targets are snapped to cell centers at initialization so the center-click lesson is deterministic; this is not a realistic arbitrary-target accuracy benchmark. Keyboard events are scoped to the practice surface, not the entire website. Target clicks via the model advance a local practice exercise only. No system pointer control. Installed-font stacks, not bundled font delivery. 

Verification: Chromium 1440, 1280, 768, 430, 390, 320 px. All 18 study/viewport combinations passed 300 initial cells, 30 prefix cells, nested-selection mode, three keyboard target completions, one assisted-button completion, Escape/Tab release, no horizontal page overflow or JS errors. Full-page desktop and 390px mobile screenshots generated and inspected; active-state viewport captures generated. Corrected target center alignment before retesting. Full-page screenshot capture can temporarily resize the viewport and reset the scoped exercise; active-state screenshot uses viewport capture. No Firefox/WebKit, real device touch, WCAG certification, production parity, performance or native release claim.

## Next gate

Do not choose a winner by passing tests. Refine brand marks, type and visual art direction; review actual screenshots and obtain owner approval. Consider a genuine full-page interaction demonstration only if the target geometry and focus/accessibility can be implemented without intercepting normal browsing. No merge/deployment.

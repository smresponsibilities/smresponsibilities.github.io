# Round 08 — Reference benchmark reset (partial research checkpoint)

2026-12-06. All rounds 01–07 are rejected, including Cursor Light. No prior visual foundation or hybrid is approved. PR #133 was verified OPEN and DRAFT on branch `docs/clickless-keyboard-alternatives` at `310e3fa6e62bd1c4e4e6d052ddadc8286e880522` before this documentation-only change.

## Evidence, not implementation

Retrieved OmniScrobbler's UI_CRAFT_GUIDE.md, implementation_plan.md, design-journey/README.md, ui-concepts.html, theme.css, cover-tint.ts and PopupView.svelte. The full concept HTML was fetched, but its textual inspection was selective due to output length. Visually inspected the full concept sheet and all nine upload screenshots plus browser-evidence/final_step_8.png (11 images). The last screenshot depicts a flight/globe interface, not the completed extension popup. README omits the Risograph Manga Print and Phosphor Terminal studies, which are visible in the actual sheet. Study 0 combines #3's cover-tinted shell, pill navigation and artwork rows with #1's spotlight, serif plate, stepper and status stamps. The approved exclusions (domain dot, backend chips, command footer and initials) are as important as the retained components.

Read the Clickless journey README and rounds 04–07; the same task/layout with revised colors, decorative cursor artwork, faux hardware, fictional workspace and disconnected demo have all failed. No production code changes. The existing model (public/clickless/model.mjs) has ten column keys `asdfghjkl;`, thirty row keys `qwertyuiopasdfghjkl;zxcvbnm,./`, 300 initial cells, 30 after first key, adaptive inner cells based on parent dimensions, Space click at center, held refinement key with one-pixel directional nudge and click on release, Backspace reversal, Escape cancellation, and free mode. Preserve these semantics. Scope capture; do not replace native behavior with browser-specific claims.

## Visual ledger

30 distinct external retrieved image captures were inspected (not 30 independent live sites or philosophies). Related captures are labelled. No real external-browser interaction was performed. Source pages and images may be third-party captures. Observed evidence is separate from transfer proposals.

| Group | Reference and source | Observed image | Transfer / reject |
|---|---|---|---|
| Precision | [Homerow](https://www.websitehunt.co/websites/homerow) | Compact yellow hints attached to visible controls | Position association, not element-based targeting |
| Precision | [Shortcat](https://www.macg.co/logiciels/2022/07/shortcat-lapp-qui-controle-macos-uniquement-au-clavier-est-de-retour-avec-une-nouvelle-beta-130253) | Hints and floating search list preserve surrounding Finder | Keep guidance separate; no search replacement |
| Precision | [Halide](https://thesweetsetup.com/apps/the-best-third-party-camera-app-for-iphone/) | Focus peaking follows visible content edges; spare black controls | Meaningful selective attention, no camera imitation |
| Precision | [Flighty](https://www.geekhampton.com/gh-blog/2024/7/31/prep-your-tech-for-travel) | Map stays visible above a compact operational sheet | Retain spatial context, no decorative map |
| Precision | [Raycast](https://scottwillsey.com/raycasting/) | Selected row, subdued adjacent text, temporary surface | Clear active mode, no command palette clone |
| Precision | [Homerow settings](https://bicycleforyourmind.com/three_goodies) | Quiet grouping, selected sidebar, native controls | Move secondary settings away from primary task |
| Precision | [Mouseless](https://www.trendhunter.com/trends/mouseless) | Simple divided screen and centered labels | Address readability; no copying competitor grid |
| Precision | [Nova](https://www.01net.it/sviluppo-codice-mac-editor-nova-panic/) | Light Go To Line field above dark editor | Temporary guidance, no mock code editor |
| Learning | [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) | Exploded layers preserve geometry, part colors, simple slider | Transform parent region into detail; no watch motif |
| Learning | [Patrick's Parabox](https://steambase.io/games/patricks-parabox/info) | Inset edges express nested regions | Preserve parent-child continuity, no game world |
| Learning | [Vim Adventures](https://marcuswalsh.ie/2018/05/02/getting-started-with-vim.html) | Letters are actual traversable terrain | Commands teach through consequences, no pixel art |
| Learning | [The Pudding](https://pudding.cool/author/michelle-pera-mcghee/) | Rhythm diagram and illustrated editorial identity agree | One graphic language for explanation and operation |
| Learning | [Evolution of Trust](https://github.com/webcompat/web-bugs/issues/57933) | Single start action framed by hand-drawn network | First action obvious, no unrelated mascots |
| Learning | [Learnable Programming reference](https://1023.io/p5-inspector/) | Code grouped by concept with subtle highlight | Map command to effect, no simulated editor |
| Learning | [Monkeytype](https://www.sitejabber.com/reviews/monkeytype.com) | Sparse mono type, prominent measured result | Genuine feedback only; no fabricated metrics |
| Learning | [Google Fonts tester](https://www.whatfontis.com/blog/everything-you-need-to-know-about-google-fonts/) | Specimen dominates compact control area | Show actual affected object, no font-editor clone |
| Identity | [Press Play On Tape](https://www.awwwards.com/sites/press-play-on-tape) | Black oversized type, circular letters, yellow stripe | Recognizable address glyph system, no giant filler text |
| Identity | [KKPK](https://www.awwwards.com/sites/kkpk) | Arrow-like marks, asymmetric type hierarchy | Consistent selection glyph, no services layout |
| Identity | [makemepulse](https://www.csswinner.com/details/makemepulse/14661) | Layered imagery and sparse dark field | Layer operational states, no random collage |
| Identity | [Martin Laxenaire](https://www.linkedin.com/posts/princepal_stumbled-upon-the-portfolio-ofmartin-laxenaire-activity-7399367447654535168-Q_8y) | Radial geometry and slanted type across layouts | Repeated visual grammar, no spectacle obstructing tasks |
| Identity | [Munich 1972](https://www.munich72collected.com/post/pictograms-for-munich-1972-poster) | Repeated pictogram angles and bounds | Consistent construction of operation marks, not copied symbols |
| Identity | [Vignelli 1972 map](https://www.antiquemapsandprints.com/products/new-york-subway-guide-massimo-vignelli-new-york-city-transit-authority-1972-map-p-6-108546) | Simplified route geometry and quiet labels | Reduce irrelevant spatial information, no terrain |
| Identity | [1978 map listing](https://www.swanngalleries.com/auction-lot/massimo-vignelli-1931-2014-.-subway-system-map._6AD4993B46) | Separate legend and headline; related map capture | Place guidance outside field if useful |
| Identity | [Müller-Brockmann 1971](https://fr.pinterest.com/pin/josef-mllerbrockmann-swiss-style--457185799673654897/) | Segmented concentric arcs, quiet supporting type | Selection progression creates rhythm, not decorative rings |
| Identity | [Müller-Brockmann 1955](https://grafagallery.com/products/strawinsky-fortner-berg-reprint) | Diagonal geometric hierarchy, sharp contrast | Grayscale structure, no tilted functional labels |
| Restraint | [Things hero](https://blakecrosley.com/guides/design/things) | One icon, short title, one action | Concise introduction, no icon-led hero clone |
| Restraint | [Things upcoming](https://www.bellebcooper.com/blog/Things3) | Date groups, flat list and fine dividers | Use type and alignment instead of cards |
| Restraint | [Ableton Live](https://jitteryjackal.com/blog/ableton-live%E3%81%AE%E9%AD%85%E5%8A%9B-%E3%80%9Cdaw%E5%AE%9F%E7%BF%92%E9%83%A8%E5%B1%8B%E3%80%9C/) | Real clips in a grid of operational units | Region boundaries must mean something, no fake timeline |
| Restraint | [Rive editor](https://www.linkedin.com/posts/piotrciereszynski_motiondesign-riveapp-uianimation-activity-7198967051078553600-RJgB) | Vivid object stands out from tool chrome | Dominant focus, no state graph imitation |
| Restraint | [Figma shortcut sheet](https://www.scribd.com/document/686789242/Figma-Cheat-Sheet) | Consistent key/action columns | Clear pairing, no wall of shortcuts |

## Text research (selected, not a 100-source completion claim)

- [Superbright / Design Systems International](https://designsystems.international/work/superbright/identity-system-and-website): demonstrate capabilities in interactions, not merely symbolic brand graphics.
- [Exat microsite](https://tympanus.net/codrops/2026/04/10/the-exat-microsite-pushing-a-typography-showcase-to-new-creative-extremes/): variable type participates in the actual specimen interaction.
- [MERSI / FLOT NOIR](https://tympanus.net/codrops/2026/07/27/between-print-and-digital-the-making-of-mersis-website/): composition and project transitions share editorial logic.
- [Nod](https://tympanus.net/codrops/2024/11/26/case-study-nod-coding-bootcamp/): geometric language derives from coding subject rather than a template.
- [House of Yellow](https://tympanus.net/codrops/2026/09/16/house-of-yellow/): motion, navigation and brand remain coherent.
- [Podium](https://tympanus.net/codrops/2026/06/23/podium-building-a-website-where-running-becomes-storytelling/): common visual texture across hero and functional controls.
- [Studio Build / DEMO](https://www.studio.build/case-studies/demo): construction rules and alignment unify flexible typographic identity.
- [Dondre Green](https://tympanus.net/codrops/2025/01/07/case-study-dondre-green/): focused item remains sharp while background recedes.
- [Stefan Vitasović](https://tympanus.net/codrops/2025/03/05/case-study-stefan-vitasovic-portfolio-2025/): offset grid and natural transitions.
- [Apple focus and selection](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection/), [motion](https://developer.apple.com/design/human-interface-guidelines/motion), [keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards): feedback, multiple inputs and distinct focus state.
- [Carbon motion](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview): distinguish fast productive movement from expressive moments.
- [Radix accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility), [Primer focus](https://primer.style/accessibility/design-guidance/focus-management/), [Spectrum states](https://spectrum.adobe.com/page/states/): focus lifecycle and input distinction.
- [Poster House Swiss Grid](https://access.posterhouse.org/exhibition/swiss-grid-2/), [Müller-Brockmann interview](https://www.eyemagazine.com/feature/article/reputations-josef-muller-brockmann/): the grid supports a message, not rigidity for its own sake.

## Gate decision

Incomplete: 100 genuinely relevant sources individually studied, comprehensive real external browser inspection, six new fully interactive prototypes, six-way grayscale comparison, state screenshots and archive of final prototypes. The visual research threshold is met as image capture count, not live-site audits. No new production or prototype code is committed because the user explicitly requires the benchmark first. No prior direction has been reinstated. No merge or deployment.

## Extension — deliberately unrelated disciplines (2026-12-06)

This batch is text/source-excerpt research, not extra visually inspected screenshots. Each proposal is an experiment, not an approved style. Product feature work is isolated in [Clickless PR #10](https://github.com/smresponsibilities/clickless/pull/10).

| Source | Mechanism | Unexpected combination / experiment | Reject |
|---|---|---|---|
| [Dance Notation Bureau](https://www.dancenotation.org/labanotation-fundamentals/) | Shape, level and timing encode movement | Labanotation + pointer refinement: short marks express direction and hold duration in a live lesson | Literal dance staff or obscure symbols |
| [Ohio State dance notation](https://dance.osu.edu/research/dnb/resources) | Shape, shade, length and placement each encode separate dimensions | Keep target, mode, hold and direction visually independent | Color-only feedback |
| [Jacquard loom, Computer History Museum](https://www.computerhistory.org/storageengine/punched-cards-control-jacquard-loom/) | A sequence of punched cards produces a pattern | Weaving + keyboard: successful selections build an original procedural pattern in the demo | Decorative punch-card frame |
| [National Museums Scotland](https://www.nms.ac.uk/discover-catalogue/the-jacquard-loom-innovation-in-textiles-and-computing) | Textile-making and computation share a mechanism | Explain command composition through a finished tangible outcome | Loom illustration detached from interaction |
| [Smithsonian punched cards](https://www.si.edu/spotlight/punch-cards/punch-cards-before-tabulating-machines) | One card corresponds to a row of weave | Show successive input decisions as meaningful stages | Retro computer skin |
| [Science Museum loom](https://collection.sciencemuseumgroup.org.uk/objects/co8405056/jacquard-hand-loom) | Pins pass through holes or stop | Reveal only remaining valid choices after prefix | Fake mechanical controls |
| [Cooper Hewitt Pen](https://www.cooperhewitt.org/new-experience/designing-pen/) | One tool collects and manipulates real exhibit objects | Museum collecting + Clickless: choose distinct exhibits and create a collection with hints or grid | Fake OS or photo editor |
| [Local Projects museum case](https://localprojects.com/work/interactive-installations/turning-visitors-into-designers/) | Interaction carries meaning beyond the exhibit | Real resulting collection as completion feedback | Invented engagement metrics |
| [Cooper Hewitt using the Pen](https://www.cooperhewitt.org/2015/03/05/using-the-pen/) | Different pen ends perform different roles | Distinct semantic and spatial modes with consistent affordances | Hardware replica |
| [Open Steno](https://www.openstenoproject.org/) | Chords expand to words and actions | Stenography + two-letter addresses: opt-in expert chord experiment | Default chord activation or speed claims |
| [Plover beginner guide](https://plover.wiki/index.php/Beginner%27s_Guide/en) | Simultaneous strokes and dictionary | Study sequential versus simultaneous selection | Mandatory multiple-key holds |
| [Plover steno model](https://plover.readthedocs.io/en/latest/api/steno.html) | Stroke as a discrete data unit | Visualize input sequence separately from output | Steno alphabet in mainstream labels |
| [Learn Plover glossary](https://opensteno.org/learn-plover/glossary.html) | Keyboard rollover limits simultaneous strokes | Preserve sequential fallback for ordinary hardware | Claim universal rollover |
| [Learn Plover steno order](https://opensteno.org/learn-plover/lesson-2-steno-order.html) | Ordered representation of chords | Explicit order-independent experiment only, not existing grid change | Ambiguous commit timing |
| [Bill Buxton marking menus](https://www.billbuxton.com/ContextAnim.html) | Novice visible menu transitions into learned gesture | Show full address initially; optional quiet practice view for expert users | Hide essential targeting cues by default |
| [Kurtenbach/Buxton study](https://www.tandfonline.com/doi/abs/10.1207/s15327051hci0801_1) | Shared novice/expert operation | Same commands in lesson and independent practice | Unsupported learning superiority claims |
| [Adobe JKL dynamic trimming](https://helpx.adobe.com/in/premiere/desktop/edit-projects/trim-clips/perform-j-k-l-dynamic-trimming-in-trim-mode.html) | Shuttle direction and stopping produce an edit | Film editing + free pointer: use explicit motion/stop feedback in a timing study | Video editor clone or new default JKL semantics |
| [Ableton clip launching](https://www.ableton.com/en/live-manual/12/launching-clips/) | Selected and running are separate states | Distinguish selected, pending and confirmed click | Fake music playback |
| [Novation Launchpad session](https://userguides.novationmusic.com/hc/en-gb/articles/23731420256018-Using-Launchpad-X-s-Session-mode) | Visible window of larger grid has a boundary | Show parent/refinement relationship with exact geometry | Hardware panel skin |
| [what3words](https://support.what3words.com/en/articles/1519298) | Unique short addresses for areas | Location language + Clickless: address as identity, not arbitrary serial number | Copy their vocabulary or proprietary algorithm |
| [FIDE notation](https://handbook.fide.com/chapter/E01pre2014) | Stable rank/file address | Chess coordinates + persistent region learning | Chessboard-themed marketing |
| [Bertin visual variables experiment](https://www.mdpi.com/2220-9964/7/11/427) | Shape, size and background affect perception | Compare prefix-match signaling in monochrome | Excessive simultaneous visual channels |
| [Cockburn et al. focus/context survey](https://doi.org/10.1145/1456650.1456652) | Overview+detail, zoom and cue-based designs differ | Compare in-place narrowing with adjacent detail | Distort actual click coordinates |
| [Small-screen focus/context study](https://pubmed.ncbi.nlm.nih.gov/17080806/) | Context preservation can matter on small screens | Test mobile parent context instead of shrinking full 300-label grid | Generalize scatterplot results to all users |
| [Unfoldable visualization survey](https://doi.org/10.1111/cgf.70152) | Information can be revealed incrementally | Only reveal additional labels when useful | Motion unrelated to user action |
| [Art of Noise, Associate Studio](https://www.associate.studio/artofnoise) | Responsive typography reacts to sound | Typographic identity reacts to keyboard prefix and completion | Decorative audio or sound-only feedback |
| [V&A Wayfinding](https://segd.org/projects/va-wayfinding/) | Navigation hierarchy spans complex galleries | Quiet address signage at functional boundaries | Literal map or museum signs |
| [Pentagram New York at Its Core](https://www.pentagram.com/work/new-york-at-its-core) | Distinct weights organize separate galleries | Mode identity through typography while retaining shared mechanics | Three unrelated palettes |
| [Museum of Moving Image signage](https://segd.org/projects/dynamic-visibility-signage-wayfinding-system-for-museum-of-moving-image/) | Layered visibility guides attention | Experiment with disappearing nonmatching labels | Translucency at the expense of contrast |
| [Shape-Tape](https://www.maris.design/work/tim-augsburg) | Textile exhibition links spatial storytelling and custom type | Pattern-generation demo with a coherent visual identity | Textile decoration |
| [Tab Studio, Biographies](https://tabstudio.eu/work/biographies-of-people-and-things) | Fragmented alphabets form identity | Address fragments combine into an original typographic wordmark | Impaired label legibility |
| [Bartosz Ciechanowski, Sound](https://ciechanow.ski/sound/) | Explain an invisible physical process interactively | Show the consequences of selection, not a staged product animation | Copy diagrams |

32 newly recorded source rows (some related sources corroborate a single mechanism). These are not 32 new independent visual inspections. Research remains incomplete against the full 100-source deep-study gate. No new design approved. Existing 30 external visual observations and all rejection records retained.

### High-priority unexpected combinations

1. **Collecting + spatial selection**: a real curated collection grows as users select objects; semantic hints on actionable objects and the grid for arbitrary placement. Product is the interaction, not the chrome.
2. **Weaving + address grammar**: operations generate an evolving pattern, with each key's consequence visible. Compare restrained geometric output to tactile paper, not six skins of one pattern.
3. **Movement notation + editorial explanation**: use distinct marks for direction, duration and commitment, then transition to independent practice with the same commands.
4. **Wayfinding + focus/context**: typography and label placement establish identity; stable addresses remain intelligible as irrelevant labels disappear.
5. **Marking menus + stenographic learning**: optional expert shortcuts only after measured keyboard rollover, conflict and cancellation validation. Existing sequential behavior is always available.

Do not implement a chord feature, alternate default shortcuts, or publish a new website until separately validated. No prototype screenshots or visual approval claimed for this batch.


## Extension 2 — optical, sculptural, typographic and ludic systems

Evidence tier: retrieved source descriptions and search excerpts, not newly inspected browser screenshots. Image queries did not return usable image results in this pass. No prior reference removed. All observations below describe source mechanisms, and proposed transfers are unbuilt experiments. Source rows are distinct pages, not necessarily independent projects or full deep reads.

| Source | Mechanism described by source | Clickless experiment | Exclusion |
|---|---|---|---|
| [MuirMcNeil: TypeCon 2016](https://muirmcneil.com/project/typecon-2016/) | Content controls emphasis within modular type and background constraints; motion increments correspond to dot pitch | Design a variable address alphabet and wordmark from shared construction units; functional glyphs stay conventional | Illegible dot labels |
| [TypeCon: Resound process](https://www.typecon.com/news/archives/4907) | Custom parametric type system creates controlled layering | Compare prefix-match layers and static monochrome | Count related coverage as independent philosophy |
| [MuirMcNeil: TenPoint specimen](https://muirmcneil.com/project/tenpoint-specimen/) | Repeated open cells create increasingly detailed text at constant point size | Reveal letter detail as a graphic identity transition | Blur live selection labels |
| [MuirMcNeil: TenPoint system](https://muirmcneil.com/project/tenpoint/) | Counterforms, outlines, dots and layers register on one grid | Build separate decorative and accessible typography roles | Ship proprietary font without permission |
| [DIA: Nuits Sonores](https://the-brandidentity.com/project/dia-studio-builds-a-generative-tool-that-makes-nuits-sonores-pulse-2) | Generative identity designed for moving, interactive and static formats, avoiding predictable rave motifs | One rule set for posters, motion and website based on selection state | Generic neon/glitch |
| [DIA: Chaumont Biennale](https://d1s1.com/studio/DIA/chaumont-biennale) | Kinetic typography expresses the exhibition's viral theme | Motion grammar derived from valid key sequence | Meme imagery or distracting random movement |
| [Pentagram: MIT Museum](https://www.pentagram.com/work/mit-museum-exhibitions) | Nine graphic approaches extend a common identity around scientific content | Distinct semantic, grid and free-motion visual anatomies with common typography and controls | Same layout with nine palettes |
| [Bluecadet: MIT Museum](https://www.bluecadet.com/work/mit-museum) | Each interactive follows its gallery's own design language | Develop complete interaction and visual identity together | Decorative immersive installation that hides real operation |
| [Pentagram: What Counts](https://www.pentagram.com/work/what-counts) | Combinations of graphic units generate evolving portraits | Local optional session artwork from completed actions, not keystroke logging | Personal data collection |
| [Pentagram: Thingworld](https://www.pentagram.com/work/thingworld/story) | Character construction and modified sub-brand characters link exhibition parts | Develop original graphic family for three navigation modes | Copy culturally specific glyphs as ornaments |
| [Pentagram: Inequalities](https://www.pentagram.com/work/inequalities-at-triennale-milano) | Data-driven identity links graphics to exhibition subject | Use actual completed selections as graphic inputs | Fake performance numbers |
| [Pentagram: Mushrooms](https://www.pentagram.com/work/mushrooms-the-art-design-and-future-of-fungi?page=2&query=exhibitions&rel=search) | Tactile organic and technical language coexist | Branching route-history illustration in a bounded demo | Generic organic blobs |
| [Pentagram: Gimme More](https://www.pentagram.com/work/gimme-more?page=0&query=exhibitions&rel=search) | Light and shape represent the boundary between material and immaterial | Make overlay visibly distinct from underlying content by edge and contrast | Glass for its own sake |
| [Pentagram: Cartier](https://www.pentagram.com/work/cartier) | Archival print typography influences recessive exhibition text | Study distinctive supporting typography without ornamental controls | Luxury branding imitation |
| [Exploratorium: Colored Shadows](https://annex.exploratorium.edu/xref/exhibits/colored_shadows.html) | Overlapping light changes the color of remaining shadow | Test isolating candidate regions by subtracting competing visual signals | Color-only state cues |
| [Exploratorium: Moire Patterns Table](https://annex.exploratorium.edu/xref/exhibits/moire_patterns_table.html) | Interference emerges when repeating patterns overlap | Artwork generated by two address layers as a completed-action reward | Moire over live labels or flicker |
| [Exploratorium: Shadow Colors](https://annex.exploratorium.edu/xref/exhibits/shadow_colors.html) | Context affects perceived color | Audit overlay contrast over diverse backgrounds, with opaque label fallback | Assume a transparent theme is readable everywhere |
| [Science Museum: Chladni plates](https://collection.sciencemuseumgroup.org.uk/objects/co6013/chladni-plates-chladni-plates) | Sand reveals otherwise invisible vibration patterns | Generate a still geometric trace from selected positions in practice | Audio dependency or false physical simulation |
| [EU K4P: Life is Motion](https://knowledge4policy.ec.europa.eu/projects-activities/life-motion_en) | Visitors create patterns in a resonance installation | A personal, exportable abstract artifact as feedback | Biometric data |
| [Rafael Lozano-Hemmer: Pulse Room](https://www.lozano-hemmer.com/artworks/pulse_room.php) | Participant input translates into individual lamps | Each completed selection leaves a quiet discrete mark in optional practice history | Pulse tracking or continuous flashes |
| [MAC Montréal: Pulse Room](https://macm.org/en/collections/oeuvre/pulse-room/) | One bulb represents the recorded rhythm of a participant | Clear one-action-to-one-result correspondence | Same artwork copied |
| [Rafael Lozano-Hemmer: Pulse Garden](https://www.lozano-hemmer.com/pulse_garden.php) | Many previous inputs coexist in an installation | Show a sequence of actual practice actions as a cumulative composition | Collect other users' data |
| [Daniel Rozin: Wooden Mirror](https://www.bitforms.art/artwork/wooden-mirror-1999) | Image formation through a physical grid | Make an original tile field whose surface changes when addressed | Literal wood-panel app skin |
| [NYU: Rozin interview](https://itp.nyu.edu/adjacent/issue-1/what-s-with-the-mirrors-danny-rozin/) | Material form is central to the artwork | Choose a material metaphor only when its behavior is functional | Fake tactile shading everywhere |
| [MIT Tangible Media: inFORM](https://tangible.media.mit.edu/project/inform/) | Dynamic affordances and constraints through a shape display | Candidate targets gain visible prominence; invalid choices recede | Inventing actual haptic capability |
| [MIT: Radical Atoms](https://tangible.media.mit.edu/project/radical-atoms/) | Speculative material that changes with computational information | Let interaction state determine shape rather than adding static cards | Treat research vision as commercially available technology |
| [Bartosz Ciechanowski: Curves and Surfaces](https://ciechanow.ski/curves-and-surfaces/) | Manipulable diagrams expose curvature and parameterization | Show actual pointer movement and position; compare linear and accelerated motion | Fake physics or metrics |
| [Studio375: Ten Years Away](https://tympanus.net/codrops/2026/07/08/ten-years-away-designing-an-interactive-comic-for-studio375s-tenth-anniversary/) | Comic grammar changes web structure beyond illustrations | Sequential illustrated instruction whose panels react to real commands | Scroll hijacking |
| [Codrops: Vivid](https://tympanus.net/codrops/2026/09/15/vivid-turning-a-visual-experiment-into-an-interactive-webflow-experience/) | Visual composition becomes responsive to user interaction | One restrained material reaction to a confirmed action | GPU effects on every key |
| [Denis Avramenko: From Motion to Meaning](https://tympanus.net/codrops/2026/08/13/from-motion-to-meaning-denis-avramenkos-approach-to-interactive-design/) | Typography shifts across collections while retaining common identity | Dynamic type system for mode identity | Styling modes so differently users cannot transfer learning |
| [Lax Chee: Lax Space](https://tympanus.net/codrops/2025/09/23/lax-space-designing-with-duct-tape-and-everyday-chaos/) | Everyday duct tape motivates experimental art direction | Test physical assembly logic, e.g. two address marks join on commit | Random tape texture |
| [Pell Mell](https://tympanus.net/codrops/2026/03/27/pell-mell-crafting-a-visual-exploration-platform-with-editorial-rhythm/) | Type and restrained interactions unify visual browsing | Editorial pacing across instruction and practice | Blank oversized hero |
| [Weisdevice](https://tympanus.net/codrops/2025/10/22/weisdevice-crafting-a-glitched-out-world-between-2d-3d-and-sound/) | Chaotic creative identity balanced with usability | Confine expressive artifacts outside operational overlay | Glitching labels |
| [Gorogoa: App Store story](https://apps.apple.com/us/mac/story/id1444662446) | Illustrated panels can be rearranged and zoomed into to reveal logical connections | Nested scenes and region refinement retain context; actual puzzle only if it teaches targeting | Copy art or invent target coordinates |
| [Puzzle Genome: Gorogoa](https://puzzlegenome.org/en/games/gorogoa/) | Panels serve as containers, windows and layers | Compare region zoom with context-preserving layer reveal | Count corroboration as separate design |
| [Baba Is You onboarding analysis](https://teemo.dev/game-design/baba-is-you/systems/onboarding-and-first-session/) | Spatial arrangement teaches word rules | Teach selection through a small real consequence before introducing more keys | Replace the pointer model with puzzle grammar |
| [International Orienteering Federation: control descriptions](https://orienteering.sport/iof/rules/control-descriptions/) | Standardized symbols describe target location | Distinguish stable address from nearby visual landmark | Copy official symbols or make users decode jargon |
| [Stronghold: Routesetting](https://strongholdclimb.com/ep/routesetting/) | Hold colors distinguish routes; tags distinguish starting points | Distinguish remaining path by labels, shape and contrast | Color-only target differentiation |
| [Getty: Experimental Theater](https://www.getty.edu/research/exhibitions_events/exhibitions/bauhaus/new_artist/body_spirit/theater/) | Schlemmer's costume studies couple body, geometry and stage | Design movement, selection and completion as three acts with shared geometric vocabulary | Human-shaped decorative mascots |
| [Oskar Schlemmer estate: Triadic Ballet](https://www.schlemmer.org/triadic-ballet) | Three-part choreography provides organizing structure | Mode changes have clear transitions and visual boundaries | Literal stage or costume simulation |
| [Design Reviewed: Matchbox labels](https://designreviewed.com/format/matchbox-labels/) | Small print format drives disciplined miniature illustration and typography | Design the tray icon, wordmark and hint labels at actual size before enlarging into hero | Vintage effects that harm tiny-text readability |

41 additional source rows, of which some corroborate the same project. These are not 41 independent visual audits. Combined with previous 30 image observations and 32 cross-disciplinary text rows, the three ledger tables now contain 103 entries before deduplication; earlier selected text research is separate. This is not proof of 100 independent sources deeply studied.

### New concept experiments (not yet prototypes)

- **Counterform** — MuirMcNeil x museum graphics: address-derived modular brand grammar, regular readable label layer, selection changes negative space. Strongest for website identity and shared native styling. Test monochrome and 16px output.
- **Resonance print** — Chladni plates x matchbox printing: target choices build a compact original abstract print with no manufactured statistics. Practice action and final result are same artifact, not hero plus widget. Test whether it teaches real grid selection.
- **Moving relief** — Rozin x inFORM: low-relief selection surfaces rise only for valid targets; active keys remain conventional and readable. Test shadow contrast and instant reduced-motion replacement.
- **Window within window** — Gorogoa x optical experiments: a real selected region becomes an aligned detail without losing its parent frame. No invented zoom coordinates. Compare against plain baseline for accuracy.
- **Three acts** — Schlemmer x MIT Museum: mode-specific choreography (hint reveal, spatial refinement, free movement) shares construction rules but not one wireframe. Test whether users know current mode without reading explanatory text.
- **Route marks** — climbing route setting x orienteering: stable target addresses with next-key feedback using redundant shape/text cues. No fake map, no route animation across irrelevant screen regions.

### Component review gates

Compare type construction, label silhouette, label collision handling, focus and selected state, parent/child transition, confirmed action, cancellation, mobile-assisted control and grayscale structure separately. Never alter target geometry to accommodate artistic treatment. Keep reduced-motion parity; do not introduce rapid luminance changes or privacy-invasive input histories. A local demo artifact may contain chosen region coordinates, but must not record arbitrary typing or native app contents.

No prototype code, production changes, merge or deployment in this research batch. Native feature PR #10 remains separate.

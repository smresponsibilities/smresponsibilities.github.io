# Round 11 — six reference-led design studies

Status: unapproved browser prototype at `/clickless/round-11.html`. The production `/clickless/` page, styles and native runtime are unchanged. No deployment approval, merge or design selection is implied.

## What is in this round

The six studies use different source structures, type hierarchies, content rhythms, art placement, colour systems and practice layouts—not a shared page recoloured six times. Each uses original, hand-authored local SVG artwork; no generated image service, remote image, copied logo, font or reference artwork is embedded. CSS and markup are local to the review route.

| Study | Research mechanism translated | Page anatomy and art treatment | Guardrails |
|---|---|---|---|
| ASTRA — Vanishing field | Round 08 archer-focus study and editorial publication hierarchy | Warm-paper poster: compressed ink headline, vermilion serif counterpoint, halftone archer print with concentric target rings, data strip, numbered three-move grammar, full-dark field-note statement, dark active plate, row-led release index | Anonymous figure, not a sacred character or combat scene; no reference layout, image, logo or palette copy |
| VAYU — Address ribbon | A visible key → region → point sequence; TextLoom's keyboard-to-weave mechanism | Midnight full-stage woven ribbon in <code>textPath</code> address keys, coral/cyan overprint ribbon, floating A/Q key tiles, kinetic address strip, three-step score, dark side-rail lab, coral release block | No sound, loom simulation, generative output or motion-dependent instruction |
| TRIVIKRAMA — Three scales | Met-to-Walters scale-change reference and the screen → region → point hierarchy | Apricot museum field guide: serif title with italic counterpoint, bronze/patina carved-relief triptych with stepped frames, exact 10×30 grid and opened 1×9 refinement row, three wall-label chapters, field-guide pull quote, side-rail vitrine practice, placard release | The name describes three visual scales, not a three-key command; no sacred figure is used; relief is an original abstract study |
| SANJAYA — Field report | Evidence/uncertainty distinction and the boundary between coordinate targeting and semantic hints | Aubergine night broadsheet: margin case notes, large serif report title, carved-line night panorama with observation instrument, ochre moon, engraved ridges and one vermilion measured region, evidence ledger, dispatch pull quote with observed/not-claimed notes, report rail and stamp | No prophecy, screen reading, semantic provider or universal accessibility claim; semantic hints remain experimental and outside this demo |
| MANTHAN — Research edition | Stable parent bounds with changing local context; publication and print references | Indigo art-book cover: <code>textPath</code> address register ring, churn rings and broken wave arms, misregistered overprint, nested central square states, contents register, editor's note, curved-surround side lab, colophon | Concentric art is an original abstract print, not a ritual image or literal myth illustration |
| VISHVAKARMA — Instrument sheet | Accurate 10-column × 30-row address geometry and measured explanation | Drafting-paper engineering plate: exact 10×30 screen grid, column and row key registers, selected region leader, enlarged 1×9 refinement cells with the model's real clamp formulas, one-pixel nudge detail, numbered callouts, title block, measured side-rail test bench | The drawing describes the existing model; it is not fictional hardware, native settings or an ancient-technology claim |

The source record is [Round 08, especially extensions 7–10](round-08-reference-benchmark.md), with the earlier atlas preserved in [Round 10](round-10/atlas.html). Live reference pages inspected in this review loop were [Nous Research](https://nousresearch.com/), [Communication Arts — Fabric Museum: TextLoom](https://www.commarts.com/project/37573/fabric-museum-textloom), [The Walters Art Museum — Vamana](https://art.thewalters.org/object/25.260/) and [Bartosz Ciechanowski — Mechanical Watch](https://ciechanow.ski/mechanical-watch/). Transfer decisions stay narrow and original.

## Blind audit loop and fixes

The composed routes were rendered in the chat browser at desktop 1280 and phone 402 CSS pixels for all six studies; practice panels, statement blocks and release areas were inspected behind the same renderer. The standalone SVGs were opened as SVG documents and corrected where labels collided. That review produced these concrete changes in addition to the reference-led redesign:

- ASTRA's lab resolve `background:var(--ink)` against its own redefined `--ink`, which had turned the panel cream with cream text; it now uses an explicit ink surface, a single-column control rail and a distinct statement section.
- SANJAYA's lab sat inside a CSS grid with `margin-inline:auto`, shrinking its field to roughly 200 px beside the action rail; it now spans both columns with the field and rail at usable widths. A dispatch block was added between the ledger and lab.
- VAYU, TRIVIKRAMA and MANTHAN labs moved from a single full-width field with controls below the fold to side-rail layouts on desktop; field height is capped at 500 px. MANTHAN's curved control surround now clears its top buttons.
- The study switcher moved from a fixed bottom overlay, which covered content and footer in screenshots, into the sticky review toolbar, with a compressed two-row toolbar on phones.
- The review toolbar's select was allowed to shrink at 320 px so no study overflows horizontally; this was found by the browser test at 320 px and fixed in the toolbar.
- A single document `<h1>` now names the review page; each study's display title is an `<h2 class="study-title">`. The raw HTML therefore satisfies the site-wide one-H1 audit while each rendered study keeps its own named section. The page carries canonical, description, Open Graph and Twitter metadata, and the audit suite treats this noindex review route as non-indexable.
- The on-screen keypad deduplicates column keys that are also row keys, fixing the duplicate `[data-key="a"]` failure caught by the browser test in Firefox.
- `tests/clickless-round-11.browser.mjs` is wired into `.github/workflows/clickless-lab.yml` for Chromium, Firefox and WebKit; CI is the authoritative record for the automated pass/fail and uploaded screenshots. After the 320 px toolbar fix and keypad de-duplication, that step passed in all three browsers on this branch.

## Behavior contract

- A fresh route renders the selected study with its practice panel hidden; no address labels exist in the DOM until the user opens practice, which instantiates the shared `public/clickless/model.mjs` and reveals 300 outer address labels.
- The first address key narrows the field to 30 labels; the second enters the model's adaptive inner region. Backspace reverses the model's existing stages; Escape and Tab remove active labels and release field capture.
- Space in the selected region previews a center click. A held refinement key and a directional nudge retain the model's existing one-pixel behavior; releasing the held key previews a click. Free mode retains H/J/K/L movement, F/D click previews, W/S scroll previews and U/O speed adjustment. These are local browser-state demonstrations only: no operating-system pointer, click or scroll event is sent.
- Touch can select a visible address and continue through its refinement. The labeled column/row picker and optional on-screen keyboard provide alternatives to tiny touch labels; the keypad de-duplicates repeated key letters.
- Left/right arrows change study only outside the focused practice field and other interactive controls. The URL's `variant` parameter is updated for selection, supports browser back/forward, and defaults to ASTRA.
- The notice, link copy and status text distinguish the browser simulation from the native desktop utility. Windows remains primary; macOS and Linux X11 are described as experimental; native Wayland is not claimed. Semantic element hints are not simulated as shipped behavior.
- Reduced-motion preferences shorten transitions, stop the two ticker tracks and disable smooth scrolling. No autoplay, sound, tracking, remote assets, new dependency or persistent practice history is introduced.

## Audit status and remaining limits

The browser test covers all six anatomies, initial label absence, 300 → 30 → refinement → 0 transitions, keyboard and touch selection, the region picker and on-screen keys, URL switching, reduced motion, page errors and overflow at 320, 390, 430, 768 and 1440 px, saving screenshots when `CLICKLESS_EVIDENCE_DIR` is set. Screenshots are reviewer evidence, not design approval.

A browser practice surface cannot prove native pointer control, native platform support, actual screen-reader usability, contrast on every underlying desktop, or semantic-provider behaviour. Fonts are local system stacks; no custom font files are bundled. The local field's visible labels are intentionally not 300 tab stops; the region picker and on-screen keys remain the assistive alternatives and need keyboard/screen-reader and real-device review. The six working names and SVGs are prototype material, not a production rename or cultural/rights clearance.

## Fierce Forms editorial editions

The gallery now includes a wide bronze Bhairava portrait, a close Chamunda
bust with a margin colophon, and a full-length Durga plate with a vertical
Latin title. Mahakala joins them in the continuous-tone relief series.
Bhairava retains its Kathmandu Valley, Nepal provenance. The source photographs
and catalog references remain in the Fierce Forms collection.

At 200%, the former screened reliefs showed hard tonal steps around Bhairava’s
forehead ornament, Chamunda’s eyes, and the smaller stone details on Durga and
Mahakala. The new reliefs use a continuous three-stop tone curve at native
resolution. The launch SVGs embed a photographic layer and outline the
shaped Devanagari and Latin titles. These editions use the 600–625 px museum
copies already committed on the branch. High-resolution print review is pending.

Rebuild with `python scripts/build-clickless-editorial.py` using Pillow,
Inkscape, Noto Sans Devanagari and DejaVu Sans. The gallery delivers lossless
WebP reliefs and offers lossless PNG downloads. The prior screened SVGs are
retained in the collection archive. The browser review covered the new assets,
original comparison, download, and filtering in Chromium at 1440, 390, and
320 px. The Round 11 practice studies were outside this editorial pass.

## Generated campaign art

`public/clickless/round-11/campaign/` contains two original ImageGen studies
for the Clickless launch. The wide basalt hero is the lead asset. The
portrait sandstone poster uses a diagonal lintel to break the headline.
Both depict fictional sculptures. The Devanagari catalog and its museum
provenance apply to Fierce Forms, a separate collection.

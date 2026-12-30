# Master ChatGPT Prompt Bible: All Assets (New + Old), Composition, Crop Maps & Nous Nitpicks

Date: 30 December 2026  
Branch: `clickless/fierce-plates`  
Post-processing lab: [`fx-press-studio.html`](../fx-studies/fx-press-studio.html) · [`scripts/fierce-edition/fx_lab.py`](../../../scripts/fierce-edition/fx_lab.py)  
Related docs: [`fierce-mythology-deep-dossier.md`](fierce-mythology-deep-dossier.md) · [`fx-lab-recipes-and-audit.md`](fx-lab-recipes-and-audit.md) · [`indian-nous-blind-audit-and-prompts.md`](indian-nous-blind-audit-and-prompts.md) · [`live-source-field-notes.md`](live-source-field-notes.md)  

This document is the **single end-to-end production spec** for generating **every** visual asset in ChatGPT (`gpt-image-1` / ChatGPT image generation) — covering **new fierce-mythology plates, upgraded legacy Clickless heroes, the original Fierce Forms 6-pack, the original `edition.json` 6-pack, the remaining repo archive, and the complete Nous-parity brand/feature/merch system**.

Every prompt specifies:
1. **Original (OG) reference** to inspect or attach directly in ChatGPT (museum URL + repo path + FX proof).
2. **Exact Nous benchmark parallel** and **pre-fix nitpick** (what ChatGPT gets wrong by default, already fixed inside the prompt).
3. **Full-image canvas size & composition blueprint** (native ChatGPT ratios: `1536×1024` landscape, `1024×1536` portrait, `1024×1024` square).
4. **Exact multi-viewport crop coordinates** (desktop, tablet, mobile, OG `1200×630`, square thumb) plus CSS `object-position`.
5. **Post-ChatGPT FX pass** (`fx_lab.py` / `fx-press-studio.html` recipe so no raw AI sheen ever ships).

---

## 0. Global ChatGPT Workflow & Universal Locks

### Paste Procedure (Best Consistency in ChatGPT)
1. **Generate one batch per ChatGPT conversation thread** (keeps darkroom texture, paper tooth, and black point locked across sibling images).
2. **Attach the OG reference image** listed in each card (museum photo or existing repo plate) and add: *"Match the silhouette integrity, historical proportions, and surface age of the attached reference — do NOT copy museum background sweeps, mat borders, white margins, or baked captions."*
3. **Never let ChatGPT render titles, Devanagari, numbers, or logos** into master artwork. Place every word in HTML/CSS/SVG using the exact safe zones below.
4. **Never ship a raw ChatGPT PNG.** Run every output through [`fx-press-studio.html`](../fx-studies/fx-press-studio.html) or [`scripts/fierce-edition/fx_lab.py`](../../../scripts/fierce-edition/fx_lab.py) (toner scatter, percentile black crush, Atkinson 1-bit, Bayer 8×8 Riso, or Sobel slit-burn).

### Universal Style Lock (Prepend Verbatim to Prompts `A*`, `B*`, `C*`)
```text
GLOBAL PRESS LOCK — Identical underground 1970s darkroom, film stock, and print press across this entire series. Real pitted mineral stone, oxidized bronze, or raw cotton-rag/wasli fiber grain; coarse silver-gelatin and photocopy/risograph ink texture; deep crushed soot-black shadows (#06070A); stark bleached bone-cream highlights (#EFE6D4); AT MOST ONE dominant ink pigment wash per plate (zero rainbow soup). Brutal chiaroscuro, harsh raking flash, frame-breaking tension. Zero smooth digital airbrushing, zero glossy 3D CGI, zero comic-book outlines, zero neon cyberpunk glow, zero polite SaaS minimalism, zero borders, zero white margins, zero baked text, zero letters, zero numbers, zero logos, zero watermarks.
```

### Universal Negative Block (Append Verbatim)
```text
Avoid: text, letters, Devanagari, numbers, signature, logo, watermark, frame border, white scan margin, museum plinth, gray studio backdrop, glossy gold foil, shiny plastic armor, inflated cartoon fangs, cute mascot proportions, symmetrical tourist-postcard centering, smooth gradients, purple/pink SaaS glow, headlamp/goggles/doctor mirror, steampunk gears, dot-grid stationery, modern UI overlays.
```

### Global Homepage Palette Discipline (Fixes Rainbow Chaos)
- **Main site / primary release mode (Obsidian + Bone + Wet Sindoor):** ground `#06070A` · mid `#4A433D` · bone `#EFE6D4` · single accent `#C82A1E` (`#8E2218` poster band).
- **Alternate Atropos Xerox release mode (one release page only, never mixed on homepage):** ground `#05070C` · toner cyan `#0D8CFF` · bleached paper `#F6F9FC`.
- **Archive monograph wing (`Fierce Forms`):** individual 2-ink plate colors allowed per card, strictly inside the uniform poster grid (`11.5%` dark header · `1fr` plate · `16.5%` bottom band, **no** `lengthAdjust="spacingAndGlyphs"`).

---

## 1. Master Nitpick Pass: Real Nous vs. Default ChatGPT Failure Modes

Every rule below is drawn directly from [`live-source-field-notes.md`](live-source-field-notes.md), [`atropos-banner.jpg`](atropos-banner.jpg), [`hermes-agent-banner.png`](hermes-agent-banner.png), and our blind audits of `photo-1.jpg` and Round 2:

| # | Real Nous Standard | How ChatGPT Fails by Default | Exact Fix Baked Into Prompts Below |
| --- | --- | --- | --- |
| **1** | **Tight frame-breaking crop** (`atropos-banner.jpg`, `mission-duo-1`, `Hermes 3` — elements bleed brutally off edge) | Pulls camera back to show a whole statue on a neat museum pedestal centered in empty gray | Specify exact edge cuts (*"crown top clipped off frame, wrist cut cleanly off bottom-right"*) + forbid pedestals/margins |
| **2** | **Hard silhouette survival at 24px & 1-color** (booklet pp. 9–10, Agent shirt) | Fills every inch with busy jewelry micro-noise that collapses to mush when thresholded | Protect 35–45% pure `#06070A` void + bold primary shape contours; test every hero with `FX-03 Atkinson 1-Bit` |
| **3** | **One narrative action per frame** (`Atropos` cutting thread, `Hermes` in flight) | Static symmetrical "portrait facing camera" with zero verb or tension | Every scene prompt names ONE kinetic verb: *splits open eye*, *flicks discus*, *tears threshold*, *stretches hide*, *watches ridge* |
| **4** | **Physical substrate tooth** (Karborn wax crayon on cotton rag + 23k red-gold leaf; Atropos midtone toner scatter) | Smooth airbrushed midtones that scream "AI slop" instantly | Prompt explicit print/stone flaws + ALWAYS post-process with midtone-weighted grain (`4·L·(1-L)`) |
| **5** | **Dedicated empty HTML typography zone** (`sanjaya-art-direction.md`, `atropos` right-side void) | Puts glowing flames/ornament behind headline zone so HTML text becomes illegible | Every landscape prompt locks exact dead-void coordinates (e.g. `x: 0–42%` empty `#06070A`) |
| **6** | **Cohesive dark menace across sibling plates** | Makes one card bright yellow/cheerful (old `MAHAKALA` bug) or flips art styles per prompt | Lock identical `[GLOBAL PRESS LOCK]` + dark `#06070A`–`#0B0C18` void ground across all Fierce Forms siblings |
| **7** | **Uniform type weight across poster series** (fixes `photo-1.jpg` stretched `KALI`) | Bakes warped fake lettering inside the image | Master images stay 100% text-free; wrap with fixed CSS/SVG grid (`66px` uniform cap-height + flanking `ACC.` index) |
| **8** | **Zero kitsch props** (no headlamps, goggles, floating holographic grids, neon HUDs) | Invents literal sci-fi tech gadgets when told "keyboard pointer tool" | Keep mythic art purely ancient/tactile; communicate `10×30 → 1×9 → 1px` through **HTML/SVG overlays** and the 6 clean feature diagrams (`D03`) |

---

## 2. Standard Crop Maps (ASCII Visual Guides)

Apply the matching crop blueprint to **every** prompt card referencing `MAP-L`, `MAP-P`, or `MAP-S`.

### `MAP-L` — Landscape Master (`1536×1024`, 3:2)
```text
+-------------------------------------------------------------------+
| (0,0)                  FULL 1536 x 1024                           |
|  +---------------------------+---------------------------------+  |
|  |  EMPTY TYPE / VOID ZONE   |      HERO SUBJECT / ACTION      |  |
|  |  x: 0..640 (0-42%)        |      x: 640..1536 (42-100%)     |  |
|  |  pure #06070A or bare rag |      focal anchor: (1060, 440)  |  |
|  +---------------------------+---------------------------------+  |
|  -- OG 1200x630 crop: y=108..914 (center-biased; keep head/beam)  |
|  -- 16:9 hero crop:   y=80..944  (1536x864)                       |
|  -- Mobile 4:5 crop:  x=690..1509, y=0..1024 (819x1024 -> type    |
|                       stacks ABOVE image, never over face!)       |
+-------------------------------------------------------------------+
```
*(Flip horizontally `x: 896..1536` empty void when a card explicitly specifies `void-right`.)*

### `MAP-P` — Portrait Master (`1024×1536`, 2:3)
```text
+-----------------------------+
| y: 0..176   (11.5%) HDR BAR |  <- HTML/SVG Devanagari + CLICKLESS 0N/26
|-----------------------------|
| y: 176..1282 (72%) ART BAY  |  <- Subject occupies 78-88% bay width;
|   focal head/action center: |     bottom 8% kept clean (no plinth!)
|   (512, 540..660)           |
|   NO critical details in    |
|   outer 6% L/R bleed        |
|-----------------------------|
| y: 1282..1536 (16.5%) BAND  |  <- HTML/SVG solid color band + uniform title
+-----------------------------+
-- 3:4 poster crop:   y=85..1450 (1024x1365)
-- 1:1 square thumb:  y=140..1164 (1024x1024, protects head + crown!)
-- 16:9 teaser strip: y=340..916 (eyes/action band only)
```

### `MAP-S` — Square Master (`1024×1024`, 1:1)
```text
+-----------------------------+
|   8% outer quiet margin     |
|   +---------------------+   |
|   |   MAIN SILHOUETTE   |   |  <- Safe inside r <= 410px from (512,512)
|   |   center (512,512)  |   |     survives circle mask (seal/avatar)
|   +---------------------+   |     AND 16px-256px favicon downscale!
+-----------------------------+
```

---

## 3. Group A — Flagship Hero Scenes (NEW + Upgraded Legacy)

### `A01` · Basalt Eye-Crop + Wet Sindoor *(Upgrades Legacy `basalt-hero.webp`)*
- **OG refs:** Repo `public/clickless/round-11/campaign/basalt-hero.webp` · FX proof [`basalt-hero-atropos-xerox.webp`](../fx-studies/picks/basalt-hero-atropos-xerox.webp) (**9.4/10**) & [`basalt-hero-atkinson-1bit.png`](../fx-studies/picks/basalt-hero-atkinson-1bit.png) (**15 KB**)
- **Nous parallel:** `mission-duo-1` + `atropos-banner.jpg`
- **Canvas & map:** `1536×1024` · **`MAP-L` (`void-left`)** · CSS `object-position: 74% 38%`
- **Crops:** Desktop 16:9 `y:80..944` · OG `1200×630` `y:110..914` · Mobile 4:5 `x:670..1490, y:0..1024` (eyebrow + sindoor slash centered) · Square `x:512..1536`
- **Post-FX:** `fx_atropos_xerox` (blue campaign) OR `fx_atkinson_1bit` (15 KB bone/black mode) OR raw high-contrast sindoor master
- **ChatGPT prompt:**
```text
[GLOBAL PRESS LOCK] 1536x1024 landscape (3:2). Extreme asymmetrical macro close-up of an ancient weathered dark basalt carved face (fictional austere temple guardian, NOT a named living temple deity), positioned strictly in the right 58% of the canvas (x=640..1536). Cropped brutally from mid-crown to upper lip — upper headdress jewels and right ear slice cleanly off the top and right edges. Harsh raking overhead strobe carves deep chisel scars, moss pits, and micro-fractures in stark bone-cream (#EFE6D4) against dead black eye sockets and cheek cavities (#06070A). ONE raw imperfect vertical smear of matte wet sindoor-vermilion pigment (#C82A1E) between the eyebrows is the ONLY color in the entire image. Left 42% (x=0..640) dissolves sharply into heavy grainy soot-black void reserved completely empty for giant condensed HTML typography. [Negative Block]
```

---

### `A02` · Sandstone Guardian Low-Angle *(Upgrades Legacy `sandstone-poster.webp`)*
- **OG refs:** Repo `public/clickless/round-11/campaign/sandstone-poster.webp` · FX proof [`sandstone-sobel-slit.webp`](../fx-studies/picks/sandstone-sobel-slit.webp) (**8.8/10**)
- **Nous parallel:** `Hermes 4.3` low-angle armored monumental gaze
- **Canvas & map:** `1024×1536` · **`MAP-P`** (custom top-band variant: `y:0..310` kept open cream-bone or void sky for giant HTML `CLICKLESS`!) · CSS `object-position: 50% 62%`
- **Crops:** Poster 3:4 `y:80..1445` · Mobile 9:16 `y:0..1536` · 1:1 `y:260..1284` (keeps jaw + lintel diagonal) · 16:9 teaser `y:420..996` (eyes + ear ornament)
- **Post-FX:** Keep warm sandstone + bruised indigo shadow, OR `fx_sobel_slit` (release poster only — keep slice below `y=360` so type stays legible!)
- **ChatGPT prompt:**
```text
[GLOBAL PRESS LOCK] 1024x1536 portrait (2:3). Dramatic worm's-eye low-angle shot looking up at a carved ancient sandstone temple guardian (dvarapala-style stern face, thick sculpted mustache, carved circular ear disc, stone bead harness) emerging below a sharply tilted diagonal temple cornice lintel running from lower-left (x=0,y=720) to upper-right (x=1024,y=360). Top 24% of frame (y=0..360) is completely empty bare fibrous bone-cream paper (#EFE6D4) reserved clean for giant black condensed HTML title — NO clouds, NO ornament above the cornice edge. Deep bruised indigo shadow (#1C244A) pools under the guardian's collarbone and lintel overhang; sunlit sandstone grain pops in harsh warm bone (#E8D9BE). [Negative Block]
```

---

### `A03` · Shiva Third-Eye Fire (`Kamadahana`) *(User Requested #1)*
- **OG refs:** **Attach** `Met 78255` CC0 ([link](https://www.metmuseum.org/art/collection/search/78255)) · Study also restricted B&W `Met 78248` ([link](https://www.metmuseum.org/art/collection/search/78248) — crispest beam geometry) · FX proof [`kama-burn-sindoor-xerox.webp`](../fx-studies/rad-myth/kama-burn-sindoor-xerox.webp) & [`kama-burn-atropos.webp`](../fx-studies/rad-myth/kama-burn-atropos.webp)
- **Nous parallel:** `Atropos` violent focal strike + decisive thread-cut
- **Nitpick fixed:** Old 1890 litho puts Shiva tiny in center surrounded by busy green forest & bystanders; v2 crops tight on **Shiva + razor diagonal eye-beam + burning archer silhouette**, kills polite bystander clutter and top color chart.
- **Canvas & map:** `1536×1024` · **`MAP-L`** (`void-left` upper sky above beam) · CSS `object-position: 62% 44%`
- **Crops:** Desktop 16:9 `y:80..944` · OG `1200×630` `y:140..946` (keeps third eye + full beam diagonal + exploding archer) · Mobile 4:5 `x:560..1380` (head + third-eye origin + beam start) · Square `x:460..1484`
- **Post-FX:** `fx_photocopy_brutal` (sindoor `#D62D1F`) OR `fx_atropos_xerox` (cyan fire)
- **ChatGPT prompt:**
```text
[GLOBAL PRESS LOCK] 1536x1024 landscape (3:2). Inspired by 1880s monochrome Calcutta woodcut-lithographs (reference Met 78248/78255, zero green forest clutter, zero spectators). Severe low-angle nocturnal chiaroscuro: on the right third (x=900..1460, y=160..960), an austere ash-smeared Himalayan ascetic sage with wild matted hair sits cross-legged on dark leopard hide, face turned sharply three-quarters left. His vertical forehead third eye splits violently open, firing ONE razor-straight blinding cone of incandescent white-and-sindoor flame (#F7EFE0 core, #D62D1F edge scatter) diagonally down-left straight to (x=220, y=820), detonating a small falling silhouetted archer into swirling black charcoal embers and white ash streaks. Upper-left quadrant (x=0..720, y=0..460) stays crushing empty soot-black void (#06070A) for HTML typography. Heavy xerox midtone scatter, scorched ink grain. [Negative Block]
```

---

### `A04` · Krishna Flicking `Sudarshana Chakra` Beheading Shishupala *(User Requested #2)*
- **OG refs:** Primary story *Mahabharata* (Sabha Parva — 101st insult) · Discus-in-flight motion ref **attach** `Met 37953` CC0 ([link](https://www.metmuseum.org/art/collection/search/37953)) · FX proof [`varaha-discus-sindoor.webp`](../fx-studies/rad-myth/varaha-discus-sindoor.webp)
- **Nous parallel:** `Atropos` clean surgical cut + `Hermes` high-velocity trajectory
- **Nitpick fixed:** Typical calendar art crowds 50 colorful kings in a bright marble palace. Kill the crowd — isolate **ONE raised finger, ONE blazing serrated spinning disc horizontal trajectory, ONE shadowed falling king** across cavernous pillar darkness.
- **Canvas & map:** `1536×1024` · **`MAP-L`** (empty top-center band `y:0..290` above discus arc for HTML type!) · CSS `object-position: 50% 52%`
- **Crops:** Desktop 16:9 `y:90..954` · OG `1200×630` `y:170..976` (full horizontal flight path!) · Mobile 4:5 `x:700..1520` (raised finger launching disc!) · Square `x:420..1444`
- **Post-FX:** `fx_photocopy_brutal` (sindoor trail `#D62D1F`) OR `fx_sobel_slit` (metal white-on-black trajectory!)
- **ChatGPT prompt:**
```text
[GLOBAL PRESS LOCK] 1536x1024 landscape (3:2). Savage high-contrast woodcut-and-xerox battle frame inside a vast cavernous ancient carved-stone pillar hall drowned in deep black shadow (NO bright palace crowds). Anchored on the right edge (x=1080..1480), a calm fierce dark silhouette figure raises ONE right hand with a poised upright index finger — just launched from that fingertip, ONE blazing razor-serrated metal spinning discus (Sudarshana Chakra, sharp triangular sawteeth around its rim) streaks horizontally leftward across the open pitch-black center (y=520), trailing violent white speed scratches and ONE thin jet of wet sindoor red (#C82A1E). On the far left edge (x=60..420), the dramatic silhouetted head and crown of an arrogant king cleanly detach at the exact instant of impact (tasteful stark silhouette/shadow cut, zero splatter-gore cartoon). Entire upper third (y=0..300) stays empty crushed soot-black void for HTML typography. [Negative Block]
```

---

### `A05` · Vishnu / Rahu Eclipse Bisection *(User Requested #2b — `Mission Duo 2` Twin)*
- **OG refs:** **Attach** `Cleveland 1971.61` CC0 ([link](https://www.clevelandart.org/art/1971.61)) · FX proof [`rahu-head-atropos.webp`](../fx-studies/rad-myth/rahu-head-atropos.webp) & [`rahu-head-sobel-slit.webp`](../fx-studies/rad-myth/rahu-head-sobel-slit.webp)
- **Nous parallel:** `mission-duo-2` (dark profile + radiating strands + luminous sphere!)
- **Canvas & map:** `1536×1024` · **`MAP-L` (`void-right`: empty `x=960..1536`!)** · CSS `object-position: 34% 46%`
- **Crops:** Desktop 16:9 `y:80..944` · OG `1200×630` `y:110..914` · Mobile 4:5 `x:110..930` (massive Rahu head + crescent orb + discus edge) · Square `x:40..1064`
- **Post-FX:** `fx_atropos_xerox` (cobalt `#0D8CFF` void)
- **ChatGPT prompt:**
```text
[GLOBAL PRESS LOCK] 1536x1024 landscape (3:2). Stark electric-cobalt and obsidian xerox plate (one ink: #0D8CFF cyan-blue over #05070C pitch black and #F6F9FC stark white). Anchored on the left 60% (x=80..940), a colossal carved-stone fanged demon head (Rahu, wild bulging eyes, flaring carved crown, wide grinning jaws) hovers mid-swallow of ONE radiant bleached-white crescent moon orb directly at its mouth. One blinding sharp-edged serrated solar discus slices cleanly straight across its severed serpent neck (y=680), exploding coarse toner spray outward into darkness. Right 40% (x=960..1536) is dead pure black void (#05070C) completely clear for crisp white HTML typography. [Negative Block]
```

---

### `A06` · Atropos-Twin: Xeroxed Cyan Stone Pointing Hand (*Tarjani*)
- **OG refs:** Direct composition benchmark [`atropos-banner.jpg`](atropos-banner.jpg) *(do NOT trace pose — original carved Indian stone hand!)*
- **Nous parallel:** Exact `atropos-banner.jpg` slot + Clickless pointing-control metaphor
- **Canvas & map:** `1536×1024` · **`MAP-L` (`void-right`: empty `x=940..1536`)** · CSS `object-position: 34% 44%`
- **Crops:** Desktop 16:9 `y:80..944` · OG `1200×630` `y:100..904` · Mobile 4:5 `x:120..940` (pointing index finger + distant silhouette!) · Square `x:0..1024`
- **Post-FX:** `fx_atropos_xerox` (add diagonal corner black slab!)
- **ChatGPT prompt:**
```text
[GLOBAL PRESS LOCK] 1536x1024 landscape (3:2). Direct brutal photocopier duotone flooded solely in electric cyan-blue toner (#0D8CFF), dead void black (#05070C), and violently bleached paper white (#F6F9FC). Diagonal macro close-up entering from the lower-left corner: a weathered ancient Indian carved dark-stone hand with pitted stone pores and cracked knuckles poised fiercely with the single index finger pointing sharply up-right toward (x=760, y=280) — wrist sliced cleanly off the bottom-left edge. Far back behind it at (x=920, y=310), ONE tiny flattened pure-black human silhouette with zero face detail dissolves into heavy midtone toner scatter. Right 38% (x=980..1536) drops into pure pitch-black void reserved clean for white editorial HTML typography. [Negative Block]
```

---

## 4. Group B — ALL Legacy Assets Upgraded (`photo-1.jpg` 6-Pack + `edition.json` 6-Pack + Old Repo Archive)

### B1. Legacy Fierce Forms 6-Pack (`photo-1.jpg` → Fixed `MAP-P` `1024×1536` System!)
*All 6 share identical `MAP-P` geometry (`11.5%` header · `1fr` plate · `16.5%` band). Fixed poster preview: [`fixed_posters_sheet.webp`](../fx-studies/fixed_posters_sheet.webp) · locked single-ink version: [`homepage_locked_edition.webp`](../fx-studies/homepage_locked_edition.webp).*

| ID | Subject | Attach OG Ref (Repo + Met CC0) | Fixed Band Ink (`Archive` / `Homepage`) | Pre-Fix Nitpick Eliminated | Post-FX |
| --- | --- | --- | --- | --- | --- |
| **`B01`** | **Bhairava** | `source/bhairava.jpg` (`Met 78187`) + `source/mask.jpg` (`Met 78430`) | `#8B241A` / `#8E2218` | Kill shiny gold CGI & inflated fangs; preserve hammered dark-copper Newar face | `fx_photocopy_brutal` (`#D62D1F`) |
| **`B02`** | **Kali** | `source/kali.jpg` (`849489`), `kali-ink.jpg` (`849495`), `kali-print.jpg` (`78257`) | `#2129B0` / `#8E2218` | Kill stretched `lengthAdjust` `KALI` title; crop white scan borders cleanly | `fx_bayer_riso` or `fx_photocopy_brutal` |
| **`B03`** | **Narasimha** | `source/narasimha.jpg` (`786764`), `lion.jpg` (`688473`), `yoga.jpg` (`39251`) | `#7F1E18` / `#8E2218` | Drop bright pastel palace border; frame threshold pillars tight and dark | `fx_atkinson_1bit` (26 KB!) |
| **`B04`** | **Durga** | `source/durga.jpg` (`719420`), `victory.jpg` (`38273`), `shri-durga.jpg` (`786763`) | `#0B5360` / `#8E2218` | **Crop bottom 9% museum plinth sweep** (`durga-bayer-riso.webp` proved clean!) | `fx_bayer_riso` (clean cotton `#EFE6D5`) |
| **`B05`** | **Chamunda** | `source/chamunda.jpg` (`38152`) | `#69283B` / `#8E2218` | Keep skeletal ribs crisp (`gamma=1.18`, zero blown white torso) & smooth continuous relief | `fx_atropos_xerox` (9.0/10!) |
| **`B06`** | **Mahakala** | `source/mahakala.jpg` (`39600`) | `#2D228A` / `#8E2218` | **KILL cheerful yellow background** → obsidian-indigo `#09091A` + electric violet rim! | `fx_atropos_xerox` |

Copy-paste prompts (`B01–B06`, all `1024×1536`, `MAP-P` — wrap inside identical HTML/SVG poster bay, zero baked bars/text):
- **`B01` Bhairava:** `[GLOBAL PRESS LOCK] 1024x1536 portrait (2:3), subject centered in y=180..1240 (clear header/footer bays). Severe frontal museum-scale plate of the attached 16th-century Newar Bhairava hammered copper mask — preserve exact restrained fierce smile, wide austere dark eyes, serpent-skull crown, and tarnished aged dark bronze patina (#C88A3B faint edge highlights ONLY, zero shiny yellow gold, zero cartoonish enlarged fangs). Isolated cleanly in pure pitch-black grainy void (#090A0D) with faint scorched rust-red halftone bleed (#8B241A) along outer crown shadows. [Negative Block]`
- **`B02` Kali:** `[GLOBAL PRESS LOCK] 1024x1536 portrait (2:3), y=180..1240 bay. Violent 2-ink Calcutta woodblock/risograph plate echoing attached 1880s litho Met 849489 (NO outer beige border, NO Bengali caption, full-bleed inside dark indigo edge bleed). Dense royal electric cobalt (#2129B0), crushing soot-indigo (#080A18), and razor flashes of hot vermilion-coral (#E0482A) carving the arched frame, garlanded silhouette, and poised blades through heavy halftone grain. [Negative Block]`
- **`B03` Narasimha:** `[GLOBAL PRESS LOCK] 1024x1536 portrait (2:3), y=180..1240 bay. Brutal 1875 monochrome litho energy (attach Met 688473 lion.jpg) re-inked in scorched soot-amber (#B8401C) and stark raw bone (#F0DFC0) on black (#0A0808). Tight monumental framing between two massive dark fluted stone threshold pillars: half-lion guardian gripping the defeated demon king across his knees at twilight, fierce flared mane, slashing diagonal chiaroscuro, zero pastel green curtains, zero museum frame. [Negative Block]`
- **`B04` Durga:** `[GLOBAL PRESS LOCK] 1024x1536 portrait (2:3), y=180..1240 bay. Severe low-angle carved dark granite rounded stele (attach Met 719420 durga.jpg — NO square bottom display plinth, bottom edge fades naturally into pure obsidian void!). Multi-armed warrior goddess mid-strike raising straight sword and trident pinning the buffalo demon; re-inked solely in oxidized verdigris-teal (#1F7482), chalk-cyan highlights (#D7F3F7), and dead ink-black recesses. Coarse stone halftone grain. [Negative Block]`
- **`B05` Chamunda:** `[GLOBAL PRESS LOCK] 1024x1536 portrait (2:3), y=180..1240 bay. Haunting museum-fragment plate of the attached 10th-century pale-sandstone broken Chamunda torso (Met 38152 — keep jagged broken arm/thigh fractures, skull-adorned hair pile, ribcage carving, NO support pole, NO gray sweep). Emerging from deep bruised aubergine-black shadow (#110B14 fading pure black), harsh upper-right flash sculpting warm bone ridges (#F6D9AE) with sharp midtone film grain. [Negative Block]`
- **`B06` Mahakala (FIXED DARK):** `[GLOBAL PRESS LOCK] 1024x1536 portrait (2:3), y=180..1240 bay. Attach Met 39600 Bihar Pala stele — COMPLETELY REMOVE the bright gray/yellow background! Monumental dark carved black-basalt seated Mahakala stele emerging out of crushing obsidian-indigo halftone void (#09091A), rim-lit violently from behind and crown apex in electric royal violet-indigo (#4F42D6) and cold chalk-bone highlights (#CBC6FF) cutting crisp relief across blade, flame arch, third eye, and skull ornaments. [Negative Block]`

### B2. Legacy `edition.json` 6-Pack + `sanjaya-desktop.webp` (Upgraded!)
*OG manifest: `public/clickless/round-11/fierce/edition/edition.json` + `scripts/fierce-edition/sanjaya-art-direction.md`. FX proofs: [`ed-sanjaya-atropos.webp`](../fx-studies/picks/ed-sanjaya-atropos.webp) (**9.2/10**) & [`ed-astra-karborn-sindoor.webp`](../fx-studies/picks/ed-astra-karborn-sindoor.webp) (**8.9/10**).*

| ID | Study | OG Repo Ref | Size & Map | Upgraded ChatGPT Prompt (Paste After `[GLOBAL PRESS LOCK]`) |
| --- | --- | --- | --- | --- |
| **`B07-1`** | **`ASTRA`** *(Seed at the Arc)* | `edition/astra-512.webp` | `1024×1024` `MAP-S` | `Ultra-minimalist Japanese-meets-Neo-Tantra dry-brush print on raw fibrous bone-cream cotton rag (#EAE0CB). ONE ferocious thick tapering black sumi bristle arc sweeps diagonally from top-left (x=0,y=100) curving sharply down to a razor needle tip at (x=720,y=620) hovering 18px directly above ONE blazing tiny wet-sindoor vermilion dot (#C82A1E). Zero other elements; raw dry-brush gaps and paper tooth only.` |
| **`B07-2`** | **`VAYU`** *(Under Tow)* | `edition/vayu-512.webp` | `1024×1024` `MAP-S` | `Raw woodblock silkscreen on dead charcoal cotton rag (#09090B). Two sweeping violent diagonal currents — one thick soot-bone ribbon (#EFE6D4) and one thin razor sindoor-red blade streak (#C82A1E) — whipping upward right to left in relentless wind tension, fibrous split-ink streaks and harsh dry edges, 45% bare black void.` |
| **`B07-3`** | **`TRIVIKRAMA`** *(The Small Door)* | `edition/trivikrama-512.webp` | `1024×1024` `MAP-S` | `Stark architectural woodcut print (echoes 3-stride zoom: vast → zone → 1px). Monolithic towering black-granite stepped cliffs fill top and sides (`#0A0B0E` textured chisel stone), converging ruthlessly down onto ONE minuscule glowing vermilion threshold doorway (`#C82A1E`, 44x72px) centered at the base. Brutal scale contrast, heavy paper tooth.` |
| **`B07-4`** | **`SANJAYA`** *(Aperture + Hero)* | `edition/sanjaya-512.webp` + `hero/sanjaya-desktop.webp` | `1024×1024` `MAP-S` + `1536×1024` `MAP-L` | **Square:** `Weathered heavy sindoor-red woven linen border (#9E2419) framing a sharp circular dark-void aperture revealing stark pale sandstone stepped observatory terraces (#EFE6D4) under pitch-black speckled night sky.` **Hero (1536×1024, `void-left`):** `Flat matte gouache on bare rough ochre-cream rag (#EFE3CC). Left 34% (x=0..520) completely EMPTY paper for HTML display type. Right 66%: flat terracotta scalloped masonry arch (#B03C24) framing two solid pitch-black seated profile figures (three hair-fine cream fold lines only) facing across flat dusty-slate horizon (#3B5468) with ONE minuscule distant spoked wheel + red flag (#C82A1E).` |
| **`B07-5`** | **`MANTHAN`** *(Counterturn)* | `edition/manthan-512.webp` + `source/samudra-manthan.jpg` (`Met 37989`) | `1024×1024` `MAP-S` | `Stark Neo-Tantra / Somnath Hore style swirling black-ink and vermilion serpent curves twisting violently in opposing directions around one stark empty circular eye of bone paper (#EFE6D4) at exact center (512,512). Heavy woodcut gouge friction, zero smooth gradients.` |
| **`B07-6`** | **`VISHVAKARMA`** *(Strike Field)* | `edition/vishvakarma-512.webp` | `1024×1024` `MAP-S` | `Raw hammered-copper metallic scratch marks and oxidized sparks clustered strictly inside one tilted hard-edged geometric quadrilateral floating dead center on pitch-black soot rag (#070709). Tactile burin/chisel marks, sparse warm copper-bone glints (#D49B45), zero smooth sheen.` |

### B3. Remaining Old Repo Archive Plates (`1024×1536` `MAP-P` Quick Upgrade Matrix)
*Existing plates already under `public/clickless/round-11/fierce/source/` — attach each OG file when regenerating into the cohesive dark press:*
- **`B08-1` Garuda** (`source/garuda.jpg`, `Met 38536` + **Cleveland `1961.46`** CC0 [link](https://www.clevelandart.org/art/1961.46)): *"Solar eagle-warrior wings spread like blades framing serpent coils tied round neck; cobalt Atropos xerox over #06070A void."* (`MAP-P`)
- **`B08-2` Mrityunjaya** (`source/mrityunjaya.jpg`, `Met 38127`): *"Black Pala basalt stele conquering Death; stark overhead strobe, void black + single chalk-bone rim."* (`MAP-P`)
- **`B08-3` Marichi** (`source/marichi.jpg`, `Met 37954`): *"Dawn multi-armed warrior goddess standing across surging river waves/boar chariot; brutal 2-ink crimson/obsidian screenprint."* (`MAP-L` or `MAP-P`)
- **`B08-4` Tara (Wrathful Diptych)** (`source/tara.jpg`, `Met 786756`): *"Twin fierce dark-blue and blazing-red wrathful figures separated sharply down center seam; zero museum color-bar border."* (`MAP-L`)
- **`B08-5` Sati / Shiva Carrying Sati** (`source/sati.jpg`, `Met 55034`): *"Raw Kalighat sumi brush outline on scorched rag — ash-smeared Shiva striding wildly with limp shrouded figure across bare void, red ash edge accents."* (`MAP-P`)
- **`B08-6` Kumbhakarna** (`source/kumbhakarna.jpg`, `Met 62150`): *"Colossal horned sleeping/waking giant swarmed by tiny frantic black-ink monkey warriors across distressed vermilion wash."* (`MAP-P`)
- **`B08-7` Angada / Siege of Lanka** (`source/angada.jpg`, `Met 37948`): *"Flat ochre-black geometric fortress rampart swarming with leaping silhouettes, raw burnt-sienna woodcut crush."* (`MAP-L`)
- **`B08-8` Kaliya** (`source/kaliya.jpg`, `Met 909649`): *"Coiling multi-headed black cobra hood rising out of midnight ink river ripples beneath poised dancer silhouette, single sindoor rim."* (`MAP-P`)
- **`B08-9` Govardhan** (`source/govardhan.jpg`, `Met 448183`): *"Monolithic jagged black rock peak balanced on one single raised finger while harsh diagonal white rain slashes down dark void."* (`MAP-P`)
- **`B08-10` 10-Headed Veena Figure (`Ravana` / `Shiva` ref)** (`source/shiva.jpg`, `Met 838318`): *"Attach exact Bengal woodcut — stark 10-headed crown silhouette cradling tall veena, thick black carved blockprint lines on raw ochre rag."* (`MAP-P`)

---

## 5. Group C — New Rad Mythology Expansion Pack (`M1–M19` Complete)

*Full stories, historical texts, and verified museum tables live in [`fierce-mythology-deep-dossier.md`](fierce-mythology-deep-dossier.md). All prompts use `[GLOBAL PRESS LOCK]` + `[Negative Block]`.*

| ID | Asset & Size / Map | Attach OG Ref / FX Proof | Post-FX | Copy-Paste Core Prompt (After `[GLOBAL PRESS LOCK]`) |
| --- | --- | --- | --- | --- |
| **`C01`** | **Yamantaka / Vajrabhairava** (`1024×1536`, `MAP-P`) | `Cleveland 1918.548` ([link](https://www.clevelandart.org/art/1918.548)) · `Met 38476` · [`cma-yamantaka-atropos.webp`](../fx-studies/rad-myth/cma-yamantaka-atropos.webp) | `fx_atropos_xerox` (cyan) | `Brutal 9-headed, 34-armed, 16-legged buffalo-headed Destroyer of Death (preserve silhouette majesty of Cleveland 1918.548, kill busy tapestry border), fanning weapons radially inside erupting cobalt-cyan and white xerox flames over dead #05070C void, trampling dark figures along lower edge.` |
| **`C02`** | **Dhumavati Crow Chariot** (`1024×1536`, `MAP-P`) | `Met 838320` ([link](https://www.metmuseum.org/art/collection/search/838320)) · [`dhumavati-crows-atkinson-1bit.png`](../fx-studies/rad-myth/dhumavati-crows-atkinson-1bit.png) | `fx_atkinson_1bit` (red `#E03A26` on `#070709`) | `1880s Calcutta grisaille woodcut pushed to brutal black-metal 1-bit ink. Austere gaunt veiled widow standing rigid in a spiked iron-wheeled wooden chariot pulled left across bone-scattered earth by two colossal pitch-black crows; twin pale funeral pyre smoke plumes cut diagonally into black sky.` |
| **`C03`** | **Durga / Kali vs. Raktabija** (`1536×1024`, `MAP-L`) | `Met 74674` ([link](https://www.metmuseum.org/art/collection/search/74674)) · [`raktabija-ink-xerox.webp`](../fx-studies/rad-myth/raktabija-ink-xerox.webp) | `fx_photocopy_brutal` (sindoor) | `Raw 1780 Guler brush-ink battle drawing blasted with 3rd-gen xerox grain. Swirling blades and charging demon giant on right; at lower-center a fierce gaunt dark warrior goddess thrusts her massive extended tongue straight beneath him catching falling crimson blood droplets spawning tiny demon silhouettes before they hit earth. Top-left 38% open charred black void.` |
| **`C04`** | **Palden Lhamo** (`1024×1536`, `MAP-P`) | `Met 37806` ([link](https://www.metmuseum.org/art/collection/search/37806)) · [`palden-lhamo-xerox.webp`](../fx-studies/rad-myth/palden-lhamo-xerox.webp) | `fx_photocopy_brutal` (sindoor) | `Dark occult distemper-on-black-cloth protectress framed by hovering ritual weapons, skull drums, severed eye motifs, and rising black smoke waves tearing upward inside blazing crimson-bone flames. Heavy worn pigment flakes, pure night terror.` |
| **`C05`** | **Vajravarahi Dance** (`1024×1536`, `MAP-P`) | `Met 665922` ([link](https://www.metmuseum.org/art/collection/search/665922)) · [`vajravarahi-atropos.webp`](../fx-studies/rad-myth/vajravarahi-atropos.webp) | `fx_atropos_xerox` | `Severe aged-bronze wrathful dancing silhouette (NO museum table sweep — float cleanly in #05070C void!) bearing a sharp sow head projecting above her crown, garland of carved skulls, raising a curved vajra chopper overhead. Raking strobe edge rim in stark cyan-white.` |
| **`C06`** | **Kapila Muni — Gaze of Ash** (`1536×1024`, `MAP-L`) | Primary text: *Ramayana* Bala Kanda | `fx_sobel_slit` | `Harsh Somnath Hore style ink-etching inside a black subterranean cavern. On right third, a motionless gaunt ascetic cracks open blinding pinpoint eyes; across left/foreground, armed warrior silhouettes recoil violently and dissolve mid-stride into vertical sheets of drifting grey ash and bone-white sparks.` |
| **`C07`** | **Gajasurasamhara** (`1024×1536`, `MAP-P`) | Chola/Vijayanagara sculpture canon | `fx_photocopy_brutal` (sindoor) | `Extreme low-angle pitted black-basalt temple sculpture. Ferocious multi-armed cosmic dancer erupting upward, fists stretching a massive shredded elephant hide taut overhead like a jagged black canopy lined with bone tusks and flaring ember grain.` |
| **`C08`** | **Tripurasamhara** (`1536×1024`, `MAP-L`) | `Met 856945` ([link](https://www.metmuseum.org/art/collection/search/856945)) | `fx_sobel_slit` or `fx_atkinson_1bit` | `Crisp Madurai ink engraving on obsidian void: towering archer on left pulling one colossal bow aiming ONE laser-straight arrow trajectory diagonally right straight through three aligned floating geometric demon citadels (iron, silver, gold) at the exact millisecond they overlap.` |
| **`C09`** | **Andhakasuravadha** (`1024×1536`, `MAP-P`) | Ellora Cave 29 / Elephanta stone canon | `fx_karborn_leaf` (sindoor slash top) | `Brutal vertical diagonal carved dark-basalt relief: fierce warrior striding skyward impaling a writhing demon figure high overhead on one razor-straight three-pronged trident. Heavy wet shadow cavities, coarse mineral grain.` |
| **`C10`** | **Sharabha vs. Narasimha** (`1536×1024`, `MAP-L`) | Vijayanagara / Darasuram stone canon | `fx_atropos_xerox` (cyan) | `Monumental black-granite frieze blasted with strobe and cobalt toner scatter. Terrifying eight-legged winged lion-bird beast plummeting violently downward from upper-right pinning a roaring man-lion titan along a savage diagonal crash vector; splintered stone dust.` |
| **`C11`** | **Vaikuntha Vishnu Rear-Halo Demon** (`1024×1536`, `MAP-P`) | `Met 38515` ([link](https://www.metmuseum.org/art/collection/search/38515)) | `fx_karborn_leaf` (gold) | `Severe close-up macro of the hidden back side of an ancient Kashmir carved-stone halo: grimacing fanged demonic face with vertical third eye emerging through cracked dark basalt and cold silver highlights inside pure black void.` |
| **`C12`** | **Indrajit Dark Sacrifice** (`1536×1024`, `MAP-L`) | `Met 37949` ([link](https://www.metmuseum.org/art/collection/search/37949)) | `fx_atkinson_1bit` (bone/black) | `Sparse Manaku raw black sumi ink drawing on cracked bone rag. Warrior prince kneeling behind a low stone fire pit encircled by crouching horned silhouettes inside a stark arched cavern; vertical smoke erases half his body into vanishing dry-brush lines.` |
| **`C13`** | **Barbarika — Severed Witness** (`1024×1536`, `MAP-P`) | Rajasthani Khatu Shyam / folk *Mahabharata* | `fx_atropos_xerox` or `fx_karborn_leaf` | `Stark nocturnal ridge silhouette matching Atropos dread: atop a jagged rocky summit sits one ancient carved-and-weathered severed warrior head with calm wide unblinking eyes staring straight down into a tiny distant valley grid of glowing ember campfires far below. Vast black sky.` |
| **`C14`** | **Bhishma — Bed of Arrows** (`1536×1024`, `MAP-L`) | *Mahabharata* Bhishma Parva | `fx_sobel_slit` | `Architectural Sobel engraving meets raw ink wash: aged armored commander suspended horizontally off cracked dry earth across a razor diagonal lattice of hundreds of intersecting iron arrows creating brutal white-on-black crosshatching beneath one thin smoked sindoor horizon stripe.` |
| **`C15`** | **Ashwatthama — Cursed Wanderer** (`1024×1536`, `MAP-P`) | *Mahabharata* Sauptika Parva | `fx_photocopy_brutal` (sindoor) | `Tight nocturnal low-key portrait of an immense scarred warrior wrapped in tattered dark ash-stained cloak emerging from midnight fog, face half drowned in void shadow, ONE tiny raw dark crimson wound hollow between his brows where a gem was ripped out.` |
| **`C16`** | **Karna — Armored Archer (`Hermes 4.3` Twin)** (`1024×1536`, `MAP-P`) | *Mahabharata* Karna Parva · `Hermes 4.3` cover parallel | `fx_karborn_leaf` (gold ridge slash) | `Monumental low-angle loose gray charcoal-and-silver-gelatin portrait of a defiant young warrior with heavy carved ancient bronze chest-armor fused to skin, sharp curved ear ornaments, weathered bowstring slicing diagonally past his cheek. Harsh side-light, 40% soot void.` |
| **`C17`** | **Khandoba on Horseback** (`1024×1536`, `MAP-P`) | `Met 75276` ([link](https://www.metmuseum.org/art/collection/search/75276)) | `fx_karborn_leaf` (gold turmeric slash!) | `Aged dark cast-bronze rearing horseman swinging a massive straight broadsword (khanda) skyward against dead black void — ONE violent dry spray of raw matte ochre-turmeric powder (bhandara #D49B45) exploding diagonally across the sword edge.` |
| **`C18`** | **Karuppasamy / Gulikan Theyyam** (`1024×1536`, `MAP-P`) | Tamil folk + North Malabar ritual canon | `fx_photocopy_brutal` (sindoor) | `Nocturnal flash documentary pushed to savage duotone: towering ritual guardian wearing razor-edged black, chalk-white, and burning vermilion geometric facepaint and tall crown frame emerging from thick woodsmoke holding ONE giant curved iron billhook machete diagonally across chest.` |
| **`C19`** | **Chhinnamasta** *(Research / Underground Only)* (`1024×1536`, `MAP-P`) | Wikimedia `Mahavidyas.jpg` ([link](https://commons.wikimedia.org/wiki/File:Mahavidyas.jpg)) | `fx_atkinson_1bit` (red) | *(High-sensitivity monograph use only — do NOT use as software icon.)* `Stark 1850s Calcutta woodblock reduction: minimalist flat black-and-vermilion silhouette of a fierce crown-holding figure standing atop lotus petals framed by two symmetrical kneeling silhouettes and three sharp geometric arc lines on bone rag.` |

---

## 6. Group D — Complete Brand System (`Nous` Parity: Seals, 6 Features, Social, Merch)

| ID | Asset & Size / Map | Nous Slot Parallel | OG Ref / Rule | Copy-Paste Prompt (Paste After `[GLOBAL PRESS LOCK]` — overrides color to 1-bit where noted) |
| --- | --- | --- | --- | --- |
| **`D01`** | **1-Bit Brand Seal / Stamp** (`1024×1024`, `MAP-S`) | Booklet pp. 9–10 `Nous Girl` seal | **Option A:** Eye + *Tarjani* finger nib · **Option B:** **Gandaberunda** 2-headed eagle! | `Pure flat 1-bit lampblack ink (#0B0A0C) on bare rough bone paper (#EFE4CE) — ZERO gray tones, ZERO gradients, ZERO gadgets. Inside ONE thick imperfect hand-carved circular woodblock ring: [OPTION A] stark carved stone profile eye fusing cleanly into ONE sharp upward-pointing index-finger/arrow nib OR [OPTION B] brutal heraldic twin-headed Gandaberunda eagle gripping two minimal triangles in spread wings. Bold thick gouges surviving 24px size.` |
| **`D02`** | **App Icon / Favicon** (`1024×1024`, `MAP-S`) | Tiny crisp tab mark (NO intricate portrait!) | Must survive `16×16` PNG crisp! | `Pure flat 2-color woodcut emblem centered on solid obsidian square (#06070A), zero border, zero text. ONE bold razor-sharp bone-white (#EFE6D4) asymmetrical pointing arrow/chakra quadrant split cleanly by ONE vertical wet-sindoor notch (#C82A1E). Ultra-chunky geometry, zero hairlines, zero gradients.` |
| **`D03-1..6`** | **6 Feature Illustrations** (`1024×1024` each, `MAP-S` — same series!) | `hermesagent.com` 6 feature cards (`automation`, `connect`, `delegate`, `memory`, `sandbox`, `search`) | **Exact real Clickless v0.1.3 features!** (zero unshipped PR #10 claims) | Common lock: `Same woodblock/etching lineweight, pure bone-white ink (#EFE6D4) + ONE tiny wet-sindoor target dot (#C82A1E) on dead soot-black rag (#06070A), minimal 18th-century Indian ink-engraving style, zero UI chrome, zero text:`<br>· **`D03-1` `10×30` Grid:** *ancient carved stone hand dropping a taut plumb-line lattice of intersecting thin lines onto a dark flat slate plain, one red square node lit.*<br>· **`D03-2` `1×9` Refine:** *magnifying brass/stone aperture ring zooming brutally down onto one narrow horizontal notched bar divided into nine stark bone cells, one cell burning red.*<br>· **`D03-3` `1px` Nudge:** *razor-sharp needle tip balanced dead-center over one solitary hairline crosshair mark floating in deep void, single red spark at point.*<br>· **`D03-4` `H/J/K/L` Free Mode:** *four brutalist directional feather/blade chevrons radiating from one dark pivot disc drifting smoothly across black wind lines, one red tip.*<br>· **`D03-5` Click / Drag Commit:** *single forged vajra bolt striking cleanly into one centered red target ring sending crisp white concentric shock-arcs across black rag.*<br>· **`D03-6` Zero-Mouse Keyboard:** *dramatic minimalist side-view of a wooden/stone carved palm hovering firmly above flat blank rectangular key-blocks, zero wires, zero mouse, one red accent key.* |
| **`D04`** | **OG Social Card BG** (`1536×1024` → crop `1200×630` `y:120..926`) | Link-preview banner | Reserve `x: 0..840` dead void for crisp HTML/build-time title + `v0.1.3`! | `Same as A01/A05 right-weighted composition: extreme pitted dark basalt mask eye or Rahu eclipse edge strictly hugging right 38% (x=950..1536), ONE vertical sindoor smear or cobalt rim slash, left 62% crushing flat grainy obsidian void (#06070A) empty for programmatic title overlay.` |
| **`D05`** | **GitHub README Banner** (`1536×1024` → crop `1280×420` center band `y:300..720`!) | `hermes-agent-banner.png` / `atropos-banner.jpg` README top | Protect `y:300..720` horizontal ribbon! | `Wide horizontal band composition (critical subject strictly inside vertical center y=290..730, top/bottom bleed dark void). Brutal wide Atropos-style cyan-xerox or sindoor-xerox panoramic slice: sweeping dark hand/discus vector crossing left-to-right into a carved stone guardian eye profile at right edge, heavy midtone toner scatter, dead-empty dark left bay for HTML/SVG wordmark.` |
| **`D06`** | **Merch Back Print (`Rebellion` / `Wartime` Shirt)** (`1024×1536`, `MAP-P`) | `shop.nousresearch.com/products/nous-hermes-shirt` & Karborn `HERMES 4000` | **2-color silkscreen on dead black 280 gsm cotton!** | `Spot-color 2-ink screenprint illustration floating strictly on solid flat pure black (#000000, zero box border, edges fade via coarse halftone stipple into black fabric!). Tall heroic composition combining multi-armed carved Yamantaka/Sudarshana silhouette inside radiating hairline arcs, printed strictly in cracked distressed bone-cream plastisol ink (#ECE2CE) + ONE slashed vermilion-gold highlight pass (#D49B45). Bold vector-ready islands, zero soft gray fade.` |

---

## 7. Post-Generation Shipping Checklist (Run On Every Image)

1. **Zero raw AI ship rule:** run every generated PNG through [`fx-press-studio.html`](../fx-studies/fx-press-studio.html) or [`scripts/fierce-edition/fx_lab.py`](../../../scripts/fierce-edition/fx_lab.py).
2. **1-bit survival test:** preview hero, seal (`D01`), icon (`D02`), and all 6 features (`D03`) in `FX-03 Atkinson 1-Bit` at `256px` and `64px`. If the silhouette turns muddy, regenerate tighter with more void.
3. **Crop check before committing:** test desktop (`16:9`), tablet (`4:3`), OG (`1200×630`), and mobile (`4:5`) crops against the exact coordinates in §2. Never let a face crown, discus arc, or third-eye beam clip unintentionally.
4. **File size budget:** 1-bit PNG heroes (`≤ 35 KB`), WebP heroes (`≤ 260 KB`), WebP cards (`≤ 120 KB`), SVG HTML/type overlay on top.
5. **Respect honesty rules:** mark contemporary generated plates honestly as AI-generated studies (like existing `edition.json`), cite real CC0 museum IDs separately, keep platform claims truthful (Windows primary, macOS & Linux X11 experimental, no native Wayland claim, draft PR #10 unshipped), and respect `prefers-reduced-motion: reduce`.

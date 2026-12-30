# Master ChatGPT Prompt Bible v2 (GPT-Image-2.6): All Assets, Crop Maps, Nous Nitpicks & Common Mistakes

Updated: 30 December 2026 (v2 — rewritten against OpenAI's Dec 2026 `GPT-Image-2.6` prompting guide, live Met API verification, and Nous/iconography audit)  
Branch: `clickless/fierce-plates`  

> **ANTI-SLOP CORRECTION (30 Dec 2026):** Live ChatGPT tests of `A01` and `A03` proved that asking ChatGPT for *"crushed soot-black void + monochrome + one red accent + empty left space"* triggers cheap selective-color AI slop (Cyclops laser beams, soft black gradient fades, gym-bro faces). Start from [`astra-correction-brief.md`](astra-correction-brief.md) and the clean text-free **real CC0 museum** Atropos-formula plates in [`../fx-studies/atropos-real/`](../fx-studies/atropos-real/) instead.

Post-processing lab: [`fx-press-studio.html`](../fx-studies/fx-press-studio.html) · [`scripts/fierce-edition/fx_lab.py`](../../../scripts/fierce-edition/fx_lab.py)  
Related docs: [`astra-correction-brief.md`](astra-correction-brief.md) · [`fierce-mythology-deep-dossier.md`](fierce-mythology-deep-dossier.md) · [`fx-lab-recipes-and-audit.md`](fx-lab-recipes-and-audit.md) · [`indian-nous-blind-audit-and-prompts.md`](indian-nous-blind-audit-and-prompts.md) · [`live-source-field-notes.md`](live-source-field-notes.md)

---

## 0. Audit Changelog: What Was Wrong in v1 (`33aae6b`) & Fixed Here

1. **Retired model names removed.** OpenAI shut down `gpt-image-1` on October 23, 2026 and retired `gpt-image-1.5` on December 1, 2026. Current ChatGPT/API models (Dec 2026) are **ChatGPT Images 2.6** (`gpt-image-2.6-flare` for fast layout drafts; `gpt-image-2.6-sunburst` for high-detail finals and precise edits), supporting saved **Reference Images**, **markup-guided edits**, **transparent PNG/WebP**, **native SVG output** (`D01`, `D02`), and `complexity` (`low`/`medium`/`high`).
2. **Removed giant `[Negative Block] Avoid: headlamp, goggles, steampunk...`.** OpenAI image models expose **no negative-prompt parameter**, and listing bizarre nouns inside `Avoid:` wastes attention and can leak those exact tokens into renders. Every prompt now uses **positive framing** plus a short trailing exclusion line (`No text, no letters, no numbers, no logos, no watermarks, no white borders.`).
3. **Removed raw pixel coordinates (`x=640..1536, y=160..960`) from prompt text.** Generators follow natural spatial placement (`"right three-fifths"`, `"upper-left corner open black space"`) far more reliably than pixel indices. Pixel coordinates now live **solely** in the developer crop blueprints (§3).
4. **Fixed mislabeled Met plates verified live via Met Open Access API:**
   - `source/marichi.jpg` (**`Met 37954`**) is **"The Demon Marichi Tries to Dissuade Ravana"** (Kangra, c. 1780, *Ramayana*) — **not** the Buddhist dawn goddess Marichi.
   - `source/shiva.jpg` (**`Met 838318`**) is **Shiva** (Kolkata Battala woodcut, c. 1850–70) — **not** Ravana.
   - `source/victory.jpg` (**`Met 38273`**) is **Java, Indonesia (9th century)** — not India.
   - Verified exact titles/origins for `37948`, `62150`, `38127`, `38536`, `786756`, `55034`, `688473`, `39251` in §5.3.
5. **Removed contradictory hype-adjective stacks** (`"minimalist, heavily textured, ultra-detailed, brutal, harsh, stark"`). Per OpenAI's Dec 2026 guide, swapped mood adjectives for **concrete visible materials, light direction, and neutral color balance**.
6. **Added yellow/sepia cast neutralization.** ChatGPT image outputs notoriously skew warm/autumnal. Every prompt now specifies neutral black/chalk-white color temperature so prints do not turn muddy sepia before FX grading.
7. **Rewrote moderation-trigger phrasing.** Words like `"disembowels"`, `"decapitates"`, `"severed head"`, `"flayed hide"`, `"blood droplets"`, and `"self-decapitated"` trigger automated ChatGPT safety refusals (with widespread false-positive spikes reported Oct–Nov 2026). Rewrote `A03–A05`, `C01–C05`, `C07`, `C13`, `C19` into museum-sculptural / shadow-cut phrasing that keeps the same intensity without tripping instant filters.
8. **Added numbered multi-reference workflow, fresh-thread isolation, and 1-change-per-edit fix macros** (§2) to prevent prior-chat "vision bleed" (ChatGPT bleeding earlier images in the same conversation into new renders).

---

## 1. Common Mistakes Matrix (ChatGPT, Nous Imitation, Iconography & Repo Docs)

| Category | Common Mistake | Why It Fails | Exact Fix |
| --- | --- | --- | --- |
| **ChatGPT Prompting** | Dumping 15 unrelated assets into one thread | ChatGPT uses prior images in the thread as implicit visual context ("vision bleed"), locking later renders into wrong layouts or palettes. | Use **1 thread per visual lane** (Hero Cyan · Sindoor Poster · 1-Bit Icons). Reuse **1 saved Reference Image** per lane instead of long chat history. |
| **ChatGPT Prompting** | Long `Avoid:` negative lists | No native negative-prompt field; naming unwanted gadgets (`headlamp`, `neon`) draws attention to them. | Describe **what is actually there** (positive geometry + empty space) and keep exclusions to 1 short closing sentence. |
| **ChatGPT Prompting** | Leaving color temp unstated | ChatGPT defaults to warm yellow/sepia haze that kills monochrome/cyan punch and looks unmistakably AI-generated. | Specify *"neutral cool-black charcoal, true chalk-bone white, clean neutral color balance"* — then finish in `fx_lab.py`. |
| **ChatGPT Prompting** | Asking for 3 edits at once | Multi-target edits cause face/pose/grain drift. | **1 change per edit** + explicit *keep list* (*"Change only X. Keep face, stone grain, lighting, and left empty space identical."*) or upload a **red-circle markup overlay** (`GPT-Image-2.6`). |
| **ChatGPT Prompting** | Gore-verb triggers on mythology | Automated safety classifiers reject `"beheading"`, `"blood"`, `"corpse"`, `"severed"`, `"naked"` even on 1880s museum art. | Use sculptural/dramatic phrasing (*"clean separating flash at the neckline in silhouette"*, *"crimson droplets suspended mid-air"*, *"draped elephant-hide canopy"*). |
| **ChatGPT Prompting** | Shipping raw PNG outputs | Smooth AI midtones telegraph cheap prompt-ware immediately. | Follow the Nous production rule: **raw output is never final.** Run every render through [`fx-press-studio.html`](../fx-studies/fx-press-studio.html) or [`fx_lab.py`](../../../scripts/fierce-edition/fx_lab.py). |
| **Imitating Nous** | Spraying electric blue `#0000F2` across every button & image | Real Nous (`apps/desktop/DESIGN.md`, `hermesagent.com`) reserves bright blue as **one surgical gesture** over flat neutral dark/navy surfaces. | Lock **one** ink system per page: Obsidian/Bone/Sindoor (`#06070A / #EFE6D4 / #C82A1E`) on homepage; Atropos Cyan (`#0D8CFF`) strictly on its isolated release view. |
| **Imitating Nous** | Mixing 6 art styles on one landing page (anime + photo + 3D + vector + gold foil) | Destroys cohesion — our own Round 2 failure (`1/10`). | Separate lanes cleanly: fierce stone/print for hero + monograph, flat bone/ink linework for the 6 feature cards, stark 1-bit for seal/favicon. |
| **Imitating Nous** | Over-cooking CRT scanlines, glitch slices, and grain over UI text | Hurts readability and looks gimmicky; Nous keeps UI chrome sharp (`rows, not boxes`, micro-radii `2–9px`) while putting analog violence inside *imagery*. | Bake analog grain/dither strictly inside artwork PNG/WebPs. Keep HTML/SVG copy crisp, readable, and respecting `prefers-reduced-motion`. |
| **Imitating Nous** | Copying Nous logos, mascot poses, or Greek framing verbatim | Derivative clone + terms risk (`Nous terms §§12.1–12.2`). | Borrow **structure & restraint** (silhouette survival, 1-color test, tight crop, physical medium), **never** poses/logos/assets. |
| **Indian Myth Iconography** | *Sudarshana Chakra* rendered as a ninja shuriken or glowing sci-fi gear | Loses traditional Indian weapon authority immediately. | Prompt *"circular flat metal war-discus with traditional sawtooth solar-flame rim (`prabha-mandala`)"* — attach `Met 37953` or `38515`. |
| **Indian Myth Iconography** | Western devil horns on `asuras`/`Rahu` or Roman/Spartan helmets on warriors | Turns Indian myth into generic Western fantasy mobile-game art. | Specify authentic details: *sculpted tiered conical crown (`kirita-mukuta`), circular ear discs (`kundala`), chest armor (`kavach`), draped `dhoti`, bare carved stone*. |
| **Indian Myth Iconography** | Wrong weapon count / fused extra fingers / misattributed figures | Common generation defect on multi-armed deities (`Durga`, `Yamantaka`). | Keep close crops (1–2 visible foreground hands where possible) or attach the exact CC0 museum plate as `Image 1` silhouette lock. |
| **Indian Myth Iconography** | Putting active worship deities straight onto app icons/favicons | Community backlash risk + poor readability at 16–32px. | Keep living deities inside attributed monograph/editorial plates; use **non-deity bold marks** (`Eye + Tarjani`, `Gandaberunda`, abstract `Chakra` wedge) for `16px` icon/favicon. |
| **Docs & Provenance** | Mixing restricted museum photos or claiming Java/Nepal art is "India" | Misattribution and legal risk (`Met` API marks `78248`, `74842`, `914268`, `890110`, `78270` restricted). | Label exact culture/date (`Java`, `Nepal`, `Tibet`, `Bihar`, `Kolkata`, `Madurai`) and commit **only CC0-1.0** museum sources or own FX/AI studies marked honestly. |

---

## 2. Exact ChatGPT Execution Playbook (`GPT-Image-2.6`)

### Step 1 — Thread Setup & Saved Reference Anchors
Open **3 separate ChatGPT threads** (do NOT mix them):
- **Thread 1 — Hero Dark Press (Landscape `1536×1024`):** save `basalt-hero-atropos-xerox.webp` (or your approved `A01`) as your **texture/contrast anchor** (`Image 2`).
- **Thread 2 — Fierce Forms & Rad Myth Posters (Portrait `1024×1536`):** save `bhairava-xerox-sindoor.webp` as your **press/grain anchor** (`Image 2`).
- **Thread 3 — Brand Marks & 6 Feature Tiles (Square `1024×1024`, SVG or transparent PNG):** start fresh with **no photo attachments** so stone textures do not leak into flat 1-bit icons!

### Step 2 — Mode Selection (Draft → Final)
1. Draft composition fast in **`GPT-Image-2.6 Flare`** (`medium` quality) — test framing, negative space, and silhouette.
2. Once layout hits, rerun the exact winning prompt + references in **`GPT-Image-2.6 Sunburst`** (`high` quality) for crisp carved stone/ink texture.
3. For `D01` (Seal) and `D02` (Favicon/App Icon), use **`SVG` output** or **transparent `PNG`**, then inspect at `64px` and `16px` on both black and white grounds.

### Step 3 — Official 6-Layer Prompt Template (When Writing Custom Prompts)
Use short labeled lines — zero fluff:
```text
Purpose: [asset type, aspect ratio, and where HTML text sits]
References: Image 1 is [exact subject/pose/silhouette source]. Image 2 is [print texture & darkroom contrast anchor ONLY — ignore its subject].
Subject & Action: [who, exact Indian iconographic details, ONE kinetic verb]
Composition: [camera angle, framing crop off edges, exact open negative-space side]
Medium, Light & Color: [print/stone medium, lighting direction, neutral cool-black/true-bone color temp, AT MOST ONE pigment accent]
Constraints: [1 short sentence: No text, no letters, no numbers, no logos, no watermarks, no white borders.]
```

### Step 4 — Ready-to-Paste Fix-It Edit Macros (One Change Per Turn!)
- **Kill yellow/sepia tint:** `"Change only the color balance to neutral charcoal black and true chalk-bone white, removing all warm yellow and sepia cast. Keep the subject, framing, stone texture, lighting, and empty negative space unchanged."`
- **Fix tight crop / empty text zone:** `"Zoom in closer and shift the main subject slightly further right so the left two-fifths is completely empty grainy dark charcoal for a headline. Keep the face, expression, stone pores, lighting direction, and print texture unchanged."`
- **Kill shiny CGI / plastic feel:** `"Change only the surface finish to weathered 19th-century dark stone and coarse matte photocopy toner grain with crushed blacks and crisp midtone speckle. Keep pose, silhouette, framing, and composition unchanged."`
- **Kill museum pedestal / gray backdrop:** `"Replace only the gray studio backdrop and lower pedestal block with pure flat matte soot black extending cleanly to all edges. Keep the carved sculpture, lighting, and proportions unchanged."`
- **Targeted markup edit (`GPT-Image-2.6`):** Download the render, draw a single **red circle** around one flaw (extra finger, shiny gem, stray border), re-upload it + say: `"Fix only the element inside the red circle by [specific fix], then remove the red circle. Keep everything outside the circle identical."`

---

## 3. Standard Developer Crop Maps (For CSS / Build — Do NOT Paste Pixel Coords Into ChatGPT)

### `MAP-L` — Landscape Master (`1536×1024`, 3:2)
```text
+-------------------------------------------------------------------+
|  OPEN VOID / HTML HEADLINE ZONE  |     HERO SUBJECT / ACTION      |
|  left ~40% (x: 0..640)           |     right ~60% (x: 640..1536)  |
+-------------------------------------------------------------------+
  16:9 desktop hero:   crop y=80..944 (1536x864)
  OG 1200x630 social:  crop y=108..914
  Mobile 4:5 portrait: crop x=670..1490 (stack HTML headline ABOVE image)
  Square 1:1 thumb:    crop x=512..1536
```
*(When a card specifies `void-right`, flip HTML zone to `x: 920..1536` and mobile crop to `x: 40..860`.)*

### `MAP-P` — Portrait Poster Master (`1024×1536`, 2:3)
```text
+-----------------------------+
| y: 0..176   (11.5%) HDR BAR |  <- HTML/SVG Devanagari + CLICKLESS 0N/26
|-----------------------------|
| y: 176..1282 (72%) ART BAY  |  <- Subject fills ~80% width; bottom 8% clean
|-----------------------------|
| y: 1282..1536 (16.5%) BAND  |  <- HTML/SVG solid color band + uniform title
+-----------------------------+
  3:4 card:       y=85..1450 (1024x1365)
  1:1 square:     y=140..1164 (protects head + crown)
  16:9 teaser:    y=340..916 (eyes/action band)
```

### `MAP-S` — Square Master (`1024×1024`, 1:1)
Keep primary silhouette centered inside an 8% quiet margin (`r ≤ 410px`) so circle masks (seal/avatar) and `16px–256px` favicons never clip edges.

---

## 4. Group A — Flagship Hero Scenes (All Clean GPT-Image-2.6 Syntax, Moderation-Safe!)

### `A01` · Basalt Eye-Crop + Wet Sindoor *(Upgrades `campaign/basalt-hero.webp`)*
- **Refs:** `Image 1`: `public/clickless/round-11/campaign/basalt-hero.webp` · FX proof: [`basalt-hero-atropos-xerox.webp`](../fx-studies/picks/basalt-hero-atropos-xerox.webp) (**9.4/10**) & [`basalt-hero-atkinson-1bit.png`](../fx-studies/picks/basalt-hero-atkinson-1bit.png) (**15 KB**)
- **Nous parallel:** `mission-duo-1` + `atropos-banner.jpg` · **Size / Map:** `1536×1024` `MAP-L` (`object-position: 74% 38%`) · **Post-FX:** `fx_atropos_xerox` or `fx_atkinson_1bit`
```text
Purpose: Full-bleed 3:2 dark website hero banner with completely empty headline space across the left two-fifths.
References: Image 1 is the framing and carved-basalt face reference; preserve its austere sculptural gaze and stone age while keeping the composition asymmetric and unpolished.
Subject & Action: Extreme macro close-up of a weathered ancient Indian carved dark-basalt temple guardian face (non-specific fictional guardian), showing brow, stern wide eyes, nose bridge, and upper lip. Crown jewels and the right ear slice off the top and right edges of the frame. Between the brows sits one raw imperfect vertical smear of matte wet sindoor-vermilion pigment — the single color accent.
Composition: Subject anchors the right three-fifths. Left two-fifths fades sharply into open grainy charcoal-black negative space for HTML typography.
Medium, Light & Color: Tactile analog darkroom print aesthetic with real pitted mineral stone, chisel scars, micro-fractures, and coarse midtone film grain. Harsh raking overhead strobe carving neutral chalk-bone highlights against deep soot-black shadow cavities. Cool neutral color temperature with zero yellow or sepia cast.
Constraints: Pure image plate with zero typography. No text, no letters, no numbers, no logos, no watermarks, no white borders.
```

### `A02` · Sandstone Guardian Low-Angle *(Upgrades `campaign/sandstone-poster.webp`)*
- **Refs:** `Image 1`: `public/clickless/round-11/campaign/sandstone-poster.webp` · FX proof: [`sandstone-sobel-slit.webp`](../fx-studies/picks/sandstone-sobel-slit.webp) (**8.8/10**)
- **Nous parallel:** `Hermes 4.3` low-angle armored portrait · **Size / Map:** `1024×1536` `MAP-P` (open top quarter) · **Post-FX:** Warm sandstone keep OR `fx_sobel_slit` (slice below top quarter!)
```text
Purpose: 2:3 vertical poster cover with an unobstructed flat pale top quarter reserved for a bold condensed headline.
References: Image 1 is the pose, carved cornice diagonal, and sandstone guardian reference.
Subject & Action: Low-angle worm's-eye view looking upward at a carved ancient sandstone dvarapala guardian with thick sculpted mustache, circular carved ear disc, and stone bead harness emerging beneath a sharply tilted temple lintel cornice angled from mid-left upward to upper-right.
Composition: Guardian fills the lower three-quarters below the diagonal cornice line. Top quarter stays completely flat bare bone-cream cotton paper with zero clouds, sky gradients, or ornament.
Medium, Light & Color: Archival offset screenprint texture on fibrous bone-cream paper. Harsh directional daylight sculpting sandstone grit with deep cool indigo shadows pooling beneath the collarbone and cornice overhang. Neutral crisp contrast, restrained ink tooth.
Constraints: No text, no letters, no numbers, no logos, no watermarks, no borders.
```

### `A03` · Shiva Third-Eye Fire (`Kamadahana`) *(Moderation-Safe, Crisp Beam)*
- **Refs:** `Image 1`: **Attach** `Met 78255` CC0 ([link](https://www.metmuseum.org/art/collection/search/78255)) *(also inspect restricted B&W `Met 78248` [link](https://www.metmuseum.org/art/collection/search/78248) for cleanest beam direction)* · FX proof: [`kama-burn-sindoor-xerox.webp`](../fx-studies/rad-myth/kama-burn-sindoor-xerox.webp)
- **Nous parallel:** `Atropos` sudden focal strike · **Size / Map:** `1536×1024` `MAP-L` (`object-position: 62% 44%`) · **Post-FX:** `fx_photocopy_brutal` (sindoor) or `fx_atropos_xerox` (cyan)
```text
Purpose: 3:2 widescreen launch banner with empty dark sky across the upper-left corner for a headline.
References: Image 1 (1890 Calcutta lithograph Madan-Bhasma) is the historical pose and energy-beam reference only; simplify out the busy green forest and bystander crowd.
Subject & Action: An austere ash-smeared Himalayan yogi with wild matted hair seated cross-legged on a dark tiger pelt on the right third, turning his head three-quarters left. His vertical forehead third eye opens wide, projecting one razor-straight blazing cone of bright chalk-white and vermilion flame diagonally downward-left across dark shadow, engulfing a small silhouetted archer figure in dramatic ash plumes, sparks, and billowing black smoke.
Composition: Yogi anchored on the right third; crisp diagonal flame cone crosses center toward lower-left. Upper-left quadrant stays empty deep soot-black space.
Medium, Light & Color: 1880s monochrome Calcutta lithograph texture pushed into high-contrast coarse photocopy grain. Neutral charcoal shadows, stark white core flash, single matte vermilion-red accent edge on the beam, cool neutral color balance without sepia haze.
Constraints: No text, no letters, no numbers, no borders, no bystanders, no watermarks.
```

### `A04` · Krishna & `Sudarshana Chakra` (`Shishupala` Moment — *Moderation-Safe*)
- **Refs:** `Image 1`: **Attach** `Met 37953` CC0 ([link](https://www.metmuseum.org/art/collection/search/37953)) for circular discus flight feel · FX proof: [`varaha-discus-sindoor.webp`](../fx-studies/rad-myth/varaha-discus-sindoor.webp)
- **Nous parallel:** `Atropos` surgical cut + `Hermes` speed · **Size / Map:** `1536×1024` `MAP-L` (empty top third) · **Post-FX:** `fx_photocopy_brutal` (sindoor streak) or `fx_sobel_slit`
```text
Purpose: 3:2 widescreen mythic action banner with an empty dark upper third reserved for HTML display type.
References: Image 1 provides the Indian classical circular war-discus shape (traditional round metal wheel with sharp sawtooth solar rim, not a star or sci-fi ring) and mid-flight energy.
Subject & Action: Inside a shadowed ancient carved-pillar assembly hall (no crowded court), a poised dark silhouetted figure on the far right raises one hand with an upright index finger. Launched horizontally leftward from that fingertip streaks a blazing serrated metal solar discus (Sudarshana Chakra), trailing stark white speed scratches and one thin arc of matte vermilion ink across the empty dark middle space. On the far left, a falling crowned king silhouette tilts back as his golden tiered crown lifts off sharply into smoke at the instant of impact.
Composition: Wide horizontal left-to-right tension line across the lower-middle band. Entire upper third remains empty deep soot-black shadow for typography.
Medium, Light & Color: Coarse Indian woodblock and high-contrast monochrome photocopy print texture. Cool neutral obsidian shadows, chalk-white rim sparks, single vermilion trail accent.
Constraints: Stylized shadow-woodcut drama without graphic gore. No text, no letters, no numbers, no logos, no borders, no watermarks.
```

### `A05` · Rahu Eclipse & Discus (`Samudra Manthan` — *Moderation-Safe `Mission Duo 2` Twin*)
- **Refs:** `Image 1`: **Attach** `Cleveland 1971.61` CC0 ([link](https://www.clevelandart.org/art/1971.61)) for carved Indian Rahu facial silhouette · FX proof: [`rahu-head-atropos.webp`](../fx-studies/rad-myth/rahu-head-atropos.webp)
- **Nous parallel:** `mission-duo-2` (dark profile + luminous sphere) · **Size / Map:** `1536×1024` `MAP-L` (`void-right`, `object-position: 34% 46%`) · **Post-FX:** `fx_atropos_xerox` (cyan)
```text
Purpose: 3:2 widescreen banner with empty pure-black headline space across the right two-fifths.
References: Image 1 (carved sandstone Navagraha frieze, right-most figure) defines the authentic carved Indian Rahu face, bulging eyes, broad nose, crown, and grinning jaw — avoid Western demon horns.
Subject & Action: Occupying the left three-fifths, a colossal weathered stone-carved mythical eclipse figure (Rahu) hovers inside dark cosmic ripples, jaws wide around a radiant bleached-white crescent moon orb. Across the lower neckline flashes one blazing horizontal serrated circular solar discus cutting bright electric-cyan toner spray outward into darkness.
Composition: Tight frame-breaking crop left-weighted; right two-fifths drops abruptly into pure flat black negative space for crisp white HTML typography.
Medium, Light & Color: Electric cyan-blue and pitch-black photocopy duotone over bright bleached white highlights (strictly single-color cyan toner, neutral dark floor, heavy midtone toner speckle).
Constraints: Sculptural mythic rendering. No text, no letters, no numbers, no logos, no watermarks, no white borders.
```

### `A06` · Atropos-Twin: Cyan Stone Pointing Hand (*Tarjani*)
- **Refs:** Concept parallel [`atropos-banner.jpg`](atropos-banner.jpg) *(do NOT trace pose)*
- **Nous parallel:** Direct `atropos-banner.jpg` slot · **Size / Map:** `1536×1024` `MAP-L` (`void-right`, `object-position: 34% 44%`) · **Post-FX:** `fx_atropos_xerox` (add diagonal void slab corner cut!)
```text
Purpose: 3:2 widescreen hero banner with empty pure-black right two-fifths for crisp white editorial typography.
Subject & Action: Entering diagonally from the lower-left edge, a macro close-up of a weathered ancient Indian carved dark-stone hand with pitted pores and cracked stone knuckles raises a single upright index finger pointing decisively upward-right toward center. Far behind it in deep atmospheric darkness stands one tiny distant solid-black human silhouette with zero facial detail dissolving into coarse halftone scatter.
Composition: Wrist crops sharply off the lower-left corner; right two-fifths remains empty flat soot-black void.
Medium, Light & Color: Brutal electric cyan-blue photocopy duotone — pure void black shadows, saturated cyan-blue midtones, bleached chalk-white edge highlights, heavy midtone toner grain, crisp neutral contrast without sepia tone.
Constraints: No text, no letters, no numbers, no logos, no watermarks, no white borders.
```

---

## 5. Group B — ALL Legacy Assets Upgraded (`photo-1.jpg` 6-Pack + `edition.json` + Remaining Repo Plates)

### 5.1 Fierce Forms 6-Pack (`1024×1536`, `MAP-P` — Keep Title Bars in HTML/SVG!)
*Fixed preview: [`fixed_posters_sheet.webp`](../fx-studies/fixed_posters_sheet.webp) · locked single-ink homepage version: [`homepage_locked_edition.webp`](../fx-studies/homepage_locked_edition.webp).*

| ID | Subject | `Image 1` OG Ref (Attach!) | Archive / Site Band | Post-FX |
| --- | --- | --- | --- | --- |
| **`B01`** | **Bhairava** | `source/bhairava.jpg` (`Met 78187`, Nepal 16th c.) | `#8B241A` / `#8E2218` | `fx_photocopy_brutal` (`#D62D1F`) |
| **`B02`** | **Kali** | `source/kali.jpg` (`Met 849489`, Calcutta c. 1880–85) | `#2129B0` / `#8E2218` | `fx_bayer_riso` or `fx_photocopy_brutal` |
| **`B03`** | **Narasimha** | `source/lion.jpg` (`Met 688473`, Kolkata 1875–80) | `#7F1E18` / `#8E2218` | `fx_atkinson_1bit` (26 KB) |
| **`B04`** | **Durga** | `source/durga.jpg` (`Met 719420`, India 9th c.) | `#0B5360` / `#8E2218` | `fx_bayer_riso` *(bottom plinth removed)* |
| **`B05`** | **Chamunda** | `source/chamunda.jpg` (`Met 38152`, India 10th–11th c.) | `#69283B` / `#8E2218` | `fx_atropos_xerox` (`gamma=1.18`) |
| **`B06`** | **Mahakala** | `source/mahakala.jpg` (`Met 39600`, Bihar 11th–12th c.) | `#2D228A` / `#8E2218` | `fx_atropos_xerox` *(obsidian-indigo, zero yellow!)* |

**Shared `MAP-P` GPT-Image-2.6 prompt template (swap `[SUBJECT]` & `[COLOR]` per row):**
```text
Purpose: 2:3 vertical archival poster illustration (middle bay only — top eighth and bottom sixth stay clean solid dark background for HTML headers/titles).
References: Image 1 is the exact historical museum object and silhouette; preserve proportions, crown shape, and age while removing all museum display stands, pedestals, gray backdrops, white scan borders, and original captions.
Subject & Action: [SUBJECT DETAILS BELOW].
Composition: Centered monumentally inside the middle bay filling four-fifths of the width, with generous dark margin at top and bottom edges.
Medium, Light & Color: Tactile aged stone/print texture with harsh flash lighting, crushed neutral soot-black shadows, chalk-bone highlights, coarse midtone grain, and ONE ink wash: [COLOR BELOW].
Constraints: No text, no letters, no numbers, no borders, no white margins, no museum plinth.
```
- **`B01`:** `16th-century Newar hammered dark-copper Bhairava mask with wide austere eyes, restrained fierce smile, and serpent-skull crown patina (muted aged bronze edges, natural scale fangs).` / `faint scorched rust-red halftone edge bleed into pure soot black.`
- **`B02`:** `1880s Calcutta woodblock Kali silhouette framed inside an ornate carved temple arch, full-bleed dark indigo background.` / `royal electric cobalt midtones with razor flashes of hot vermilion ink grain.`
- **`B03`:** `1875 Calcutta lithograph energy of roaring man-lion Narasimha framed tightly between two massive dark fluted stone threshold pillars at twilight, fierce flared mane, dramatic confrontation silhouette.` / `burnt soot-amber wash over stark raw bone paper highlights on deep black.`
- **`B04`:** `9th-century dark granite rounded Durga stele mid-strike with raised sword and trident, bottom edge fading seamlessly into obsidian void without any rectangular block plinth.` / `cold oxidized verdigris-teal mineral wash over chalk-cyan stone highlights.`
- **`B05`:** `10th-century pale-sandstone Chamunda broken torso sculpture preserving authentic carved ribcage, skull hair crown, and jagged fracture edges floating cleanly in pure dark void.` / `bruised aubergine-plum shadow tint under warm chalk-bone upper-right flash.`
- **`B06`:** `11th-century Bihar black-basalt seated Mahakala stele (remove the bright museum gray/yellow sweep completely!) lit powerfully from behind and crown apex.` / `crushing obsidian-indigo ground with electric royal violet-indigo rim light and cold bone edge highlights.`

### 5.2 Legacy `edition.json` 6-Pack + `sanjaya-desktop.webp` (`MAP-S` `1024×1024` / `MAP-L` `1536×1024`)
*FX proofs already on branch: [`ed-sanjaya-atropos.webp`](../fx-studies/picks/ed-sanjaya-atropos.webp) (**9.2/10**) & [`ed-astra-karborn-sindoor.webp`](../fx-studies/picks/ed-astra-karborn-sindoor.webp) (**8.9/10**).*
- **`B07-1` `ASTRA`** (`edition/astra-512.webp`, `1024×1024`): *"Purpose: 1:1 fine-art print. References: Image 1 layout. Subject: One ferocious thick tapering black sumi-ink bristle arc curving steeply down from upper-left to a razor needle tip hovering just above one tiny blazing vermilion-red dot on bare rough off-white cotton rag paper. Neutral crisp paper tooth, vast quiet empty field. No text, no borders."*
- **`B07-2` `VAYU`** (`edition/vayu-512.webp`, `1024×1024`): *"Purpose: 1:1 silkscreen plate. Two taut sweeping wind currents — one broad chalk-bone ribbon and one razor vermilion streak — whipping diagonally upward right to left across bare charcoal cotton rag with split dry-brush fiber gaps. Neutral black floor. No text, no borders."*
- **`B07-3` `TRIVIKRAMA`** (`edition/trivikrama-512.webp`, `1024×1024`): *"Purpose: 1:1 woodcut print. Towering jagged black-granite stepped cliffs closing around one minuscule glowing vermilion rectangular threshold doorway dead-center at the bottom edge. Extreme monumental scale contrast, pitted matte ink texture. No text, no borders."*
- **`B07-4` `SANJAYA` Square & Hero** (`edition/sanjaya-512.webp` `1024×1024` + `hero/sanjaya-desktop.webp` `1536×1024`): **Square:** *"Weathered heavy sindoor-red woven linen border framing a crisp circular dark-void aperture revealing pale sandstone stepped observatory terraces against a pitch-black speckled night sky. No text."* **Hero (`MAP-L`, `void-left`):** *"Flat matte gouache on bare ochre-cream cotton rag paper. Left third completely empty bare textured paper reserved for headline. Right two-thirds: flat terracotta scalloped masonry arch framing two solid black seated profile figures (three thin cream fold lines only) facing across a dusty slate-blue horizon with one tiny distant spoked wheel and red pennant. Zero gradients, no text."*
- **`B07-5` `MANTHAN`** (`edition/manthan-512.webp` + `source/samudra-manthan.jpg` `Met 37989`, `1024×1024`): *"Purpose: 1:1 woodcut print. Thick black-ink and vermilion-red opposing rotational curves churning violently around one clean empty circular eye of bone paper at center. Coarse gouge marks, matte print grain. No text, no borders."*
- **`B07-6` `VISHVAKARMA`** (`edition/vishvakarma-512.webp`, `1024×1024`): *"Purpose: 1:1 metallic print plate. Cluster of raw hammered-copper burin scratches and oxidized bronze sparks concentrated strictly inside one tilted sharp-edged quadrilateral floating centered on dead soot-black cotton rag. Matte mineral texture. No text, no borders."*

### 5.3 Remaining Old Repo Archive Plates (API-Verified Titles & Exact Cultures!)
*All live under `public/clickless/round-11/fierce/source/` — attach each exact file as `Image 1`, use `MAP-P` or `MAP-L`, drop borders/color bars, neutral dark press:*
- **`B08-1` `garuda.jpg`** — **`Met 38536`** (*Vishnu on Garuda*, **Nepal, Kathmandu Valley**, 15th c.): winged Garuda framing Vishnu; cobalt Atropos xerox (`MAP-P`).
- **`B08-2` `mrityunjaya.jpg`** — **`Met 38127`** (*Shiva as Mrityunjaya, the Conqueror of Death*, **Bangladesh or India, Bengal**, 12th c.): black stone stele, overhead strobe, void black + chalk-bone rim (`MAP-P`).
- **`B08-3` `marichi.jpg`** — **`Met 37954`** (**CORRECTED:** *The Demon Marichi Tries to Dissuade Ravana*, **India, Kangra**, c. 1780, *Ramayana* — **NOT** the Buddhist dawn goddess!): urgent river-bank council between two dramatic Ramayana silhouettes, burnt-sienna/obsidian 2-ink woodcut (`MAP-L`).
- **`B08-4` `tara.jpg`** — **`Met 786756`** (*Diptych of Kali / Tara, wrathful protectors*, **Kolkata**, 1885–90): twin fierce figures divided by clean vertical seam, remove museum color bar (`MAP-L`).
- **`B08-5` `sati.jpg`** — **`Met 55034`** (*Shiva Carries the Corpse of Sati*, **Calcutta**, c. 1865–75): raw Kalighat brush-ink mourning stride across scorched rag, soft sculptural treatment for moderation safety (`MAP-P`).
- **`B08-6` `kumbhakarna.jpg`** — **`Met 62150`** (*The Demon Kumbhakarna Is Defeated by Rama and Lakshmana*, **Malwa**, c. 1670): colossal sleeping/fallen giant swarmed by tiny frantic black-ink monkey warriors over distressed vermilion (`MAP-P`).
- **`B08-7` `angada.jpg`** — **`Met 37948`** (*The Monkey Leader Angada Steals Ravana's Crown from His Fort*, **Punjab Hills**, c. 1725): steep ochre-and-black fortress wall geometry with leaping silhouettes (`MAP-L`).
- **`B08-8` `kaliya.jpg`** — **`Met 909649`** (*Krishna Subduing Kaliya*, 19th c.): rising multi-headed black cobra hood curling out of dark river ripples, single vermilion rim (`MAP-P`).
- **`B08-9` `govardhan.jpg`** — **`Met 448183`** (*Krishna Holds Up Mount Govardhan*, **Lahore**, c. 1590–95): jagged black mountain peak held overhead against diagonal white rain slashing void sky (`MAP-P`).
- **`B08-10` `shiva.jpg`** — **`Met 838318`** (**CORRECTED:** *Shiva*, **Kolkata Battala woodcut**, c. 1850–70 — **NOT** Ravana!): bold carved black-ink woodcut lines on raw bone rag, crisp thick gouges (`MAP-P`).
- **`B08-11` `victory.jpg`** — **`Met 38273`** (*Durga Victorious over Mahisha*, **Java, Indonesia**, 9th c.): stone relief on dark void — credit exact Javanese provenance if reused!
- **`B08-12` `yoga.jpg`** — **`Met 39251`** (*Yoga Narasimha*, **Tamil Nadu**, 12th c.): Chola copper-alloy seated roaring man-lion, dark void + aged bronze edge highlight (`MAP-P`).
- **`B08-13` `hiranyaksha.jpg`** — **`Met 64893`** (*Guler*, c. 1740): fierce demon confrontation folio, crop white scan frame (`MAP-L`).

---

## 6. Group C — New Rad Mythology Expansion Pack (Moderation-Safe, GPT-Image-2.6 Ready)

*Full stories and verified CC0 URLs in [`fierce-mythology-deep-dossier.md`](fierce-mythology-deep-dossier.md). Prepend `Purpose` + `References` from §2; close every prompt with `Neutral cool-black and true chalk-bone balance, coarse analog print grain. No text, no letters, no numbers, no logos, no borders.`*

| ID | Asset / Size / Map | `Image 1` OG Ref / Proof | Post-FX | Core GPT-Image-2.6 Subject + Composition (Moderation-Safe!) |
| --- | --- | --- | --- | --- |
| **`C01`** | **Yamantaka / Vajrabhairava** (`1024×1536`, `MAP-P`) | `Cleveland 1918.548` · [`cma-yamantaka-atropos.webp`](../fx-studies/rad-myth/cma-yamantaka-atropos.webp) | `fx_atropos_xerox` | Monumental multi-headed, many-armed buffalo-crowned Vajrayana protector from Image 1 fanning ritual implements radially inside erupting cobalt-cyan and chalk-white xerox flames over flat soot-black background. Remove brocade border. |
| **`C02`** | **Dhumavati Crow Chariot** (`1024×1536`, `MAP-P`) | `Met 838320` · [`dhumavati-crows-atkinson-1bit.png`](../fx-studies/rad-myth/dhumavati-crows-atkinson-1bit.png) | `fx_atkinson_1bit` (red) | 1880s Calcutta grisaille woodcut: stern gaunt veiled elder standing inside a wooden spoked chariot pulled left by two massive pitch-black crows across stark ash-strewn ground beneath twin pale rising smoke columns cutting into black sky. |
| **`C03`** | **Durga, Kali & Raktabija** (`1536×1024`, `MAP-L`) | `Met 74674` · [`raktabija-ink-xerox.webp`](../fx-studies/rad-myth/raktabija-ink-xerox.webp) | `fx_photocopy_brutal` | Raw 1780 Guler brush-ink battle drawing blasted with coarse sindoor xerox grain. Charging multi-armed warriors on right against towering demon silhouette; lower-center fierce dark warrior goddess catches suspended scarlet drops in dramatic stylized woodcut arcs. Empty charred upper-left corner. |
| **`C04`** | **Palden Lhamo** (`1024×1536`, `MAP-P`) | `Met 37806` · [`palden-lhamo-xerox.webp`](../fx-studies/rad-myth/palden-lhamo-xerox.webp) | `fx_photocopy_brutal` | Aged black-cloth Himalayan thangka protectress framed by hovering ritual implements, bronze drums, symbolic eyes, and curling smoke plumes tearing upward through blazing vermilion-and-bone flames. Flaked matte pigment texture. |
| **`C05`** | **Vajravarahi Dance** (`1024×1536`, `MAP-P`) | `Met 665922` · [`vajravarahi-atropos.webp`](../fx-studies/rad-myth/vajravarahi-atropos.webp) | `fx_atropos_xerox` | Ancient dark copper-alloy wrathful dancing figure floating cleanly in pure black space (zero table base), bearing small boar crest above her crown and raising a curved vajra ritual chopper overhead. Hard cyan-white strobe rim lighting. |
| **`C06`** | **Kapila Muni — Gaze of Ash** (`1536×1024`, `MAP-L`) | *Ramayana* Bala Kanda | `fx_sobel_slit` | Stark Somnath Hore style ink-etching inside a deep black cavern. Right third: gaunt motionless sage opens blinding pinpoint glowing eyes. Left foreground: rows of armed warrior silhouettes recoil and scatter into vertical sheets of wind-blown grey ash and drifting charcoal sparks. |
| **`C07`** | **Gajasurasamhara** (`1024×1536`, `MAP-P`) | Chola/Vijayanagara stone canon | `fx_photocopy_brutal` | Low-angle pitted dark-basalt temple relief: ferocious multi-armed dancer surging upward, raising arms to stretch an immense carved elephant-hide cloak high overhead like a vaulted black stone canopy with curved tusks glowing in chalk light. |
| **`C08`** | **Tripurasamhara** (`1536×1024`, `MAP-L`) | `Met 856945` | `fx_sobel_slit` | Crisp Madurai ink engraving on dead obsidian: towering archer silhouette on left pulling a colossal bow aiming one razor-straight bright arrow line diagonally right piercing three aligned floating geometric iron, silver, and gold fortress citadels. |
| **`C09`** | **Andhakasuravadha** (`1024×1536`, `MAP-P`) | Ellora / Elephanta stone canon | `fx_karborn_leaf` | Steep vertical carved dark-basalt relief: fierce warrior striding skyward holding a long straight three-pronged trident diagonally overhead into roaring dark cloud shadows, chalk-white raking flash. |
| **`C10`** | **Sharabha vs. Narasimha** (`1536×1024`, `MAP-L`) | Darasuram / Vijayanagara stone | `fx_atropos_xerox` | Monumental weathered black-granite temple frieze shot with strobe + cobalt toner scatter. Winged eight-legged lion-bird mythic beast descending diagonally from upper-right clashing fiercely against a roaring lion-headed titan; flying stone dust. |
| **`C11`** | **Vaikuntha Rear-Halo Demon** (`1024×1536`, `MAP-P`) | `Met 38515` | `fx_karborn_leaf` | Macro close-up of the hidden carved back face of a Kashmir basalt halo: grimacing fierce stone guardian visage with sculpted vertical third eye emerging through cracked dark mineral stone and stark chalk rim light. |
| **`C12`** | **Indrajit Dark Ritual** (`1536×1024`, `MAP-L`) | `Met 37949` | `fx_atkinson_1bit` | Sparse Manaku black sumi ink drawing on cracked neutral off-white rag. Warrior prince kneeling behind a small stone fire altar inside a stark arched cavern surrounded by crouching shadowy guards; vertical smoke dissolves half his silhouette into disappearing dry-brush lines. |
| **`C13`** | **Barbarika — Ridge Witness** (`1024×1536`, `MAP-P`) | Rajasthani folk *Mahabharata* | `fx_atropos_xerox` | Stark nocturnal minimalist poster: high atop a jagged windy stone ridge sits one solemn ancient carved-stone warrior portrait mask with calm wide unblinking eyes staring downward into a tiny valley grid of distant amber campfire pinpoints far below. Vast empty black sky. |
| **`C14`** | **Bhishma — Arrow Lattice** (`1536×1024`, `MAP-L`) | *Mahabharata* Bhishma Parva | `fx_sobel_slit` | Stark architectural etching: aged armored commander resting horizontally suspended above cracked dry earth on a dense diagonal lattice of hundreds of intersecting dark iron arrows forming razor geometric hatching against one narrow dark-vermilion horizon stripe. |
| **`C15`** | **Ashwatthama — Night Wanderer** (`1024×1536`, `MAP-P`) | *Mahabharata* Sauptika Parva | `fx_photocopy_brutal` | Tight low-key nocturnal portrait of a tall scarred warrior wrapped in a tattered ash-dusted cloak emerging from midnight mist, face half hidden in black shadow, one faint dark vermilion forehead mark glowing dimly between narrowed brows. |
| **`C16`** | **Karna — Armored Archer** (`1024×1536`, `MAP-P`) | *Mahabharata* · `Hermes 4.3` parallel | `fx_karborn_leaf` | Monumental low-angle charcoal-and-silver-gelatin portrait of a defiant young Indian archer in sculpted ancient dark-bronze chest armor (`kavach`), circular ear ornaments (`kundala`), bowstring slicing diagonally past his cheek. Crisp side-light, open soot shadow. |
| **`C17`** | **Khandoba on Horseback** (`1024×1536`, `MAP-P`) | `Met 75276` | `fx_karborn_leaf` | Aged dark cast-bronze rearing horseman raising a straight broadsword (`khanda`) against dead black void — one jagged dry spray of matte ochre-turmeric powder (`bhandara`) slashing diagonally across the blade edge. |
| **`C18`** | **Karuppasamy / Gulikan Theyyam** (`1024×1536`, `MAP-P`) | Tamil folk + Malabar ritual | `fx_photocopy_brutal` | High-contrast nocturnal flash documentary grain: fierce traditional ritual guardian wearing geometric black, chalk-white, and matte vermilion ceremonial facepaint and tall headdress emerging through woodsmoke holding a large curved iron billhook diagonally across chest. |
| **`C19`** | **Chhinnamasta (Symbolic Woodcut)** (`1024×1536`, `MAP-P`) | Wikimedia `Mahavidyas.jpg` | `fx_atkinson_1bit` | *(High-sensitivity monograph use only — never an app icon.)* Abstract flat 1850s Calcutta woodblock reduction on bone rag: stylized crown-bearing geometric silhouette on lotus petals flanked by two symmetrical kneeling figures and three curving crimson ink arcs. Zero graphic anatomy. |

---

## 7. Group D — Brand System Assets (`Nous` Parity: Seals, Icons, 6 Features, Social, Merch)

*Run in **Thread 3** (no stone photos attached!). Prefer **`SVG` output** or **transparent `PNG`** for `D01`/`D02`.*

- **`D01` 1-Bit Brand Seal (`1024×1024`, `MAP-S`, transparent PNG or SVG — Booklet pp. 9–10 `Nous Girl` slot):**
  `"Purpose: Reusable 1:1 brand seal stamp surviving 24px icon size. Flat 1-bit pure black ink inside one thick imperfect hand-carved circular woodblock ring on transparent background: [OPTION A] minimalist carved Indian profile eye flowing seamlessly into one sharp upward-pointing index-finger nib, OR [OPTION B] bold heraldic twin-headed Gandaberunda eagle silhouette gripping two minimal triangles. Chunky thick shapes only, zero gray shading, zero text, zero borders."`
- **`D02` App Icon / Favicon (`1024×1024`, `MAP-S`, SVG or opaque PNG — test at `16×16`!):**
  `"Purpose: Minimal 1:1 software app icon legible at 16x16 pixels. Solid matte obsidian square background containing one bold geometric chalk-bone asymmetrical pointing arrow/chakra quadrant split cleanly by one sharp vertical matte vermilion notch. Flat crisp shapes, generous edge padding, zero gradients, zero fine hairlines, zero text."`
- **`D03-1..6` Six Repeatable Feature Plates (`1024×1024` each, `MAP-S` — mirrors `hermesagent.com`'s 6 cards using ONLY real Clickless v0.1.3 features!):**
  Share one saved style reference (`D03-1` once approved!) across all 6:
  *"Purpose: 1:1 square minimalist feature diagram matching an archival woodblock engraving series. Flat deep soot-black background, crisp chalk-bone carved linework, and exactly ONE tiny vermilion-red target square/dot accent. No UI text, no numbers, no logos."*
  1. `10×30 Grid`: *"Carved minimalist stone hand releasing a taut plumb-line lattice of clean intersecting grid lines across a flat dark slate plane; one tiny intersection square lit vermilion."*
  2. `1×9 Refine`: *"Circular brass-ring optical loupe centered closely over a narrow horizontal bar of nine crisp bone-white rectangles; the middle rectangle lit vermilion."*
  3. `1px Nudge`: *"Sharp precision needle tip hovering dead-center directly above one solitary hairline crosshair mark floating in black space, one vermilion spark at contact."*
  4. `H/J/K/L Free Mode`: *"Four directional carved arrow chevrons radiating cleanly from one central dark pivot ring drifting over parallel wind strokes; leading tip vermilion."*
  5. `Click / Drag Commit`: *"Single forged stylized vajra bolt descending onto one crisp centered concentric target ring sending three chalk-white ripple arcs across dark rag, center dot vermilion."*
  6. `Zero-Mouse Keyboard`: *"Clean minimalist side-profile of a carved wooden palm poised steadily above flat blank rectangular keycap blocks; zero cables, one corner keycap vermilion."*
- **`D04` OG Social Card BG (`1536×1024` → crop `1200×630`):** Reuse `A01` / `A05` right-weighted template keeping left **62%** pure flat dark charcoal empty for programmatic HTML/SVG `title + v0.1.3` overlay.
- **`D05` GitHub README Banner (`1536×1024` → crop `1280×420` center ribbon):** `"Purpose: Ultra-wide panoramic GitHub README banner keeping critical imagery strictly in the middle horizontal band. Cyan-xerox or sindoor-xerox panoramic sweep: dark sculpted hand/discus line sweeping left-to-right into a carved guardian eye on the far right edge, left two-fifths empty flat dark charcoal for a wordmark. Neutral contrast, coarse midtone toner scatter, no text."`
- **`D06` Merch Back Print (`1024×1536`, `MAP-P`, 2-ink silkscreen on pure `#000000`):** `"Purpose: Tall 2:3 garment back screenprint graphic floating on solid pure flat black with stippled halftone edges (zero square frame border). Bold multi-armed carved mythic silhouette encircled by clean radiating linework arcs, strictly two flat plastisol ink colors: distressed chalk-bone cream and one angled ochre-gold slash. Crisp bold printable islands, zero soft gray fade, no text."`

---

## 8. Final QA & Ship Gate (Every Single Asset)

1. **Color-temp check:** zero unrequested yellow/sepia wash.
2. **Moderation & honesty check:** contemporary AI generations labeled transparently as AI studies (never disguised as museum photos); museum plates credit exact culture/date/license (`CC0-1.0`); Clickless claims stay exact (`Windows primary`, `macOS & Linux X11 experimental`, no native Wayland claim, draft PR #10 unshipped).
3. **1-bit & crop check:** run every output through `FX-03 Atkinson 1-Bit` at `256px` / `64px` (`D02` at `16px`) and verify `16:9`, `1200×630`, `4:5`, and `1:1` crops against §3.
4. **Weight budget:** 1-bit PNG `≤ 35 KB` · WebP hero `≤ 260 KB` · WebP card `≤ 120 KB`.
5. **Motion & accessibility:** respect `prefers-reduced-motion: reduce`; keep live copy in HTML/SVG with AA+ contrast.

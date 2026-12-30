# Blind Audit vs. Nous & `photo-1.jpg` + Cohesive Prompt System

Updated: 30 December 2026  
Benchmarks directly inspected:
- **Uploaded sheet (`photo-1.jpg`)**: Fierce Forms `Original | Poster | Relief` 6-plate system (`BHAIRAVA`, `KALI`, `NARASIMHA`, `DURGA`, `CHAMUNDA`, `MAHAKALA`)
- **Upstream Nous**: `docs/clickless-design-journey/nous-reference/atropos-banner.jpg`, `hermes-agent-banner.png`, `live-source-field-notes.md`
- **Branch plates (`clickless/fierce-plates`)**: `clickless-basalt-hero.webp`, `clickless-sandstone-poster.webp`, `sanjaya-desktop.webp`, `editorial/*.webp`, `bhairava-poster.svg`, `scripts/build-clickless-editorial.py`, `scripts/fierce-edition/sanjaya-art-direction.md`

---

## 1. Why My Round 2 Batch Looked Non-Cohesive & Terrible

I generated **10 assets from 6 different companies**:
- polite museum-postcard architecture (`hero_day`)
- goofy ENT-doctor headlamp cartoon (`hero_night`, `mascot_sheet v2`, `footer_seal v1`)
- Muji dot-grid stationery (`charba_field v2`)
- steampunk clockwork wheel (`release_card`)
- generic SaaS tent icon (`favicon_mark`)
- macro photo (`plumb_detail`)

**Why `photo-1.jpg` crushes it instantly:**
1. **ONE rigid system across 6 totally different objects** — identical `Original → Poster → Relief` triad, identical dark top index bar (`Devanagari` left · `BRAND 0N / 06` right), identical full-bleed color title band at bottom, identical crushed-black + bold 2-ink screenprint violence.
2. **Real historic Indian/Himalayan craft weight** — bronze masks, broken sandstone torsos, pitted steles, Kalighat/lithograph ink. Zero smooth AI clipart sheen.
3. **One fierce color story per plate** — never watered down with beige borders or cute accent dots.

**Verdict on my Round 2 assets:** **Trash all 10.** Do not salvage `release_card` or `merch_back` — they break cohesion next to `photo-1.jpg` and `atropos-banner.jpg`.

---

## 2. Side-by-Side Blind Audit (Real Nous vs. `photo-1.jpg` vs. Branch Heroes)

| Asset / System | Score | Cohesion | Real Nous Match | What Wins / What Loses |
|---|---:|---:|---:|---|
| **`atropos-banner.jpg`** *(Nous)* | **9.5** | — | 10/10 | Frame-breaking tight crop, brutal cyan/black toner scatter, ominous secondary silhouette, pure confidence. |
| **`clickless-basalt-hero.webp`** | **9.0** | 9/10 | 9/10 | Extreme eye crop, real pitted stone, single wet vertical sindoor slash, massive condensed type biting dark void. |
| **`clickless-sandstone-poster.webp`** | **9.0** | 9/10 | 9/10 | Tilted architectural lintel, bruised indigo shadow, top condensed black title locked to diagonal edge. |
| **`photo-1.jpg` — `BHAIRAVA` / `DURGA` / `CHAMUNDA` Posters** | **8.8** | **9.5/10** | 8.5/10 | **Best cohesive system in repo.** Brutal ink palette (`#89251a` rust, verdigris teal, plum-maroon) + void black + crisp index bar. |
| **`photo-1.jpg` — `KALI` / `NARASIMHA` Posters** | **8.0** | 8.5/10 | 8.5/10 | Killer royal cobalt + vermilion (`KALI`) and burnt orange (`NARASIMHA`), dragged down by stretched `KALI` type and busier paper framing. |
| **`sanjaya-desktop.webp`** | **8.5** | 8/10 | 7.5/10 | Best *narrative restraint* (2 silhouettes + distant red wheel flag), exact empty `x < 380` HTML headline slot (`sanjaya-art-direction.md`). Different lane from fierce stone — keep as editorial chapter, not hero twin. |
| **`photo-1.jpg` — `MAHAKALA` Poster** | **6.8** | 6/10 | 6.5/10 | Bright pale-yellow ground makes purple figure look slightly pop/cheerful vs. dark menacing siblings. Weakest poster in the 6-pack. |
| **`photo-1.jpg` — `Relief` Column (old SVGs)** | **6.0** | 7/10 | 5.5/10 | Ugly **hard 3-step posterization blobs** in `durga`, `chamunda`, and `mahakala` backgrounds (`build-clickless-editorial.py` already fixed this with continuous 3-stop curves — replace the old SVGs). |
| **My Round 2 Batch (all 10)** | **2–5** | **1/10** | **1/10** | Disconnected styles, cheesy headlamp mascot, polite gift-shop postcard energy. Eliminated. |

---

## 3. Exact Nitpicks Inside `photo-1.jpg` (Fix These First — Biggest Upgrade)

These are surgical bugs verified directly in `photo-1.jpg` and `bhairava-poster.svg`:

1. **`textLength="944" lengthAdjust="spacingAndGlyphs"` ruins `KALI` (line 4–5 of `bhairava-poster.svg`).**
   - Forcing 4 letters (`KALI`) to span the exact same width as 9 letters (`NARASIMHA`) makes `KALI` look grotesquely squashed/wide, breaking sibling cohesion.
   - **Fix:** Drop `lengthAdjust="spacingAndGlyphs"`. Use **one consistent condensed display font** (`Khand` Bold / `Rules Compressed`-style OFL condensed) at **identical stroke weight and cap-height** inside every bottom band. Short names (`KALI`, `DURGA`) sit **tightly tracked with flanking index metadata** (e.g., `02 / 06` or `c. 1880` on the opposite side of the band) instead of stretching glyphs horizontally.
2. **Hard posterization in the `Relief` column (`durga`, `chamunda`, `mahakala`).**
   - The stepped brown/grey cutouts behind the statues look like an automatic Photoshop Trace filter.
   - **Fix:** Run the smooth continuous 3-stop curve already in `scripts/build-clickless-editorial.py` (or a subtle 3-stop sepia/slate curve + 2–4% analog paper grain) on **all 6** reliefs, matching the clean `bhairava` relief look.
3. **`MAHAKALA`'s yellow background breaks the dark-menace rhythm.**
   - 5 of 6 posters hit hard because of dark/heavy grounds (`bhairava` black-navy, `kali` cobalt/orange, `narasimha` dark soot-amber, `durga` black-teal, `chamunda` aubergine-black). `mahakala`'s bright yellow halo turns it cheerful.
   - **Fix:** Invert `MAHAKALA`'s ground to deep obsidian-indigo (`#0D0E1F`) with royal violet-blue (`#3C35D6`) rim-light bleeding outward into heavy dark halftone scatter.
4. **Top index bar sizing & breathing room.**
   - `bhairava-poster.svg` crams `भैरव` near the top edge and makes `CLICKLESS 01 / 06` tiny and unreadable at 360–402px phone widths.
   - **Fix:** Give the top dark bar consistent height (`11%` of poster), center Devanagari + mono index on one baseline, bump mono font size up 35%, and keep a crisp `1px` accent hairline under the bar.
5. **Bottom band color harmony vs. pure monochrome discipline.**
   - Nous uses **1 signature ink per release series**, not a rainbow grid of 6 random primary colors. Keep the 6-plate archive colorful as a *museum exhibition*, **but** on the **main landing page**, lock **ONE** dominant ink family per page mode:
     - **Primary Site Palette (Obsidian Basalt + Bone + Wet Sindoor):** `#0B0B0D` ink · `#121216` surface · `#EDE4D3` bone paper · `#A82A1E` / `#C83222` sindoor (matches `clickless-basalt-hero.webp` & `bhairava`!).
     - **Alternate Xerox Release Accent (Atropos Cyan / Royal Indigo):** `#1A2DF0` or `#0D7FE8` **only** on isolated release posters (`KALI` / `HERMES`-equivalent), never mixed randomly inside UI buttons.
6. **Card vs. Hero framing.**
   - `photo-1.jpg` puts every subject neatly centered inside a rectangular slot (`Original → Poster → Relief`). That looks amazing for the **archive grid**. For the **homepage hero**, always use **frame-breaking tight crops** (`basalt-hero`, `sandstone-poster`, `atropos-banner.jpg`) — never drop a boxed catalog card in the hero.
7. **Zero visual link to the actual product + deity sensitivity.**
   - Sacred deities (`Bhairava`, `Kali`, `Narasimha`, `Durga`, `Chamunda`, `Mahakala`) carry massive aura, **but** none visually explain a keyboard pointer tool, and putting sacred deities straight onto software icons risks backlash (already flagged in `nous-reference/README.md`).
   - **Clean split:**
     - **Homepage / Product Identity** → fictional carved basalt/sandstone architectural faces & hands, monumental shadow geometry, epic *witness* silhouettes (`Sanjaya` style), **plus** honest HTML/SVG `10×30` coordinate marks overlaid cleanly.
     - **Archival Monograph Series (`Fierce Forms`)** → keep the 6 real Met museum plates (`photo-1.jpg` system) faithfully attributed with accession numbers, continuous-tone reliefs, and fixed type bars as the lab's **cultural research showcase** — never claiming the deity *is* the app.

---

## 4. One Locked Universal Style Prefix (COHESION FIX)

**Copy and paste this exact prefix verbatim into EVERY prompt below.** This is what stops ChatGPT / Flux / Midjourney from generating 10 disconnected styles:

```text
UNIFIED SYSTEM LOCK — Same print studio, same film stock, same darkroom, same ink press across the entire series. Heavy tactile 1970s archival silver-gelatin and coarse risograph/photocopy print texture; pitted real mineral stone, oxidized bronze, or flat cotton-rag wasli grain; deep crushed near-black shadows (#090A0E); stark bleached bone-cream highlights (#ECE2CE); ONE dominant pigment wash per plate (never rainbow gradients); zero smooth digital airbrushing, zero glossy 3D CGI, zero cartoon lines, zero clean vector UI art, zero decorative borders, zero baked text, zero letters, zero numbers, zero logos, zero watermarks.
```

**Universal Negative Prompt (append where supported):**
```text
text, letters, typography, Devanagari, numbers, watermark, signature, logo, frame border, white margin, headlamp, goggles, doctor mirror, steampunk gears, dot-grid notebook, stationery, vector flat art, smooth 3d render, glossy gold foil, inflated cartoon fangs, neon cyberpunk glow, purple SaaS gradient, lens flare, stock photo, cute mascot, centered museum pedestal
```

---

## 5. 10 Cohesive Prompts (Locked to `photo-1.jpg` + `atropos` + `basalt-hero`)

*Every prompt produces **text-free art**. Apply the fixed HTML/SVG Poster Frame (§6) on top of the Poster-Lane outputs so typography stays razor sharp and uniform across all cards.*

### Group 1 — Frame-Breaking Product Heroes (16:9 Wide)

#### P1 · Basalt Eye-Crop + Wet Sindoor Slash *(Flagship Hero — beats `basalt-hero`)*
```text
[UNIFIED SYSTEM LOCK] Aspect 16:9 wide. Extreme asymmetrical macro close-up of a centuries-old fictional weathered dark basalt carved face, cropped brutally from mid-forehead to upper lip — crown ornaments and right ear torn cleanly off the frame edge. Hard raking overhead flash carves moss pits, fractures, and chisel scars in bone-cream (#ECE2CE) against crushed black cavities (#090A0E). ONE raw imperfect vertical smear of matte wet sindoor-vermilion pigment (#A82A1E) between the brows — the ONLY color in the image. Left 45% dissolves violently into heavy grainy soot-black void reserved completely empty for giant condensed display typography. Fierce, austere, timeless stone gaze; NOT a specific living temple deity; NOT symmetrical.
```

#### P2 · Xeroxed Cyan Stone Pointing Hand *(Atropos Direct Parallel)*
```text
[UNIFIED SYSTEM LOCK] Aspect 16:9 wide. Savage photocopier duotone treatment flooded in electric cobalt-cyan ink (#146BFF) over crushed pitch-black (#05070C) and violently blown pure-white highlights (#F4F1EA). Extreme tight diagonal close-up of a heavily weathered dark ancient Indian stone-carved hand frozen mid-gesture with the index finger pointing sharply upward-left (classic poised pointing mudra energy), wrist cut off violently off-edge on lower right. Far behind in the dark background stands ONE stark flattened pitch-black human silhouette with zero face detail dissolving into coarse scanner toner scatter. Heavy photocopy speckle and ink drag; open black void across right 38% for crisp white HTML typography.
```

#### P3 · Oxidized Verdigris Arch-Edge & Shadow Gaze *(Alternate Dark Hero)*
```text
[UNIFIED SYSTEM LOCK] Aspect 16:9 wide. Low-angle nocturnal raking light across a weathered fictional sandstone temple corner and partial carved guardian relief — nose, brow, and clenched jawline emerging halfway out of crushed pitch black on the right 55% of the frame, heavily stained in deep oxidized verdigris-teal mineral patina (#145B63) and warm bone limestone highlights (#E6DAC4). Hard diagonal cornice shadow slashes brutally across the stone. Left 45% plunges into raw grain-heavy obsidian void reserved clean for condensed display type.
```

---

### Group 2 — Unified `photo-1.jpg` Poster-Series Plates (3:4 Portrait, **NO Baked Text/Bars!**)

*Generate raw subject plates in 3:4 portrait, then wrap every single one inside the **exact same HTML/SVG frame (§6)** — identical top bar, identical bottom color bar, zero `lengthAdjust="spacingAndGlyphs"`.*

#### P4 · Plate 01 — Rust / Molten Ochre (`#89251A` Band)
```text
[UNIFIED SYSTEM LOCK] Aspect 3:4 portrait. Severe frontal low-key museum-grade plate of a fictional ancient hammered dark-copper mask cast in heavy aged patina (austere intense wide eyes, tarnished dark bronze-ochre highlights #C88A3B, deep soot hollows #0A0807, zero cartoonish fangs, zero shiny gold foil), cropped tightly to fill 80% of the width inside a pitch-black grainy background (#0B0A0C). Subtle scorched rust-red halftone edge bleed (#89251A) across the lower shadows. Built to sit cleanly inside a dark top-bar and solid rust-red bottom-bar poster template.
```

#### P5 · Plate 02 — Royal Electric Cobalt + Vermilion (`#1E2CE6` Band — `KALI` Companion)
```text
[UNIFIED SYSTEM LOCK] Aspect 3:4 portrait. Violent 2-ink risograph/screenprint poster plate inspired by 19th-century Calcutta woodblock ink prints and raw Xerox zines. Tight centered sculptural composition of a dramatic weathered stone carved arch framing a fierce silhouetted multi-draped observer figure with poised raised hands (fictional archival print aesthetic, no readable inscriptions). Printed solely in dense royal electric cobalt blue (#1E2CE6), deep indigo-black ink (#070818), and razor flashes of hot vermilion-coral (#E0482A) bleeding irregularly in coarse halftone grain. Keep edges slightly torn/distressed inside a dark indigo bleed so it locks seamlessly into a cobalt bottom-bar poster.
```

#### P6 · Plate 03 — Burnt Terracotta / Ember (`#A62B1F` Band — `NARASIMHA` Energy)
```text
[UNIFIED SYSTEM LOCK] Aspect 3:4 portrait. Fierce weathered Rajput-era paper painting texture re-inked in harsh burnt orange-sienna (#D15422), dense lampblack shadows (#0B0807), and stark raw cream highlights (#F0DFC0). Dynamic close crop of a dramatic ancient stone-or-print heroic profile confronting tension inside a carved doorway arch, jagged diagonal chiaroscuro cutting across the frame. Heavy paper grain, chipped pigment flakes, ink distress, zero smooth borders, zero bright modern orange glow.
```

#### P7 · Plate 04 — Deep Verdigris Teal (`#115D68` Band — `DURGA` Companion)
```text
[UNIFIED SYSTEM LOCK] Aspect 3:4 portrait. Severe low-angle archival plate of an intact weathered dark basalt rounded stele slab (fictional high-relief warrior/watcher carving holding a straight staff/spear against a diagonal cornice) isolated tightly against flat matte soot-black void (#080B0C). Re-inked exclusively in cold oxidized verdigris-teal (#1D7A84), chalk-cyan highlights (#BBD8D4), and crushed ink-black hollows. Brutal halftone grain throughout the stone pores; zero grey studio gradient pedestal.
```

#### P8 · Plate 05 — Bruised Plum / Bone (`#5C223D` Band — `CHAMUNDA` Companion)
```text
[UNIFIED SYSTEM LOCK] Aspect 3:4 portrait. Stark museum-fragment plate of an ancient weathered pale-sandstone broken torso and upturned carved head (missing lower limbs, visible jagged fracture lines, intense calm hollow eyes, zero intact pedestal) emerging from a crushed deep aubergine-plum shadow field (#2A1120) fading to pure void black at corners. Highlights burn warm amber-bone (#E7D2B3) under one harsh upper-right flash. Heavy analog film grain, tactile sandstone grit, zero background artifacts.
```

#### P9 · Plate 06 — Fixed Obsidian-Violet (`#2624A8` Band — Fixes Weak Yellow `MAHAKALA`!)
```text
[UNIFIED SYSTEM LOCK] Aspect 3:4 portrait. FIXES bright yellow mismatch: heavy dark menace matching plates 01-05. Monumental seated dark stone stele silhouette isolated against a crushing pitch-black/deep-indigo halftone void (#070714 — NO yellow, NO bright cream sky!). Rim-lit violently from behind and top-edge in electric deep violet-indigo (#4842E8) and stark cold bone highlights (#DDD6C8) tracing every carved bead, rib, and fracture. Coarse risograph ink grain exploding softly into dark corners.
```

---

### Group 3 — Editorial Witness Banner & Mascot Seal (Cohesive With Same World!)

#### P10 · `SANJAYA` Narrative Wing (16:9 Wide — Exact Spec Match)
```text
[UNIFIED SYSTEM LOCK] Aspect 16:9 wide. Flat matte gouache on rough ochre-cream cotton rag paper (#EFE3CC) inspired by 18th-century Pahari miniature silhouettes. Left 34% (`x < 380px` equivalent) is completely empty bare textured cotton paper reserved for HTML display headings. Right 66% shows a flat scalloped terracotta-vermilion masonry arch (#B03C24) framing two solid pitch-black seated figures in profile facing each other, defined ONLY by three hair-fine cream contour brush lines on draped shawls. Between them across a flat dusty-slate horizon (#3B5468) and dry grass plain sits ONE minuscule distant spoked wheel carrying a tiny razor-sharp red flag (#C82A1E). Zero shading gradients, zero modern UI, zero text.
```

#### P11 · Cohesive 1-Bit Seal / Wordmark Stamp (1:1 — **Fixes Round 2 Headlamp Disaster!**)
```text
[UNIFIED SYSTEM LOCK] Aspect 1:1 square. Pure flat 1-bit lampblack ink (#0B0A0C) on bare rough bone-cream paper (#EFE4CE) — zero gray tones, zero halftones, zero color, zero sci-fi gadgets, zero headbands, zero goggles. Inside ONE bold imperfect hand-carved thick circular stamp ring: a stark minimalist Battala-style woodcut silhouette of a single austere carved stone profile eye merged with a sharp upward-pointing index finger/arrow nib (tarjani gesture), echoing the exact mineral gravity of the stone poster series. Generous breathing room, bold thick gouge shapes only so it stays razor-sharp at 24px favicon size and 160px footer seal.
```

---

## 6. Exact Poster Template Spec (Fixes `photo-1.jpg`'s 4 Bugs in Code)

Replace the stretched `textLength` template inside `public/clickless/round-11/fierce/*-poster.svg` with this clean HTML/CSS/SVG grid system:

```css
.fierce-poster {
  display: grid;
  grid-template-rows: 11% 1fr 22%;   /* fixed proportions across ALL 6 cards */
  aspect-ratio: 2 / 3;
  background: #0B0D14;
  overflow: hidden;
}
.fierce-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5.5%;
  background: #0C0E16;
  border-bottom: 1px solid color-mix(in srgb, var(--band) 70%, transparent);
}
.fierce-deva {
  font-family: 'Noto Sans Devanagari', sans-serif;
  font-weight: 700;
  font-size: clamp(18px, 3.2vw, 30px);
  color: var(--band-hi);             /* readable AA tint on dark bar */
  line-height: 1;
}
.fierce-idx {
  font-family: 'IBM Plex Mono', monospace;
  font-size: clamp(10px, 1.3vw, 13px); /* +35% bigger than old SVG */
  letter-spacing: .12em;
  color: rgba(236, 226, 206, 0.85);
}
.fierce-art img {
  width: 100%; height: 100%;
  object-fit: cover; display: block;
}
.fierce-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4.5%;
  background: var(--band);           /* #89251A | #1E2CE6 | #A62B1F | #115D68 | #5C223D | #2624A8 */
  color: #FFF6DC;
}
.fierce-title {
  /* NO textLength / spacingAndGlyphs stretching EVER */
  font-family: 'Khand', 'Oswald', sans-serif; /* ITF OFL condensed */
  font-weight: 700;
  font-size: clamp(38px, 7.2vw, 72px);        /* IDENTICAL cap-height on KALI & NARASIMHA */
  line-height: .88;
  letter-spacing: .015em;
  text-transform: uppercase;
}
```

### Continuous-Tone Relief Palette (Replaces Stepped Blobs in `photo-1.jpg`)
Already proven in `scripts/build-clickless-editorial.py` — extend `INKS` to all 6 plates (`kali`, `narasimha` added alongside `bhairava`, `chamunda`, `durga`, `mahakala`):
- `bhairava`: `("#15110e", "#866447", "#f0dcb7")`
- `kali`: `("#121118", "#5a5368", "#e8e0cf")`
- `narasimha`: `("#1a100c", "#8f5b3d", "#f0dec0")`
- `durga`: `("#182221", "#697a70", "#e7dfc6")`
- `chamunda`: `("#25201d", "#8f7767", "#e8d9bf")`
- `mahakala`: `("#121322", "#595e7a", "#e2ddce")`

---

## 7. Quick Checklist When Running These Prompts

1. Run **P1** (main basalt hero), **P2** (Atropos cyan pointing hand), **P9** (fixed dark Mahakala), **P11** (1-bit eye+tarjani seal) **first**.
2. Inspect raw outputs **side-by-side in one contact sheet** next to `photo-1.jpg` and `atropos-banner.jpg` — kill anything that looks smooth, cheerful, or from a different press.
3. Pass any soft renders through `xerox_destroy()` below so clean renders match `atropos-banner.jpg` toner scatter and blown-white/void-black crunch:

```python
import random, sys
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

def xerox_destroy(src, dst, shadow=(5,7,12), mid=(20,107,255), hi=(244,241,234), grain=34, contrast=2.1):
    g = ImageOps.autocontrast(Image.open(src).convert("L"), cutoff=(4, 6))
    g = ImageEnhance.Contrast(g).enhance(contrast)
    g = g.filter(ImageFilter.UnsharpMask(radius=1.8, percent=170, threshold=2))
    px, (w, h), rng = g.load(), g.size, random.Random(42)
    for y in range(h):
        for x in range(w):
            v = px[x, y]
            mw = 1.0 - abs(v - 128) / 128.0
            nv = int(max(0, min(255, v + rng.gauss(0, grain * (0.35 + 0.9 * mw)))))
            px[x, y] = 0 if nv < 18 else (255 if nv > 240 else nv)
    ImageOps.colorize(g, black=shadow, mid=mid, white=hi, midpoint=118).save(dst, quality=92)
```

4. **Keep `Clickless`** until a sharp 2-syllable name beats it cleanly (`Tarjani`, `Sandha`, `Koti`, `Sanjaya` — drop `Shanku` and `Shara`).

---

## 8. Agent Branch Sync (`97100d4`) & Deep Web Search Findings

### Origin & Push Status (explicit)
- **`photo-1.jpg`**: generated in your earlier ChatGPT/agent run (`clickless/fierce-plates` Fierce Forms series), **not** by my prompts.
- **Git push status**: This audit pack, the deterministic FX lab script, and the CC0/Clickless-derived FX proof sheets are committed on `clickless/fierce-plates`. All 10 rejected Round 2 `shanku_*` generations remain excluded.

### New Commits Added by Your Agent on `clickless/fierce-plates`
Fetched past `cc63a3a` to **`97100d4`**:
- `c427417` — Add individual Nous visual source links and rights notes
- `b5d3ecb` — Link individually browsable Nous reference assets
- `97100d4` — Record exact dimensions and source hashes for Nous visuals

Your agent cataloged **17 verified upstream assets** in `docs/clickless-design-journey/nous-reference/assets-index.md` + `Sources.tsv` (exact dimensions, bytes, SHA-256):
- Brand booklet PDF (14 pp, 42.2 MB), `mission-header.webp` (1080×1080), `mission-duo-1.webp` (1600×2000), `mission-duo-2.webp` (2000×1764)
- `hermes-3-cover.png` (1024×1024), `hermes-4-model-card.jpeg` (1600×900, fallback), `hermes-4-3-cover.webp` (1024×767)
- `hero-stage.webp` (2136×2684) + `hero-stage-sm.webp` (1424×1789)
- **6 repeatable Hermes Agent feature illustrations**: `automation`, `connect`, `delegate`, `memory`, `sandbox`, `search`
- Official Agent shirt: `front` & `back` (2400×3000)
- **Why binaries aren't mirrored in Git:** `Nous terms §§12.1–12.2` and `shop terms §2` restrict republication.

*(Note: `hermes-agent-github-screenshot.png` shows the GitHub README rendered without custom CSS — Times New Roman fallback — useful for confirming the yellow pixel-block `HERMES-AGENT` banner, not layout reference.)*

### Deep Web Search Discoveries (Real Craft Behind Nous vs. India)
- **Karborn (`hermes.karborn.com`)** — commissioned artist behind `HERMES 4000` (edition /30, £444, sold out) & the Hermes Sweater. Draws with **wax crayon directly onto true-grain drafting film**, silkscreens single-color onto **black 280 gsm handmade archival cotton rag**, and gilds with **23k red-gold leaf**. That physical substrate is why glossy AI looks fake next to Nous. *(First merch artist: John Galt.)*
- **Topiary (`topiary.supply/project/nous-research`, Neesh Chaudhary)** — Psyche dashboard designer: *"systems above all else. Gardening, not architecture."*
- **Hermes Agent live web theme system (`hermesagent.com/docs/user-guide/features/extending-the-dashboard`)** — derives the entire UI cascade from a **3-layer color triplet via CSS `color-mix()` + vignette + noise-grain multiplier (`0–1.2`)**. Worth copying straight into the Clickless/pivot site CSS!
- **Community `nous-branding` skill (`skillsdirectory.com`)** — *third-party reverse-engineering, not verified Nous first-party canon* — reinforces one universal production rule: ***"The raw generated image is never the final deliverable."*** Their `imprint` post-processing runs 14 analog passes (warm grade, CRT scanlines, film grain, Bayer dither, vignette, chromatic aberration, screenprint texture, paper fiber, ink bleed, palette compression, xerox threshold, registration offset, plate wobble, print scuffs).
- **The Rebellion Shirt (Oct 2026)** — `$1` drop w/ code `REBEL`, limited edition of 2,222 — proof that Nous treats merch + print artifacts as community folklore, not corporate swag.
- **Anti-pattern benchmark: Sarvam AI (`sarvam.ai/brand`, 2026)** — doorway mark + smooth blue-to-orange gradient + lotus mandala monogram. Polished Bengaluru enterprise SaaS — **opposite** of underground Nous rebellion.
- **True Indian Analog-Print Counterparts (instead of generic AI temple art):**
  - **Chittaprosad Bhattacharya** (1915–78): raw activist linocuts meant to circulate cheaply, zero gallery prettiness.
  - **Somnath Hore** (1921–2006): stark etching, intaglio, and *Wounds* paper-pulp prints.
  - **Ramkinkar Baij** & **Zainul Abedin**: brutal black-and-white sculptural brush/woodcut energy.
  - **Nandalal Bose** (*Haripura* posters, 1937–38): flat bold terracotta/cream/ink arch framing — direct historic ancestor of **`sanjaya-desktop.webp`**!
  - **Upendrakishore Ray Chowdhury** (1863–1915): 1905 60° halftone blockmaking (*Penrose Annual*).

### Live Collision Verification (`crates.io` API + Web, 2026-12-30)
| Name | `crates.io` | Web / Category Collision | Verdict |
|---|---|---|---|
| `shara` | 404 | **DIRECT HIT:** `sharacursor.com` (Windows cursor highlighter on MS Store!) | **DISQUALIFIED** |
| `drishti` | **200 (taken)** | Rust frontend framework crate + `nci/drishti` 3D tool | **DISQUALIFIED** |
| `chakshu` | 404 | `qdevmahesh/chakshu` (Dec 2026 AI agent observability CLI) | **DISQUALIFIED** |
| `sanketa` | 404 | `vedicreader/sanketa` (macOS keyboard menu-key nav!) | **DISQUALIFIED** |
| `ekagra` | 404 | `Rohin-Chopra/ekagra` (Dec 2026 keyboard-first task CLI/MCP) | **DISQUALIFIED** |
| `ankusha` | — | Apache Ambari CLI GitHub org | **Avoid** |
| `tarjani` | **404** | Old ML chatbot demo + Aadhaar biometric module (no pointer tool) | **Top semantic pick** (`index/pointing finger`) |
| `sandha` | **404** | Cleanest short 2-syllable option checked so far | **Top short pick** (`aim / junction`) |
| `sandhana` | **404** | Only dormant 5-yr-old npm util | **Clean** |
| `koti` | **404** | Place/surname + `koti-malla` HF user (no tool clash) | **Clean 2-syllable** (`tip / apex / ordinate`) |
| `sanjaya` | **404** | Common name + already used as edition study name | **Good codename** |
| `shanku` | **404** | Clean technically, **weak brand sound** ("shank-you") | **Skip** |
| `vedhashala` | **404** | Historical Ujjain archive only | **Clean lab umbrella** (long) |


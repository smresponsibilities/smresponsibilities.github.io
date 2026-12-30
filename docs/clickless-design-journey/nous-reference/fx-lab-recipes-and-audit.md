# Hard Darkroom & Print FX Lab: Recipes, Lineages & Blind Audit vs. Nous

Date: 30 December 2026  
Branch: `clickless/fierce-plates`  
Script: [`scripts/fierce-edition/fx_lab.py`](../../../scripts/fierce-edition/fx_lab.py)  
Interactive tool: [`docs/clickless-design-journey/fx-studies/fx-press-studio.html`](../fx-studies/fx-press-studio.html)  

All proof sheets in [`../fx-studies/`](../fx-studies/) are generated strictly from **real Met Open Access CC0 museum plates** and **existing Clickless campaign/edition plates** using deterministic pixel algorithms. **Zero AI image generation** was used for this lab, and **zero new Nous binaries** were copied into Git (Nous terms §§12.1–12.2, shop terms §2).

---

## 1. Visual Proof Sheets

- [FX Matrix Contact Sheet (6 CC0 Met plates × 6 effects)](../fx-studies/fx_matrix_contact_sheet.webp)
- [Hero Showcase Sheet (Clickless campaign & edition plates)](../fx-studies/fx_hero_showcase_sheet.webp)
- [Fixed Fierce Forms v2 — 6 Posters + Continuous Reliefs](../fx-studies/fixed_posters_sheet.webp)
- [Homepage-Locked Single-Ink Edition (Obsidian / Bone / Wet Sindoor)](../fx-studies/homepage_locked_edition.webp)

Single optimized web picks live under [`../fx-studies/picks/`](../fx-studies/picks/) (~1.4 MB total for 10 assets; 1-bit Atkinson hero PNG is **16 KB**).

---

## 2. Why Hard Print FX Beats Raw AI Generations

The craft behind Nous Research's best drops is physical substrate degradation, not raw prompt sheen:
- **Karborn (`hermes.karborn.com`)** drew `HERMES 4000` (edition /30, £444) with wax crayon directly onto true-grain drafting film, silkscreened single-color onto black 280 gsm handmade archival cotton rag, and gilded with 23k red-gold leaf.
- **`atropos-banner.jpg`** (already tracked at [`atropos-banner.jpg`](atropos-banner.jpg)) hits because smooth digital gradients are destroyed: shadows clip to obsidian void (`#05070C`), highlights bleach to xerox white, midtones carry Gaussian toner scatter (`4 * L * (1 - L)`), and one diagonal black mask cuts the corner cleanly.
- **`hermesagent.com` theme engine** (`extending-the-dashboard` docs) derives its UI cascade from a 3-layer color triplet via CSS `color-mix()` plus vignette and a noise-grain multiplier (`0–1.2`).
- **Community `nous-branding` reverse-engineering** (third-party reference, *not* first-party canon) confirms the production rule: *"The raw generated image is never the final deliverable."*

### Indian Print Lineage (Anti-Slop Counterparts)
Instead of corporate SaaS gradients (for example, Sarvam AI's doorway gradient + lotus mandala, which sits in the opposite lane from underground research labs), these FX recipes pull from raw Indian print and ink history:
- **Chittaprosad Bhattacharya** (1915–78): high-contrast activist linocuts designed for cheap mass circulation.
- **Somnath Hore** (1921–2006): stark etching, intaglio, and *Wounds* pulp-relief textures.
- **Ramkinkar Baij** & **Zainul Abedin**: brutal black-and-white sculptural brush and woodcut weight.
- **Nandalal Bose** (*Haripura* posters, 1937–38): flat terracotta, cream, and ink arch framing (direct ancestor of `sanjaya-desktop.webp`).
- **Upendrakishore Ray Chowdhury** (1863–1915): 1905 60° halftone screen innovations (*Penrose Annual*).
- **Satyajit Ray** (*Devi*, *Charulata*, *Nayak*, *Mahanagar* posters): stark chiaroscuro woodcut portraiture and disciplined display lettering.
- **Neo-Tantra / Ajit Mookerjee** monographs: razor black, bone, and vermilion geometry.

---

## 3. Six Deterministic FX Recipes (`scripts/fierce-edition/fx_lab.py`)

| ID | Process | Exact Mechanics | Best Substrate / Use |
| --- | --- | --- | --- |
| **FX-01** | **Atropos Cyan Xerox** | Percentile crush (`4%–97%`) + S-curve → midtone-weighted Gaussian toner scatter (`sigma=42`, weight `4·L·(1-L)`) → tritone `#05070C / #0D8CFF / #F6F9FC` → diagonal corner void cut (`brightness 0.15`). | Hero banners, stone sculptures on void (`basalt-hero`, `chamunda`, `mahakala`, `ed-sanjaya`). |
| **FX-02** | **Karborn Rag + Leaf** | High-pass unsharp carve (`percent=175`) + deep shadow gamma (`1.18`) → warm bone/soot tritone `#070606 / #3E3831 / #EFE5D1` → noise-broken diagonal dry-brush leaf strike (`#D49B45` gold or `#CF2D1E` sindoor) masked strictly to upper crown/corner ridges (`lum >= 58`). | Editorial monographs, bronze masks, `ed-astra`. |
| **FX-03** | **Atkinson 1-Bit Mac** | Downsample to `215–320px` wide → Bill Atkinson error diffusion (`1/8` to 6 neighbors = 75% diffused, preserving velvety blacks and crisp highlights) → nearest-neighbor upscale. | Ultra-fast hero/editorial accents (**16 KB PNG**!), zine plates, `kali-ink` red-on-black. |
| **FX-04** | **Bayer 8×8 Riso Misreg** | Isolate background cleanly to pure paper white (`255`) → ordered `8×8` Bayer threshold matrix across 2 plates (key `#0E1838` + edge-boosted accent `#C82A1E`) → opposite shift `(-3,+1)` / `(+3,-1)` → multiply overprint on fibrous `#EFE6D5` cotton paper. | Print editions, archive cards, coordinate-grid tie-in (`durga`, `chamunda`, `mask`). |
| **FX-05** | **Sobel Slit-Burn** | `3×3` Sobel gradient magnitude (`threshold >= 32`) over dead `#040508` void (5–13% under-tone) → 4 laterally offset horizontal slice tears (2 vermilion-tinted) → 3px CRT scanline gate → 1px edge coordinate ticks. | Technical release posters, schematic views (`sandstone-poster`, `sanjaya-desktop`). |
| **FX-06** | **3rd-Gen Sindoor Xerox** | Heavy unsharp (`percent=220`) + steep S-curve (`0.88`) → midtone toner + vertical drum roller scratches + horizontal ink-bleed streaks (analogous to `feTurbulence baseFrequency="0.01 0.9"`) → `+2px` red channel misregistration. | Punk/underground zine plates, fierce masks (`bhairava`, `kali-ink`, `mask`). |

### Live Browser SVG / CSS Filter Notes
- **Cheap (compositor-friendly):** CSS `contrast()`, `grayscale()`, `mix-blend-mode`, `color-mix()`, and SVG `feColorMatrix` tritone mapping.
- **Heavy (bake to static WebP/PNG rather than running full-viewport live):** SVG `feTurbulence` and `feDisplacementMap`. Use `baseFrequency="0.01 0.9"` only on pre-baked assets or small hover accents, and disable motion under `prefers-reduced-motion: reduce`.
- **Interactive tuning:** open [`fx-press-studio.html`](../fx-studies/fx-press-studio.html) locally in any browser to drop arbitrary images, adjust crush/gamma/grain/cell/shift/seed, toggle A/B split compare, and export PNG.

---

## 4. Ruthless Blind Audit (FX v2 vs. Nous `atropos-banner.jpg` & `photo-1.jpg`)

| Plate / Treatment | Score | Honest Verdict (Strengths & Remaining Defects) |
| --- | ---: | --- |
| **Benchmark:** `nous-reference/atropos-banner.jpg` | **9.5 / 10** | Still unbeatable for framing tension: asymmetric figure + distant spectral silhouette + tight bold editorial serif. |
| `basalt-hero-atropos-xerox.webp` | **9.4 / 10** | Closest pure parity in repo. Real carved stone pits hold razor bite under cobalt toner; diagonal void cut anchors `CLICKLESS` cleanly. |
| `basalt-hero-atkinson-1bit.png` | **9.3 / 10** | **16 KB** pure 1-bit PNG that looks sharper than 3 MB renders. Brutal woodcut presence. |
| `ed-sanjaya-atropos.webp` | **9.2 / 10** | Indigo-xerox observatory inside linen texture reads like an independent record sleeve. |
| `chamunda-atropos-xerox.webp` | **9.0 / 10** | After v2 gamma fix (`1.18`), skeletal ribs, skull crown, and fractured limbs hold clear relief against obsidian void. |
| `bhairava-xerox-sindoor.webp` | **9.0 / 10** | Scratched 3rd-gen drum drag + `+2px` red channel shift gives real print violence without muddying the eyes. |
| `sandstone-sobel-slit.webp` | **8.8 / 10** | Dramatic carved-wireframe guardian. Minor nitpick: horizontal slice across upper `CLICKLESS` lettering slightly hurts instant readability at thumbnail scale — reserve for release/poster view, not main hero. |
| `ed-astra-karborn-sindoor.webp` | **8.9 / 10** | Crisp single vermilion foil slash balancing the black sumi brush arc and bindu dot. |
| `mask-karborn-sindoor.webp` | **8.7 / 10** | Radial museum halo removed cleanly in v2; crown-edge red leaf accent stays off the eyes. |
| `mahakala-atropos-xerox.webp` | **8.7 / 10** | Massive jump over the weak yellow-backed original poster; reads as dark basalt menace matching sibling steles. |
| `durga-bayer-riso.webp` | **8.5 / 10** | Clean `#EFE6D5` cotton rag background (polka-dot defect fixed in v2). **Remaining defect in contact sheet:** `durga.jpg` includes a wide horizontal museum plinth sweep near `y = 92%`; crop bottom 9% (done in committed `scripts/fierce-edition/fx_lab.py`) before shipping on a live page. |
| `bhairava` row Bayer Riso *(matrix sheet only)* | **6.5 / 10** | Defect left visible for honesty: `isolate=False` caused pure-black background to print navy polka dots. Always drop black backgrounds to `255` paper white before applying `FX-04` Bayer. |
| `sanjaya-desktop` Atropos *(hero sheet only)* | **7.0 / 10** | Blows the bare left cotton paper (`x < 380`) to harsh pure white, killing Pahari warmth. Keep `sanjaya-desktop` in original warm paper, `Atkinson 1-Bit`, or `Sobel Slit`. |

### Fixed 6-Plate Fierce Forms v2 Audit (vs. Original `photo-1.jpg` Contact Sheet)
- **Fixed:** `textLength="944" lengthAdjust="spacingAndGlyphs"` horizontal distortion removed; `KALI` and `NARASIMHA` share identical stroke weight and cap-height (`66px`), with right-aligned accession tags (`ACC. 849489 · NO. 02`) balancing shorter names.
- **Fixed:** Devanagari (`भैरव`, `काली`, `नरसिंह`, `दुर्गा`, `चामुण्डा`, `महाकाल`) shaped cleanly via Pillow `raqm` inside a consistent `11.5%` header bar with enlarged mono catalog indices.
- **Fixed:** `MAHAKALA` yellow studio ground replaced with obsidian-indigo (`#09091A`) + electric violet (`#4F42D6`).
- **Fixed:** Stepped 3-tone posterization blobs in the `Relief` column replaced with continuous monochrome archival curves on all 6 plates.
- **Proved:** [`homepage_locked_edition.webp`](../fx-studies/homepage_locked_edition.webp) locks all 6 plates to **one** obsidian/bone/wet-sindoor (`#0A0A0D / #EFE6D4 / #8E2218`) ink system for homepage discipline, keeping the 6-color set inside the archive wing.
- **Remaining surgical fix:** crop bottom `9%` of `durga.jpg` to clear the horizontal plinth ledge visible on card `04 / 06`.

---

## 5. Provenance of CC0 Museum Source Plates Used

All 6 source images are already committed under `public/clickless/round-11/fierce/source/` (The Metropolitan Museum of Art Open Access, **CC0-1.0**):
- `bhairava.jpg` — Met [`78187`](https://www.metmuseum.org/art/collection/search/78187) (Kathmandu Valley, Nepal · 16th century)
- `kali.jpg` — Met [`849489`](https://www.metmuseum.org/art/collection/search/849489) (India · c. 1880–85)
- `kali-ink.jpg` — Met [`849495`](https://www.metmuseum.org/art/collection/search/849495) (Kali · Printed portrait)
- `narasimha.jpg` — Met [`786764`](https://www.metmuseum.org/art/collection/search/786764) (India · 1886)
- `durga.jpg` — Met [`719420`](https://www.metmuseum.org/art/collection/search/719420) (India · 9th century)
- `chamunda.jpg` — Met [`38152`](https://www.metmuseum.org/art/collection/search/38152) (India · 10th–11th century)
- `mahakala.jpg` — Met [`39600`](https://www.metmuseum.org/art/collection/search/39600) (Bihar · 11th–12th century)
- `mask.jpg` — Met [`78430`](https://www.metmuseum.org/art/collection/search/78430) (Mask of Bhairava)

Campaign/edition plates processed (`basalt-hero.webp`, `sandstone-poster.webp`, `sanjaya-desktop.webp`, `sanjaya-512.webp`, `astra-512.webp`) are repo-owned Clickless assets.

# Astra Correction Brief (v2 — Generation-First): Nous-Grade Physical-Medium Prompts, Live Proof & Multi-Ref Index

Date: 30 December 2026  
Branch: `clickless/fierce-plates`  
Live AI generation proof (proven anti-slop): [`../fx-studies/gen-proofs/`](../fx-studies/gen-proofs/)  
Real CC0 museum FX controls (for reference & comparison): [`../fx-studies/atropos-real/`](../fx-studies/atropos-real/)

> **Why this brief changed:** An earlier draft gave up on AI generation and told Astra to only filter museum plates. **That was wrong.** Clickless wants **newly generated original assets that look genuinely like Nous Research** — across Nous's real physical mediums (photocopier cyan collage, raw impasto oil brushwork, white-on-obsidian steel engraving, flat two-ink litho, wax-crayon silkscreen, unretouched museum flash) — NOT stock-photo AI slop and NOT museum-scan-only fallbacks.

---

## 1. Direct Links to All Nous Reference Files

### Files Tracked in This Repo (`clickless/fierce-plates`)
- [`atropos-banner.jpg`](atropos-banner.jpg) — **Primary cyan xerox benchmark:** real outdoor statue photo + shadow figure + blown white + `#0A94FF` cyan toner scatter + hard diagonal black slab + lowercase serif lockup.
- [`atropos-github-screenshot.png`](atropos-github-screenshot.png) — GitHub README display capture.
- [`hermes-agent-banner.png`](hermes-agent-banner.png) — Pixel-block `HERMES-AGENT` banner.
- [`hermes-agent-github-screenshot.png`](hermes-agent-github-screenshot.png) — GitHub fallback capture (no CSS).
- [`assets-index.md`](assets-index.md) — 17 individually browsable official Nous asset links + booklet index.
- [`live-source-field-notes.md`](live-source-field-notes.md) — Live desktop inspection + figure ledger + booklet pp. 9–10 rules.
- [`Sources.tsv`](Sources.tsv) — Exact URLs, dimensions, byte sizes, and SHA-256 hashes.
- [`README.md`](README.md) — Master index for the whole `nous-reference/` folder.

### Upstream Official Nous Files (External — Not Mirrored Per Nous Terms §§12.1–12.2)
- Official 14-page brand booklet PDF (start pp. 9–10): https://nousresearch.com/assets/nous-web/releases/NOUS-BRAND-BOOKLET-firstedition_1.pdf
- Nous homepage: https://nousresearch.com/ · Mission header: https://nousresearch.com/assets/nous-web/mission-reference/mission-header.webp?v=6c8553191f83
- Mission pair: [duo 1 (dark sculpture)](https://nousresearch.com/assets/nous-web/mission-reference/mission-duo-1.webp?v=b715239c1fe3) · [duo 2 (profile + sphere)](https://nousresearch.com/assets/nous-web/mission-reference/mission-duo-2.webp?v=7f34152fc853)
- Releases index: https://nousresearch.com/releases
- Hermes 3 cover (`1024×1024`): https://nousresearch.com/freedom-at-the-frontier-hermes-3 · https://cms-media.nousresearch.com/hermes3-1024x1024.png
- Hermes 4 model-card artwork (`1600×900`, fallback — original social poster unverified): https://cdn-uploads.huggingface.co/production/uploads/6317aade83d8d2fd903192d9/roT9o5bMYBtQziRMlaSDf.jpeg
- Hermes 4.3 cover (`1024×767`, **brushwork benchmark!**): https://nousresearch.com/introducing-hermes-4-3 · https://cms-media.nousresearch.com/blogArticles_imgImage16.webp
- Hermes Agent hero (`engraving + radiating lines`): https://hermesagent.com/ · https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/hero-stage.webp
- Hermes Agent 6 feature tiles: [Automation](https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/feature-automation.webp) · [Connect](https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/feature-connect.webp) · [Delegate](https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/feature-delegate.webp) · [Memory](https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/feature-memory.webp) · [Sandbox](https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/feature-sandbox.webp) · [Search](https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/feature-search.webp)
- Older Nous Hermes shirt (explicit wartime Hermes & Hermes in flight): https://shop.nousresearch.com/products/nous-hermes-shirt
- Karborn physical print reference (`HERMES 4000`, wax crayon + silkscreen + 23k red-gold leaf): https://hermes.karborn.com
- Atropos repo: https://github.com/NousResearch/atropos

---

## 2. Why Old Prompts Produced Slop — and the Live Proof That Fixed It

### What Failed (ChatGPT Tests of Old `A01` & `A03`)
1. **Old `A01`:** Returned a generic stock stone nose with a **soft black Photoshop gradient fade** on the left and a **selective-color red stripe** — zero tension, zero environment, crown chopped off.
2. **Old `A03`:** Returned a smooth gym-bro face firing an **X-Men Cyclops red laser beam** on a goofy symmetrical tiger rug toward a plastic archer.

**Root cause:** Asking any image model for *"pure soot-black void + monochrome + ONE selective-color red accent + soft empty fade on left"* triggers the single most clichéd DeviantArt / AI-slop aesthetic on the internet. **Real Nous never uses selective-color red, never uses smooth airbrushed AI skin, and never uses feathered black gradient fades.**

### What Worked Immediately (Live Generation Proof Committed in `../fx-studies/gen-proofs/`)
Passing CC0 `Met 37953` (`varaha_beheads.jpg`) with a **concrete physical painting medium** (`thick dry hog-bristle brushstrokes, scraped palette-knife impasto scars, accidental ink drips, exposed raw primed linen canvas, cold graphite/ash/bone chiaroscuro — zero red, zero neon glow, zero black fade`) immediately killed the AI-slop look:

| File | What it proves | Weight | Honest nitpicks to fix next pass |
| --- | --- | --- | --- |
| [`discus-oil-hermes43-raw.webp`](../fx-studies/gen-proofs/discus-oil-hermes43-raw.webp) | **Hermes 4.3 lane live proof** (derived from CC0 `Met 37953`; cropped to full-bleed). Violent oil impasto, drips, serrated Sudarshana Chakra, zero slop. | `206.9 KB` | **1.** Writing *"photographed in flat gallery light"* caused a stretched-canvas + wall border (cropped out here) — always say **`full-bleed edge-to-edge painted surface, zero gallery wall, zero frame`**. **2.** Prompt said *"winged mount"* without Indian Garuda ref → generator drew a bald eagle instead of crowned anthropomorphic Garuda (`Met 38536` / `CMA 1961.46`). **3.** Add *boar-headed Varaha* if strictly matching `Met 37953`, or attach `CMA 1945.367` / `Met 38515` for Vishnu/Krishna. |
| [`discus-oil-atropos-cyan.webp`](../fx-studies/gen-proofs/discus-oil-atropos-cyan.webp) | Same generation blasted through `fx_lab.py` `fx_atropos_xerox` (cyan `#0D8CFF` + crushed black + hard diagonal slab). | `434.3 KB` *(noise master)* | Stochastic toner grain inflates WebP — resize to `1000px` or soften grain sigma for production `≤ 260 KB`. |
| [`discus-oil-atkinson-1bit.png`](../fx-studies/gen-proofs/discus-oil-atkinson-1bit.png) | Pure 1-bit Atkinson proof (`300px` wide dither upscaled nearest-neighbor). | `24.1 KB` | **Too busy at 1-bit thumbnail size** because chariot + horses + soldiers crowd the sky. For heroes that must survive 1-bit reduction, prompt **1–2 dominant silhouettes + big open sky/canvas**. |

---

## 3. The 6 Real Nous Physical-Medium Lanes (Copy-Paste Prompts for Astra / ChatGPT)

**Universal ban across ALL 6 lanes:** Never ask for `"selective-color red stripe"`, `"pure black void with soft left fade"`, `"glowing laser beam"`, `"cinematic dark lighting"`, `"photographed in gallery light"`, or `"ultra-detailed 8K"`. Always state **`full-bleed edge-to-edge artwork filling 100% of the frame, zero wall, zero frame, zero border, zero text`**, and put lowercase serif / condensed display typography in **HTML/SVG outside the image**.

*(Attach **2–3 verified CC0 museum plates** from §4 per prompt for authentic Indian crowns, armor, Garuda beak, Rahu grin, and sawtooth discus — never let the model guess western eagle/demon anatomy.)*

### Lane 1 · `Atropos` Cyan Xerox Collage (`3:2` Hero — `A03` *Kamadahana*, Zero Cyclops Laser!)
> **Attach:** `Image 1` = `Met 78255` CC0 (*Madan-Bhasma*) · `Image 2` = `Met 38152` CC0 (*Chamunda*)
```text
Full-bleed 3:2 underground zine photocopier collage filling 100% of the frame edge to edge, zero border, zero frame. Combine Image 1 (1890 Calcutta lithograph of an austere wild-haired Himalayan ascetic unleashing blinding overexposed white fire downward-left from his forehead across gnarled black pine trees) with Image 2 placed far in the upper-right background as a stark solid-black distant shadow silhouette against blown-out sky and jagged pine branches. Preserve asymmetrical folk-woodcut anatomy, dense forest clutter, and rough hand-drawn imperfections instead of polished heroic muscles. Extreme high-exposure cyan-toner office photocopier scan: bright paper-white highlights, electric process cyan (#0A94FF) midtones flooded with chaotic stochastic toner speckle and dust scratches, deep solid ink-black (#020305) shadows. Slice cleanly across the lower-right corner with one razor-straight opaque black geometric diagonal slab (hard scissor cut, zero gradient fade). Strictly white, electric cyan, and pure black toner only. Zero red, zero orange, zero glowing laser edges, zero smooth skin shading, zero modern 3D rendering, zero text.
```

### Lane 2 · `Hermes 4.3` Brutal Impasto Oil (`3:2` Hero — `A04` *Sudarshana Discus Strike*, Proven Live!)
> **Attach:** `Image 1` = `Met 37953` CC0 (*Varaha on Garuda*) · `Image 2` = `Met 38536` CC0 or `CMA 1961.46` CC0 (*Indian Garuda*)
```text
Full-bleed 3:2 edge-to-edge aggressive monochrome oil painting filling 100% of the canvas surface — zero gallery wall, zero stretched canvas border, zero frame. Inspired by the diagonal strike of Image 1 and the authentic crowned anthropomorphic Indian Garuda form of Image 2 (winged mythical man-bird with hooked beak and sculpted crown, NOT a bald eagle). Oblique low-angle heroic action: a fierce dark four-armed deity riding forward on Garuda across a storm-slashed open sky, releasing a traditional flat circular Indian metal war-discus with sawtooth solar-flame rim downward-left toward a single retreating crowned chariot silhouette in the lower-left corner. Keep the upper-left sky broad and breathless so the two dominant silhouettes stay unmistakable even at tiny thumbnail size. Painted violently with thick dry hog-bristle brushstrokes, scraped palette-knife impasto ridges, accidental ink drips, and rough charcoal underdrawing visible over raw primed linen. Cold graphite gray, oxidized ash-slate, raw bone-white highlights, deep matte charcoal black. Deliberately unfinished edges dissolving into bare linen weave — zero smooth airbrushing, zero red accents, zero glowing neon laser, zero comic outlines, zero feathered vignette, zero text.
```

### Lane 3 · `Hermes Agent` Copperplate Steel Engraving (`3:4` Poster — `C01` *Yamantaka* + `D03` 6 Feature Tiles)
> **Attach (`C01`):** `Image 1` = `CMA 1918.548` CC0 (*Yamantaka*) · `Image 2` = `Met 38476` CC0 (*Vajrabhairava stone*)
```text
Full-bleed 3:4 archival white-on-obsidian copperplate steel engraving filling 100% of the frame, zero brocade frame, zero border. Translate the monumental multi-headed, buffalo-crowned, many-armed wrathful protector silhouette and radiating implement fan from Image 1 and the heavy sculptural mass of Image 2 into razor-crisp 19th-century intaglio steel-engraving linework. Build every horn, skull-crown bead, muscle ridge, ritual chopper, and stylized flame purely from hand-burined bone-white (#EFE6D4) stipple and parallel crosshatching strokes over flat matte obsidian-black cotton paper (#080A0E). Behind the centered figure, draw an ultra-precise architectural sunburst field of razor-thin evenly spaced white perspective lines radiating cleanly to all four edges for immense speed and scale. Subtle authentic cotton-rag paper tooth only. Zero soft gray gradients, zero digital glow, zero red accents, zero 3D render shine, zero text.
```

### Lane 4 · `Hermes 3` Two-Ink Vintage Litho (`1:1` or `4:5` Portrait — `C16` *Karna Armored Archer*)
> **Attach:** `Image 1` = `CMA 1961.46` or `Met 38127` CC0 (sculptural Indian crown/armor contour)
```text
Full-bleed 1:1 tight head-and-shoulders vintage lithograph poster filling 100% of the frame, zero border. Defiant young Indian warrior archer seen from a tense oblique low angle wearing sculpted ancient bronze chest armor (kavach), circular ear discs (kundala), and swept metal crest with one taut bowstring slicing diagonally across the lower corner. Restrict the ENTIRE image strictly to TWO flat offset-litho spot inks on dark stock: deep ultramarine-cobalt shadow field (#0D1D66) and weathered sulfur-ochre / raw gold rim highlight (#DFAA2D), plus stark paper-white specular slivers on armor edges. Visible halftone grain, slight vintage print plate misregistration (0.5mm), bold hard-edged shadow shapes carrying the eyes and jawline. Zero black-and-red goth palette, zero photographic skin pores, zero glossy CGI metal, zero text.
```

### Lane 5 · `Mission Duo 2` Graphic Etching + Eclipse Orb (`3:2` Hero — `A05` *Rahu Eclipse*)
> **Attach:** `Image 1` = `CMA 1971.61` CC0 (*Navagraha*, giant Rahu head) · `Image 2` = `CMA 2015.63` CC0 (*Nine Luminaries*)
```text
Full-bleed 3:2 stark fine-art etching and linocut filling 100% of the frame, zero border. Left half holds a tightly cropped sculptural profile of the fierce ancient Indian eclipse head Rahu from Image 1 (bulging eyes, broad nose, grinning jaw, traditional tiered crown — NO western devil horns) framed by jagged radiating hair-strands carved in bold ink lines. Suspended cleanly inside the dark upper-right field hangs one stark flat bleached-white luminous eclipse moon orb ringed by fine concentric burin grooves and a thin crescent cutout. Heavy carved matte charcoal-black (#0A0D12), chalk-bone white (#F0ECE2), and restrained cold Prussian-slate midtone (#1D4D6E) only. Crisp carved print edges, subtle woodblock ink chatter, open graphic calm — zero glowing sci-fi flares, zero red stripe, zero smooth airbrushing, zero text.
```

### Lane 6 · `Mission Duo 1` Unretouched Archival Stone Flash (`3:2` Hero — `A01` Replacement, Zero Fade!)
> **Attach:** `Image 1` = `Met 78187` CC0 (`source/bhairava.jpg`) · `Image 2` = `CMA 1958.208` CC0 (*Trikala Bhairava*)
```text
Full-bleed 3:2 raw unretouched documentary 35mm flash photograph of an ancient carved dark-stone Indian temple guardian bust filling the entire frame edge to edge — zero studio black fade, zero red paint smear. Asymmetric off-center museum-vault framing with harsh off-camera direct flash raking across real weathered basalt, lichen dust, chipped nose patina, deep recessed eyes, carved skull diadem, and dark stone sanctuary wall faintly visible in deep background shadow. Raw Kodak Tri-X pushed-film grain, authentic crushed dark shadows with real midtone grit, neutral cool silver-gelatin black-and-white tones with zero sepia and zero selective-color accents. Zero smooth AI skin, zero symmetrical stock-photo framing, zero soft left gradient, zero text.
```

### Matching `D03-1..6` Feature Card Series (`1:1`, Locked to Lane 3 Engraving!)
Generate `D03-1` FIRST in a fresh thread, approve it, then attach `D03-1` as **`Style Reference Only`** for `D03-2..6` so ink weight, bone color (`#EFE6D4`), flat `#080A0E` paper ground, and radiating engraving lines stay 100% uniform (matching `hermesagent.com`'s 6 cards):
- **`D03-1` `10×30 Grid`:** White-on-obsidian copperplate engraving of a taut carved plumb-line lattice intersecting over an ancient slate grid plane; one single etched corner cell solid bright cobalt `#2288FF`.
- **`D03-2` `1×9 Refine`:** Engraved antique brass-style circular reticle loupe suspended above a single narrow horizontal band of 9 crisp white cells; center cell bright cobalt `#2288FF`.
- **`D03-3` `1px Nudge`:** Engraved precision needle nib poised 1 millimeter above a hairline geometric crosshair over radiating micro-ticks; pinpoint tip `#2288FF`.
- **`D03-4` `H/J/K/L Free Mode`:** Four engraved compass-arrow chevrons radiating from an empty pivot ring crossing fine parallel wind engraving lines; leading chevron `#2288FF`.
- **`D03-5` `Click / Drag Commit`:** Engraved ceremonial geometric vajra descending cleanly into concentric impact rings radiating straight outward; central dot `#2288FF`.
- **`D03-6` `Zero-Mouse Keyboard`:** Engraved side-profile of a poised carved wooden hand suspended cleanly above flat blank rectangular key blocks (no cables); one corner block `#2288FF`.

*(Tip: Always check **1-color black/white** at `64px` and `256px` — drop cobalt accent on favicon/seal `D01`/`D02`.)*

---

## 4. Clean Real-Museum Controls (`../fx-studies/atropos-real/`, Reference & Collage Stock)

- `kama-burn-clean.webp` (`Met 78255`, 1890 Calcutta litho — Shiva third-eye beam at Kamadeva)
- `yamantaka-clean.webp` (`CMA 1918.548`, 18th c. — Yamantaka in cyan Xerox flames)
- `dhumavati-crows-clean.webp` (`Met 838320`, Calcutta grisaille — crow-drawn charnel chariot)
- `varaha-discus-clean.webp` (`Met 37953`, Guler c. 1800 — Varaha on Garuda beheading chariot general with discus)
- `raktabija-ink-clean.webp` (`Met 74674`, Guler c. 1780 — raw ink battle)
- `rahu-navagraha-clean.webp` (`CMA 1971.61`, 700s — sandstone Rahu eclipse head)

---

## 5. Multiple Verified Museum References Per Single Subject (CC0 + Restricted)

Every scene/figure below gives **2–7 distinct verified museum references** (The Met Open Access + Cleveland Museum of Art CC0-1.0 + repo paths) so Astra can triangulate real iconography, feed multi-ref attachments into GPT-Image-2.6 / image-gen, or composite plates without AI guesswork.

| Subject / Scene | Verified References (2–7 per Single Subject) |
| --- | --- |
| **Shiva Third-Eye Fire (`Kamadahana`)** | **1.** Met `78255` CC0 (1890 *Madan-Bhasma*): https://www.metmuseum.org/art/collection/search/78255 · **2.** Met `78248` *(restricted study — crispest uncolored beam)*: https://www.metmuseum.org/art/collection/search/78248 · **3.** Repo FX: [`kama-burn-clean.webp`](../fx-studies/atropos-real/kama-burn-clean.webp) & [`kama-burn-sindoor-xerox.webp`](../fx-studies/rad-myth/kama-burn-sindoor-xerox.webp) |
| **Discus Strike / `Sudarshana` / `Chakrapurusha`** | **1.** Met `37953` CC0 (c. 1800 *Varaha on Garuda discus beheading*): https://www.metmuseum.org/art/collection/search/37953 · **2.** CMA `1945.367` CC0 (670 CE *Personification of the Discus*): https://clevelandart.org/art/1945.367 · **3.** CMA `1963.104.2` CC0 (900–950 *Vishnu*): https://clevelandart.org/art/1963.104.2 · **4.** Met `38515` CC0 (*Vaikuntha Vishnu w/ Chakrapurusha*): https://www.metmuseum.org/art/collection/search/38515 |
| **Rahu / Eclipse / `Navagraha`** | **1.** CMA `1971.61` CC0 (700s *Navagraha*, giant Rahu head): https://clevelandart.org/art/1971.61 · **2.** CMA `2015.63` CC0 (1300s *Nine Luminaries*): https://clevelandart.org/art/2015.63 · **3.** Repo FX: [`rahu-navagraha-clean.webp`](../fx-studies/atropos-real/rahu-navagraha-clean.webp) |
| **Bhairava (Mask & Fierce Forms)** | **1.** Met `78187` CC0 (repo `source/bhairava.jpg`, Nepal 16th c.): https://www.metmuseum.org/art/collection/search/78187 · **2.** Met `78430` CC0 (repo `source/mask.jpg`): https://www.metmuseum.org/art/collection/search/78430 · **3.** CMA `1958.208` CC0 (1000s–1100s *Trikala Bhairava*): https://clevelandart.org/art/1958.208 · **4.** CMA `1989.369` CC0 (700s *Shiva Mahadeva* w/ Bhairava face): https://clevelandart.org/art/1989.369 · **5.** CMA `1924.972` CC0 (*Bhairava Raga*): https://clevelandart.org/art/1924.972 |
| **Mahakala (Dark Void Guardians)** | **1.** Met `39600` CC0 (repo `source/mahakala.jpg`, Bihar 11th–12th c.): https://www.metmuseum.org/art/collection/search/39600 · **2.** CMA `1980.203` CC0 (800s *Door Guardian, Mahakala*): https://clevelandart.org/art/1980.203 · **3.** CMA `1955.296` CC0 (c. 1700–1710 *Shiva as Mahakala Dancing*): https://clevelandart.org/art/1955.296 |
| **Yamantaka / Vajrabhairava (Death-Killer)** | **1.** CMA `1918.548` CC0 (1700s, 9 heads/34 arms/16 legs): https://clevelandart.org/art/1918.548 · **2.** Met `38476` CC0 (15th c. black stone): https://www.metmuseum.org/art/collection/search/38476 · **3.** Met `37807` CC0 (early 18th c. thangka): https://www.metmuseum.org/art/collection/search/37807 · **4.** CMA `1985.191.b` CC0 (c. 1500 *Iconographic Drawings*): https://clevelandart.org/art/1985.191.b |
| **Kali (Wrathful Battle & Prints)** | **1.** Met `849489` CC0 (repo `source/kali.jpg`): https://www.metmuseum.org/art/collection/search/849489 · **2.** Met `849495` CC0 (repo `source/kali-ink.jpg`): https://www.metmuseum.org/art/collection/search/849495 · **3.** Met `78257` CC0 (repo `source/kali-print.jpg`): https://www.metmuseum.org/art/collection/search/78257 · **4.** CMA `1968.44` CC0 (c. 1740 *Kali attacking Nisumbha*): https://clevelandart.org/art/1968.44 · **5.** CMA `2014.650` CC0 (c. 1810 *Kali on Shiva, Tantric Devi*): https://clevelandart.org/art/2014.650 · **6.** CMA `2003.110` CC0 (c. 1890 *Kalighat Kali*): https://clevelandart.org/art/2003.110 · **7.** CMA `1956.7` CC0 (900s–1000s bronze): https://clevelandart.org/art/1956.7 |
| **Durga Mahishasuramardini** | **1.** Met `719420` CC0 (repo `source/durga.jpg`, India 9th c.): https://www.metmuseum.org/art/collection/search/719420 · **2.** Met `38273` CC0 (repo `source/victory.jpg`, **Java 9th c.**): https://www.metmuseum.org/art/collection/search/38273 · **3.** Met `786763` CC0 (repo `source/shri-durga.jpg`): https://www.metmuseum.org/art/collection/search/786763 · **4.** CMA `1982.45` CC0 (800s–900s): https://clevelandart.org/art/1982.45 · **5.** CMA `1996.27` CC0 (900s): https://clevelandart.org/art/1996.27 · **6.** CMA `1955.667` CC0 (c. 1830): https://clevelandart.org/art/1955.667 |
| **Narasimha** | **1.** Met `688473` CC0 (repo `source/lion.jpg`, 1875–80 litho): https://www.metmuseum.org/art/collection/search/688473 · **2.** Met `786764` CC0 (repo `source/narasimha.jpg`, 1886): https://www.metmuseum.org/art/collection/search/786764 · **3.** Met `39251` CC0 (repo `source/yoga.jpg`, 12th c.): https://www.metmuseum.org/art/collection/search/39251 · **4.** CMA `1973.187` CC0 (c. 1250 *Yoga Narasimha*): https://clevelandart.org/art/1973.187 · **5.** Met `857030` CC0 (c. 1870s Calcutta colloidal tin): https://www.metmuseum.org/art/collection/search/857030 |
| **Dhumavati (Crow Chariot / Mahavidya)** | **1.** Met `838320` CC0 (grisaille crow chariot & pyres): https://www.metmuseum.org/art/collection/search/838320 · **2.** Met `849492` CC0 (temple ratha): https://www.metmuseum.org/art/collection/search/849492 · **3.** Met `849498` CC0 (1880–85 lithograph): https://www.metmuseum.org/art/collection/search/849498 · **4.** Met `688469` CC0 (*Dhumavati/Matangi* Calcutta Art Studio): https://www.metmuseum.org/art/collection/search/688469 |
| **Raktabija (Cloning Blood Battle)** | **1.** Met `74674` CC0 (Guler c. 1780 ink underdrawing): https://www.metmuseum.org/art/collection/search/74674 · **2.** CMA `1968.44` CC0 (*Kali attacking Nisumbha*, companion war energy): https://clevelandart.org/art/1968.44 |
| **Garuda (Speed / Wings)** | **1.** CMA `1961.46` CC0 (300s CE *Vishnu Riding Garuda*): https://clevelandart.org/art/1961.46 · **2.** Met `38536` CC0 (repo `source/garuda.jpg`, Nepal 15th c.): https://www.metmuseum.org/art/collection/search/38536 · **3.** Met `38134` CC0 (Pandya granite, 8th–9th c.): https://www.metmuseum.org/art/collection/search/38134 · **4.** CMA `1967.37` CC0 (*Lintel with Garuda*, 875–925): https://clevelandart.org/art/1967.37 · **5.** CMA `1989.11` CC0 (*Vajrapani and Garuda*): https://clevelandart.org/art/1989.11 |
| **Varaha (Boar Avatar)** | **1.** Met `37953` CC0 (riding Garuda, discus strike): https://www.metmuseum.org/art/collection/search/37953 · **2.** Met `74648` CC0 (Sawar ink & wash): https://www.metmuseum.org/art/collection/search/74648 · **3.** CMA `2011.148` CC0 (700–800s stone): https://clevelandart.org/art/2011.148 · **4.** Met `38137` CC0 (*Lingodbhavamurti*): https://www.metmuseum.org/art/collection/search/38137 |
| **Shiva Dancing / Nataraja / `Mrityunjaya`** | **1.** CMA `1930.331` CC0 (1000s Chola *Nataraja*): https://clevelandart.org/art/1930.331 · **2.** Met `38127` CC0 (repo `source/mrityunjaya.jpg`, 12th c.): https://www.metmuseum.org/art/collection/search/38127 · **3.** Met `838318` CC0 (repo `source/shiva.jpg`, Battala woodcut): https://www.metmuseum.org/art/collection/search/838318 · **4.** Met `856945` CC0 (*Tripurasamhara* ink & wash): https://www.metmuseum.org/art/collection/search/856945 · **5.** Met `856948` CC0 (*Ravananugrahamurti* ink & wash): https://www.metmuseum.org/art/collection/search/856948 |
| **Chamunda / Palden Lhamo / Vajravarahi / Khandoba** | **Chamunda:** Met `38152` CC0 (repo `source/chamunda.jpg`) · **Palden Lhamo:** Met `37806` CC0 · **Vajravarahi:** Met `665922` CC0 · **Khandoba:** Met `75276` CC0, `75275` CC0, `75277` CC0 (3 Maharashtra bronzes!) |
| **Indrajit / Ramayana / Chhinnamasta** | **Indrajit:** Met `37949` CC0 (Manaku ink sacrifice) · **Angada:** Met `37948` CC0 · **Kumbhakarna:** Met `62150` CC0 · **Marichi & Ravana:** Met `37954` CC0 (NOT Buddhist goddess!) · **Chhinnamasta:** Wikimedia `Mahavidyas.jpg` (https://commons.wikimedia.org/wiki/File:Mahavidyas.jpg) |

---

## 6. Exact Tasks Requested From Astra

1. **Generate** fresh plates for Lanes 1–6 above using **multi-ref CC0 museum attachments** (never use the old selective-color red / feathered black-fade template!). Start with **Lane 1 (`Kamadahana`)**, **Lane 2 (`Sudarshana` w/ real crowned Indian Garuda ref)**, and **Lane 3 (`Yamantaka` + `D03-1..6`)**.
2. **Enforce `full-bleed edge-to-edge artwork, zero wall, zero canvas frame, zero border`** in every prompt (lesson caught live in `discus-oil-hermes43-raw.webp`).
3. **Keep 1–2 dominant silhouettes + breathy sky** on heroes that must survive 1-bit thumbnail reduction (`discus-oil-atkinson-1bit.png` taught us crowded chariots turn muddy in 1-bit).
4. **Never bake text into generated rasters** — put crisp lowercase serif / condensed display type in HTML/SVG.
5. **Re-audit every output side-by-side against Nous's 6 matching lanes** (`atropos-banner.jpg`, `hermes4.3`, `hermes-agent`, `hermes3`, `mission-duo-1/2`) and label AI generations honestly.

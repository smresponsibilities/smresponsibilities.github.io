# Astra Correction Brief: Real-Art Nous Parity, Multi-Ref Scene Index & Slop Post-Mortem

Date: 30 December 2026  
Branch: `clickless/fierce-plates`  
New text-free Atropos-formula real-museum plates: [`../fx-studies/atropos-real/`](../fx-studies/atropos-real/)  

---

## 1. Direct Links to All Nous Reference Files

### Files Tracked in This Repo (`clickless/fierce-plates`)
- [`atropos-banner.jpg`](atropos-banner.jpg) — **Primary visual benchmark (9.5/10)**: blown paper white, electric cyan `#0A94FF` toner scatter, hard diagonal black slab, second shadow silhouette, lowercase serif lockup.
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
- Releases index: https://nousresearch.com/releases
- Hermes 3 cover: https://nousresearch.com/freedom-at-the-frontier-hermes-3 · https://cms-media.nousresearch.com/hermes3-768x768.png
- Hermes 4.3 cover: https://nousresearch.com/introducing-hermes-4-3 · https://cms-media.nousresearch.com/blogArticles_imgImage16.webp
- Hermes Agent hero: https://hermesagent.com/ · https://web-assets.nousresearch.com/marketing/c4d9689528f1dda6c07f86dec4c3a917cc7bd0c1/assets/hermes-agent/hero-stage.webp
- Older Nous Hermes shirt (explicit wartime Hermes & Hermes in flight): https://shop.nousresearch.com/products/nous-hermes-shirt
- Karborn physical print reference (`HERMES 4000`, wax crayon + silkscreen + 23k red-gold leaf): https://hermes.karborn.com
- Atropos repo: https://github.com/NousResearch/atropos

---

## 2. What Failed (Honest Post-Mortem for Astra to Fix)

Two live ChatGPT test generations proved our earlier `GLOBAL PRESS LOCK` prompt template was **producing AI slop**, not Nous parity:
1. **Basalt close-up test (`A01`):** returned a generic stock stone nose with a **soft black Photoshop gradient fade** on the left and a selective-color red stripe. Crown cropped out, zero tension, zero action.
2. **Shiva third-eye test (`A03`):** returned a smooth gym-bro face firing an X-Men Cyclops red laser beam on a goofy symmetrical tiger rug toward a plastic archer — pure mall-kiosk AI slop.

**Root cause:** Asking an image generator for `"pure black background + monochrome + ONE selective-color red accent + soft empty fade on left"` triggers the single most clichéd DeviantArt / AI-slop aesthetic on the internet. **Real Nous (`atropos-banner.jpg`) never uses selective-color red, never uses smooth AI skin, and never uses a soft black fade.** It uses:
- **Found archival/real artwork or imperfect real photography** filling the entire frame edge to edge (real trees, masonry, carved patina, folk anatomy).
- **One nuclear photocopier exposure wash** (blown paper white → electric cyan `#0A94FF` → crushed black `#020305`) with heavy midtone toner scatter.
- **One hard geometric diagonal black cut** (not a feathered gradient!).
- **Crisp editorial lowercase serif typography** laid in HTML/SVG.

**Do NOT ask ChatGPT to draw finished scenes from scratch.** Either run real CC0 museum plates directly through [`scripts/fierce-edition/fx_lab.py`](../../../scripts/fierce-edition/fx_lab.py), or ask ChatGPT **only** for a flat, unretouched, slightly awkward 1880s monochrome book plate scan (no black background, no red accents) and degrade it afterwards.

---

## 3. Clean, Text-Free Atropos-Formula Real-Museum Plates (Committed Now)

Under [`../fx-studies/atropos-real/`](../fx-studies/atropos-real/) (zero AI generation, zero baked text, zero clipped edges, CC0-1.0 museum sources only):
- `kama-burn-clean.webp` (`Met 78255`, 1890 Calcutta litho — Shiva blasting third-eye beam at Kamadeva)
- `yamantaka-clean.webp` (`CMA 1918.548`, 18th c. — 9-headed, 34-armed Yamantaka in cyan Xerox flames)
- `dhumavati-crows-clean.webp` (`Met 838320`, Calcutta grisaille — crow-drawn charnel chariot)
- `varaha-discus-clean.webp` (`Met 37953`, Guler c. 1800 — Varaha on Garuda beheading chariot general with discus)
- `raktabija-ink-clean.webp` (`Met 74674`, Guler c. 1780 — raw ink battle, Kali catching cloning blood)
- `rahu-navagraha-clean.webp` (`CMA 1971.61`, 700s — giant sandstone Rahu eclipse head)

*(Other earlier FX sets remain in [`../fx-studies/picks/`](../fx-studies/picks/) and [`../fx-studies/rad-myth/`](../fx-studies/rad-myth/).)*

---

## 4. Multiple Verified Museum References Per Single Subject (CC0 + Restricted)

Every scene/figure below gives **2–5 distinct verified museum references** (The Met Open Access + Cleveland Museum of Art CC0-1.0 + repo paths) so Astra can triangulate real iconography, pick the strongest silhouette, or composite multiple plates without relying on AI guesswork.

| Subject / Scene | Verified References (2–5 per Single Subject) |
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

## 5. Exact Tasks Requested From Astra

1. **Kill the selective-color red / black-fade slop rule** everywhere in future prompts and compositions.
2. **Pick 1 flagship hero composition** from [`../fx-studies/atropos-real/`](../fx-studies/atropos-real/) (top contenders: `kama-burn-clean.webp`, `yamantaka-clean.webp`, `rahu-navagraha-clean.webp`, `dhumavati-crows-clean.webp`) OR collage 2 verified CC0 plates (for example, `Met 78255` foreground + `Met 38152` dark silhouette) like `atropos-banner.jpg`.
3. **Add real HTML/SVG lowercase serif or condensed display type** outside the image file (never bake clipped type inside rasters).
4. **Lock desktop (`16:9`), OG (`1200×630`), and mobile (`4:5`) crops** and verify a `1-bit` reduction survives at `64px`/`256px`.
5. **Re-audit side-by-side against [`atropos-banner.jpg`](atropos-banner.jpg)** — ruthlessly reject anything smooth, symmetrical, or smelling like AI.

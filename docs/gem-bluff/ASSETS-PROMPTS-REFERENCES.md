# Gem Bluff — visual assets, generation briefs and references

This is the canonical asset handoff for PR #168. It distinguishes **shipped** assets from concepts discussed during iteration. The prompts below are **reconstruction briefs**, not verbatim original image-generation logs; original exact prompts are not recoverable from the committed asset files.

## Shipped asset inventory

All paths relative to `public/candy-elimination-game/assets/`.

| Asset | Purpose | Source / treatment |
|---|---|---|
| `marble-atlas.webp` | Six distinct glass marbles, in game-engine color order: red, yellow, green, blue, purple, orange | One original generated red-marble master, recolored and brightened, optimized to a single sprite atlas (360×60) |
| `tabletop-divider.webp` | Horizontal coral tabletop divider | Original generated tabletop component, optimized |
| `tabletop-lid.webp` | Opaque navy cover for secret rows and sealed state | Original generated component, optimized |
| `tabletop-tray.webp` | Gem tray and five-slot slab surface | Original generated component, optimized |
| `tabletop-socket.webp` | Gem placement socket detail | Original generated component, optimized |
| `tabletop-turn.webp` | Mustard turn marker | Original generated component, optimized |
| `tabletop-paper.webp` | Warm paper tabletop texture | Original generated component, optimized |
| `tabletop-victory.webp` | Winning star/token | Original generated component, optimized |
| `lilita-one.ttf` | Chunky display typeface | Google Fonts, OFL; `lilita-one-license.txt` |
| `space-grotesk.ttf` | Controls and body typeface | Google Fonts, OFL; `space-grotesk-license.txt` |

The brand logo, room ticket, geometric cover art, gem burst, buttons, labels and privacy status use **HTML/CSS/SVG**, not separate raster images. Do not look for nonexistent PNGs.

## Reproduction prompts / design briefs

**Shared art direction (apply to every component):**

> Create a standalone original game component for a tiny Japanese-inspired tabletop pocket game called Gem Bluff. Use a warm cream paper setting, matte navy and coral game parts, a restrained mustard accent, soft realistic contact shadows, clean product-photography lighting, simple physical materials, and a straight-on or shallow perspective suitable for a mobile web UI. Isolate the component, with no text, branding, watermark, extra props, hands, busy scenery or imitation of any existing game's packaging. Keep geometry and lighting consistent across all parts.

**Glass marble master:**

> A single small, polished, translucent **red glass marble**, centered, perfectly round and symmetric, with bright internal color, realistic soft specular highlights, gentle edge refraction, subtle depth and a clean silhouette. Straight-on game-piece view, transparent background, no writing, engravings, symbols, facial features or surrounding objects. This master will be recolored into six balanced game colors without changing its shape or highlights.

**Broad divider:**

> One low, broad, solid **coral-red tabletop divider** for separating two players' marble rows, viewed from a shallow front-top perspective. Smooth painted game-piece material, clear horizontal silhouette, very slight edge bevel, soft contact shadow, isolated, no markings.

**Privacy lid:**

> One simple **dark navy opaque lid** that fits across a row of small marbles and completely hides their colors. Slightly raised physical tabletop piece with subtle depth, smooth matte surface and contact shadow; isolated, no translucent areas or decorative writing.

**Five-gem tray and socket:**

> Minimal molded tabletop tray, shallow perspective, sized to hold a row of five small round glass marbles in evenly spaced circular sockets. Cream / warm paper material with restrained navy edge detail, clear spacing and a subtle realistic shadow. Separate the tray and one individual empty socket as reusable components. No marbles, numbers or text.

**Turn marker:**

> One small **mustard-yellow tabletop turn token**, solid and tactile, simple circular or softly beveled form, gentle shadow, isolated, no text or logo.

**Paper surface:**

> Subtle warm ivory game-table paper texture, nearly flat and low contrast, evenly lit, seamless-looking, without visible wood grain, fabric folds, stone, strong stains, objects or lettering. Intended to sit behind readable UI.

**Victory star:**

> One cheerful but restrained small physical **golden star-shaped victory token**, softly rounded edges, tabletop-product lighting, gentle depth and contact shadow, isolated. No text or character face.

**Title screen (HTML/CSS composition, not a generated bitmap):**

> Original pocket-game cover graphic with very large friendly display lettering GEM BLUFF, a vermilion box face, cream paper, navy geometry, a few colored marbles and a bold horizontal divider. Compact Japanese game-publisher editorial rhythm, asymmetric but balanced layout, generous spacing, strong mobile legibility, and a single obvious Play action. Do not reproduce any Oink Games trademark, exact package design, character or logo.

**Victory burst (CSS animation, not an image):**

> Animate 24 decorative marble sprites radially from the winner's result banner, with staggered starts, rotation, gentle fall and fade. Only the winning player sees the burst. Never affect game state, block replay, expose secret colors before reveal, or play when reduced motion is requested.

## Design tokens

| Role | Color |
|---|---|
| Paper | `#F4EDDA` |
| Cream | `#FFF9E9` |
| Pine / ink | `#263C38` |
| Vermilion | `#B8322B` |
| Gold | `#E9B948` |
| Teal | `#266B62` |

These are identity tokens; actual sprite colors use the game's six-color palette.

## Inspiration and licensing boundaries

- [Oink Games — Startups](https://oinkgames.com/en/games/analog/startups/) — compact editorial hierarchy and playful, high-contrast box design.
- [Oink Games — SCOUT](https://oinkgames.com/en/games/analog/scout/) — physical pieces and legible visual language.
- [Let's Play! Oink Games](https://oinkgames.com/en/games/digital/lets-play-oink-games/) — physical-to-digital transition and distinct player perspectives.
- [Oink Games designer interview](https://note.com/oinkgames/n/nd46f61a92a7c) — design context and interaction references.

These are **inspiration links only**, not source assets or a license to copy their designs. The included font files are separately licensed under the bundled OFL texts.

## Archived ideas versus actual files

Earlier iterations discussed alternative divider perspective 03B, accepted broad divider 03C, raised lid 04B, perspective tray 02B, box mockups, collection dish, decorative buttons and score discs. Some were only discussed or generated in prior sessions and are **not present in this PR**. Do not claim they are shipped, or substitute unrelated images. The committed WebP assets above are the verified integrated set.

## Usage and QA

- `style.css`: brand palette, CSS cover, slab/tray, privacy lid, turn marker, win burst.
- `tower.mjs`: gem rows, builder, duel and reveal.
- `online.mjs`: room, invite, seat readiness and winner view.
- `scripts/test-gem-bluff-browser.mjs`: image decoding, visual placement, mobile layout, local flow.
- `tests/gem-bluff-online-browser.test.mjs`: two real browser clients, 15 gems each, room invite, seal, game, reconnect, win, replay, rematch.
- `scripts/bundle-gem-bluff-preview.mjs`: offline packaging, including local CSS assets.

Keep the atlas's exact color order, do not reveal hidden rival gems, and preserve reduced-motion behavior. Any future asset replacement must pass browser evidence and should update this document. PR is intentionally draft until owner visual approval and physical-device testing.

# Bouquet Studio UI/UX audit — batch 1

Baseline 424699954153af2c0a4df9d6a27ebac678cadee6; PR #131 merged. Prior run 47550667605 all four jobs green. Actual WebKit artifact 15945831890 downloaded and reviewed: desktop.png, mobile.png, recipient-sealed.png, recipient.png, recipient-320.png, recipient-desktop.png. Result JSON inventory 269, gift/PNG/GIF true, video unsupported. Source catalog test asserts 34 curated templates and 44 makeup products; candidate browser test asserts 54 presets and seven backgrounds. Five opening modes retained; not recertified.

## Confirmed findings and changes
- P1: primary arrangement and assets appear after export/share and hosted controls in baseline HTML. Move existing markup into creation-first order, preserving every ID and original line inside the controls. This changes DOM/tab order rather than visually reordering with CSS.
- P1: baseline screenshot shows dense monospace editor, tiny labels and dark technical appearance. Reuse existing OFL first-party Manrope/Instrument Serif, no font binaries or external requests. Maintain existing editor palette for first controlled batch; adjust readable text and key action hierarchy.
- P1: baseline mobile screenshot scrolls controls without canvas. Preserve opt-in pinned preview and emphasize button; improve mobile scroll-margin for sticky nav and prevent iOS form auto-zoom using 16px form text. Full bottom-sheet redesign remains open.
- P1: sealed mobile screenshot places envelope and title high with large unused bottom. Center sealed presentation with safe alignment, allow content to grow; preserve original reveal artwork and state. Full three-candidate visual comparison still open.
- P2: recipient footer weak in baseline: larger underlined link. No gift content, access, export, asset or persistence changes.

## Verification
Source-level comparison: all static IDs unchanged, reordered control lines exactly preserved, only CSS version and order modified in HTML. Existing tests retained; add real cross-browser viewport screenshots at 7 portrait/desktop sizes plus landscape, DOM order, counts, typography and keyboard-focus checks. Tests not yet executed on candidate. Do not equate CI success with complete visual or WCAG certification.

## Outstanding
Direct live site fetch failed (network/DNS). Baseline from historical actual CI only. Static machine inventory is preliminary, not full runtime audit. Complete 60-reference visual matrix, three recipient alternatives with approved artwork, multilingual font specimen comparison, complete runtime inventory, all 15 journeys, performance/axe and manual WCAG review, actual after screenshots, decoded exports, and weighted scoring still required. No independent human review. Do not merge until approval.

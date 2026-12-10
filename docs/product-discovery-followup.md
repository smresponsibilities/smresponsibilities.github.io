# Product download and discovery follow-up — 2026-12-10

## Implemented in this portfolio change

Clickless now exposes its released v0.1.3 Windows, macOS and Linux binaries on the product page and Windows guide, with checksum links, Windows prerequisites, personal Scoop/Homebrew routes and explicit experimental-platform limitations. The browser lab, existing native macOS QA screenshot, design and case study remain intact. Source builds remain available but are not the default. The browser smoke test now checks the download entry points on desktop and mobile.

Evidence: [published release](https://github.com/smresponsibilities/clickless/releases/tag/v0.1.3), [merged README PR #27](https://github.com/smresponsibilities/clickless/pull/27), [public package acceptance](https://github.com/smresponsibilities/clickless/actions/runs/48435716879). WinGet [#502029](https://github.com/microsoft/winget-pkgs/pull/502029) was still pending at inspection.

## DIYPets ownership and follow-up

The live [DIYPets page](https://shivammahajan.com/diypets/) is maintained at [diypets/docs/index.html](https://github.com/smresponsibilities/diypets/blob/main/docs/index.html), not in this portfolio's public directory. Do not create a duplicate portfolio page. Make the following changes in a dedicated PR to DIYPets:

- Put install/download and GitHub links near the hero. Preserve the herd playground and GIF maker.
- Lead with actual pet interactions and agent reactions; keep rig controls available in an accessible advanced disclosure if browser tests confirm that initialization and editor behavior remain intact.
- Keep the existing WinGet and platform installation instructions, and check published versions independently.
- Add a real native screen recording when available, not a generated substitute.
- Preserve existing metadata, reduced-motion behavior, overlay mode and mobile interactions. Check actual GitHub Pages deployment and native versus browser claims.

## Shared follow-up and acceptance

- Add real native screen recordings to both project pages and READMEs after capture; no recording was available for this change.
- Check social preview image dimensions and live metadata after deployment.
- Monitor unique visitors/referrers, not raw CI clones as users. No artificial stars or unsolicited submissions.
- Reconcile overlapping draft portfolio PR [#133](https://github.com/smresponsibilities/smresponsibilities.github.io/pull/133) with these released-binary instructions before merging it. Do not replace current installation links with its older source-only copy.
- Run existing Clickless model, Chromium and Astro build checks; inspect desktop and mobile layouts. Browser checks validate the lab and download links, not actual installation.

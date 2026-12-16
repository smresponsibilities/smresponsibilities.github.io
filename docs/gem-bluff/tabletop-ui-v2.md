# Gem Bluff tabletop UI v2

## Direction
Original Oink-inspired pocket tabletop identity; no copied brand assets. Color tokens: paper #F3EFE5, ink #203B59, coral #D84B3E, accessible action red #B9352C, mustard #E5B638. Self-hosted Space Grotesk variable TTF (Google Fonts Git blob a1b2e6c26093066510a31147e7aec9abdc8d6c5e; OFL included). Headings 30–64px/1.04, controls 13–17px, section labels 11px. Use large typography and simple geometric areas instead of decorative dashboard cards. Main brand mark uses one question mark on navy circle only; no engravings on game marbles.

## Asset integration
Marble atlas 432×72, 4,616 bytes, derived from one generated red marble recolored to engine order red/yellow/green/blue/purple/orange. Divider 192×139, 1,952 bytes (03C), lid 192×44, 568 bytes, tray 192×37, 518 bytes. Optimized local WebP candidates, not real photographs. Total new raster bytes 7,654. Existing original photo assets retained for old evidence and OG metadata. Font is a full TTF rather than WOFF2 at this checkpoint; evaluate subset/WOFF2 before merge. Hero uses broad divider and tray, no private game state. Play board uses responsive CSS edge-on wall and tray; privacy covers CSS rather than stretched raster. Handoff uses closed lid. Avoid unnecessary raster controls and visual noise.

## Screen hierarchy
Setup: title, physical composition, 01 mode, 02 rules, optional settings, primary action; desktop two columns and mobile one. Builder: heading, marble tray + palette, quick actions, seal. Handoff: closed cover and one action. Duel: round/call, protected board, active turn, palette, confirmation, history. Reveal: outcome, final score, original towers, replay, rematch and share. Online lobby/wait/reconnect reuse same controls. No server, engine, transport, production endpoint or Pour Duel changes. UI-only PR.

## Verification
Existing full local and online suites retained. Additional asset decode + font check, desktop setup/duel, privacy handoff, selection screenshots, plain marbles assertion. Offline bundle automatically embeds referenced CSS assets including font. CI artifact is the source of exact rendered screenshots. Owner visual approval and physical mobile checks remain pending. Original prompt archive: draft PR #167. Perspective updates: reject 03B rail; use 03C broad panel for illustrations; 04B raised lid and 02B perspective tray retained as optional, not shipped. No production merge.

## CI-led visual refinement
First CI revision 23e1964: local Chromium/Firefox/WebKit, online Chromium/WebKit, and Astro audit passed. The screenshots showed excessive empty vertical space for 10/15-marble towers and visible SEO copy during a private match. Compact row counts: 10→5, 15→5, 20→7, 30→10, retaining column-flow order and at most three columns; explicit reading direction. Full rules copy stays visible on the home setup (static HTML unchanged), active gameplay keeps the concise How to play disclosure. New victory token is a cleaned generated asset 72×70 (1,310 bytes), shown only for a decisive round/series outcome, not draws. New browser geometry assertions, image decode, and existing privacy gates. No gameplay or server modifications.

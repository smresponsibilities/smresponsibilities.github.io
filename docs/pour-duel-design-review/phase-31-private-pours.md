# Phase 31 — Private pours and decisive matches

Owner correction: active player sees their own filling glass; opponent does not see the live stream or amount until both confirm. Exact live millilitres remain hidden as a design choice. Local pass-and-play hides the glass immediately on confirmation; local storage is not a security boundary against device inspection. Online snapshots are generated separately for authenticated seats. The non-active peer receives redacted water, caught, missed, tilt, time, stream and sealed amount, while each seat can see its own confirmed value. This does not eliminate the possibility of estimating the amount from elapsed wall-clock turn time.

Only 3, 5, 7 and 9 decisive rounds, default 3. Equal valid amounts and double overflow replay the round with no points; stale replay tickets are invalidated. Matches may take additional turns. Old checkpoint format resets on upgrade.

Run 49506718349 (#90): game rules 29/29 passed, seeded 100/100 matches (1608 turns, 771840 simulation checks, 1258 spills), built SEO passed, local Durable Objects passed, Chromium passed; Firefox was cancelled after newer commits, WebKit and public WSS not certified at time of inspection. Cloudflare preflight 49506718563 passed.

3272d9c: private fill and tilt interpolation, reduced-motion handling, stop stream when bottle is empty, own-player-only sound/haptics.
d29ad88: real canvas pixel comparisons between own pre/post-pour and opponent pre/post-pour, private locked amount assertion, paired screenshots.
dd7e879: real headless requestAnimationFrame interval measurements, median/p95 and >25ms interval count during active pouring; no physical-device or 60 FPS claim.

New checks pending execution. Crown and all approved assets unchanged. No merge.

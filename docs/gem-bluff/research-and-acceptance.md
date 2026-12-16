# Research and acceptance — Gem Bluff (2026-12-16)

## Sources reviewed
- https://trari.com/en/story/zhcyt-38973/ — hidden rows and repeated calls.
- https://trari.com/en/story/games4two-52661/ — ambiguity about inclusive vs exclusive removal.
- https://www.trendsbymasterhooks.com/trends/go-to-yellow-m-m-divider-challenge — reported 26.6M views; proxy for interest, not keyword search volume.
- https://trari.com/en/story/zhcyt-45881/ — single-color rematch tactic.
- https://shorti.ai/en/v/instagram_DgVw-lKyexF?sheet=1 — reported near-single-color arrangement and cheating.
- https://www.roblox.com/games/76586188458314/Guess-the-next-color — different absent-color rule (whole row explodes), lives and powerups.
- https://bloxg.com/games/candy-elimination — competing Roblox game, reported 13.5M visits (third-party estimate).
- https://www.fortnite.com/@vxleenn11/0777-0079-8915 — competing 1v1 format.
- https://guesshue.io/ and https://playroom-game.com/en/color-guessing-game/ — related shade-guessing browser games, different intent.
- https://mathworld.wolfram.com/Mastermind.html — feedback-based inference.
- https://www.khronos.org/gltf/pbr — transmission, volume, clearcoat reference.
- https://developers.cloudflare.com/durable-objects/best-practices/websockets/ — hibernation, attachments.
- https://altosodyssey.com/press/ — visual restraint and atmosphere.
- Pour Duel existing worker.mjs and room.mjs on feat/pour-duel-post-launch-20261215 inspected: separate seat projections, hibernation, deadlines, persistence, command tickets and connection limits. No source changes to Pour Duel.

Footage metadata, secondary descriptions and game listings inspected; direct video playback was not independently verified. Search volumes and trademark clearance are NOT verified. Provisional URL /candy-elimination-game/; target descriptive intent 'candy elimination game' and 'two-player color guessing game'. Avoid official brand affiliation. The draft initially used noindex, which violated the full-site audit. Corrected on the isolated branch; no public deployment. Roblox/Fortnite competition means first-mover exclusivity cannot be claimed.

## Mathematics
Uniform IID row of n and k colors: P(hit)=1-(1-1/k)^n. With q=1-1/k, E[removed]=sum_{i=1}^n i*q^(i-1)/k = k*(1-q^n)-n*q^n. For a uniformly shuffled fixed distribution with m copies of a called color, P(hit)=1 when m>0; expected first occurrence is (n+1)/(m+1). After a miss that color is absent forever because rows only shrink. Disabling it preserves every potentially productive choice. Each seat can cause at most n successful calls and k distinct misses, giving a conservative bound of 2(n+k) total calls. Balanced distributions differ by at most one gem per color, identical across players. The remainder goes to the first palette colors; color-label symmetry and adversarial custom strategies need more study. Alternating starter reduces, but does not eliminate, first-player advantage in odd-length series.

Initial 6000 simulations are in simulation-initial.md. Additional paired 4000 games (same rows, both starter assignments, easy legal guesses, 15 gems/5 colors):
```json
[
  {
    "scenario": "balanced random",
    "total": 1000,
    "starterWins": 557,
    "defenderWins": 497
  },
  {
    "scenario": "party single-color defender",
    "total": 1000,
    "starterWins": 500,
    "defenderWins": 1000
  },
  {
    "scenario": "party alternating defender",
    "total": 1000,
    "starterWins": 507,
    "defenderWins": 991
  },
  {
    "scenario": "party random",
    "total": 1000,
    "starterWins": 557,
    "defenderWins": 489
  }
]
```
Hard AI uses conditional rejection sampling of hypothetical rows from public observations, falling back when samples are exhausted. It is not proven optimal and does not consistently beat easy in party mode. Easy samples legal colors; medium avoids last successful color. Adversarial equilibrium, human playtesting, and sensitivity analysis remain open.

## Acceptance scorecard
| Area | Status | Evidence / gap |
|---|---|---|
| Core elimination + configuration matrix | PASS (reducer) | 79,242 assertions executed on fetched source; 320 combinations; 6,000 initial and 4,000 paired simulations |
| Balanced/party + blind/visible | PASS (reducer) | deterministic validation; no repeated known-absent calls |
| Local/solo/custom editor/series | IMPLEMENTED | integrated browser verification pending |
| Three material candidates | REVIEW | CSS styles; no direction approved; procedural approximation, not true PBR |
| Online room/client | PARTIAL | reducer checks pass; Worker and client parse; real WebSocket/DO runtime and endpoint not verified/configured |
| Accessibility | PARTIAL | semantic controls/symbols/reduced motion; audit needed; local handoff is visual only, not protection against devtools |
| Browser matrix | PASS at bcb6883 | Actions run 49638337004: Chromium/Firefox/WebKit, 10 viewports each, blind DOM, handoff and completion; 21 screenshots. Later metadata/online changes need rerun. |
| Replay/audio/haptics/physics | OPEN | sweep animation only; no exported 9:16 match replay |
| SEO | PARTIAL | canonical, OG/Twitter tags, schema, sitemap and homepage link added after site audit caught four issues. Uses existing portfolio OG image provisionally; release image/name clearance and full-site rerun pending. |
| Performance | OPEN | no device FPS/latency claims |
| Production isolation | PASS (scope) | standalone new paths only; no merge/deploy |

No owner approval yet. No physical device claim. No six independent agents used.

## Runtime evidence
- https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/49638337004 — success on bcb6883; 79,242 assertions and three browser journeys. Artifact ID 16924649580, 21 PNGs, verified SHA-256 a7cca962f1d02784349802af41d7e87d7ed2c3b8f819cead91974de7c650d34c.
- https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/49638336867 — initial full-site audit failed canonical, noindex, OG, Twitter. Corrections pushed in f49401a, 0799c59 and 5814a58; latest rerun not yet confirmed. No deployment.

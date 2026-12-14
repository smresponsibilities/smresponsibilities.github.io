# Phase 11 — Room-based online multiplayer

## Design and visual adjustments
The live glass count is now bold 27 canvas pixels (54 px at 2x), plus a larger DOM counter. The jet begins broader at the bottle lip, narrows as velocity increases, and has a small wet-mouth layer only when a real recent emission exists. This changes rendering only, not volume or scoring. High-resolution static assets from phase 10 are still local-only; the branch uses compact WebPs.

## Research
- https://developers.cloudflare.com/durable-objects/best-practices/websockets/ — one stateful object per room, Hibernation API.
- https://developers.cloudflare.com/durable-objects/platform/pricing/ — SQLite-backed DOs on Free; 100,000 requests and 13,000 GB-s/day; incoming messages billed at a 20:1 ratio, outgoing messages not charged as requests. Free quotas are not unlimited and operations can fail at quota.
- https://docs.colyseus.io/room — alternative Node server with matchmaking, reconnection and authoritative state; extra host/dependency not needed for this small prototype.
- https://docs.colyseus.io/room/reconnection — restore seat and current state, never trust a stale client score.
- https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html — origin checks, authentication, authorization, payload and rate limits.
- https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/bufferedAmount — avoid unbounded queued input.
- https://developers.cloudflare.com/durable-objects/examples/testing-with-durable-objects/ and https://developers.cloudflare.com/workers/local-development/ — local runtime validation.
- https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/ — stop active timers at turn end so idle rooms may hibernate.
Alternatives include managed realtime pub/sub or WebRTC; neither by itself provides authoritative scoring. Cloudflare chosen because the site is static and no continuous server is required.

## Protocol and boundaries
Create a 10-character random room code; join with the code or a share link. Two seats, blue and coral. Separate random 256-bit seat credential in sessionStorage (never shared in invite URL). Server runs the same fixed-step game physics, sends 20 Hz full-state snapshots, and rejects score injection and non-active player's controls. Client input is coalesced to about 20 Hz and capped by server at 35 messages/s, 512 characters/message. No browser score authority. Origin allowlist, two authenticated seats, max six sockets (including unauthenticated), ten-second authentication window, 30-minute room TTL. Both participants must connect to start/advance; a disconnect stops pouring while the current turn finishes on the server. Rejoin restores the existing seat and latest stored state; process failure during an active turn can replay from last persisted boundary with pouring off. No latency compensation, public matchmaking, chat, global per-IP abuse protection, cross-device credential recovery or production SLA. Do not call this production-ready before load/security testing. Local play remains fully available.
## Verification
Direct execution of committed room core passed 29 checks, including all six turns, equal-input scores 160/159/160 per player, unauthorized scores rejected, third seat rejected, wrong turn rejected, resume, no credential leakage. Unit suite and actual two-browser Wrangler/Chromium integration added to CI; not yet verified there. The latter captures waiting lobby, active Player 1, watching Player 2, coral pour, reconnect and result JSON.
## Deployment (not done)
Run from repo root:
```sh
npx wrangler@4.172.0 login
npx wrangler@4.172.0 deploy --config server/pour-duel/wrangler.toml
```
Use the actual returned Worker HTTPS host (or approved custom domain), verify /health and WSS, then set the pour-duel-socket meta content to its wss:// origin. Default content is empty, so visitors are never told a backend is already live. Keep allowed origin exact and add edge rate limiting/abuse controls before public launch. Do not commit account credentials. No merge or production deployment authorized.

## CI queue reconciliation
At commit 418f945, both push and pull_request triggered identical six-job matrices, all still queued. Use one pull_request trigger (manual dispatch retained where available) and branch-scoped concurrency to cancel superseded Pour Duel runs going forward. This does not cancel existing runs created without a concurrency group. No other workflows altered. Source-level preflight executed all 28 test bodies using a compatibility harness, actual committed HTML/JS/CSS and decoded GitHub WebP bytes. All 28 passed, with JSON cloning substituted for structuredClone on plain state and emulated Node assertions. This is not a Node runner or CI pass. Local clone was blocked by DNS/network, so real Wrangler and cross-browser CI remain required. See https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency .

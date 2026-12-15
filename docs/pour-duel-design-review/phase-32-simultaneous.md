# Phase 32 — Simultaneous private multiplayer

Owner-requested flow: create a room with 3/5/7/9 rounds and a 1,000 or 2,000 mL bottle; share invite; both players see the join popup; host starts; both pour concurrently on independent screens. Each locks their own amount, both amounts reveal only when both lock, including draws. Each independently continues; next round or match result waits for both. Bottle refills each round. Rematch retains settings and starts with host action.

Decisions: retain existing 120 mL glass and 48 mL/s flow rate; bottle capacity is independent of cup capacity. Online draws count toward selected round total, so an overall draw is possible. Local pass-and-play remains unchanged, including replaying drawn rounds. Existing artwork preserved; liquid is painted into the bottle polygon. Protocol 1 rooms retained on Worker for existing loaded clients; protocol 2 rooms have independent turns, seat-specific tickets, snapshots, and idle activity. Old clients must create new rooms to use simultaneous play.

Added deterministic capacity, concurrency, privacy, draw, overflow, stale-ticket, ready barrier, recovery and rematch tests; expanded real browser local/public WSS matrix. Fresh CI required. No merge or production deployment.

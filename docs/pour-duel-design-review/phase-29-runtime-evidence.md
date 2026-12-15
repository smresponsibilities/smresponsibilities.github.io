# Phase 29 — Downloaded evidence and active disconnect regression
Baseline commit 5603fc670b7eaa1a12597b0ac40453ca6ecb2a01. Run 49507382492: all eleven jobs passed. Credential preflight 49507382489 passed.

## Independently downloaded archives
| Artifact ID | SHA-256 | Evidence |
|---|---|---|
| 16862053167 | 4ada0b8d40657fdb1dc13589220fa9fb6ebc8c5f356c9d401c9e080fd47d0d89 | Chromium frames |
| 16863106363 | 6c520ccdd86402987d55f318b6fea8b5281c4079541a2edd55d0f3cc82be3006 | Firefox frames |
| 16862653127 | 1a713255174923d4c286a2b9787534d72ac77c3b3130742f8618534ed51e7098 | WebKit frames |
| 16863501343 | f06b6ca732d66863ca2a018e3c1546975e110470844002f8bd49fd83d5c2c745 | 3 rounds |
| 16862713577 | 6842f9526e366843bda1e749faef7113d7791a2cfddaf51006e6e2b94c920a20 | 5 rounds |
| 16863700967 | 13b906b5ebe6c75c97a5322001a6d278f5d819f1bb5daeb023d7af80615520af | 7 rounds |
| 16863611241 | ed65471496960e31b31b7ae93924aeb04c51deca3697aeebbc673a48b5d479f7 | 9 rounds |

| Engine/view | Samples | Median ms | P95 ms | Intervals >25ms |
|---|---:|---:|---:|---:|
| Chromium desktop | 73 | 16.70 | 16.80 | 0 |
| Chromium mobile | 72 | 16.70 | 16.70 | 0 |
| Firefox desktop | 71 | 17.06 | 17.14 | 1 |
| Firefox mobile | 70 | 17.06 | 17.12 | 1 |
| WebKit desktop | 61 | 16.00 | 17.00 | 2 |
| WebKit mobile | 73 | 16.00 | 17.00 | 1 |

420 total requestAnimationFrame intervals, 5 over 25ms. Short headless active-pour samples; mobile viewport uses reduced-motion, not physical mobile hardware. No compositor, CPU, GPU or dropped-frame certification.

| Rounds | Guest | Turns | State packets | Final score | Elapsed ms |
|---|---|---:|---:|---|---:|
| 3 | WebKit | 6 | 221 | 1–2 | 22899 |
| 5 | Firefox | 10 | 347 | 2–3 | 36146 |
| 7 | WebKit | 14 | 504 | 3–4 | 56495 |
| 9 | Firefox | 18 | 613 | 4–5 | 66193 |

All four public preview WSS runs reported peer final agreement, actual glass pixel isolation, private locked amounts, reconnect, third-seat rejection, wrong-origin rejection, rematch. Total 48 turns, 1685 state packets. Preview frontend intercepted by Playwright; not the newly published frontend. No claim about all winner outcomes or genuine network-loss injection.

## New changes awaiting CI
- Active player's first pour disconnects by navigating away, confirms opponent controls disable, rejoins using the existing session token, verifies paused state and stable painted glass, and compares sealed amount with recovered amount. Runs on local and public preview only; not the previous production protocol. Document navigation is a real socket disconnect but not packet loss or mobile radio interruption.
- Draw the exact authoritative endpoint when animation resumes after a late frame; no cutoff that can leave intermediate pixels displayed.
- No artwork replacement, production deployment, or merge.

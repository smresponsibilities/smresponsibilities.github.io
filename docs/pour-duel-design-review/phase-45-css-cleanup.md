# Phase 2 stylesheet cascade cleanup

- Removed 225 earlier overridden declarations only when selector and media scope match, the later declaration wins the importance cascade, and the later value is supported by Chromium. Potential newer-feature fallback values were retained. No rules moved across selectors or media conditions.
- CSS: 39,754 to 35,326 characters (4,428 fewer), after the prior 8 duplicate rules were removed.
- Local Chromium, real CI archive game art and HTML, instrumented deterministic capture, reduced motion, DPR 1: six full-page states at each of 320x640, 390x844 and 1200x950. All 18 before/after pairs were zero changed RGB pixels. The local environment blocked ordinary navigation, so the real assets were embedded and localStorage/sessionStorage were shimmed. The comparison isolated CSS on the downloaded Phase 2 source archive, not the latest branch's entire UI.
- CI now repeats these 18 strict full-page checks against the Phase 1 stylesheet with identical current candidate DOM, JS and assets. Firefox/WebKit retain native capture and browser regressions. Do not claim native CI passed until the latest run completes.
- Retain diagnostic renderers and actual fallback styles; the original 20 KB CSS savings estimate was not supported by this safe cascade audit.

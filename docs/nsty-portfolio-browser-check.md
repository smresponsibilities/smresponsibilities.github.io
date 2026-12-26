# No Such Thing Yet portfolio browser check

The sandbox landing page ships the v0.0.2 physics rules. This change affects the Portfolio
controls only: keyboard selection/movement without trapping Tab, touch drag bound to the
starting pointer, cancellation, and disabled controls when its script is unavailable.

Run the browser test against the built Portfolio after the normal site checks:

```sh
npm ci
npm run build
FIREFOX_BINARY=/path/to/firefox GECKODRIVER=/path/to/geckodriver \
  python scripts/test-nsty-landing-firefox.py
```

The Python environment must already contain Selenium. The browser runs without external
HTTP(S) access and serves the checkout's built files on loopback. The test verifies the
exact self-canonical, native keyboard commands and Tab exit, and a trusted Firefox touch
pointer at a 320px viewport. A synthetic pointer cancellation separately verifies ownership
recovery; it is not an OS-level cancellation test.

If Astro dependencies are unavailable, pass `--source-fixture` to exercise the exact
checked-in landing controls and public engine. This mode does not verify the built
portfolio's canonical tag, shared layout, or deployed page.

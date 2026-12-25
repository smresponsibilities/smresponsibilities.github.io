# Postie migration

Status: parked; implementation and cutover not authorized by this planning PR.

Source: https://github.com/smresponsibilities/Postie

Existing deployment: https://smresponsibilities.github.io/Postie/

Destination: https://shivammahajan.com/postie/

## Acceptance gates

- Preserve request methods, headers, query parameters, body, response inspection and history. Audit unsafe HTML rendering and credential storage; verify CORS and no telemetry.
- Preserve original repository and license; pin imported source revision.
- Build and test destination before updating case study and tools hub links.
- Verify self canonical, sitemap, mobile and keyboard usability.
- Only after production parity, configure permanent redirect on old host if supported; otherwise use canonical and visible migration link with a browser redirect as fallback. Preserve supported deep links and query parameters without exposing secrets.
- Keep rollback available; do not redirect before destination is live.

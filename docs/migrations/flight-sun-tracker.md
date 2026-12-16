# Flight Sun Tracker migration

Status: parked; implementation and cutover not authorized by this planning PR.

Source: https://github.com/smresponsibilities/flight-sun-tracker

Existing deployment: https://flight-sun-tracker-shivam-mahajans-projects.vercel.app

Destination: https://shivammahajan.com/flight-sun-tracker/

## Acceptance gates

- Reuse existing solar calculation engine and airport data. Verify UTC conversion, great-circle routes, solar position and seat-side results against original fixtures. Preserve globe features or document gaps.
- Preserve original repository and license; pin imported source revision.
- Build and test destination before updating case study and tools hub links.
- Verify self canonical, sitemap, mobile and keyboard usability.
- Only after production parity, configure permanent redirect on old host if supported; otherwise use canonical and visible migration link with a browser redirect as fallback. Preserve supported deep links and query parameters without exposing secrets.
- Keep rollback available; do not redirect before destination is live.

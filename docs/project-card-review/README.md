# Project card visual reference

Original seven HTML previews from [the approved Page](https://chatgpt.com/space/page_a297223cb6188191b1bcc6f6a86b4f79) are preserved unchanged for review. Production builds extract their visual assets locally, rather than loading them from external URLs. QuizDeck is an interactive source-derived demo with an illustrative question, and TaskFlow uses the reviewed task form with interactive color selection, required fields, Cancel and a local-only submission result; the reviewed quote and palette are retained. These are previews, not live services.

Original logo files are vendored without modification; source and blob hashes:

| Asset | Source | Git blob |
|---|---|---|
| CatCaller | Productivity-Caller/app/src/main/res/drawable-nodpi/ic_launcher_mascot.png | ce3f6252e3d30115400cb2f63aa504bc2618115c |
| Chaincode | Chain-Code/frontend/public/favicon.svg | 9189750dd36b454e3788aa690268d16c72309e9a |
| Clickless | clickless/assets/icons/source/clickless-app-icon.svg | ffbe2c97e3f74efbfdcda1527c20c9a4067a8908 |
| Flight Sun Tracker | flight-sun-tracker/public/favicon.svg | f4f32b9c6a90b156dddb3b097bbd6c5d96ec9145 |
| Postie | Postie/assets/images/logo.png | 1866c31b7b729d3fe00157b6f05c630469e8dffe |
| JobScraper | jobscraper_hourly/extension/icons/icon48.png | 725e5395d32450d2b9f8b6b38490a176cb18fb13 |
| TaskFlow | FEETODOWEBSITE/sidebar/logo1.jpg | 678b903a9b4606d6c69204a0f5bbb71b4f7c3362 |

No invented logos. SM'S DEX uses its existing portfolio logo. Other headers omit logos when none was located.

## Later review scratch files

- `project-card-004-011-logo-review.html`: targeted revised preview, recovered from the file library.
- `all-15-projects-final-review.html`: later assembled review, recovered from the file library. This is not a replacement for the seven exact Page originals; the library text representation is preserved as scratch only.

The production component uses the exact Page originals for the other thirteen visual bodies, and the targeted review for 004/011. The dedicated PR acceptance workflow checks image decoding, 15-card coverage on /projects/, both screen sizes, quiz selection/reset, and task form interactions, and uploads screenshots. Do not treat pending CI as passed.

## Approved follow-up: CatCaller home screen
The first incoming-call screenshot is unchanged. The second production image is the original 1080 × 2340 Android Today empty-day home-screen screenshot from [Productivity-Caller, December 2 QA](https://github.com/smresponsibilities/Productivity-Caller/blob/459bc5dfa0332af536ae125e5db19ada6be97ab6/docs/screenshots/ux-qa-20261202/02_today_empty_day.png), Git blob `6af2e41923d5bff513ca89c16d20e33bb05ae20b`. It is vendored byte-for-byte as `catcaller-home-original.png`. The earlier task-form image remains in the untouched approved HTML archive, not the live card. Both live photos link to their original-resolution assets. Browser acceptance checks the holo, glare and front/back planes on both routes.

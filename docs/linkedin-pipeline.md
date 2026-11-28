# LinkedIn Automation & Daily Ingestion Pipeline

How the automated daily issues, Bing discovery, and manual post ingestion work.

---

## 1. Daily Issue Creation (`daily-issue.yml`)

- **Schedule**: Daily at `18:30 UTC` (`00:00 IST` midnight).
- **Behavior**:
  1. Calculates the day number using the current automation anchor (`Day 1238` on `2026-10-01`). Historical numbering contains corrections, so do not recompute dates for existing records.
  2. Checks if an issue for that day already exists.
  3. If not, auto-creates an issue with:
     - Title: `Day <N>` (e.g., `Day 1245`)
     - Label: `daily-post`

---

## 2. Where & How to Add the Post Link

When you have published your daily LinkedIn post:

1. **Open the issue**: Go to repo Issues and click the open issue for today (e.g., `Day 1245` — issue #54).
2. **Edit the issue body**:
   - Click the three dots `...` on the top-right of the issue description → **Edit**.
   - Paste the LinkedIn post URL directly anywhere in the text:
     ```text
     https://www.linkedin.com/posts/mahajanshivam_...
     ```
     *(or short link `https://lnkd.in/...`)*
   - **Markers can be clubbed together freely**:
     - **URL**: `https://www.linkedin.com/posts/...` or `https://lnkd.in/...`
     - **GLITCH / SKIPPED / COMMENT**:
       ```text
       GLITCH: Numbering drifted in post title, corrected here.
       ```
     - **MILESTONE**:
       ```text
       MILESTONE: 1300 Days of Code continuous streak!
       ```
       *(Note: Every 100th day like 100, 200... 1300 is also auto-detected as a milestone).*
     - **MANUAL**:
       ```text
       MANUAL:
       #day1246 of #2002daysofcode
       Leetcode: 123. Problem Name
       ```
     - **All markers are composable**: You can combine a URL with a custom `MILESTONE:` and a `GLITCH:` comment in the same issue body.
   - Click **Update comment**.
3. **Close the issue**: Click **Close issue** at the bottom.

---

## 3. Automated Processing on Close (`process-issue.yml`)

Closing the issue triggers the ingestion pipeline:
1. Filters for `daily-post` label.
2. Runs `scripts/process_issue.py`:
   - Extracts all present markers (`url`, `glitch`/`easterEgg`, `milestone`, `content`).
   - Appends/updates the entry in `src/data/linkedin-posts.json`.
   - Renders milestone highlights on the timeline and `/blog/milestones/`.
   - Renders `easterEgg` with glitch badge 👾 on the timeline.
3. Commits and pushes changes as `github-actions[bot]`.
4. Triggers `deploy.yml` on `main` to redeploy the site.
5. Comments on the issue with tags summary: `Saved Day <N> (URL, Milestone: "...", Glitch: "..."). The site will redeploy.`

---

## 4. How the Day Anchor & Glitches Work

- **The formula**: `DAY = 1238 + (current_date - 2026-10-01)`.
- **Today's alignment**: `2026-10-09` = **Day 1246**.
- **Does a glitch change the anchor?**
  - **No**, as long as you continue posting 1 number per calendar day from now on.
  - Recording a past skipped day (e.g. Day 1241 or 1244) does **not** change the anchor because today is already synchronized to Day 1246.
  - The anchor only ever needs to change if you deliberately jump/skip numbers on future calendar days.

---

## 5. Background Discovery & Auto-Closing

- **`bing-cron.yml`**: Runs daily at `12:00 UTC`. Uses `scripts/auto_fetch_bing.py` with `urllib` and Beautiful Soup to search for missing day numbers within the most recent 60 days. It logs how many result links were decoded and why candidates were rejected. Decodes Bing `/ck/a?!...&u=a1<base64>` redirects. When a post is found, it automatically closes the corresponding open issue with an auto-closed note!
- **`linkedin-discovery.yml`**: Now runs at `03:17 UTC` for **DSA metrics only**. The old Node discovery script remains in the repository for testing/manual review, but no longer runs in parallel as a scheduled second writer to `linkedin-posts.json`. The Python Bing/Google workflow is the sole scheduled automatic post importer.

---

## 6. Data integrity and review checklist

- **No search hit does not imply no post.** Both background discovery jobs log candidates and leave missing days unresolved when they cannot verify a source.
- **No unauthorized rewrite of historical posts.** Duplicate day numbers are valid. The issue processor matches an existing source URL first, adds a distinct new URL without overwriting a different post, and rejects ambiguous manual edits.
- **Stable permalinks.** `/blog/day-N/` remains the canonical day URL. When multiple posts share a day, the page displays all original entries and LinkedIn source links instead of generating duplicate static paths.
- **URL-less updates are valid.** `MANUAL:` and `GLITCH:` records can render without inventing an original LinkedIn URL. The blog only offers an embed when the URL can be verified as an embeddable LinkedIn permalink.
- **Not a full LinkedIn backup.** The discovery workflows only ingest verifiable Days-of-Code posts found through Bing. They do not synchronize arbitrary posts, private posts, comments, edits, impressions or media attachments.
- **Before merging any ingestion changes:** run `python scripts/test_process_issue.py`, `python scripts/test_auto_fetch_bing.py`, `node scripts/test-discover-linkedin-posts.mjs`, `node scripts/test-linkedin-integrity.mjs`, and `npm run build`. The build runs `scripts/test-blog-output.mjs` to catch duplicate pages and broken links. Pull requests run these checks without deploying GitHub Pages.

---

## 7. Optional Google discovery fallback (configured after review)

The default scheduled importer still supports Bing and manually completed GitHub issues. It now also supports **two independent, opt-in Google sources**. Neither requires automated CAPTCHA solving or authenticated LinkedIn sessions.

### A. Google Search results using Serper (optional)

1. Create an account on https://serper.dev and obtain an API key. This is a third-party provider of structured Google search results, **not** an official Google Search API. Its advertised free signup allowance may change; monitor consumption.
2. Add an Actions repository secret named `SERPER_API_KEY` in the GitHub repository's **Settings → Secrets and variables → Actions**. Never put the key in the repository, a pull request, an issue, or a log.
3. After the PR is merged, the `bing-cron.yml` importer will reserve up to **8 estimated Serper credits per run** (hard cap 16), not 8 physical API requests. For more than seven missing days it uses one broad recent query (`num=20`, conservatively budgeted at 2 credits) plus up to 6 targeted queries (`num=10`, estimated 1 each). With seven or fewer missing days, it switches to a 10-result broad query (estimated 1 credit). With no missing days or missing API key, it performs no Serper search. The remaining queries rotate through eligible older missing days.
4. Every candidate must have a canonical `/posts/mahajanshivam_...` permalink. Results and snippets **are not trusted as original post content**: the importer still fetches the source description and verifies `#dayN` before writing.

### B. Google Alerts RSS (optional)

1. Create an Alert at https://www.google.com/alerts for `site:linkedin.com/posts/mahajanshivam_ "2002daysofcode"`.
2. If your account offers **Deliver to → RSS feed**, select it and copy the generated feed URL.
3. Add the feed URL as the Actions repository secret `GOOGLE_ALERT_RSS_URL`. The importer reads only `https://www.google.com/alerts/feeds/...` (or `www.google.co.in`) feed URLs and scans links without trusting titles alone.
4. This depends on what Google indexes and sends to your Alert. It cannot guarantee complete or real-time discovery, and the feed may contain nothing relevant.

### Failure handling and safety

- If neither secret is configured, the existing Bing + manual issue behavior remains unchanged.
- Google HTML search scraping is deliberately *not* an automated fallback; tests on GitHub runners returned search shells without genuine LinkedIn result links, despite working searches on a phone.
- **Do not install CAPTCHA-solving services or share personal LinkedIn login cookies.** No actual CAPTCHA was confirmed in the runner responses. Scrapling v0.5 offers parsing, HTTP and browser fetchers but does not make missing search results reliable and adds dependencies and platform-compliance risk.
- Search providers only discover candidates: no author/day verification → no import.
- If Google/Serper search fails, the importer logs a warning and continues with other sources, preserving source data.
- Public web searches have independently found an archived post for Day 1152, and an indexed mention of Day 1257, but these are **not** proof that every intervening post is indexed or accessible.

---

## 8. Follow-up review — actual Stage 2 results and quality labeling

The comparison against another independent engineering review found a few assertions needed correction:
- `bing-cron.yml`, `process-issue.yml`, and the DSA job already shared the `posts-json` concurrency group before this update. Scheduled DSA metrics no longer mutate the LinkedIn archive.
- The bounded Google scheduler rotates older **eligible** days; however the main importer still restricts automatic backfill to the previous 60 days. Historical gaps outside that window require a separately reviewed export or manual correction.
- A CAPTCHA solver was not necessary in the observed search results; neither Google nor Bing CI probes showed an identified CAPTCHA.

**Real public-post fetching was tested on November 28, 2026 from a GitHub Actions Ubuntu runner** (run `46160661393`), without cookies, authentication, or CAPTCHA solving:

| Existing archived source | HTTP | JSON-LD text | Historical archive text |
| --- | --- | --- | --- |
| Day 1081 /posts permalink | 200 | 340 characters | 427 characters |
| Day 1152 /feed/update permalink | 200 | 299 characters | 348 characters |
| Day 1255 lnkd.in short link | 301 | Not fetched beyond redirect in probe | 247 characters |

Day 1255's redirect leads to a genuine `/posts/mahajanshivam_...-share-...` permalink. The candidate parser now accepts post URLs ending in `-activity-ID-suffix`, `-share-ID-suffix`, or `-ugcPost-ID-suffix`, but does **not** infer that a share URN with a different numeric identifier equals an activity URN.

**Important:** Public JSON-LD or OpenGraph text can be shorter than the original export record, even if it does not visibly end in `...`. The importer rejects obvious ellipsis-truncated metadata and labels every new public-source import with `contentStatus: 'public_excerpt_unverified'`. The blog displays a disclosure; it must never claim this text is a verified full LinkedIn export.

Manual GitHub Issue `MANUAL:` blocks are tagged as `contentStatus: 'manual'`. Existing historical entries remain untouched.

The Google Alerts fetcher validates redirect destinations *before* following redirects. The Python importer caps ordinary Bing searches to 12/day by default (`BING_DAILY_QUERY_BUDGET`, maximum 20), alongside the optional Serper query budget.

## 9. Outstanding work before dependable full-text automation

- Prove an actual Serper or Google Alerts **Stage 1** result from a GitHub runner using a configured provider. Mocked tests and a mobile-browser screenshot do not count.
- Verify full-source text completeness independently, preferably by comparing against the user-owned LinkedIn export. A JSON-LD `articleBody` field alone is **not** proof of completeness.
- Reconcile the 8 older missing day numbers and the newer missing days against the LinkedIn export without altering original records; preserve original share/activity identifiers and short links.
- Add an opt-in review path for URLs found when the complete text is not available. Currently the importer can archive a labeled public excerpt; it does not provide a full editorial approval queue.
- Preserve the distinction between a missing post in search and a post that genuinely never existed or was renumbered.

To re-run the read-only public content investigation, inspect `scripts/probe_linkedin_public_content.py`. Do not enable network probes on every PR build: this requires explicit controlled execution.


## 10. Second-opinion follow-up: 2026-11-28 verified findings

**GitHub concurrency is valid.** GitHub added \`concurrency.queue: max\` on 2026-05-07. The shared \`posts-json\` group with \`queue: max\` can queue up to 100 pending workflow runs, rather than the older one-running/one-pending limit. Do not remove the queue property based on outdated syntax documentation.

**Live content fidelity on three known posts (GitHub Actions #46162027792, #46162160334):**
- Day 1081: historical archived text 367 Python code points vs. 340 in LinkedIn JSON-LD. The original CSV extraction had literal quotation separators replacing line breaks. After stripping those artifacts and normalizing whitespace, text matches.
- Day 1152: 326 Python code points vs. 299 in LinkedIn JSON-LD. The same CSV quote-and-linebreak issue; normalized text matches.
- Day 1255: the archived \`lnkd.in\` shortlink safely redirected to an author's \`-share-\` permalink. Live JSON-LD text matches the archived text exactly at 247 characters. The blog's embed helper now recognizes \`-share-\` and \`-activity-\` permalinks.
- The larger 427/348 figures shown by earlier JavaScript checks were **UTF-16 code-unit counts**, not directly comparable to Python code-point lengths due to stylized mathematical Unicode letters.

**Existing archive upgrade:** \`process_issue.py\` permits the user to upgrade a \`public_excerpt_unverified\` source via a complete \`MANUAL:\` body, preserving its original URL and record identity; an unverified public preview cannot silently downgrade an existing manual or historical record. New auto-discovered public text is still labeled \`public_excerpt_unverified\` and visibly disclosed on the blog.

**Google Search efficiency:** The optional Serper fallback now reserves one broad recent search (\`q='site:linkedin.com/posts/mahajanshivam_ "2002daysofcode"'\`, \`tbs='qdr:m'\`, \`num=20\`, \`gl='in'\`) and uses the remainder of its bounded daily request budget for rotating targeted day queries. The profile slug's day number is a *routing hint only*; original LinkedIn content must match the exact day tag to import.

**Real provider limitation:** GitHub-runner test #46162306947 printed \`SERPER_LIVE_PROBE_SKIPPED: SERPER_API_KEY not configured; 0 API calls.\`. To run the existing read-only 3-query control (\`scripts/probe_serper_live.py\`), add the \`SERPER_API_KEY\` repository Actions secret and rerun the PR regression workflow. It makes at most three API *requests* (which may have provider-specific credit costs), writes no data, and checks Day 1291 and 1293. No credentials should appear in comments, logs, commits, or chat.

**Do not treat Serper discovery or full-text automation as established until that live provider test succeeds.** GitHub Actions provider mocking and successful code compilation do not establish a fresh post can be imported. Existing source JSON and \`main\` remain untouched.


## 11. Serper billing caveat and verified cost ceilings (November 2026)

Serper's official homepage currently advertises 2,500 free starter queries; its cheapest paid pack is $50 for 50,000 credits, which expire six months after purchase (https://serper.dev/). It **does not explicitly publish** a 2-credit threshold for `num>10` on that page. Independent third-party reports commonly suggest that 11–100 results may cost 2 credits, but this must be checked against your own dashboard invoice/usage. To err on the side of safety, `estimated_serper_credits(num)` charges an internal budget of 1 for 1–10 requested results or 2 for 11–100.

The read-only `scripts/probe_serper_live.py` performs **three search requests** (one `num=20` broad query and two `num=10` targeted queries), conservatively reserving **four estimated credits**; it refuses a larger request set. The production daily configuration is an **estimated credit ceiling**, not a way to force a provider's actual billing rules. Verify real cost and credits spent in the Serper dashboard before purchasing anything. The probe has no write permissions and requires an explicit Actions secret and `RUN_SERPER_PROBE=true` repository variable.

Serper's `qdr:m` broad query may return posts without a `dayN` in their URL slug. The Python importer now fetches metadata only for those otherwise author-validated candidates, extracts one unambiguous `#dayN` from the real content, and routes the link to that day without trusting the search query. Multiple day tags or invalid content leave the candidate unarchived. The fetched text is cached so the main importer does not refetch it. Real provider behavior remains unverified until credentials are configured.

**Conservative publication controls:** a day already represented in the archive is not automatically inserted again by search; a second distinct post requires manual review. Equivalent activity/share/ugcPost identifiers are deduplicated only when the type and number match. No unsafe approximate-text algorithm is allowed to silently collapse different posts. Existing `public_excerpt_unverified` entries can be upgraded using `MANUAL:` in a daily issue; new unverified excerpts remain visibly labeled on blog pages, *not* hidden or treated as full text. Changing this to a review-only editorial gate would be a separate policy decision.

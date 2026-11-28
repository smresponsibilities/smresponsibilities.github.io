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

## 7. $0/month search options (Serper removed)

**No expiring-credit search service, paid plan, API purchase, payment card, proxy or CAPTCHA solver is required.** Discovery sources are optional.

### Recurring-free SerpApi (not Serper.dev)

- Official pricing: https://serpapi.com/pricing lists 250 searches per month on the Free plan and no mandatory credit card. It is a different provider from Serper.
- The repository secret SERPAPI_API_KEY opt-in enables search. Without it, no SerpApi request is made.
- FREE_SEARCH_DAILY_LIMIT defaults to 3 requests per run and is capped in code at 5, including one broad recent mobile Google query with up to 20 results and two targeted day queries.
- Nominal ceiling at 3/day is 93 searches in a 31-day month. Manual reruns also consume quota; inspect your provider dashboard and keep automatic early renewal and upgrades disabled.
- Broad query: site:linkedin.com/posts/mahajanshivam_ "2002daysofcode" with gl=in, device=mobile, tbs=qdr:m. Search result snippets are never accepted as original post text.
- A read-only Stage 1 + Stage 2 test script, scripts/probe_free_search.py, makes up to three searches only when RUN_FREE_SEARCH_PROBE=true and SERPAPI_API_KEY is configured. It tests Days 1291 and 1293 and does not write archive data.
- No live SerpApi result has been verified from GitHub Actions as of this revision.

### Google Alerts RSS

- Create a Google Alert at https://www.google.com/alerts for site:linkedin.com/posts/mahajanshivam_ "2002daysofcode".
- If available, select Deliver to RSS and store its URL under repository secret GOOGLE_ALERT_RSS_URL.
- The feed reader allows only Google Alerts HTTPS URLs and refuses off-host redirects before following them. Feed completeness is not guaranteed.

### Existing fallback

- The bounded Bing importer remains but has returned irrelevant results from GitHub Actions. The manual daily issue workflow remains the dependable user-controlled fallback.
- The JavaScript scheduled discovery was changed to refresh DSA metrics only. The Python script is the sole scheduled LinkedIn archive importer.
- All archive writers share the existing posts-json concurrency group with queue=max.

## 8. Protecting the public archive

Live GitHub Actions probes successfully fetched public LinkedIn SocialMediaPosting.articleBody JSON-LD for Days 1081, 1152 and 1255. The two earlier archive differences were CSV quotation marks replacing newlines; after cleanup their normalized text matches. Day 1255 matches exactly.

**Publication gate:** Only an author-validated, day-matched, non-ellipsis JSON-LD articleBody is eligible for automatic publication. OpenGraph-only descriptions, missing or truncated structured text, login pages, or mismatched days cannot enter the canonical JSON through automatic discovery. A rejected author-validated URL is routed to the matching daily GitHub issue (or a needs-manual daily issue), when issue permissions are available.

New structured-source posts are labeled contentStatus=public_json_ld, reflecting the source and NOT an independently guaranteed full transcription. Complete MANUAL: issue submissions are labeled manual; previous public_excerpt_unverified content can be upgraded. Historical source JSON remains unmodified by this PR. The importer never adds a second automatic post when a day already exists; uncertain cross-type LinkedIn share/activity aliases are not fuzzy merged.

## 9. Evidence and unresolved proof

- Search diagnostic run: https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/46156854903
- Actual source-content comparison: https://github.com/smresponsibilities/smresponsibilities.github.io/actions/runs/46162160334
- Browser searches on the user's phone found Day 1291 (LeetCode 4117) and Day 1293 (LeetCode 3934). No equivalent recent URL has yet been retrieved using an enabled recurring-free structured search provider.
- A user-owned LinkedIn export remains the recommended authoritative input for historical recovery of Days 1256–1296 and older numbering gaps. Run its reconciliation in a separate reviewed PR.
- A future iOS Share Sheet Shortcut can send a manually selected URL to GitHub. That cannot guarantee every post exposes a complete JSON-LD body; a manual original-text fallback is still required.

PR review passing does not prove live search recall. Keep zero-payment configuration and verify the read-only free-provider probe before relying on unattended post discovery.

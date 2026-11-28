import os
import re
import json
import base64
import urllib.parse
import urllib.request
import subprocess
from bs4 import BeautifulSoup
from datetime import date, timedelta, datetime, timezone
from google_discovery import (fetch_alert_feed, google_days_to_check, search_free_day,
                              search_free_recent, day_hint_from_url, canonical_post_url)
from linkedin_identity import same_source
from linkedin_content import extract_public_text, verified_post

def fetch_html(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'})
    with urllib.request.urlopen(req, timeout=15) as res:
        return res.read().decode('utf-8', errors='replace')

def extract_linkedin_urls(html):
    urls = []
    # 1. Decode base64 Bing redirect links
    for match in re.finditer(r'\bu=a1([A-Za-z0-9_-]+)', html):
        raw_b64 = match.group(1).replace('-', '+').replace('_', '/')
        raw_b64 += '=' * (-len(raw_b64) % 4)
        try:
            target = base64.b64decode(raw_b64).decode('utf-8', errors='ignore')
            parsed = urllib.parse.urlparse(target)
            if parsed.hostname in ('linkedin.com', 'www.linkedin.com') and ('/posts/' in parsed.path or '/feed/update/' in parsed.path):
                urls.append(f"{parsed.scheme}://{parsed.netloc}{parsed.path}")
        except Exception:
            pass

    # 2. Direct href links
    for match in re.finditer(r'href="((?:https?:)?//[a-zA-Z0-9\.]*linkedin\.com/(?:posts|feed/update)[^" ]+)"', html):
        raw = match.group(1).replace('&amp;', '&').replace('&quot;', '"')
        if raw.startswith('//'):
            raw = 'https:' + raw
        parsed = urllib.parse.urlparse(raw)
        if parsed.hostname in ('linkedin.com', 'www.linkedin.com'):
            urls.append(f"{parsed.scheme}://{parsed.netloc}{parsed.path}")

    return list(dict.fromkeys(urls))

def fetch_post_content(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'})
    try:
        with urllib.request.urlopen(req, timeout=12) as res:
            # A successful HTTP status may still be a LinkedIn login redirect.
            final = urllib.parse.urlsplit(res.url)
            if final.hostname not in ('www.linkedin.com', 'linkedin.com', 'in.linkedin.com') or '/authwall' in final.path:
                print(f'LinkedIn source unavailable (login or off-site redirect): {url}')
                return None
            html = res.read(2_000_001).decode('utf-8', errors='replace')
        if len(html) > 2_000_000:
            print(f'LinkedIn source exceeded safety limit: {url}')
            return None
        record = verified_post(html, url)
        text, source = record['content'], 'json_ld_articleBody'
        if not text or source != 'json_ld_articleBody':
            # OpenGraph is a preview, even without an obvious ellipsis. Do not
            # publish it as a complete post; route its URL for manual review.
            print(f'LinkedIn public content requires manual review ({source}): {url}')
            return None
        print(f'LinkedIn structured source: {source}, {len(text)} characters')
        return record
    except Exception as e:
        print(f'Failed to fetch LinkedIn source from {url}: {type(e).__name__}: {e}')
    return None

def queue_review(day, candidate, reason):
    """Idempotently surface an author-validated URL for human review.

    A daily issue remains open; the importer never writes incomplete excerpts
    into the canonical archive or silently closes a review issue.
    """
    if canonical_post_url(candidate) != candidate:
        return False
    try:
        listing = subprocess.run(
            ['gh', 'issue', 'list', '--state', 'open', '--label', 'daily-post',
             '--search', f'"Day {day}" in:title', '--json', 'number,title'],
            check=True, capture_output=True, text=True, timeout=12,
        )
        issues = json.loads(listing.stdout or '[]')
        exact = next((issue for issue in issues if issue.get('title') == f'Day {day}'), None)
        if exact:
            number = str(exact['number'])
            viewed = subprocess.run(
                ['gh', 'issue', 'view', number, '--json', 'body,comments'],
                check=True, capture_output=True, text=True, timeout=12,
            )
            details = json.loads(viewed.stdout or '{}')
            existing = (details.get('body') or '') + '\n' + '\n'.join(
                comment.get('body') or '' for comment in details.get('comments', []))
            if candidate in existing:
                return True
            subprocess.run(
                ['gh', 'issue', 'comment', number, '--body',
                 f'LinkedIn candidate requires manual verification ({reason}).\n'
                 f'URL: {candidate}\n'
                 'Public text could not be verified as a complete structured body. '
                 'Provide a complete MANUAL: block before closing this issue.'],
                check=True, capture_output=True, text=True, timeout=12,
            )
        else:
            subprocess.run(['gh', 'label', 'create', 'needs-manual', '--color', 'd93f0b', '--force'],
                           check=True, capture_output=True, text=True, timeout=12)
            subprocess.run(
                ['gh', 'issue', 'create', '--title', f'Day {day}',
                 '--label', 'daily-post', '--label', 'needs-manual',
                 '--body', f'Unverified LinkedIn candidate ({reason})\n'
                           f'URL: {candidate}\n\n'
                           'Paste complete original text after MANUAL: and close the issue. '
                           'Until reviewed, this candidate is NOT in the public archive.'],
                check=True, capture_output=True, text=True, timeout=12,
            )
        print(f'Queued review for Day {day}; not published: {reason}')
        return True
    except (OSError, ValueError, TypeError, subprocess.SubprocessError) as exc:
        print(f'::warning::Could not queue Day {day} review ({type(exc).__name__})')
        return False


def main():
    json_path = 'src/data/linkedin-posts.json'
    with open(json_path, 'r', encoding='utf-8') as f:
        posts = json.load(f)

    existing_days = {p['day'] for p in posts}

    anchor_day = 1238
    anchor_date = date(2026, 10, 1)
    current_day = anchor_day + (date.today() - anchor_date).days

    target_days = [d for d in range(max(1, current_day - 60), current_day + 1) if d not in existing_days]

    added = 0
    failed_searches = 0
    candidate_links = 0
    rejected_links = 0
    google_link_count = 0
    alert_link_count = 0

    # SerpApi free tier is optional: 250 searches/month with no credit card.
    # One broad + two targeted calls per daily scheduled run by default.
    api_key = os.environ.get('SERPAPI_API_KEY', '').strip()
    budget = min(5, max(0, int(os.environ.get('FREE_SEARCH_DAILY_LIMIT', '3'))))
    broad_days = {}
    broad_content_cache = {}
    broad_queries = 1 if api_key and target_days and budget > 0 else 0
    google_days = google_days_to_check(target_days, budget - broad_queries, date.today()) if api_key else set()
    if broad_queries:
        try:
            broad_urls = search_free_recent(api_key)
            unresolved = 0
            for candidate in broad_urls:
                hinted_day = day_hint_from_url(candidate)
                if hinted_day is None:
                    # Some real post slugs omit #dayN. Fetch the verified author's
                    # public metadata once, and use the actual content as authority.
                    content = fetch_post_content(candidate)
                    if content:
                        matched_days = {int(d) for d in re.findall(r'(?i)(?:^|\s)#day(\d{1,4})\b', content['content'])}
                        if len(matched_days) == 1:
                            hinted_day = matched_days.pop()
                            broad_content_cache[candidate] = content
                    unresolved += 1
                if hinted_day in target_days:
                    broad_days.setdefault(hinted_day, []).append(candidate)
            print(f'Google broad recent search: {len(broad_urls)} author-specific candidates; {sum(map(len, broad_days.values()))} eligible missing-day candidates; {unresolved} missing slug hints checked via public content')
        except Exception as e:
            print(f'::warning::Free search broad query unavailable ({type(e).__name__}); continuing')
    bing_budget = 0
    bing_days = google_days_to_check(target_days, bing_budget, date.today())
    alert_links = {}
    alert_url = os.environ.get('GOOGLE_ALERT_RSS_URL', '').strip()
    if alert_url:
        try:
            alert_links = fetch_alert_feed(alert_url)
            print(f'Google Alerts feed: {sum(len(v) for v in alert_links.values())} candidate post URLs across {len(alert_links)} days')
        except Exception as e:
            print(f'::warning::Google Alerts feed unavailable ({type(e).__name__}); continuing with other sources')
    print(f'Free SerpApi configured: {bool(api_key)}; maximum queries this run: {len(google_days) + broad_queries} (broad {broad_queries}, targeted {len(google_days)}); no purchases or upgrades')
    print(f'Bing searches this run: {len(bing_days)} of {len(target_days)} missing days')
    for day in target_days:
        if day in existing_days:
            continue
        hashtag = "2002 days of code" if day > 1001 else "1001 days of code"
        query = f"+#day{day} {hashtag} site:linkedin.com/posts/"
        search_url = "https://www.bing.com/search?q=" + urllib.parse.quote_plus(query)

        html = ''
        if day in bing_days:
            print(f"Searching Bing for Day {day}...")
            try:
                html = fetch_html(search_url)
            except Exception as e:
                print(f"Bing search request failed for Day {day}: {type(e).__name__}: {e}")
                failed_searches += 1

        bing_links = extract_linkedin_urls(html) if html else []
        page_title = BeautifulSoup(html, 'html.parser').title if html else None
        title_text = page_title.get_text(' ', strip=True)[:100] if page_title else '(no title)'
        print(f"Bing Day {day}: {len(bing_links)} LinkedIn candidates; HTML title: {title_text}")

        feed_links = alert_links.get(day, [])
        google_links = list(broad_days.get(day, []))
        if day in google_days:
            try:
                targeted_links = search_free_day(day, api_key)
                google_links = list(dict.fromkeys(google_links + targeted_links))
                print(f'Free search Day {day}: {len(google_links)} verified-profile candidate URLs')
            except Exception as e:
                print(f'::warning::Free search Day {day} unavailable ({type(e).__name__}); continuing')
        alert_link_count += len(feed_links)
        google_link_count += len(google_links)
        links = list(dict.fromkeys(feed_links + google_links + bing_links))
        candidate_links += len(links)
        if not links:
            print(f"No usable LinkedIn result URLs found by any configured source for Day {day}.")
            continue

        rejects = {"wrong_profile": 0, "no_description": 0, "wrong_author": 0, "missing_day": 0, "duplicate_source": 0}
        for post_url in links:
            post_path = urllib.parse.urlparse(post_url).path
            if post_path.startswith('/posts/') and not post_path.startswith('/posts/mahajanshivam_'):
                rejects["wrong_profile"] += 1
                continue
            if any(same_source(post_url, old.get('url')) for old in posts):
                rejects["duplicate_source"] += 1
                continue
            record = broad_content_cache.get(post_url) or fetch_post_content(post_url)
            content = record['content'] if record else None
            if not content:
                rejects["no_description"] += 1
                queue_review(day, post_url, 'no_verified_jsonld')
                continue
            if post_path.startswith('/feed/update/') and not re.search(r'\bShivam Mahajan\b', content, re.IGNORECASE):
                rejects["wrong_author"] += 1
                continue

            day_tag = f"#day{day}"
            if not re.search(rf'(?:^|\s){day_tag}\b', content, re.IGNORECASE):
                rejects["missing_day"] += 1
                continue

            post_date = datetime.fromisoformat(record['publishedAt'].replace('Z', '+00:00')).astimezone(timezone.utc).date().isoformat()
            new_post = {
                "day": day,
                "date": post_date,
                "publishedAt": record["publishedAt"],
                "content": content,
                "contentStatus": "public_json_ld",
                "discoverySource": "google_alerts" if post_url in feed_links else ("serpapi" if post_url in google_links else "bing"),
                "url": post_url
            }
            posts.append(new_post)
            existing_days.add(day)
            added += 1
            print(f"Successfully scraped Day {day}: {post_url}")
            try:
                res = subprocess.run(['gh', 'issue', 'list', '--state', 'open', '--label', 'daily-post', '--search', f'"Day {day}" in:title', '--json', 'number,title', '-q', f'.[] | select(.title == "Day {day}") | .number'], capture_output=True, text=True, check=True)
                num = res.stdout.strip()
                if num:
                    subprocess.run(['gh', 'issue', 'close', num, '--comment', f'Auto-closed: Day {day} discovered on LinkedIn and ingested.'], check=True)
                    print(f"Auto-closed issue #{num} for Day {day}")
            except Exception as e:
                print(f"Could not auto-close issue for Day {day}: {e}")
            break
        if day not in existing_days:
            rejected_links += sum(rejects.values())
            print(f"Unverified Day {day}; candidate rejection reasons: {rejects}")

    if bing_days and failed_searches == len(bing_days) and added == 0 and not api_key and not alert_url:
        raise RuntimeError('All Bing requests failed and no Google source is configured; post data unchanged.')

    if added > 0:
        posts.sort(key=lambda x: x['day'])
        temp_path = json_path + '.tmp'
        with open(temp_path, 'w', encoding='utf-8') as f:
            json.dump(posts, f, indent=2, ensure_ascii=False)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temp_path, json_path)
        print(f"Added {added} new posts to {json_path}")
    else:
        print("No new posts discovered.")
        if target_days:
            print("::warning::No posts imported. Bing may not have indexed the posts; add a LinkedIn URL or MANUAL: block to the daily issue and close it.")
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as summary:
            summary.write(f'LinkedIn import: {len(target_days)} missing days checked, {added} posts added; Bing queries {len(bing_days)} (request failures {failed_searches}); Google candidates {google_link_count}; Alerts candidates {alert_link_count}; unique candidates {candidate_links}; rejected {rejected_links}.\n')

if __name__ == '__main__':
    main()

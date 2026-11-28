"""One-time Serper Stage 1 + public LinkedIn Stage 2 proof from GitHub Actions.

Requires SERPER_API_KEY in Actions secrets. At most three Serper API calls:
one broad recent query and two day-targeted queries. No archive writes, login,
cookies, CAPTCHA solvers, issue edits or data-changing GitHub API requests.
"""
import json
import os
import re
import urllib.error
import urllib.request
from urllib.parse import urlsplit

from google_discovery import canonical_post_url, serper_urls, day_hint_from_url, estimated_serper_credits
from linkedin_content import extract_public_text

KEY = os.environ.get('SERPER_API_KEY', '').strip()
ENDPOINT = 'https://google.serper.dev/search'
QUERIES = [
    ('broad-recent', {'q': 'site:linkedin.com/posts/mahajanshivam_ "2002daysofcode"', 'gl': 'in', 'hl': 'en', 'num': 20, 'tbs': 'qdr:m'}),
    ('target-1291', {'q': 'site:linkedin.com/posts/mahajanshivam_ "day1291"', 'gl': 'in', 'hl': 'en', 'num': 10}),
    ('target-1293', {'q': 'site:linkedin.com/posts/mahajanshivam_ "day1293"', 'gl': 'in', 'hl': 'en', 'num': 10}),
]
TARGETS = {1291: '4117', 1293: '3934'}


def run_search(label, payload):
    req = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(payload).encode('utf-8'),
        headers={'X-API-KEY': KEY, 'Content-Type': 'application/json',
                 'User-Agent': 'SM-DEX-read-only-probe/1.0'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            result = json.loads(response.read(500000))
            results = serper_urls(result)
            print(f'query={label} status={response.status} raw_organic={len(result.get("organic", []))} author_links={len(results)}', flush=True)
            for link in results[:6]:
                print(f'  found_day_hint={day_hint_from_url(link)} path={urlsplit(link).path[:165]}', flush=True)
            return results
    except urllib.error.HTTPError as error:
        print(f'query={label} http_error={error.code} (response body omitted)', flush=True)
    except Exception as error:
        print(f'query={label} request_error={type(error).__name__}', flush=True)
    return []


def probe_linkedin(url, day):
    if canonical_post_url(url) is None:
        print(f'  stage2=INVALID_LINK', flush=True)
        return
    req = urllib.request.Request(
        url, headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
                                   '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'})
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            final = urlsplit(response.url)
            if response.status != 200 or final.hostname not in ('linkedin.com', 'www.linkedin.com', 'in.linkedin.com') or '/authwall' in final.path:
                print(f'  stage2=SOURCE_UNAVAILABLE http={response.status}', flush=True)
                return
            source, provenance = extract_public_text(response.read(1_000_000).decode('utf-8', 'replace'))
            tag = bool(re.search(rf'(?i)(?:^|\s)#day{day}\b', source or ''))
            problem = TARGETS[day] in (source or '')
            print(f'  stage2=EXTRACTED http={response.status} source={provenance} '
                  f'characters={len(source or "")} day_match={tag} problem_number_match={problem} '
                  f'full_text_verified=False', flush=True)
    except urllib.error.HTTPError as error:
        print(f'  stage2=SOURCE_UNAVAILABLE http={error.code}', flush=True)
    except Exception as error:
        print(f'  stage2=REQUEST_ERROR type={type(error).__name__}', flush=True)


if __name__ == '__main__':
    if not KEY:
        print('SERPER_LIVE_PROBE_SKIPPED: SERPER_API_KEY not configured; 0 API calls.', flush=True)
    else:
        # Conservative ceiling: 20 results may cost two credits even though
        # Serper's public pricing page does not document a confirmed threshold.
        estimate = sum(estimated_serper_credits(payload['num']) for _, payload in QUERIES)
        if estimate > 4:
            raise RuntimeError('Refusing to run a probe above its four-credit allowance')
        print(f'SERPER_PROBE_ESTIMATED_MAX_CREDITS={estimate}; REQUESTS={len(QUERIES)}', flush=True)
        candidates = []
        for label, payload in QUERIES:
            candidates.extend(run_search(label, payload))
        candidates = list(dict.fromkeys(candidates))
        for day in TARGETS:
            matched = [url for url in candidates if day_hint_from_url(url) == day]
            print(f'day={day} stage1_candidates={len(matched)}', flush=True)
            for url in matched[:2]:
                probe_linkedin(url, day)
        print('SERPER_LIVE_PROBE_DONE: no data files or issues changed.', flush=True)

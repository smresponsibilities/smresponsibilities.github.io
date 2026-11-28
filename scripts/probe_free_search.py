"""Read-only proof for recurring-free SerpApi Google Search + LinkedIn JSON-LD.

Opt-in workflow only; max 3 free searches, no login, no cookies, no archive
writes and no search/snippet content treated as original post text.
"""
import os
import re
import urllib.error
import urllib.request

from google_discovery import search_free_recent, search_free_day, day_hint_from_url, canonical_post_url
from linkedin_content import extract_public_text

KEY = os.environ.get('SERPAPI_API_KEY', '').strip()
TARGETS = {1291: '4117', 1293: '3934'}


def public_source(url, day):
    if canonical_post_url(url) != url:
        print(f'  stage2=INVALID_AUTHOR_URL day={day}', flush=True)
        return
    request = urllib.request.Request(url, headers={
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
                      '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'})
    try:
        with urllib.request.urlopen(request, timeout=12) as response:
            if response.status != 200 or '/authwall' in response.url:
                print(f'  stage2=SOURCE_UNAVAILABLE status={response.status}', flush=True)
                return
            text, source = extract_public_text(response.read(1_000_000).decode('utf-8', 'replace'))
        day_match = bool(re.search(rf'(?i)(?:^|\s)#day{day}\b', text or ''))
        problem_match = TARGETS[day] in (text or '')
        print(f'  stage2_source={source} content_length={len(text or "")} '
              f'day_match={day_match} problem_match={problem_match} '
              'full_text_verified_against_export=False', flush=True)
    except urllib.error.HTTPError as error:
        print(f'  stage2_http={error.code}', flush=True)
    except Exception as error:
        print(f'  stage2_error_type={type(error).__name__}', flush=True)


if __name__ == '__main__':
    if not KEY:
        print('FREE_SEARCH_PROBE_SKIPPED: SERPAPI_API_KEY not provided; 0 requests.', flush=True)
    else:
        candidates = []
        # Fixed upper limit of three API requests; free account only.
        checks = [('broad', lambda: search_free_recent(KEY))]
        checks += [(f'day{day}', lambda n=day: search_free_day(n, KEY)) for day in TARGETS]
        for label, fetch in checks:
            try:
                links = fetch()
                candidates.extend(links)
                print(f'search={label} profile_results={len(links)}', flush=True)
            except Exception as error:
                print(f'search={label} failed={type(error).__name__}', flush=True)
        candidates = list(dict.fromkeys(candidates))
        for day in TARGETS:
            matching = [url for url in candidates if day_hint_from_url(url) == day]
            print(f'day={day} candidate_links={len(matching)}', flush=True)
            for url in matching[:2]:
                public_source(url, day)
        print('FREE_SEARCH_PROBE_COMPLETE: no repository data changed.', flush=True)

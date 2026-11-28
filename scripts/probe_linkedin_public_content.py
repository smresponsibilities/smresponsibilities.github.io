"""Read-only GitHub-runner comparison of original archived LinkedIn text and live JSON-LD.

Uses only known public post URLs, prints bounded per-change diagnostics, and
does not write source data, follow arbitrary redirects, log credentials, or
perform any authentication. Remove its invocation from PR CI after inspection.
"""
import difflib
import json
import re
import unicodedata
from pathlib import Path
from urllib.parse import urlsplit
import requests
from linkedin_content import extract_public_text

POST1081 = 'https://www.linkedin.com/posts/mahajanshivam_day1081-2002daysofcode-2002daysofcode-activity-7454555093242232832-a9kk'
CONTROLS = (
    ('day1081-archived-feed', 1081, None),
    ('day1081-archived-post', 1081, POST1081),
    ('day1152-archived-feed', 1152, None),
    ('day1255-archived-short', 1255, None),
)

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
                  '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
}

archive = json.loads(Path('src/data/linkedin-posts.json').read_text(encoding='utf8'))
by_day = {p['day']: p for p in archive if p['day'] in (1081, 1152, 1255)}


def safe_url(url):
    try:
        parsed = urlsplit(url)
    except ValueError:
        return False
    return (parsed.scheme == 'https'
            and parsed.hostname in {'www.linkedin.com', 'linkedin.com', 'in.linkedin.com', 'lnkd.in'}
            and parsed.port in (None, 443)
            and not parsed.username and not parsed.password)


def fetch_two_hops(start):
    if not safe_url(start):
        return None, 'invalid_url'
    url = start
    for hop in range(3):
        response = requests.get(url, headers=HEADERS, timeout=12, allow_redirects=False)
        if response.status_code in (301, 302, 303, 307, 308):
            from urllib.parse import urljoin
            target = urljoin(url, response.headers.get('Location', ''))
            if not safe_url(target):
                return None, f'unsafe_redirect_{hop}'
            print(f'  redirect_hop{hop}: {urlsplit(target).hostname} {urlsplit(target).path[:140]}', flush=True)
            url = target
            continue
        return response, f'http_{response.status_code}'
    return None, 'too_many_redirects'


def normalized(value):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', value or '')).strip()


def diff_text(original, live):
    print(f'  compare: archived={len(original)} live={len(live)} normalized_archived={len(normalized(original))} normalized_live={len(normalized(live))}', flush=True)
    # The historical LinkedIn CSV was imported with literal quotation
    # marks around line breaks; check that removing only those markers
    # restores the full visible post, not merely a high similarity score.
    csv_cleaned = original.replace('" "" "', '\\n\\n').replace('" "', '\\n').strip(' "')
    print(f'  csv-cleaned: exact={csv_cleaned == live} normalized_exact={normalized(csv_cleaned) == normalized(live)} cleaned_len={len(csv_cleaned)}', flush=True)
    for title, a, b in [('raw', original, live), ('whitespace-normalized', normalized(original), normalized(live))]:
        matcher = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
        edits = [(kind, a1, a2, b1, b2) for kind, a1, a2, b1, b2 in matcher.get_opcodes() if kind != 'equal']
        print(f'  {title}: exact={a == b} similarity={matcher.ratio():.4f} changes={len(edits)}', flush=True)
        for kind, a1, a2, b1, b2 in edits[:8]:
            orig = repr(a[a1:a2][:90])
            new = repr(b[b1:b2][:90])
            print(f'    {kind} archive[{a1}:{a2}]={orig} -> live[{b1}:{b2}]={new}', flush=True)


for label, day, permalink in CONTROLS:
    original = by_day[day]['content']
    url = permalink or by_day[day]['url']
    try:
        response, status = fetch_two_hops(url)
        if response is None:
            print(f'{label}: {status} source not available', flush=True)
            continue
        text, source = extract_public_text(response.text) if response.status_code == 200 else (None, 'http_unavailable')
        matched = bool(re.search(rf'(?i)(?:^|\s)#day{day}\b', text or ''))
        print(f'{label}: {status} host={urlsplit(response.url).hostname} source={source} length={len(text or "")} day_match={matched}', flush=True)
        if text:
            diff_text(original, text)
    except requests.RequestException as exc:
        print(f'{label}: request_error={type(exc).__name__}', flush=True)

print('Public LinkedIn comparison finished without modifying the archive.', flush=True)

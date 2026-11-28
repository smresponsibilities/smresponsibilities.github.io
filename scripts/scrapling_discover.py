"""Read-only SERP discovery; pip install "scrapling[fetchers]==0.5.*".

Use --real-chrome locally. Challenge pages are recorded, not solved.
"""
import argparse
import base64
import json
import re
import subprocess
import time
from pathlib import Path
from urllib.parse import urlsplit, urljoin, parse_qs, unquote, urlencode

ROOT = Path(__file__).resolve().parents[1]
REPO = 'smresponsibilities/smresponsibilities.github.io'
# Public post identities from Shares.csv; scoring only, never search inputs.
EXPECTED = {1152: 'share:7480655586670415873', 841: 'share:7367595153366138881',
            1250: 'share:7515768216137207809', 527: 'ugcPost:7253778144543821824',
            666: 'share:7304351541350604802', 1081: 'share:7454555091623129089', 1255: 'share:7517608788263124993',
            1291: 'share:7530619323225100289', 1293: 'share:7531386715555545089'}
KINDS = r'(activity|share|ugcPost)'

def host_is(host, domain):
    return bool(host and (host == domain or host.endswith('.' + domain)))

def typed(kind, number):
    return ('ugcPost' if kind.lower() == 'ugcpost' else kind.lower()) + ':' + number

def identity(url):
    if not isinstance(url, str):
        return None
    try:
        p = urlsplit(url)
        if p.scheme != 'https' or not host_is(p.hostname, 'linkedin.com') or p.username or p.password or p.port not in (None, 443):
            return None
        path = unquote(p.path).rstrip('/')
        m = re.fullmatch(r'/feed/update/urn:li:' + KINDS + r':(\d+)', path, re.I)
        if not m:
            m = re.fullmatch(r'/posts/mahajanshivam_[^/]*-' + KINDS + r'-(\d+)-[^/]+', path, re.I)
        return typed(*m.groups()) if m else None
    except ValueError:
        return None

def archive_ids(records):
    result = set()
    for record in records:
        for field in ('url', 'canonicalUrl', 'urn', 'activityId'):
            value = record.get(field)
            key = identity(value)
            if key:
                result.add(key)
            elif isinstance(value, str):
                m = re.fullmatch(r'(?:urn:li:)?' + KINDS + r':(\d+)', unquote(value), re.I)
                if m:
                    result.add(typed(*m.groups()))
                elif field == 'activityId' and value.isdecimal():
                    result.add('activity:' + value)
            elif field == 'activityId' and type(value) is int and value > 0:
                result.add('activity:' + str(value))
    return result

def unwrap(href, engine):
    try:
        p = urlsplit(urljoin('https://www.' + engine + '.com/', href))
        if p.username or p.password:
            return None
        q = parse_qs(p.query)
        if engine == 'google' and host_is(p.hostname, 'google.com') and p.path == '/url':
            return (q.get('q') or q.get('url') or [None])[0]
        if engine == 'bing' and host_is(p.hostname, 'bing.com') and p.path == '/ck/a':
            token = q.get('u', [''])[0]
            if token.startswith('a1'):
                data = token[2:]
                return base64.b64decode(data + '=' * (-len(data) % 4), altchars=b'-_', validate=True).decode()
        return href
    except (ValueError, UnicodeError):
        return None

def extract(page, engine):
    selector = '#search a[href], #rso a[href]' if engine == 'google' else '#b_results li.b_algo a[href]'
    cards = '#rso h3, #search h3' if engine == 'google' else '#b_results li.b_algo'
    hits = {}
    for href in page.css(selector + '::attr(href)').getall() if engine == 'bing' else page.css('#search a::attr(href), #rso a::attr(href)').getall():
        url = unwrap(href, engine)
        key = identity(url)
        if key:
            hits[key] = url.split('?')[0].split('#')[0]
    return hits, len(page.css(cards))

def classify(status, final, title, body, cards, hits, engine):
    signal = (title + ' ' + body).lower()
    challenge_text = any(s in signal for s in ('unusual traffic', 'verify you are human', 'complete the captcha'))
    if status in (403, 429) or '/sorry/' in final or 'consent.google' in final or (not cards and challenge_text):
        return 'CHALLENGED_CAPTCHA'
    if status != 200:
        return 'ERROR'
    if engine == 'google' and not cards and ('enablejs' in signal or 'noscript' in signal or title.strip() == 'Google Search'):
        return 'CHALLENGED_JS_SHELL'
    if not cards:
        return 'ERROR'
    return 'OK_WITH_HITS' if hits else 'OK_ZERO_HITS'

def queries(days):
    for engine in ('google', 'bing'):
        for day in [*days, None]:
            term = '2002daysofcode' if day is None else 'day' + str(day)
            variants = [('site', 'site:linkedin.com/posts/mahajanshivam_ "' + term + '"'),
                        ('non-site', '"mahajanshivam" "' + term + '" linkedin')]
            if day is None and engine == 'bing':
                variants.append(('site-prefix', 'site:linkedin.com/posts/ "mahajanshivam" "' + term + '"'))
            for kind, query in variants:
                modes = ['http', 'browser'] if engine == 'bing' or (day is None and kind == 'site') else ['browser']
                for mode in modes:
                    params = {'hl':'en','gl':'in'} if engine == 'google' else {'cc':'IN','setlang':'en'}
                    params['q'] = query
                    yield engine, mode, kind, day, 'https://www.' + engine + '.com/search?' + urlencode(params)

def run_query(spec, fetch):
    engine, mode, kind, day, url = spec
    start = time.monotonic()
    row = dict(engine=engine, mode=mode, query_type=kind, day=day, matched_urls={}, organic_cards=0)
    try:
        page = fetch(url)
        hits, cards = extract(page, engine)
        title = page.css('title::text').get('') or ''
        body = ' '.join(page.css('body ::text').getall())
        if isinstance(body, bytes):
            body = body.decode('utf-8', errors='replace')
        state = classify(page.status, str(page.url), title, body, cards, hits, engine)
        row.update(http_status=page.status, page_title=title, status_class=state, organic_cards=cards,
                   matched_urls=hits, final_url=str(page.url))
    except Exception as exc:
        row.update(status_class='ERROR', error=str(exc))
    row['elapsed_ms'] = round((time.monotonic() - start)*1000)
    return row

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--days', default='1152,1081,841,1250,1255,1291,1293')
    p.add_argument('--real-chrome', action='store_true')
    p.add_argument('--headed', action='store_true')
    p.add_argument('--dispatch', action='store_true')
    args = p.parse_args()
    from scrapling.fetchers import Fetcher, StealthySession
    specs = list(queries([int(x) for x in args.days.split(',')]))
    rows = []
    for spec in specs:
        if spec[1] == 'http':
            rows.append(run_query(spec, lambda url: Fetcher.get(url, impersonate='chrome', stealthy_headers=True, timeout=20)))
    browser = [s for s in specs if s[1] == 'browser']
    try:
        with StealthySession(headless=not args.headed, real_chrome=args.real_chrome,
                             google_search=False, disable_resources=False, locale='en-IN',
                             timezone_id='Asia/Kolkata') as session:
            for spec in browser:
                if spec[0] == 'google':
                    time.sleep(3.5)
                rows.append(run_query(spec, lambda url: session.fetch(url, wait=1500, timeout=20000)))
    except Exception as exc:
        done = {(r['engine'],r['mode'],r['query_type'],r['day']) for r in rows}
        for engine, mode, kind, day, _ in browser:
            if (engine,mode,kind,day) not in done:
                rows.append(dict(engine=engine, mode=mode, query_type=kind, day=day, status_class='ERROR',
                                 error=str(exc), matched_urls={}, organic_cards=0, elapsed_ms=0))
    archived = archive_ids(json.loads((ROOT/'src/data/linkedin-posts.json').read_text(encoding='utf-8')))
    new = {}
    for index, row in enumerate(rows, 1):
        row['query_index'] = index
        hits = row['matched_urls']
        missing = {k:v for k,v in hits.items() if k not in archived}
        new.update(missing)
        row.update(valid_author_urls=sum('/posts/mahajanshivam_' in v.lower() for v in hits.values()), candidate_count=len(hits), already_archived_count=len(hits)-len(missing),
                   new_missing_count=len(missing), new_unarchived_urls=list(missing.values()),
                   expected_target_matched=EXPECTED.get(row['day']) in hits if row['day'] in EXPECTED else None)
        print('PROBE ' + json.dumps(row, ensure_ascii=True), flush=True)
    print('TOTAL ' + json.dumps({'queries':len(rows),'new_urls':list(new.values())}), flush=True)
    if args.dispatch and new:
        if len(new)>100:
            raise SystemExit('Review candidates; max 100 per dispatch')
        subprocess.run(['gh','workflow','run','ingest-linkedin.yml','--repo',REPO,'--ref','main',
                        '-f','post_urls='+'\n'.join(new.values())], check=True)

if __name__ == '__main__':
    main()

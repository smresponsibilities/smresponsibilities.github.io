"""Optional, bounded Google discovery sources for the daily LinkedIn archive.

Google HTML pages are deliberately NOT scraped. Structured Google Search
results via the recurring-free SerpApi tier and user-owned Google Alerts RSS
entries supply candidate URLs only;
the main importer must separately verify the author's LinkedIn post and day.
"""
import html
import json
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date

ALERT_HOSTS = {'www.google.com', 'www.google.co.in'}
GOOGLE_REDIRECT_HOSTS = {'www.google.com', 'google.com', 'www.google.co.in'}


def canonical_post_url(value):
    """Accept only an author-specific LinkedIn permalink (never search URLs)."""
    if not isinstance(value, str):
        return None
    value = html.unescape(value).strip()
    for _ in range(2):
        try:
            parsed = urllib.parse.urlsplit(value)
        except ValueError:
            return None
        if parsed.scheme == 'https' and parsed.hostname in GOOGLE_REDIRECT_HOSTS:
            if parsed.path == '/url':
                query = urllib.parse.parse_qs(parsed.query)
                value = next(iter(query.get('url', []) or query.get('q', [])), '')
                continue
        break
    try:
        parsed = urllib.parse.urlsplit(value)
    except ValueError:
        return None
    if parsed.scheme != 'https' or parsed.username or parsed.password:
        return None
    if parsed.hostname not in {'linkedin.com', 'www.linkedin.com', 'in.linkedin.com'}:
        return None
    path = parsed.path
    if not re.fullmatch(r'/posts/mahajanshivam_[^/\s]*-(?:activity|share|ugcPost)-\d+-[^/\s]+/?', path):
        return None
    return 'https://www.linkedin.com' + path.rstrip('/')


# SerpApi is a DIFFERENT provider from Serper.dev. Its documented free
# plan renews monthly and does not require a payment card. This integration
# never upgrades an account, initiates payments or requests paid capacity.
SERPAPI_ENDPOINT = 'https://serpapi.com/search.json'


def serpapi_urls(payload):
    """Accept only profile-authored organic result links, never Google snippets."""
    if not isinstance(payload, dict):
        return []
    links = [
        canonical_post_url(item.get('link'))
        for item in payload.get('organic_results', [])
        if isinstance(item, dict)
    ]
    return list(dict.fromkeys(url for url in links if url))


def _serpapi_search(query, api_key, *, num=20, tbs=None):
    if not api_key:
        return []
    query_args = {'engine': 'google', 'q': query, 'gl': 'in',
                  'hl': 'en', 'device': 'mobile', 'num': int(num),
                  'api_key': api_key}
    if tbs:
        query_args['tbs'] = tbs
    url = SERPAPI_ENDPOINT + '?' + urllib.parse.urlencode(query_args)
    request = urllib.request.Request(url, headers={
        'Accept': 'application/json', 'User-Agent': 'SM-DEX-Archive/1.0'})
    with urllib.request.urlopen(request, timeout=15) as response:
        data = response.read(2_000_001)
    if len(data) > 2_000_000:
        raise ValueError('Search response exceeded 2 MB')
    payload = json.loads(data)
    if not isinstance(payload, dict) or payload.get('error'):
        raise ValueError('Search provider returned an error response')
    return serpapi_urls(payload)


def search_free_day(day, api_key):
    return _serpapi_search(
        f'site:linkedin.com/posts/mahajanshivam_ "day{int(day)}"',
        api_key, num=10)


def search_free_recent(api_key):
    """One broad recent search; SerpApi counts it as one successful search."""
    return _serpapi_search(
        'site:linkedin.com/posts/mahajanshivam_ "2002daysofcode"',
        api_key, num=20, tbs='qdr:m')


def day_hint_from_url(value):
    """Use a LinkedIn slug only to ROUTE a candidate, never as verified content."""
    canonical = canonical_post_url(value)
    if not canonical:
        return None
    path = urllib.parse.urlsplit(canonical).path
    match = re.search(r'(?i)(?:^|_)day(\d{1,4})(?:-|_)', path)
    if not match:
        return None
    day = int(match.group(1))
    return day if 1 <= day <= 2002 else None


def google_days_to_check(missing, max_queries=8, today=None):
    """Prioritize recent misses while rotating through older backlog, avoiding runaway bills."""
    if max_queries <= 0 or not missing:
        return set()
    days = sorted(set(missing))
    if len(days) <= max_queries:
        return set(days)
    recent_count = max(1, max_queries // 2)
    recent = days[-recent_count:]
    older = days[:-recent_count]
    remaining = max_queries - len(recent)
    ordinal = (today or date.today()).toordinal()
    offset = (ordinal * max(1, remaining)) % len(older)
    rotated = [older[(offset + i) % len(older)] for i in range(remaining)]
    return set(recent + rotated)


def parse_alert_feed(text):
    """Extract candidate day URLs from Google Alerts Atom or RSS without fetching LinkedIn."""
    results = {}
    root = ET.fromstring(text)
    entries = [e for e in root.iter() if e.tag.rsplit('}', 1)[-1] in ('entry', 'item')]
    for entry in entries:
        values = []
        for node in entry.iter():
            tag = node.tag.rsplit('}', 1)[-1]
            if tag in {'title', 'description', 'summary', 'content'} and node.text:
                values.append(html.unescape(node.text))
            elif tag == 'link':
                href = node.attrib.get('href') or node.text
                if href:
                    values.append(href)
        candidates = []
        for value in values:
            direct = canonical_post_url(value)
            if direct:
                candidates.append(direct)
            for match in re.finditer(r'https?://[^\s<>"\x27]+', value):
                direct = canonical_post_url(match.group(0).rstrip('.,)'))
                if direct:
                    candidates.append(direct)
        if not candidates:
            continue
        joined = ' '.join(values)
        day_match = re.search(r'(?i)(?:^|[^\w])#?day\s*(\d{1,4})\b', joined)
        if not day_match:
            continue
        day = int(day_match.group(1))
        if day < 1 or day > 2002:
            continue
        results.setdefault(day, [])
        for candidate in candidates:
            if candidate not in results[day]:
                results[day].append(candidate)
    return results


def _is_google_alert_feed(url):
    try:
        parsed = urllib.parse.urlsplit(url)
        return (parsed.scheme == 'https' and parsed.hostname in ALERT_HOSTS
                and parsed.port in (None, 443)
                and parsed.path.startswith('/alerts/feeds/')
                and not parsed.username and not parsed.password)
    except ValueError:
        return False


class _AlertsRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Reject off-host redirects *before* the HTTP client follows them."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not _is_google_alert_feed(newurl):
            raise ValueError('Google Alerts feed tried an unsafe redirect')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_alert_feed(url):
    """Fetch a genuine Google Alerts feed without following arbitrary redirects."""
    if not url:
        return {}
    if not _is_google_alert_feed(url):
        raise ValueError('GOOGLE_ALERT_RSS_URL must be a Google Alerts HTTPS feed')
    request = urllib.request.Request(
        url, headers={'User-Agent': 'SM-DEX-PostArchive/1.0',
                      'Accept': 'application/atom+xml,application/rss+xml,application/xml'})
    opener = urllib.request.build_opener(_AlertsRedirectHandler())
    with opener.open(request, timeout=15) as response:
        if not _is_google_alert_feed(response.url):
            raise ValueError('Google Alerts feed returned an unexpected URL')
        content = response.read(2_000_001)
    if len(content) > 2_000_000:
        raise ValueError('Google Alerts feed exceeded 2 MB')
    return parse_alert_feed(content.decode('utf-8', 'replace'))

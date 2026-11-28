"""Read-only Google Search diagnostic on a GitHub Actions runner.

This tests whether Google actually returns usable LinkedIn URLs from CI.
No CAPTCHA handling, login, proxy, or post import is attempted.
"""
import urllib.parse
import urllib.request
import urllib.error
from bs4 import BeautifulSoup
from google_discovery import canonical_post_url

QUERIES = (
    ('historical-control', 'site:linkedin.com/posts/mahajanshivam_ "day1152"'),
    ('older-missing-day1256', 'site:linkedin.com/posts/mahajanshivam_ "day1256"'),
    ('recent-day1291', 'site:linkedin.com/posts/mahajanshivam_ "day1291"'),
    ('recent-day1293', 'site:linkedin.com/posts/mahajanshivam_ "day1293"'),
    ('historical-title', '"day1152" "Sum of Integers with Maximum Digit Range" LinkedIn'),
)

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9',
}


def inspect(url, label):
    request = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(request, timeout=12) as response:
            page = response.read(2_000_000).decode('utf-8', 'replace')
            status = response.status
            final = response.url
    except urllib.error.HTTPError as error:
        page = error.read(200_000).decode('utf-8', 'replace')
        status = error.code
        final = error.url
    except Exception as error:
        print(f'{label}: request_error={type(error).__name__} {error}', flush=True)
        return

    soup = BeautifulSoup(page, 'html.parser')
    title = soup.title.get_text(' ', strip=True)[:90] if soup.title else '(none)'
    anchors = [anchor.get('href', '') for anchor in soup.select('a[href]')]
    linked = []
    for href in anchors:
        if href.startswith('/url?'):
            href = urllib.parse.parse_qs(urllib.parse.urlparse(href).query).get('q', [''])[0]
        elif href.startswith('https://www.google.com/url?'):
            href = urllib.parse.parse_qs(urllib.parse.urlparse(href).query).get('q', [''])[0]
        canonical = canonical_post_url(href)
        if canonical:
            linked.append(canonical)
    lower = page.lower()
    challenge = next((marker for marker in
                      ('captcha', 'unusual traffic', 'sorry/index', 'recaptcha', 'enable javascript', 'consent.google')
                      if marker in lower), 'none')
    print(f'{label}: status={status} bytes={len(page)} title={title!r} '
          f'url={final[:120]!r} challenge_hint={challenge} anchors={len(anchors)} '
          f'author_results={len(set(linked))} samples={list(dict.fromkeys(linked))[:2]}', flush=True)


if __name__ == '__main__':
    for label, query in QUERIES:
        url = 'https://www.google.com/search?q=' + urllib.parse.quote_plus(query) + '&num=10&hl=en'
        inspect(url, label)
    # Check the unstructured HTML of Google's user-selected regional host.
    inspect('https://www.google.co.in/search?q=' + urllib.parse.quote_plus(QUERIES[0][1]) +
            '&num=10&hl=en', 'google-india-historical-control')

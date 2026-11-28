"""One-time read-only LinkedIn public metadata probe from a CI runner.

Never prints post text, credentials or cookies. Does not authenticate, retry
challenges, solve CAPTCHAs or mutate archive records. Existing public URLs only.
"""
import re
import requests
from linkedin_content import extract_public_text

CONTROLS = (
    ('day1081-archived', 1081, 'https://www.linkedin.com/posts/mahajanshivam_day1081-2002daysofcode-2002daysofcode-activity-7454555093242232832-a9kk'),
    ('day1152-archived-feed', 1152, 'https://www.linkedin.com/feed/update/urn%3Ali%3Ashare%3A7480655586670415873'),
    ('day1255-archived-short', 1255, 'https://lnkd.in/p/g_Ea8HXS'),
)

if __name__ == '__main__':
    for label, day, url in CONTROLS:
        try:
            response = requests.get(
                url,
                headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 '
                          '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'},
                timeout=12,
                allow_redirects=False,
            )
            redirected = response.headers.get('Location', '')
            if redirected:
                from urllib.parse import urlsplit
                location = urlsplit(redirected)
                redirect_display = f'{location.hostname}{location.path}'
            else:
                redirect_display = 'none'
            source, provenance = extract_public_text(response.text) if response.status_code == 200 else (None, 'http_unavailable')
            actual_days = re.findall(r'(?i)(?:^|\s)#day(\d+)\b', source or '')
            print(
                f'{label}: status={response.status_code} final_host={response.url.split("/")[2]} '
                f'redirect={redirect_display} body_bytes={len(response.content)} '
                f'public_text_length={len(source or "")} provenance={provenance} '
                f'day_match={str(day) in actual_days}',
                flush=True,
            )
        except requests.RequestException as error:
            print(f'{label}: request_error={type(error).__name__}', flush=True)
    print('Read-only public LinkedIn metadata probe complete.', flush=True)

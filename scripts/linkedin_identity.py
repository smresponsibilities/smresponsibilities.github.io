"""Non-destructive LinkedIn source identity helpers.

A challenge day is not a post ID. LinkedIn /posts/...-activity-ID aliases
/feed/update/urn:li:activity:ID, including URL-encoded URNs. A share URN is
*not* assumed equivalent to an activity URN with a different number.
"""
import re
from urllib.parse import urlsplit, unquote

LINKEDIN_HOSTS = frozenset({'linkedin.com', 'www.linkedin.com', 'in.linkedin.com'})
def is_linkedin_host(host):
    return bool(re.fullmatch(r'(?:[a-z]{2,3}\.|www\.|m\.)?linkedin\.com', host or ''))

SHORT_HOSTS = frozenset({'lnkd.in', 'www.lnkd.in'})


def canonical_url(value):
    if not isinstance(value, str):
        return None
    try:
        parsed = urlsplit(value.strip())
        if parsed.port not in (None, 443):
            return None
    except ValueError:
        return None
    if parsed.scheme != 'https' or parsed.username or parsed.password:
        return None
    host = (parsed.hostname or '').lower()
    if not is_linkedin_host(host) and host not in SHORT_HOSTS:
        return None
    path = unquote(parsed.path).rstrip('/')
    if not path or any(ord(c) < 32 or c in '?#\\' for c in path):
        return None
    return 'https://' + ('www.linkedin.com' if is_linkedin_host(host) else 'lnkd.in') + path


def post_identity(value):
    canonical = canonical_url(value)
    if not canonical:
        return None
    path = urlsplit(canonical).path
    if path.startswith('/posts/'):
        match = re.fullmatch(r'/posts/mahajanshivam_[^/]*-(activity|share|ugcPost)-(\d+)-[^/]+', path)
        return (match.group(1), match.group(2)) if match else None
    match = re.fullmatch(r'/feed/update/urn:li:(activity|share|ugcPost):(\d+)', path)
    if match:
        return (match.group(1), match.group(2))
    return None


def same_source(left, right):
    canonical_left, canonical_right = canonical_url(left), canonical_url(right)
    if not canonical_left or not canonical_right:
        return False
    if canonical_left == canonical_right:
        return True
    first, second = post_identity(left), post_identity(right)
    return first is not None and first == second

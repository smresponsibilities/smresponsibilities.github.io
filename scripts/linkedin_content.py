"""Conservative public LinkedIn-content extraction.

Public search snippets and truncated OpenGraph descriptions are not complete
posts. A failed extraction should leave the historical JSON unchanged.
"""
import json
import re
import unicodedata
from bs4 import BeautifulSoup


def looks_truncated(value):
    if not isinstance(value, str):
        return True
    s = value.strip()
    return not s or bool(re.search(r'(?:\.{3}|…)\s*(?:more|see more|read more)?\s*$', s, re.I))


def _posting_bodies(node):
    if isinstance(node, list):
        for part in node:
            yield from _posting_bodies(part)
    elif isinstance(node, dict):
        types = node.get('@type', [])
        if isinstance(types, str):
            types = [types]
        if 'SocialMediaPosting' in types:
            body = node.get('articleBody') or node.get('text')
            if isinstance(body, str):
                yield body
        for child in node.values():
            if isinstance(child, (list, dict)):
                yield from _posting_bodies(child)


def extract_public_text(markup):
    """Return (text, provenance) or (None, reason); never trust truncated text."""
    soup = BeautifulSoup(markup or '', 'html.parser')
    title = (soup.title.get_text(' ', strip=True) if soup.title else '').lower()
    if 'authwall' in title or 'sign in | linkedin' in title:
        return None, 'authwall'
    for block in soup.select('script[type="application/ld+json"]'):
        try:
            payload = json.loads(block.string or block.get_text())
        except (ValueError, TypeError):
            continue
        for body in _posting_bodies(payload):
            if not looks_truncated(body):
                return body.strip(), 'json_ld_articleBody'
    meta = soup.find('meta', attrs={'property': 'og:description'})
    if meta and meta.get('content'):
        desc = meta['content'].strip()
        if looks_truncated(desc):
            return None, 'truncated_meta'
        return desc, 'og_description'
    return None, 'no_public_description'

from datetime import datetime
from urllib.parse import urlsplit
from linkedin_identity import post_identity, canonical_url, is_linkedin_host

def verified_post(markup, requested_url):
    expected = post_identity(requested_url)
    if not expected:
        raise ValueError('VALIDATION_FAILED: unsupported requested identity')
    soup = BeautifulSoup(markup, 'html.parser')
    def roots(node):
        if isinstance(node, list):
            for item in node:
                yield from roots(item)
        elif isinstance(node, dict):
            types = node.get('@type', [])
            if types == 'SocialMediaPosting' or isinstance(types, list) and 'SocialMediaPosting' in types:
                yield node
            elif '@graph' in node:
                yield from roots(node['@graph'])
    def author_matches(node):
        author = node.get('author')
        if not isinstance(author, dict) or not isinstance(author.get('url'), str):
            return False
        try:
            parsed = urlsplit(author['url'])
            return (parsed.scheme == 'https' and not parsed.username and not parsed.password
                    and parsed.port in (None, 443) and is_linkedin_host(parsed.hostname)
                    and parsed.path.rstrip('/').lower() == '/in/mahajanshivam')
        except ValueError:
            return False

    postings = []
    for block in soup.select('script[type="application/ld+json"]'):
        try:
            payload = json.loads(block.string or block.get_text())
        except (ValueError, TypeError):
            continue
        postings.extend(roots(payload))
    def identity(node):
        return post_identity(node.get('@id') or node.get('url'))
    exact = [node for node in postings if identity(node) == expected]
    candidates = exact
    if not exact and expected[0] in ('share', 'ugcPost'):
        activities = [node for node in postings if identity(node) and identity(node)[0] == 'activity']
        owned = [node for node in postings if author_matches(node)]
        candidates = [node for node in activities if author_matches(node)]
        if activities and not candidates:
            raise ValueError('REJECTED_AUTHOR')
        refs = [tag.get('href') for tag in soup.select('link[rel="canonical"]')]
        refs += [tag.get('content') for tag in soup.select('meta[property="og:url"]')]
        referenced = any(post_identity(ref) == expected for ref in refs)
        referenced = referenced or bool(re.search(r'(?<!\d)' + re.escape(expected[1]) + r'(?!\d)', markup))
        if len(candidates) != 1 or (len(owned) != 1 and not referenced):
            candidates = []
    if len(candidates) != 1:
        raise ValueError(f'VALIDATION_FAILED: no unambiguous JSON-LD posting; expected={expected}, seen={[identity(n) for n in postings][:10]}')
    node = candidates[0]
    if not author_matches(node):
        raise ValueError('REJECTED_AUTHOR')
    body = node.get('articleBody')
    if looks_truncated(body):
        raise ValueError('VALIDATION_FAILED: missing or truncated articleBody')
    normalized = unicodedata.normalize('NFKC', body)
    days = set(re.findall(r'(?i)(?:^|\s)#day(\d{1,4})\b', normalized))
    # Century posts sometimes use prose instead of a day hashtag.
    # Only explicit first-person completion of a numbered day qualifies.
    days.update(re.findall(r'(?i)\b(?:finish(?:ed)?|complet(?:ed|e))\s+my\s+(\d{1,4})(?:st|nd|rd|th)\s+day\b', normalized))
    days = {int(day) for day in days}
    days = {day for day in days if day > 0}
    if len(days) != 1 or not re.search(r'(?i)#(?:1001|2002)daysofcode\b', normalized):
        raise ValueError('VALIDATION_FAILED: challenge day or hashtag missing/ambiguous')
    stamp = node.get('datePublished')
    if not isinstance(stamp, str):
        raise ValueError('VALIDATION_FAILED: missing datePublished')
    published = datetime.fromisoformat(stamp.replace('Z', '+00:00'))
    if published.tzinfo is None:
        raise ValueError('VALIDATION_FAILED: missing timezone')
    return dict(day=int(days.pop()), content=body.strip(), publishedAt=stamp,
                url=canonical_url(node.get('@id') or node.get('url')), contentStatus='public_json_ld')

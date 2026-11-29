"""Conservative public LinkedIn-content extraction.

Public search snippets and truncated OpenGraph descriptions are not complete
posts. A failed extraction should leave the historical JSON unchanged.
"""
import json
import re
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
    seen = []
    for block in soup.select('script[type="application/ld+json"]'):
        try:
            payload = json.loads(block.string or block.get_text())
        except (ValueError, TypeError):
            continue
        for node in roots(payload):
            identity = node.get('@id') or node.get('url')
            seen.append(post_identity(identity))
            if post_identity(identity) != expected:
                continue
            author = node.get('author')
            if not isinstance(author, dict):
                raise ValueError('REJECTED_AUTHOR')
            parsed = urlsplit(author.get('url') or '')
            if (parsed.scheme != 'https' or parsed.username or parsed.password
                or parsed.port not in (None, 443)
                or not is_linkedin_host(parsed.hostname)
                or parsed.path.rstrip('/').lower() != '/in/mahajanshivam'):
                raise ValueError('REJECTED_AUTHOR')
            body = node.get('articleBody')
            if looks_truncated(body):
                raise ValueError('VALIDATION_FAILED: missing or truncated articleBody')
            days = set(re.findall(r'(?i)(?:^|\s)#day(\d{1,4})\b', body))
            if len(days) != 1 or not re.search(r'(?i)#(?:1001|2002)daysofcode\b', body):
                raise ValueError('VALIDATION_FAILED: challenge day or hashtag missing/ambiguous')
            stamp = node.get('datePublished')
            if not isinstance(stamp, str):
                raise ValueError('VALIDATION_FAILED')
            published = datetime.fromisoformat(stamp.replace('Z', '+00:00'))
            if published.tzinfo is None:
                raise ValueError('VALIDATION_FAILED')
            return dict(day=int(days.pop()), content=body.strip(), publishedAt=stamp,
                        url=canonical_url(identity), contentStatus='public_json_ld')
    raise ValueError(f'VALIDATION_FAILED: no matching JSON-LD posting; expected={expected}, seen={seen[:10]}')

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

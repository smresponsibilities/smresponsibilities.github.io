"""Local PDF extraction smoke check. Never transmits or prints resume text."""
import argparse
import json
import re
from pathlib import Path

import fitz  # PyMuPDF


def text_quality_flags(text):
    """Review suspect extraction artifacts in context; not proof of corruption."""
    flags = set()
    text = text.casefold()
    if re.search(r'\byour_[a-z_]+\b|[\ufffd\u200b\u2060\ue000-\uf8ff\u2e80-\u2eff\u2f00-\u2fdf]|demo\s*[·・.]\s*虚构示例内容|</>', text):
        flags.add('placeholder-or-replacement-character')
    return flags


def inspect(path, expected=None, max_pages=1, min_font=10, margin=36):
    expected = expected or {}
    flags = set()
    texts = []
    uris = set()
    fonts = []
    with fitz.open(path) as doc:
        if not doc.is_pdf or doc.needs_pass:
            raise ValueError('A readable, unencrypted PDF is required')
        pages = len(doc)
        if pages > max_pages:
            flags.add('page-count')
        for page in doc:
            text = page.get_text(sort=False)
            texts.append(text)
            if not text.strip():
                flags.add('empty-text-page')
            for block in page.get_text('dict')['blocks']:
                for line in block.get('lines', []):
                    for span in line['spans']:
                        if not span['text'].strip():
                            continue
                        fonts.append(span['size'])
                        # Transform extraction coordinates into displayed page coordinates.
                        rect = fitz.Rect(span['bbox']) * page.rotation_matrix
                        r = page.rect
                        if min(rect.x0-r.x0, rect.y0-r.y0, r.x1-rect.x1, r.y1-rect.y1) < margin - 0.5:
                            flags.add('tight-text-margin')
            for link in page.get_links():
                uri = link.get('uri')
                if uri:
                    uris.add(uri)
                    if not re.match(r'^(https?://|mailto:|tel:)', uri, re.I):
                        flags.add('unexpected-link-scheme')
                    if re.search(r'YOUR_|example\.invalid|\bplaceholder\b', uri, re.I):
                        flags.add('placeholder-link')
    text = ' '.join(' '.join(texts).split()).casefold()
    if fonts and min(fonts) < min_font - 0.1:
        flags.add('small-text')
    flags.update(text_quality_flags(text))
    position = 0
    for value in expected.get('ordered_text', []):
        needle = ' '.join(value.split()).casefold()
        found = text.find(needle, position)
        if found < 0:
            flags.add('missing-or-out-of-order-text')
            break
        position = found + len(needle)
    if not set(expected.get('links', [])).issubset(uris):
        flags.add('missing-link')
    return {'pages': pages, 'characters': len(text), 'unique_uri_count': len(uris),
            'minimum_extracted_font_pt': round(min(fonts), 2) if fonts else None,
            'flags': sorted(flags), 'expected_text_count': len(expected.get('ordered_text', [])),
            'expected_link_count': len(expected.get('links', [])),
            'limitations': 'Extraction review cues only; legitimate radical/private-use glyphs or literal markup may require source comparison. Visual review and portal field verification are separate.'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=Path)
    parser.add_argument('--expected', type=Path, help='Private JSON: ordered_text and links arrays')
    parser.add_argument('--max-pages', type=int, default=1)
    parser.add_argument('--min-font', type=float, default=10)
    parser.add_argument('--margin', type=float, default=36)
    args = parser.parse_args()
    if args.max_pages < 1 or args.min_font < 0 or args.margin < 0:
        parser.error('Invalid thresholds')
    try:
        expected = json.loads(args.expected.read_text(encoding='utf-8')) if args.expected else {}
        if not isinstance(expected, dict) or any(not isinstance(expected.get(k, []), list) or any(not isinstance(v, str) or not v.strip() for v in expected.get(k, [])) for k in ('ordered_text', 'links')):
            raise ValueError('Invalid expected manifest')
        result = inspect(args.pdf, expected, args.max_pages, args.min_font, args.margin)
    except Exception as exc:
        print(json.dumps({'error_type': type(exc).__name__, 'status': 'not-tested'}))
        return 2
    print(json.dumps(result, indent=2))
    return int(bool(result['flags']))


if __name__ == '__main__':
    raise SystemExit(main())

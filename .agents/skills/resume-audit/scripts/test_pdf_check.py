"""Synthetic PDF regression cases; no candidate data or network calls."""
import tempfile
from pathlib import Path
import fitz
from pdf_check import inspect

URL = 'https://example.org/project'
EXPECTED = {'ordered_text': ['EXPERIENCE', 'PROJECTS'], 'links': [URL]}


def make(path, *, reverse=False, blank=False, font=11, x=45, link=URL, extra=False):
    with fitz.open() as doc:
        page = doc.new_page(width=612, height=792)
        if not blank:
            words = ['PROJECTS', 'EXPERIENCE'] if reverse else ['EXPERIENCE', 'PROJECTS']
            for i, word in enumerate(words):
                page.insert_text((x, 70 + i * 40), word, fontsize=font)
            if link:
                page.insert_link({'kind': fitz.LINK_URI, 'from': fitz.Rect(45, 60, 150, 75), 'uri': link})
        if extra:
            doc.new_page().insert_text((45, 70), 'Additional content', fontsize=11)
        doc.save(path)


def run():
    cases = [
        ('clean', {}, set()),
        ('wrong-order', {'reverse': True}, {'missing-or-out-of-order-text'}),
        ('no-text', {'blank': True}, {'empty-text-page', 'missing-or-out-of-order-text', 'missing-link'}),
        ('small-font', {'font': 8}, {'small-text'}),
        ('tight-margin', {'x': 10}, {'tight-text-margin'}),
        ('missing-link', {'link': None}, {'missing-link'}),
        ('placeholder-link', {'link': 'https://example.invalid/YOUR_LINK'}, {'placeholder-link', 'missing-link'}),
        ('extra-page', {'extra': True}, {'page-count'}),
    ]
    with tempfile.TemporaryDirectory() as temp:
        for name, options, expected in cases:
            path = Path(temp) / (name + '.pdf')
            make(path, **options)
            actual = set(inspect(path, EXPECTED)['flags'])
            if actual != expected:
                raise AssertionError((name, actual, expected))
            print(f'{name}: PASS ({", ".join(sorted(actual)) or "no flags"})')
    print(f'{len(cases)}/{len(cases)} actual PDF fixtures passed')


if __name__ == '__main__':
    run()

"""Native text-quality rules plus actual PDF integration cases; synthetic only."""
import tempfile
from pathlib import Path
import fitz
from pdf_check import inspect, text_quality_flags

CASES = [
    ('replacement', '\ufffd', True), ('placeholder', 'YOUR_PORTFOLIO_URL', True),
    ('private-use', '\ue001', True), ('kangxi', '\u2f00', True),
    ('cjk-radical', '\u2e80', True), ('watermark', 'DEMO · 虚构示例内容', True),
    ('markup', '</>', True), ('invisible', '\u200b', True),
    ('word-joiner', '\u2060', True), ('minus', '−', False),
    ('cjk-normal', '数据处理', False), ('accent', 'résumé', False),
    ('technical-markup', '</div>', False), ('clean', 'queue', False),
]
CODE = 'placeholder-or-replacement-character'


def run():
    for name, text, expected in CASES:
        assert (CODE in text_quality_flags(text)) == expected, name
        print(name + ': PASS (native extracted-text rule)')
    with tempfile.TemporaryDirectory() as tmp:
        for name, text, expected in CASES:
            if name not in {'placeholder', 'markup', 'technical-markup', 'clean', 'accent'}:
                continue
            path = Path(tmp) / (name + '.pdf')
            with fitz.open() as doc:
                page = doc.new_page(width=612, height=792)
                page.insert_text((45, 70), text, fontsize=11)
                doc.save(path)
            with fitz.open(path) as doc:
                assert doc[0].get_text().strip() == text, name
            assert (CODE in inspect(path)['flags']) == expected, name
            print(name + ': PASS (actual PDF extraction)')
    print('14/14 native text-quality rules; 5/5 actual PDF integration cases passed')


if __name__ == '__main__':
    run()

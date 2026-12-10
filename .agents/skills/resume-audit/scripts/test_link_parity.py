"""Synthetic generated-document link challenges; no candidate data."""
import argparse
import json
import tempfile
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET

import fitz
from build_resume import build, verify_content
from docx_check import W, R, P
from test_build_resume import fixture, block

A = 'https://example.org/alpha'
B = 'https://example.org/beta'


def rewrite_docx(path, dest, mode):
    with ZipFile(path) as source, ZipFile(dest, 'w') as target:
        for name in source.namelist():
            data = source.read(name)
            if name == 'word/_rels/document.xml.rels' and mode == 'swap':
                root = ET.fromstring(data)
                for rel in root.iter(P + 'Relationship'):
                    url = rel.get('Target')
                    if url in (A, B):
                        rel.set('Target', B if url == A else A)
                data = ET.tostring(root, encoding='utf-8', xml_declaration=True)
            if name == 'word/document.xml' and mode in ('unlink', 'extra'):
                root = ET.fromstring(data)
                for para in root.iter(W + 'p'):
                    for h in list(para.findall(W + 'hyperlink')):
                        label = ''.join(t.text or '' for t in h.iter(W + 't'))
                        if label == 'Alpha repeated' and mode == 'unlink':
                            i = list(para).index(h)
                            para.remove(h)
                            for child in list(h):
                                para.insert(i, child)
                                i += 1
                        if label == 'Alpha repeated' and mode == 'extra':
                            # Keep text unchanged; move a second ordinary label into the same link.
                            for candidate in root.iter(W + 'p'):
                                for run in list(candidate.findall(W + 'r')):
                                    if ''.join(t.text or '' for t in run.iter(W + 't')) == 'Unlinked label':
                                        i = list(candidate).index(run)
                                        candidate.remove(run)
                                        link = ET.Element(W + 'hyperlink', {R + 'id': h.get(R + 'id')})
                                        link.append(run)
                                        candidate.insert(i, link)
                data = ET.tostring(root, encoding='utf-8', xml_declaration=True)
            target.writestr(name, data)


def rewrite_pdf(path, dest, mode):
    with fitz.open(path) as doc:
        for page in doc:
            for link in page.get_links():
                uri = link.get('uri')
                if mode == 'swap' and uri in (A, B):
                    link['uri'] = B if uri == A else A
                    page.update_link(link)
                elif mode == 'unlink' and page.get_textbox(link['from']).strip() == 'Alpha repeated':
                    page.delete_link(link)
            if mode == 'extra':
                hits = page.search_for('Unlinked label')
                for rect in hits:
                    page.insert_link({'kind': fitz.LINK_URI, 'from': rect, 'uri': A})
        doc.save(dest)


def run():
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        data = fixture()
        data['blocks'][2:3] = [block('contact', 'Alpha profile', A), block('contact', 'Beta profile', B),
                               block('contact', 'Alpha repeated', A), block('body', 'Unlinked label')]
        source = root / 'source.json'
        source.write_text(json.dumps(data), encoding='utf-8')
        out = root / 'clean'
        report = build(source, out)
        assert report['status'] == 'REVIEW REQUIRED', report
        docx, pdf = out / 'resume.docx', out / 'resume.pdf'
        cases = [('clean', docx, pdf, True)]
        for mode in ('swap', 'unlink', 'extra'):
            dp, pp = root / (mode + '.docx'), root / (mode + '.pdf')
            rewrite_docx(docx, dp, mode)
            rewrite_pdf(pdf, pp, mode)
            cases.extend([(mode + '-docx', dp, pdf, False), (mode + '-pdf', docx, pp, False)])
        # Same visible label, different target; include an inline and wrapped link.
        duplicate = fixture()
        duplicate['blocks'][2:3] = [block('contact', 'Live site', A), block('contact', 'Live site', B),
                                    {'kind': 'body', 'runs': [{'text': 'Source: '}, {'text': 'Example project', 'url': A}, {'text': ' | '}, {'text': 'Docs', 'url': B}]},
                                    block('body', 'A long descriptive project link with enough words to wrap across the page and exercise split annotations while preserving the same destination', A)]
        source.write_text(json.dumps(duplicate), encoding='utf-8')
        other = root / 'duplicates'
        report = build(source, other)
        assert report['status'] == 'REVIEW REQUIRED', report
        d2, p2 = other / 'resume.docx', other / 'resume.pdf'
        p3 = root / 'identical-swap.pdf'
        with fitz.open(p2) as doc:
            for page in doc:
                for link in page.get_links():
                    if page.get_textbox(link['from']).strip() == 'Live site':
                        link['uri'] = B if link['uri'] == A else A
                        page.update_link(link)
            doc.save(p3)
        rows = []
        for name, d, p, gold in cases:
            checks, flags = verify_content(data['blocks'], d, p, 1)
            result = not flags and all(v is not False for v in checks.values())
            rows.append({'id': name, 'expected': gold, 'actual': result, 'checks': checks})
        for name, p, gold in [('inline-wrapped-clean', p2, True), ('identical-label-swap', p3, False)]:
            checks, flags = verify_content(duplicate['blocks'], d2, p, 1)
            rows.append({'id': name, 'expected': gold, 'actual': not flags and all(v is not False for v in checks.values()), 'checks': checks})
        print(json.dumps(rows, indent=2))
        return rows


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--record-only', action='store_true', help='Record baseline mismatches without failing the command')
    args = parser.parse_args()
    rows = run()
    raise SystemExit(0 if args.record_only else int(any(r['expected'] != r['actual'] for r in rows)))

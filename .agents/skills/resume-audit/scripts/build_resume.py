"""Build and verify an approved single-column resume. Offline; never prints candidate text."""
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
import unicodedata
from pathlib import Path
from urllib.parse import urlsplit

import fitz
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.shared import Inches, Pt, RGBColor
from docx_check import inspect as inspect_docx
from pdf_check import inspect as inspect_pdf


def normalize(text):
    return ' '.join(unicodedata.normalize('NFC', text).split())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def private(path):
    path = path.resolve()
    if any((p / '.git').exists() for p in (path, *path.parents)):
        raise ValueError('Repository paths are forbidden')
    return path


def validate(data):
    if not isinstance(data, dict) or set(data) != {'schema', 'blocks'} or data['schema'] != 1:
        raise ValueError('Invalid source schema')
    blocks = data['blocks']
    if not isinstance(blocks, list) or not 1 <= len(blocks) <= 500:
        raise ValueError('Invalid blocks')
    if not isinstance(blocks[0], dict) or blocks[0].get('kind') != 'name':
        raise ValueError('Name must be first')
    if sum(isinstance(b, dict) and b.get('kind') == 'name' for b in blocks) != 1:
        raise ValueError('Exactly one name required')
    for b in blocks:
        if not isinstance(b, dict) or set(b) != {'kind', 'runs'} or b['kind'] not in ('name', 'contact', 'section', 'heading', 'body', 'bullet'):
            raise ValueError('Invalid block')
        if not isinstance(b['runs'], list) or not b['runs']:
            raise ValueError('Missing runs')
        for r in b['runs']:
            if not isinstance(r, dict) or set(r) - {'text', 'bold', 'url'} or not isinstance(r.get('text'), str) or not r['text']:
                raise ValueError('Invalid run')
            if len(r['text']) > 4000 or any(unicodedata.category(c) in ('Cc', 'Cf') for c in r['text']):
                raise ValueError('Unsafe text')
            if 'bold' in r and not isinstance(r['bold'], bool):
                raise ValueError('Invalid emphasis')
            if 'url' in r:
                u = r['url']
                if not isinstance(u, str) or any(c.isspace() or unicodedata.category(c) in ('Cc', 'Cf') for c in u):
                    raise ValueError('Invalid URL')
                p = urlsplit(u)
                if p.scheme not in ('https', 'http', 'mailto', 'tel') or (p.scheme in ('https', 'http') and (not p.hostname or p.username or p.password)) or (p.scheme in ('mailto', 'tel') and not p.path):
                    raise ValueError('Disallowed URL')
                if re.search(r'YOUR_|example\.invalid|\bplaceholder\b', u, re.I):
                    raise ValueError('Placeholder URL')
        if not normalize(''.join(r['text'] for r in b['runs'])):
            raise ValueError('Blank block')
    return blocks


def expected(blocks):
    lines = [('• ' if b['kind'] == 'bullet' else '') + ''.join(r['text'] for r in b['runs']) for b in blocks]
    links = {r['url'] for b in blocks for r in b['runs'] if 'url' in r}
    return normalize(' '.join(lines)), links


def hyperlink(paragraph, run, size, bold):
    link = OxmlElement('w:hyperlink')
    link.set(qn('r:id'), paragraph.part.relate_to(run['url'], RT.HYPERLINK, is_external=True))
    node = OxmlElement('w:r')
    prop = OxmlElement('w:rPr')
    for tag, value in [('color', '194B80'), ('u', 'single'), ('sz', str(size * 2))]:
        item = OxmlElement('w:' + tag)
        item.set(qn('w:val'), value)
        prop.append(item)
    if bold:
        prop.append(OxmlElement('w:b'))
    node.append(prop)
    text = OxmlElement('w:t')
    text.set(qn('xml:space'), 'preserve')
    text.text = run['text']
    node.append(text)
    link.append(node)
    paragraph._p.append(link)


def author(blocks, path, paper):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Inches(8.5 if paper == 'letter' else 210 / 25.4)
    sec.page_height = Inches(11 if paper == 'letter' else 297 / 25.4)
    sec.top_margin = sec.bottom_margin = Inches(.55)
    sec.left_margin = sec.right_margin = Inches(.65)
    normal = doc.styles['Normal']
    normal.font.name = 'Liberation Sans'
    normal.font.size = Pt(10)
    normal.paragraph_format.line_spacing = 1.10
    normal.paragraph_format.space_after = Pt(3)
    doc.core_properties.author = ''
    doc.core_properties.last_modified_by = ''
    doc.core_properties.title = 'Resume'
    doc.core_properties.comments = ''
    for b in blocks:
        kind = b['kind']
        p = doc.add_paragraph()
        pf = p.paragraph_format
        size = 24 if kind == 'name' else 12 if kind == 'section' else 10
        emphasis = kind in ('name', 'section', 'heading')
        if kind in ('name', 'contact'):
            p.alignment = 1
        if kind in ('name', 'section', 'heading'):
            pf.keep_with_next = True
        if kind == 'section':
            pf.space_before = Pt(8)
            pf.space_after = Pt(3)
        if kind == 'heading':
            pf.space_before = Pt(3)
            pf.space_after = Pt(2)
        if kind == 'bullet':
            pf.left_indent = Inches(.15)
            pf.first_line_indent = Inches(-.15)
            p.add_run('• ')
        pf.keep_together = True
        for r in b['runs']:
            bold = r.get('bold', emphasis)
            if 'url' in r:
                hyperlink(p, r, size, bold)
            else:
                run = p.add_run(r['text'])
                run.bold = bold
                run.font.size = Pt(size)
                if kind == 'section':
                    run.font.color.rgb = RGBColor.from_string('194B80')
    doc.save(path)


def docx_content(path):
    from zipfile import ZipFile
    from xml.etree import ElementTree as ET
    from docx_check import W, R, P
    with ZipFile(path) as z:
        body = ET.fromstring(z.read('word/document.xml')).find(W + 'body')
        text = normalize(' '.join(''.join(t.text or '' for t in p.iter(W + 't')) for p in body.iter(W + 'p')))
        rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('word/_rels/document.xml.rels')).iter(P + 'Relationship') if r.get('Type', '').endswith('/hyperlink')}
        pairs = [(normalize(''.join(t.text or '' for t in h.iter(W + 't'))), rels[h.get(R + 'id')]) for h in body.iter(W + 'hyperlink')]
        return text, {url for _, url in pairs}, pairs


def verify_content(blocks, docx, pdf, max_pages):
    text, links = expected(blocks)
    actual_text, actual_links, actual_pairs = docx_content(docx)
    expected_pairs = [(normalize(r['text']), r['url']) for b in blocks for r in b['runs'] if 'url' in r]
    with fitz.open(pdf) as d:
        pdf_text = normalize(' '.join(p.get_text(sort=False) for p in d))
        pdf_links = {l['uri'] for p in d for l in p.get_links() if l.get('uri')}
        pdf_pairs = []
        for page in d:
            # A boundary-touching glyph on the previous line can appear in
            # get_textbox(). Use glyph centers, not any rectangle intersection.
            chars = [c for block in page.get_text('rawdict')['blocks'] if 'lines' in block
                     for line in block['lines'] for span in line['spans'] for c in span['chars']]
            for link in sorted(page.get_links(), key=lambda l: (round(l['from'].y0, 1), l['from'].x0)):
                if link.get('uri'):
                    rect = link['from']
                    label = ''.join(c['c'] for c in chars if rect.contains(fitz.Point(
                        (c['bbox'][0] + c['bbox'][2]) / 2, (c['bbox'][1] + c['bbox'][3]) / 2)))
                    pdf_pairs.append((label, link['uri']))
    # PDF renderers can split one hyperlink across several line annotations.
    # Compare ordered target/label streams so identical labels cannot swap targets.
    # Coalesce adjacent same-target fragments to tolerate line wrapping.
    def streams(pairs):
        result = []
        for label, uri in pairs:
            compact = ''.join(normalize(label).split())
            if not compact:
                return None
            if result and result[-1][0] == uri:
                result[-1] = (uri, result[-1][1] + compact)
            else:
                result.append((uri, compact))
        return result
    actual_streams = streams(pdf_pairs)
    checks = {'docx_label_targets_exact': actual_pairs == expected_pairs,
              'pdf_label_streams_match': actual_streams is not None and actual_streams == streams(expected_pairs),
              'docx_text_exact': actual_text == text, 'docx_links_exact': actual_links == links,
              'pdf_text_exact': pdf_text == text, 'pdf_links_exact': pdf_links == links}
    extractor = shutil.which('pdftotext')
    if extractor:
        proc = subprocess.run([extractor, '-enc', 'UTF-8', str(pdf), '-'], capture_output=True, timeout=30, check=True)
        checks['second_pdf_parser_exact'] = normalize(proc.stdout.decode('utf-8')) == text
    else:
        checks['second_pdf_parser_exact'] = None
    flags = inspect_docx(docx, {'links': list(links)})['flags'] + inspect_pdf(pdf, {'links': list(links)}, max_pages, 10, 36)['flags']
    return checks, sorted(set(flags))


def build(source, output, max_pages=1, paper='letter'):
    source, output = private(source), private(output)
    if output.exists() or not output.parent.is_dir() or not 1 <= max_pages <= 10 or paper not in ('letter', 'a4'):
        raise ValueError('Invalid output or layout constraints')
    if source.stat().st_size > 1_000_000:
        raise ValueError('Input too large')
    raw = source.read_bytes()
    blocks = validate(json.loads(raw))
    office = shutil.which('libreoffice') or shutil.which('soffice')
    if not office:
        raise RuntimeError('Local converter unavailable')
    with tempfile.TemporaryDirectory(dir=output.parent, prefix='.resume-build-') as temp:
        stage = Path(temp) / 'delivery'
        stage.mkdir()
        docx, pdf = stage / 'resume.docx', stage / 'resume.pdf'
        author(blocks, docx, paper)
        subprocess.run([office, '-env:UserInstallation=' + (Path(temp) / 'lo-profile').as_uri(), '--headless', '--convert-to', 'pdf', '--outdir', str(stage), str(docx)], capture_output=True, timeout=90, check=True)
        checks, flags = verify_content(blocks, docx, pdf, max_pages)
        if flags or any(v is False for v in checks.values()):
            return {'status': 'FAIL', 'checks': checks, 'flags': flags}
        with fitz.open(pdf) as d:
            for i, page in enumerate(d, 1):
                page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False).save(stage / f'page-{i}.png')
            pages = len(d)
        version = subprocess.run([office, '--version'], capture_output=True, timeout=15, check=True).stdout.decode().strip()
        manifest = {'schema': 1, 'source_sha256': hashlib.sha256(raw).hexdigest(), 'renderer': version,
                    'paper': paper, 'max_pages': max_pages, 'pages': pages, 'checks': checks,
                    'files': {p.name: sha(p) for p in stage.iterdir()}, 'visual_review': 'NOT TESTED'}
        (stage / 'delivery.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
        if output.exists():
            raise FileExistsError('Output exists')
        stage.rename(output)
    return {'status': 'REVIEW REQUIRED', 'pages': pages, 'checks': checks, 'flags': [], 'visual_review': 'NOT TESTED'}


def previews_match_pdf(output, pages):
    # Bind every visual review image to the corresponding actual PDF page.
    # Generated Letter/A4 pages and 2x RGB previews have bounded dimensions.
    try:
        with fitz.open(output / 'resume.pdf') as doc:
            if not doc.is_pdf or doc.needs_pass or len(doc) != pages:
                return False
            for i, page in enumerate(doc, 1):
                if not (0 < page.rect.width <= 1000 and 0 < page.rect.height <= 1000):
                    return False
                rendered = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
                path = output / f'page-{i}.png'
                if path.stat().st_size > 25_000_000:
                    return False
                with path.open('rb') as handle:
                    header = handle.read(24)
                if (len(header) != 24 or header[:8] != b'\x89PNG\r\n\x1a\n' or header[12:16] != b'IHDR'
                        or int.from_bytes(header[16:20], 'big') != rendered.width
                        or int.from_bytes(header[20:24], 'big') != rendered.height):
                    return False
                preview = fitz.Pixmap(str(path))
                if (preview.width != rendered.width or preview.height != rendered.height
                        or preview.n != 3 or preview.alpha or preview.samples != rendered.samples):
                    return False
        return True
    except (OSError, RuntimeError, ValueError):
        return False


def verify_bundle(source, output):
    source, output = private(source), private(output)
    manifest = json.loads((output / 'delivery.json').read_text(encoding='utf-8'))
    pages = manifest['pages']
    if type(pages) is not int or not 1 <= pages <= 10:
        return {'status': 'FAIL', 'visual_review': 'NOT TESTED'}
    names = {'resume.docx', 'resume.pdf'} | {f'page-{i}.png' for i in range(1, pages + 1)}
    ok = (manifest['schema'] == 1 and set(manifest['files']) == names and
          {p.name for p in output.iterdir()} == names | {'delivery.json'} and
          sha(source) == manifest['source_sha256'] and all(sha(output / name) == digest for name, digest in manifest['files'].items())
          and previews_match_pdf(output, pages))
    return {'status': 'HASH MATCH' if ok else 'FAIL', 'visual_review': 'NOT TESTED', 'limitations': 'Hashes and exact PDF-to-preview pixels bind the bundle; they do not authenticate the manifest or certify visual quality. Reverify in a compatible render environment.'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('source', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('--max-pages', type=int, default=1)
    p.add_argument('--paper', choices=['letter', 'a4'], default='letter')
    p.add_argument('--verify', action='store_true')
    p.add_argument('--ledger', type=Path, required=True, help='Private independently approved claim ledger')
    p.add_argument('--approval-pin', type=Path, required=True, help='Separately retained approved source and ledger SHA-256 values')
    a = p.parse_args()
    try:
        from approved_delivery import approved_delivery
        result = approved_delivery(a.source, a.ledger, a.output, a.max_pages, a.paper, a.verify, pin_path=a.approval_pin)
    except Exception as exc:
        print(json.dumps({'status': 'NOT TESTED', 'error_type': type(exc).__name__}))
        return 2
    print(json.dumps(result, indent=2))
    return 1 if result['status'] == 'FAIL' else 2 if result['status'] == 'NOT TESTED' else 0


if __name__ == '__main__':
    raise SystemExit(main())

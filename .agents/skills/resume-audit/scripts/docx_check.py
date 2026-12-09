"""Offline DOCX structural preflight. Emits codes/counts, not resume content."""
import argparse
import json
import re
import tempfile
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
P = '{http://schemas.openxmlformats.org/package/2006/relationships}'


def inspect(path, expected=None, max_bytes=2_500_000, min_font=10):
    expected = expected or {}
    flags = set()
    if Path(path).stat().st_size > max_bytes:
        flags.add('file-size')
    with zipfile.ZipFile(path) as z:
        if sum(i.file_size for i in z.infolist()) > 64_000_000:
            raise ValueError('Expanded archive too large')
        root = ET.fromstring(z.read('word/document.xml'))
        body = root.find(W+'body')
        if body is None:
            raise ValueError('Missing body')
        def paragraphs(element):
            return [''.join(t.text or '' for t in p.iter(W+'t')) for p in element.iter(W+'p')]
        text = ' '.join(' '.join(paragraphs(body)).split()).casefold()
        if not text:
            flags.add('empty-body')
        if any(e.tag == W+'tbl' for e in body.iter()):
            flags.add('table-review')
        if any(e.tag == W+'txbxContent' for e in body.iter()):
            flags.add('text-box-review')
        for c in root.iter(W+'cols'):
            if int(c.get(W+'num','1')) > 1 or len(c.findall(W+'col')) > 1:
                flags.add('multi-column-review')
        if any(e.get(W+'val','1').lower() not in ('0','false','off') for tag in ('vanish','webHidden') for e in root.iter(W+tag)):
            flags.add('hidden-text-review')
        if any(e.get(W+'val','').lower() == 'ffffff' for e in root.iter(W+'color')):
            flags.add('white-text-review')
        if any(float(e.get(W+'val','20'))/2 < min_font for e in root.iter(W+'sz')):
            flags.add('small-text-review')
        if re.search(r'[\u200b\u200c\u200d\u2060\ufffd]', text):
            flags.add('unicode-review')
        for name in z.namelist():
            if re.fullmatch(r'word/(?:header|footer)\d*\.xml', name):
                if any(s.strip() for s in paragraphs(ET.fromstring(z.read(name)))):
                    flags.add('header-footer-text-review')
        rels = {}
        relfile = 'word/_rels/document.xml.rels'
        if relfile in z.namelist():
            for rel in ET.fromstring(z.read(relfile)).iter(P+'Relationship'):
                if rel.get('Type','').endswith('/hyperlink') and rel.get('TargetMode') == 'External':
                    rels[rel.get('Id')] = rel.get('Target','')
        links = set()
        for link in body.iter(W+'hyperlink'):
            rid = link.get(R+'id')
            if rid:
                if rid not in rels:
                    flags.add('broken-link-relationship')
                else:
                    links.add(rels[rid])
        if any(re.search(r'YOUR_|example\.invalid|\bplaceholder\b', url, re.I) for url in links):
            flags.add('placeholder-link')
        if any(not re.match(r'^(https?://|mailto:|tel:)', url, re.I) for url in links):
            flags.add('unexpected-link-scheme')
        position = 0
        for value in expected.get('ordered_text', []):
            needle = ' '.join(value.split()).casefold()
            found = text.find(needle,position)
            if found < 0:
                flags.add('missing-or-out-of-order-text')
                break
            position = found+len(needle)
        if not set(expected.get('links', [])).issubset(links):
            flags.add('missing-link')
    return {'flags': sorted(flags), 'characters': len(text), 'unique_uri_count': len(links),
            'manifest_checks': 'RUN' if expected else 'NOT TESTED',
            'limitations': 'Direct OOXML properties and explicit body hyperlinks only; inherited styling, fields, page rendering and commercial ATS not tested.'}


def selftest():
    ns = ' xmlns:w="'+W[1:-1]+'" xmlns:r="'+R[1:-1]+'"'
    p = lambda s: '<w:p><w:r><w:t>'+s+'</w:t></w:r></w:p>'
    link = '<w:p><w:hyperlink r:id="rId1"><w:r><w:t>Project</w:t></w:r></w:hyperlink></w:p>'
    good = p('EXPERIENCE')+p('PROJECTS')+link
    url = 'https://example.org/project'
    expected = {'ordered_text':['EXPERIENCE','PROJECTS'],'links':[url]}
    cases = [
        ('clean',good,url,'',set()),
        ('wrong-order',p('PROJECTS')+p('EXPERIENCE')+link,url,'',{'missing-or-out-of-order-text'}),
        ('hidden',good+'<w:p><w:r><w:rPr><w:vanish/></w:rPr><w:t>Hidden</w:t></w:r></w:p>',url,'',{'hidden-text-review'}),
        ('visible',good+'<w:p><w:r><w:rPr><w:vanish w:val="0"/></w:rPr><w:t>Visible</w:t></w:r></w:p>',url,'',set()),
        ('small',good+'<w:p><w:r><w:rPr><w:sz w:val="16"/></w:rPr><w:t>Small</w:t></w:r></w:p>',url,'',{'small-text-review'}),
        ('white',good+'<w:p><w:r><w:rPr><w:color w:val="FFFFFF"/></w:rPr><w:t>White</w:t></w:r></w:p>',url,'',{'white-text-review'}),
        ('header',good,url,p('Contact field'),{'header-footer-text-review'}),
        ('table',good+'<w:tbl/>',url,'',{'table-review'}),
        ('columns',good+'<w:sectPr><w:cols w:num="2"/></w:sectPr>',url,'',{'multi-column-review'}),
        ('missing-link',p('EXPERIENCE')+p('PROJECTS'),url,'',{'missing-link'}),
        ('placeholder',good,'https://example.invalid/YOUR_LINK','',{'placeholder-link','missing-link'}),
        ('broken-rel',good,None,'',{'broken-link-relationship','missing-link'}),
    ]
    with tempfile.TemporaryDirectory() as td:
        for name,body,target,header,flags in cases:
            path = Path(td)/(name+'.docx')
            with zipfile.ZipFile(path,'w') as z:
                z.writestr('word/document.xml','<w:document'+ns+'><w:body>'+body+'</w:body></w:document>')
                if header:
                    z.writestr('word/header1.xml','<w:hdr'+ns+'>'+header+'</w:hdr>')
                if target:
                    z.writestr('word/_rels/document.xml.rels','<Relationships xmlns="'+P[1:-1]+'"><Relationship Id="rId1" Type="'+R[1:-1]+'/hyperlink" TargetMode="External" Target="'+target+'"/></Relationships>')
            assert set(inspect(path,expected)['flags']) == flags, name
            print(name+': PASS')
    print(str(len(cases))+'/'+str(len(cases))+' OOXML fixture cases passed')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('docx',type=Path,nargs='?')
    parser.add_argument('--expected',type=Path)
    parser.add_argument('--max-bytes',type=int,default=2_500_000)
    parser.add_argument('--min-font',type=float,default=10)
    parser.add_argument('--selftest',action='store_true')
    args = parser.parse_args()
    if args.selftest:
        selftest()
        return 0
    try:
        if args.docx is None or args.max_bytes<1 or args.min_font<0:
            raise ValueError('Invalid arguments')
        expected = json.loads(args.expected.read_text(encoding='utf-8')) if args.expected else {}
        if not isinstance(expected,dict) or any(not isinstance(expected.get(k,[]),list) or any(not isinstance(v,str) or not v.strip() for v in expected.get(k,[])) for k in ('ordered_text','links')):
            raise ValueError('Invalid manifest')
        report = inspect(args.docx,expected,args.max_bytes,args.min_font)
    except Exception as exc:
        print(json.dumps({'status':'NOT TESTED','error_type':type(exc).__name__}))
        return 2
    print(json.dumps(report,indent=2))
    return int(bool(report['flags']))


if __name__ == '__main__':
    raise SystemExit(main())

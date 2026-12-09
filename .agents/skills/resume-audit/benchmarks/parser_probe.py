"""Synthetic local extraction probe; no ATS ranking, applications, or network access."""
import json
import subprocess
import tempfile
from pathlib import Path
import fitz
from pypdf import PdfReader
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, letter
from docx import Document
from docx.shared import Inches, Pt

TOKENS = ['Synthetic Candidate', 'candidate@example.invalid', '+91 12345 67890', 'C++', 'C#', '.NET', 'Node.js', 'Jan 2022', 'Example Systems', 'Software Engineer']

def pdf_probe(path):
    with fitz.open(path) as d:
        a = '\n'.join(p.get_text() for p in d)
        sorted_a = '\n'.join(p.get_text(sort=True) for p in d)
        for i, p in enumerate(d):
            p.get_pixmap(matrix=fitz.Matrix(1.5, 1.5)).save(str(path.with_suffix('')) + f'-{i+1}.png')
        links = sum(len(p.get_links()) for p in d)
    b = '\n'.join(p.extract_text() or '' for p in PdfReader(path).pages)
    c = subprocess.check_output(['pdftotext', str(path), '-'], text=True)
    def summary(t):
        return {'tokens': [x for x in TOKENS if x in t], 'hidden': 'HIDDEN_SENTINEL' in t, 'order': [x for x in sorted(['LEFT_ONE','LEFT_TWO','RIGHT_ONE','RIGHT_TWO'],key=t.find) if x in t]}
    return {'fitz': summary(a), 'fitz_sorted': summary(sorted_a), 'pypdf': summary(b), 'poppler': summary(c), 'annotations': links, 'pages':len(PdfReader(path).pages)}

def draw_resume(path, size, pages):
    c = canvas.Canvas(str(path), pagesize=size)
    w,h = size
    for page in range(pages):
        y=h-44
        if page == 0:
            c.setFont('Helvetica-Bold',18); c.drawString(42,y,TOKENS[0]);y-=23
            c.setFont('Helvetica',10);c.drawString(42,y,TOKENS[1]+'  |  '+TOKENS[2]);y-=19
            c.drawString(42,y,'Portfolio');c.linkURL('https://example.invalid/portfolio',(42,y-2,85,y+10));y-=25
        for section in range(3):
            c.setFont('Helvetica-Bold',12);c.drawString(42,y,['EXPERIENCE','PROJECTS','EDUCATION'][section]);y-=18
            c.setFont('Helvetica-Bold',10);c.drawString(42,y,'Example Systems | Software Engineer');c.drawRightString(w-42,y,'Jan 2022 - Dec 2024');y-=15
            c.setFont('Helvetica',10)
            for line in range(7):
                c.drawString(48,y,f'- Synthetic task {section+1}.{line+1}: implemented a queue using C++ and C#; tested .NET and Node.js.');y-=15
            y-=12
        c.showPage()
    c.save()

def run(root):
    root=Path(root);root.mkdir(parents=True,exist_ok=True)
    for name,size,pages in [('letter-one',letter,1),('a4-two',A4,2)]:
        draw_resume(root/(name+'.pdf'),size,pages)
    c=canvas.Canvas(str(root/'columns.pdf'),pagesize=letter)
    for x,y,t in [(45,720,'LEFT_ONE'),(340,720,'RIGHT_ONE'),(45,700,'LEFT_TWO'),(340,700,'RIGHT_TWO')]:c.drawString(x,y,t)
    c.save()
    c=canvas.Canvas(str(root/'hidden.pdf'),pagesize=letter);c.drawString(45,720,'Visible synthetic text');c.setFillColorRGB(1,1,1);c.drawString(45,700,'HIDDEN_SENTINEL');c.save()
    doc=Document();doc.sections[0].header.paragraphs[0].text=TOKENS[0]+' | '+TOKENS[1];doc.add_heading('EXPERIENCE',level=1);doc.add_paragraph('Example Systems | Software Engineer | Jan 2022');doc.add_paragraph('C++ C# .NET Node.js');doc.save(root/'header.docx')
    body='\n'.join(p.text for p in Document(root/'header.docx').paragraphs)
    subprocess.run(['libreoffice','-env:UserInstallation=file://'+str(root/'lo-profile'),'--headless','--convert-to','pdf','--outdir',str(root),str(root/'header.docx')],check=True,capture_output=True,timeout=60)
    report={p.stem:pdf_probe(p) for p in sorted(root.glob('*.pdf'))}
    report['docx_body_only_contact_found']=TOKENS[1] in body
    print(json.dumps(report,indent=2))
    return report

if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='resume-parser-') as root:
        run(root)

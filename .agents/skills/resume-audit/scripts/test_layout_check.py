"""Generate synthetic PDFs to exercise geometry cues without candidate data."""
import tempfile
from pathlib import Path
import fitz
from layout_check import inspect


def run():
    cases = [
        ('balanced',[(45,70,'A readable line'),(45,90,'Another readable line'),(45,720,'Last line')],{'large-internal-gap-review'}),
        ('tight',[(10,70,'Tight left margin')],{'tight-visible-margin'}),
        ('overlap',[(45,70,'Overlapping text'),(45,73,'Different text')],{'overlapping-text-review'}),
        ('stranded',[(45,70,'EXPERIENCE')],{'stranded-section-heading'}),
        ('heading-gap',[(45,70,'EXPERIENCE'),(45,81,'Entry details')],{'heading-to-body-gap-review'}),
        ('empty',[],{'no-extractable-lines'}),
        ('short-tail',[(45,70,'A very long first line of a bullet with several words'),(45,83,'tail')],{'short-wrap-tail-review'}),
        ('dense',[(45,70,'A longer line with text'),(45,80,'Second line has text')],{'dense-line-pitch-review'}),
        ('white',[(45,70,'White text')],{'white-text-review'}),
        ('invisible',[(45,70,'Invisible text')],{'invisible-text-review'}),
    ]
    with tempfile.TemporaryDirectory() as tmp:
        for name,lines,required in cases:
            path=Path(tmp)/(name+'.pdf')
            with fitz.open() as doc:
                page=doc.new_page(width=612,height=792)
                if name in ('short-tail','dense'):
                    # One text operation preserves the paragraph's block membership.
                    page.insert_text((45,70),'\n'.join(x[2] for x in lines),fontsize=10,lineheight=1.0 if name=='dense' else 1.3)
                else:
                    for x,y,t in lines:
                        page.insert_text((x,y),t,fontsize=10,color=(1,1,1) if name=='white' else (0,0,0),render_mode=3 if name=='invisible' else 0)
                doc.save(path)
            actual=set(inspect(path)['pages'][0]['flags'])
            assert required <= actual,(name,actual,required)
            if name=='balanced':
                assert 'tight-visible-margin' not in actual and 'overlapping-text-review' not in actual
            print(name+': PASS')
    print(f'{len(cases)}/{len(cases)} geometry cases passed')


if __name__ == '__main__':
    run()

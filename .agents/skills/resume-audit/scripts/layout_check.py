"""Measure visible-text geometry in a local PDF; review cues, not a visual certification."""
import argparse
import json
import re
import statistics
from pathlib import Path

import fitz

HEADINGS = {'education', 'experience', 'work experience', 'professional experience', 'projects', 'technical projects', 'skills', 'technical skills', 'achievements', 'awards', 'certifications', 'summary', 'professional summary', 'publications', 'open source', 'leadership'}


def inspect(path, margin=36, gap=36, min_pitch=1.05):
    report = []
    with fitz.open(path) as doc:
        if not doc.is_pdf or doc.needs_pass:
            raise ValueError('Unreadable PDF')
        for page in doc:
            lines = []
            flags = set()
            for bi, block in enumerate(page.get_text('dict')['blocks']):
                for line in block.get('lines', []):
                    spans = [s for s in line['spans'] if s['text'].strip()]
                    if not spans:
                        continue
                    rect = fitz.Rect(line['bbox']) * page.rotation_matrix
                    text = ''.join(s['text'] for s in line['spans']).strip()
                    size = max(s['size'] for s in spans)
                    lines.append((rect, text, size, bi))
                    if any(s.get('color') == 0xffffff for s in spans):
                        flags.add('white-text-review')
            if not lines:
                report.append({'page': page.number + 1, 'flags': ['no-extractable-lines']})
                continue
            lines.sort(key=lambda x: (x[0].y0, x[0].x0))
            bounds = fitz.Rect(lines[0][0])
            for rect, _, _, _ in lines:
                bounds |= rect
            r = page.rect
            spaces = {'top': bounds.y0-r.y0, 'bottom': r.y1-bounds.y1, 'left': bounds.x0-r.x0, 'right': r.x1-bounds.x1}
            if min(spaces.values()) < margin - .5:
                flags.add('tight-visible-margin')
            if min(spaces.values()) < -.5:
                flags.add('outside-page-text')
            if abs(spaces['top']-spaces['bottom']) > 36:
                flags.add('vertical-balance-review')
            pitches, gaps = [], []
            for i, (a, t, s, b) in enumerate(lines):
                for c, _, _, _ in lines[i+1:]:
                    if c.y0 >= a.y1:
                        break
                    inter = a & c
                    if inter.get_area() > .25 * min(a.get_area(), c.get_area()):
                        flags.add('overlapping-text-review')
                if i+1 == len(lines):
                    if t.casefold().rstrip(':') in HEADINGS:
                        flags.add('stranded-section-heading')
                    continue
                c, u, z, cb = lines[i+1]
                pitch = c.y0-a.y0
                separation = c.y0-a.y1
                if pitch > 1:
                    gaps.append(max(0, separation))
                # Same text block, similar font, horizontally overlapping lines.
                horizontal = max(0, min(a.x1,c.x1)-max(a.x0,c.x0))
                if b == cb and abs(s-z) <= .5 and pitch > 1 and horizontal > 0:
                    pitches.append(pitch)
                    if pitch < min_pitch*max(s,z):
                        flags.add('dense-line-pitch-review')
                    if len(u.split()) <= 3 and c.width < .23*a.width and not re.match(r'^[-•▪*]',u):
                        flags.add('short-wrap-tail-review')
                if t.casefold().rstrip(':') in HEADINGS and 0 < pitch and separation < 1:
                    flags.add('heading-to-body-gap-review')
            if gaps and max(gaps) > gap:
                flags.add('large-internal-gap-review')
            for trace in page.get_texttrace():
                if trace.get('type') == 3 or trace.get('opacity', 1) < .05:
                    flags.add('invisible-text-review')
            report.append({'page': page.number+1, 'line_count': len(lines),
                           'visible_margins_pt': {k: round(v,2) for k,v in spaces.items()},
                           'median_same_block_pitch_pt': round(statistics.median(pitches),2) if pitches else None,
                           'max_internal_gap_pt': round(max(gaps),2) if gaps else None,
                           'flags': sorted(flags)})
    return {'status': 'REVIEW REQUIRED', 'pages': report,
            'limitations': 'Text bounding boxes can overstate overlap. Column order, complex scripts, glyph clipping, decorative objects and actual legibility require full-page render review. Whitespace cues are not hiring rules.'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('pdf', type=Path)
    p.add_argument('--margin',type=float,default=36)
    p.add_argument('--gap',type=float,default=36)
    p.add_argument('--min-pitch',type=float,default=1.05)
    a = p.parse_args()
    try:
        if min(a.margin,a.gap,a.min_pitch)<0:
            raise ValueError('Invalid thresholds')
        result=inspect(a.pdf,a.margin,a.gap,a.min_pitch)
    except Exception as exc:
        print(json.dumps({'status':'NOT TESTED','error_type':type(exc).__name__}))
        return 2
    print(json.dumps(result,indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

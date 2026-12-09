"""Read-only editorial evidence gate. No source text is rewritten or published."""
import argparse
import hashlib
import json
import re
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

EVENT_TYPES = {'learning', 'achievement', 'announcement', 'creation', 'implementation',
               'release', 'improvement', 'external_contribution', 'planned'}
SOURCE_TYPES = {'journal', 'github_commit', 'github_release', 'github_pr', 'linkedin_public'}
def digest(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()

def valid_date(value):
    try:
        return isinstance(value, str) and date.fromisoformat(value).isoformat() == value
    except ValueError:
        return False

def audit_journal(posts):
    groups = defaultdict(list)
    for record in posts:
        day = record.get('day')
        if type(day) is int and day > 0:
            groups[(day-1)//100].append(record)
    duplicate_days = sorted(d for d,n in Counter(p.get('day') for p in posts if type(p.get('day')) is int).items() if n > 1)
    samples = []
    for chapter, entries in sorted(groups.items()):
        entries = sorted(entries,key=lambda p:(p['day'],str(p.get('date',''))))
        for idx in sorted({0,len(entries)//2,len(entries)-1}):
            p = entries[idx]
            content = p.get('content')
            samples.append({'chapter':chapter+1,'day':p['day'],'date':p.get('date'),
                            'date_valid':valid_date(p.get('date')),
                            'has_content':isinstance(content,str) and bool(content.strip()),
                            'ambiguous_day':p['day'] in duplicate_days})
    return {'records':len(posts),'chapters':len(groups),'sample_count':len(samples),
            'duplicate_days':duplicate_days,'samples':samples}

def validate_draft(draft, posts):
    """Validate source identity, date and exact support; human judgement remains required."""
    errors = []
    index = defaultdict(list)
    for post in posts:
        if isinstance(post.get('content'),str):
            index[digest(post['content'])].append(post)
    seen = set()
    for entry in draft:
        ident = entry.get('id')
        if not isinstance(ident,str) or not ident or ident in seen:
            errors.append('missing or duplicate entry id')
        seen.add(ident)
        kind=entry.get('event_type')
        if kind not in EVENT_TYPES:
            errors.append(f'{ident}: unknown event type')
        if not valid_date(entry.get('event_date')):
            errors.append(f'{ident}: invalid event date')
        if entry.get('state') != 'draft':
            errors.append(f'{ident}: automated tooling accepts drafts only')
        if not isinstance(entry.get('title'),str) or not entry['title'].strip():
            errors.append(f'{ident}: missing title')
        claims = entry.get('claims')
        if not isinstance(claims,list) or not claims:
            errors.append(f'{ident}: missing atomic claims')
            continue
        for claim in claims:
            if not isinstance(claim.get('text'),str) or not claim['text'].strip():
                errors.append(f'{ident}: missing claim text')
            sources=claim.get('sources')
            if not isinstance(sources,list) or not sources:
                errors.append(f'{ident}: claim without source')
                continue
            for src in sources:
                if not valid_date(src.get('source_date')):
                    errors.append(f'{ident}: invalid source date')
                if src.get('type') not in SOURCE_TYPES:
                    errors.append(f'{ident}: private or unknown source type')
                    continue
                if src.get('type')=='journal':
                    matches=index.get(src.get('content_sha256'),[])
                    matches=[p for p in matches if p.get('day')==src.get('day') and p.get('date')==src.get('source_date')]
                    excerpt=src.get('excerpt')
                    if not isinstance(excerpt,str) or not excerpt.strip() or not any(excerpt in p['content'] for p in matches):
                        errors.append(f'{ident}: journal evidence mismatch')
                else:
                    url=src.get('url','')
                    parsed=urlsplit(url) if isinstance(url,str) else urlsplit('')
                    if parsed.scheme!='https' or parsed.hostname not in {'github.com','www.linkedin.com','linkedin.com'}:
                        errors.append(f'{ident}: invalid source URL')
                    # External proof needs manual verification, never inferred from a URL.
                    if src.get('review_required') is not True:
                        errors.append(f'{ident}: external evidence must be marked for review')
            if kind=='release' and not any(src.get('type')=='github_release' for src in sources):
                errors.append(f'{ident}: release claim requires a release source')
        if kind=='planned' and entry.get('completed') is not False:
            errors.append(f'{ident}: planned work cannot be marked complete')
    return errors

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--journal',type=Path,default=Path('src/data/linkedin-posts.json'))
    parser.add_argument('--draft',type=Path)
    args=parser.parse_args()
    posts=json.loads(args.journal.read_text(encoding='utf-8'))
    report=audit_journal(posts)
    if args.draft:
        report['draft_errors']=validate_draft(json.loads(args.draft.read_text(encoding='utf-8')),posts)
    print(json.dumps(report,indent=2))
    if report['sample_count']<30 or report.get('draft_errors'):
        raise SystemExit(1)
if __name__=='__main__':
    main()

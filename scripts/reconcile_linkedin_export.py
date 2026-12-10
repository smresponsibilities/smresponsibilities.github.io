"""Reconcile an official LinkedIn Shares.csv export; dry-run unless --apply."""
import argparse
import csv
import json
import os
import re
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from linkedin_identity import post_identity

DAYS = set(range(1256,1295)) | {1248,1249,1250,1252}

def clean(body):
    # LinkedIn export inserts literal quote separators between lines.
    return body.replace('\r\n','\n').replace('"\n"','\n').strip()

def reconcile(existing, rows):
    days = {p['day'] for p in existing}
    ids = {post_identity(p.get('url')) for p in existing} - {None}
    additions = []
    candidates = {}
    for row in rows:
        body = clean(row['ShareCommentary'])
        tags = set(map(int,re.findall(r'#day(\d+)\b',body,re.I)))
        if len(tags)!=1 or not re.search(r'#(?:1001|2002)daysofcode\b',body,re.I):
            continue
        day = tags.pop()
        if day not in DAYS or day in days:
            continue
        url = row['ShareLink']
        key = post_identity(url)
        if not key or key in ids:
            continue
        stamp = datetime.strptime(row['Date'],'%Y-%m-%d %H:%M:%S').replace(tzinfo=timezone.utc)
        record = dict(day=day,date=stamp.date().isoformat(),url=url,content=body,
                      publishedAt=stamp.isoformat().replace('+00:00','Z'),discoverySource='linkedin_export')
        # Multiple distinct posts for one missing day are ambiguous. Never let CSV order
        # decide which original record becomes the canonical journal entry.
        candidates.setdefault(day, {}).setdefault(key, record)
    for day, records in sorted(candidates.items()):
        if len(records) != 1:
            continue
        key, record = next(iter(records.items()))
        if key in ids:
            continue
        additions.append(record)
        ids.add(key)
    return sorted(additions,key=lambda p:p['day'])

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('csv',type=Path)
    parser.add_argument('--archive',type=Path,default=Path('src/data/linkedin-posts.json'))
    group=parser.add_mutually_exclusive_group()
    group.add_argument('--dry-run',action='store_true')
    group.add_argument('--apply',action='store_true')
    args=parser.parse_args()
    raw=args.archive.read_text(encoding='utf-8')
    existing=json.loads(raw)
    with args.csv.open(encoding='utf-8-sig',newline='') as f:
        additions=reconcile(existing,csv.DictReader(f))
    print(json.dumps({'count':len(additions),'days':[p['day'] for p in additions]}))
    if args.apply and additions:
        prefix=raw.rstrip()
        if not prefix.endswith(']'):
            raise ValueError('Invalid archive')
        updated=prefix[:-1].rstrip()+(',\n' if existing else '\n')+json.dumps(additions,ensure_ascii=False,indent=2)[2:-2]+'\n]\n'
        assert json.loads(updated)==existing+additions
        with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',dir=args.archive.parent,delete=False) as f:
            f.write(updated)
            f.flush()
            os.fsync(f.fileno())
        os.replace(f.name,args.archive)

if __name__=='__main__':
    main()

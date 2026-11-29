import json, os, re, tempfile
from pathlib import Path
from datetime import datetime, timezone
import requests
from linkedin_content import verified_post
from linkedin_identity import canonical_url, post_identity, same_source

def fetch(url):
    from urllib.parse import urljoin, urlsplit
    for hop in range(6):
        normalized = canonical_url(url)
        if not normalized:
            raise ValueError('VALIDATION_FAILED: redirect URL not allowed')
        url = normalized
        with requests.get(url, headers={'User-Agent':'Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36'}, timeout=15, allow_redirects=False, stream=True) as r:
            if r.is_redirect:
                if hop == 5: raise ValueError('VALIDATION_FAILED: redirect limit exceeded')
                url = urljoin(url, r.headers['Location'])
                continue
            print(f'HTTP hop {hop}: status={r.status_code}, host={urlsplit(url).hostname}')
            r.raise_for_status()
            if not post_identity(url): raise ValueError('VALIDATION_FAILED: final URL is not a supported post')
            data = bytearray()
            for chunk in r.iter_content(65536):
                data.extend(chunk)
                if len(data)>2000000: raise ValueError('VALIDATION_FAILED')
            return data.decode('utf-8'), url
    raise ValueError('VALIDATION_FAILED')

def ingest(posts, urls, loader=fetch, archived_days=None):
    def remember(record):
        if archived_days is not None:
            archived_days.add(record['day'])
    outcomes = []
    for url in dict.fromkeys(urls):
        try:
            if not canonical_url(url): raise ValueError('VALIDATION_FAILED')
            existing = next((p for p in posts if same_source(url,p.get('url'))), None)
            if existing is not None:
                remember(existing)
                outcomes.append((url,'ALREADY_ARCHIVED')); continue
            markup, final = loader(canonical_url(url))
            final = canonical_url(final)
            if not post_identity(final): raise ValueError('VALIDATION_FAILED')
            if post_identity(url) and post_identity(url)!=post_identity(final):
                raise ValueError('VALIDATION_FAILED')
            record = verified_post(markup, final)
            existing = next((p for p in posts if same_source(record['url'],p.get('url'))), None)
            if existing is not None:
                remember(existing)
                outcomes.append((url,'ALREADY_ARCHIVED')); continue
            record['date'] = datetime.fromisoformat(record['publishedAt'].replace('Z','+00:00')).astimezone(timezone.utc).date().isoformat()
            record['discoverySource']='direct_url'
            posts.append(record)
            remember(record)
            outcomes.append((url,'IMPORTED'))
        except Exception as exc:
            print('Ingestion diagnostic:', type(exc).__name__, str(exc).splitlines()[0][:300] if str(exc) else 'no detail')
            outcomes.append((url,'REJECTED_AUTHOR' if str(exc)=='REJECTED_AUTHOR' else 'VALIDATION_FAILED'))
    return outcomes

def main():
    path=Path('src/data/linkedin-posts.json')
    posts=json.loads(path.read_text(encoding='utf8'))
    urls=[u.strip() for u in re.split(r'[\n,]+',os.getenv('POST_URL','')+'\n'+os.getenv('POST_URLS','')) if u.strip()]
    if not urls or len(urls)>100: raise SystemExit('Provide 1–100 URLs')
    archived_days=set()
    results=ingest(posts,urls,archived_days=archived_days)
    if any(status=='IMPORTED' for _,status in results):
        with tempfile.NamedTemporaryFile(mode='w',encoding='utf8',dir=path.parent,delete=False) as f:
            json.dump(posts,f,ensure_ascii=False,indent=2)
            f.flush(); os.fsync(f.fileno())
        os.replace(f.name,path)
    print('Verified archived days:', sorted(archived_days))
    if os.getenv('ARCHIVED_DAYS_FILE'):
        Path(os.environ['ARCHIVED_DAYS_FILE']).write_text(json.dumps(sorted(archived_days)), encoding='utf8')
    for url,status in results:
        print(status,repr(url))
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf8') as f:
            for url,status in results:
                f.write('- '+status+' '+repr(url).replace('<','&lt;').replace('>','&gt;')+'\n')

if __name__=='__main__': main()

import json
import os
import re
import subprocess
import sys
from pathlib import Path

def archived_days(path=Path('src/data/linkedin-posts.json')):
    return {p['day'] for p in json.loads(path.read_text(encoding='utf8'))}

def close_archived(days, archived, run=subprocess.run):
    eligible = set(days) & archived
    if not eligible:
        return []
    result = run(['gh','api','--paginate','--slurp','repos/{owner}/{repo}/issues?state=open&labels=daily-post&per_page=100'], check=True, capture_output=True, text=True)
    closed = []
    for page in json.loads(result.stdout):
        for issue in page:
            match = re.fullmatch(r'Day (\d+)', issue['title'])
            if 'pull_request' in issue or not match or int(match[1]) not in eligible:
                continue
            run(['gh','issue','close',str(issue['number']),'--reason','completed'], check=True)
            closed.append(issue['number'])
    return closed

def main():
    archived = archived_days()
    if sys.argv[1] == 'archived':
        return 0 if int(sys.argv[2]) in archived else 1
    if sys.argv[1] == 'close':
        days = json.loads(Path(os.environ['ARCHIVED_DAYS_FILE']).read_text(encoding='utf8'))
        print('Closed archived issues:', close_archived(days, archived))
        return 0
    raise ValueError('Unknown command')

if __name__ == '__main__':
    try:
        sys.exit(main())
    except Exception as exc:
        print(exc, file=sys.stderr)
        sys.exit(2)

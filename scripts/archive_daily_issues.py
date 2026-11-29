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
    print('Requested archived days:', sorted(days))
    if not eligible:
        print('No verified archived days to search; leaving issues open')
        return []
    for day in sorted(eligible):
        print(f'Searching open daily-post issue: Day {day}')
    matched = set()
    result = run(['gh','api','--paginate','--slurp','repos/{owner}/{repo}/issues?state=open&labels=daily-post&per_page=100'], check=True, capture_output=True, text=True)
    closed = []
    for page in json.loads(result.stdout):
        for issue in page:
            match = re.fullmatch(r'Day (\d+)', issue['title'])
            if 'pull_request' in issue or not match or int(match[1]) not in eligible:
                continue
            run(['gh','issue','close',str(issue['number']),'--reason','completed'], check=True)
            closed.append(issue['number'])
            matched.add(int(match[1]))
            print(f'Closed issue #{issue["number"]}: Day {match[1]}')
    for day in sorted(eligible - matched):
        print(f'No matching open daily-post issue for Day {day}')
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

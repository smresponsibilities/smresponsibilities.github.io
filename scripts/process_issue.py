import os, re, json, subprocess, sys
from datetime import date, timedelta
import requests
from linkedin_content import extract_public_text
from linkedin_identity import same_source

body = os.environ.get('ISSUE_BODY', '') or ''
title = os.environ.get('ISSUE_TITLE', '')
num = os.environ.get('ISSUE_NUMBER', '')

def say(msg, fail=False):
    if num:
        subprocess.run(['gh', 'issue', 'comment', num, '--body', msg])
        if fail:
            subprocess.run(['gh', 'issue', 'edit', num, '--add-label', 'needs-manual'])
            sys.exit(1)
    else:
        print(msg)
        if fail:
            sys.exit(1)

if os.environ.get('ISSUE_STATE_REASON') == 'not_planned':
    print('Not planned, skipping')
    sys.exit(0)

m = re.search(r'Day\s+(\d+)', title)
if not m:
    say('Issue title must look like "Day 1243".', True)
day = int(m.group(1))
path = 'src/data/linkedin-posts.json'
with open(path, encoding='utf-8') as file:
    posts = json.load(file)
if os.environ.get('ISSUE_EVENT_ACTION') == 'closed' and any(p.get('day') == day for p in posts):
    print('Already archived, skipping')
    sys.exit(0)
d = (date(2026, 10, 1) + timedelta(days=day - 1238)).isoformat()

# 1. Parse GLITCH / SKIPPED / EASTER_EGG / COMMENT
easter_egg = None
if re.search(r'^\s*(?:GLITCH|SKIPPED|EASTER_EGG)(?:\s*:\s*[^\r\n]*)?\s*$', body, re.IGNORECASE | re.MULTILINE):
    glitch_m = re.search(r'(?:GLITCH|SKIPPED|EASTER_EGG|COMMENT):\s*([^\r\n]+(?:\n[^\r\n]+)*)', body, re.IGNORECASE)
    raw_glitch = glitch_m.group(1).strip() if glitch_m else ""
    # Strip any next keyword sections
    raw_glitch = re.split(r'\n\s*(?:MANUAL|MILESTONE|https?://)', raw_glitch, flags=re.IGNORECASE)[0].strip()
    easter_egg = raw_glitch if raw_glitch else f"Where did Day {day} go? Skipped to align challenge count!"

# 2. Parse MILESTONE
milestone = None
milestone_m = re.search(r'MILESTONE:\s*([^\r\n]+)', body, re.IGNORECASE)
if milestone_m:
    milestone = milestone_m.group(1).strip()
elif day % 100 == 0 or day == 1 or day == 1001 or day == 2002:
    milestone = f"Day {day} Milestone"

# 3. Parse LinkedIn URL
url = None
u = re.search(r'(https?://(?:www\.)?linkedin\.com/(?:posts|feed/update)[^\s)]+|https?://lnkd\.in/[^\s)]+)', body)
if u:
    url = u.group(1)

# 4. Parse CONTENT (Manual or fetched from LinkedIn)
content = None
man_m = re.search(r'MANUAL:\s*\n([\s\S]+)', body, re.IGNORECASE)
if man_m:
    raw_man = man_m.group(1).strip()
    # Strip MILESTONE or GLITCH if placed after MANUAL
    raw_man = re.split(r'\n\s*(?:GLITCH|SKIPPED|MILESTONE):', raw_man, flags=re.IGNORECASE)[0].strip()
    if len(raw_man) > 10:
        content = raw_man

manual_provided = bool(content)
if not content and url:
    try:
        r = requests.get(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}, timeout=12)
        r.raise_for_status()
        if '/authwall' in str(r.url):
            say('LinkedIn redirected to a login page. Add a MANUAL: block instead.', True)
        content, source = extract_public_text(r.text)
        if not content or source != 'json_ld_articleBody':
            say(f'LinkedIn returned only an unverified public preview ({source}); add the complete text in MANUAL: instead.', True)
        if not re.search(rf'(?i)(?:^|\s)#day{day}\b', content):
            say(f'LinkedIn body does not contain exact #day{day}; verify the URL or add a MANUAL: block.', True)
    except Exception as e:
        say(f'Fetch failed: {e}', True)
    if not content and not easter_egg:
        say('LinkedIn gave no description. Add a MANUAL: block or GLITCH and close again.', True)

# Fallback content if only GLITCH is specified
if not content and easter_egg:
    content = f"Glitch: {easter_egg}"

if not content and not easter_egg:
    say('No LinkedIn URL, no MANUAL: text, and no GLITCH declaration in the issue body. Edit the body and close again.', True)

day_matches = [p for p in posts if p.get('day') == day]
url_match = next((p for p in posts if url and same_source(url, p.get('url'))), None)

# Never rewrite a different day's original post or silently replace one of
# several legitimate entries sharing a day number.
if url_match is not None and url_match.get('day') != day:
    say(f'This LinkedIn URL already belongs to Day {url_match["day"]}; review before changing it.', True)
if url_match is not None:
    rec = url_match
elif url:
    # A different URL identifies a separate publication even on the same day.
    # Keep all original entries rather than replacing the first matching day.
    rec = next((p for p in day_matches if not p.get('url')), None)
    if rec is None:
        rec = {'day': day}
        posts.append(rec)
elif len(day_matches) > 1:
    say(f'Day {day} has {len(day_matches)} posts. Add the exact LinkedIn URL to select an entry; no data was changed.', True)
elif day_matches:
    rec = day_matches[0]
else:
    rec = {'day': day}
    posts.append(rec)

# Public metadata cannot silently downgrade an already archived manual or
# historical record. A valid MANUAL: block may always upgrade a public excerpt.
# Retain curated historical fields and status when the URL already exists.
keep_existing_text = (
    url_match is not None and bool(rec.get('content')) and
    rec.get('contentStatus') != 'public_excerpt_unverified' and
    not manual_provided and not easter_egg
)
if keep_existing_text:
    print(f'Existing authoritative or historical Day {day} text preserved; no public preview downgrade.')
    rec['date'] = rec.get('date') or d
else:
    rec.update({'date': rec.get('date') or d, 'content': content})
    rec['contentStatus'] = 'manual' if manual_provided or easter_egg else 'public_json_ld'
if url and not rec.get('url'):
    rec['url'] = url
# Preserve an existing source permalink when the supplied URL is merely
# another representation of the same activity (e.g. encoded feed URN).
if easter_egg:
    rec['easterEgg'] = easter_egg
else:
    rec.pop('easterEgg', None)
if milestone:
    rec['milestone'] = milestone

posts.sort(key=lambda p: p['day'])
temp_path = path + '.tmp'
with open(temp_path, 'w', encoding='utf-8') as file:
    json.dump(posts, file, indent=2, ensure_ascii=False)
    file.flush()
    os.fsync(file.fileno())
os.replace(temp_path, path)

# Build summary comment
tags = []
if url:
    tags.append('URL')
if easter_egg:
    tags.append(f'Glitch: "{easter_egg[:40]}..."' if len(easter_egg) > 40 else f'Glitch: "{easter_egg}"')
if milestone:
    tags.append(f'Milestone: "{milestone}"')

tag_info = f" ({', '.join(tags)})" if tags else ""
say(f'Saved Day {day}{tag_info}. The site will redeploy.')

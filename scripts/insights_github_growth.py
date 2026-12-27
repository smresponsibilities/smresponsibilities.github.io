"""Bounded GitHub activity aggregates; identities are never persisted by this module."""
import datetime as dt
from collections import defaultdict
from urllib.parse import quote

DAYS = (7, 30, 90)
ROLES = ("pr_authors", "issue_authors", "reviewers", "commit_authors", "first_time_pr_authors", "merged_pr_authors")
GROUPS = ("external", "maintainer", "bot", "unknown")
MIN_PUBLIC = 5
PAGE_LIMIT = 100
REVIEW_PR_LIMIT = 8


def count_releasable(values, floor=MIN_PUBLIC):
    """Suppress positive small cells; omit complementary totals to prevent reconstruction."""
    n = len(values)
    if 0 < n < floor:
        return {"value": None, "state": "suppressed"}
    return {"value": n, "state": "sample"}


def stamp(value):
    if not isinstance(value, str):
        return None
    try:
        t = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
        return t.astimezone(dt.timezone.utc) if t.tzinfo else None
    except (ValueError, OverflowError):
        return None


def normalized_handle(record):
    if not isinstance(record, dict) or record.get("type") not in ("User", "Bot"):
        return None
    login = record.get("login")
    return login.lower() if isinstance(login, str) and login else None


def activity_summary(get, owner, name, commits, commit_error, as_of):
    """100 recent issues/PRs/commits and 100 reviews on at most 8 recently updated PRs.

    Final windows are UTC, exclude the current partial day, and are explicitly
    bounded samples. Unknown association or missing account is not external.
    """
    end = as_of.replace(hour=0, minute=0, second=0, microsecond=0)
    start = end - dt.timedelta(days=max(DAYS))
    slug = quote(name, safe="")
    base = f"/repos/{owner}/{slug}"
    identities = defaultdict(set)
    known_owner = set()
    events = defaultdict(list)
    unavailable = {role: False for role in ROLES}
    capped = dict.fromkeys(ROLES, False)
    malformed = defaultdict(bool)

    def sample(suffix, roles):
        response, err = get(base + suffix)
        valid = not err and isinstance(response, list)
        for role in roles:
            unavailable[role] = not valid
            capped[role] = valid and len(response) >= PAGE_LIMIT
        return response[:PAGE_LIMIT] if valid else []

    def add(role, actor, association, date):
        time = stamp(date)
        if not time:
            malformed[role] = True
            return
        if not start <= time < end:
            return
        login = normalized_handle(actor)
        if not login:
            # A missing login cannot contribute to a unique-account metric.
            malformed[role] = True
            return
        account_id = actor.get("id")
        identity = ("id", account_id) if type(account_id) is int and account_id > 0 else ("login", login)
        if login == owner.lower():
            known_owner.add(identity)
        label = "unknown"
        if actor["type"] == "Bot" or login.endswith("[bot]"):
            label = "bot"
        elif login == owner.lower() or association in {"OWNER", "MEMBER", "COLLABORATOR"}:
            label = "maintainer"
        elif association in {"CONTRIBUTOR", "FIRST_TIMER", "FIRST_TIME_CONTRIBUTOR", "NONE"}:
            label = "external"
        if label != "unknown":
            identities[identity].add(label)
        events[role].append((identity, time))

    pr_roles = ("pr_authors", "first_time_pr_authors", "merged_pr_authors")
    pulls = sample(f"/pulls?state=all&sort=updated&direction=desc&per_page={PAGE_LIMIT}", pr_roles)
    issues = sample(f"/issues?state=all&since={start.strftime('%Y-%m-%dT%H%%3A%M%%3A%SZ')}&per_page={PAGE_LIMIT}",
                    ("issue_authors",))
    for issue in issues:
        if isinstance(issue, dict) and "pull_request" not in issue:
            add("issue_authors", issue.get("user"), issue.get("author_association"), issue.get("created_at"))
    candidates = []
    for pr in pulls:
        if not isinstance(pr, dict):
            continue
        association = pr.get("author_association")
        add("pr_authors", pr.get("user"), association, pr.get("created_at"))
        if association in {"FIRST_TIMER", "FIRST_TIME_CONTRIBUTOR"}:
            add("first_time_pr_authors", pr.get("user"), association, pr.get("created_at"))
        if pr.get("merged_at"):
            add("merged_pr_authors", pr.get("user"), association, pr.get("merged_at"))
        updated = stamp(pr.get("updated_at"))
        number = pr.get("number")
        if updated and updated >= start and type(number) is int and number > 0:
            candidates.append(number)
    candidates = list(dict.fromkeys(candidates))
    capped["reviewers"] = len(candidates) > REVIEW_PR_LIMIT or capped["pr_authors"]
    unavailable["reviewers"] = unavailable["pr_authors"]
    for number in candidates[:REVIEW_PR_LIMIT]:
        rows, failure = get(f"{base}/pulls/{number}/reviews?per_page={PAGE_LIMIT}")
        if failure or not isinstance(rows, list):
            unavailable["reviewers"] = True
            continue
        capped["reviewers"] |= len(rows) >= PAGE_LIMIT
        for review in rows[:PAGE_LIMIT]:
            if isinstance(review, dict) and review.get("state") != "PENDING":
                add("reviewers", review.get("user"), review.get("author_association"), review.get("submitted_at"))

    unavailable["commit_authors"] = bool(commit_error) or not isinstance(commits, list)
    capped["commit_authors"] = isinstance(commits, list) and len(commits) >= PAGE_LIMIT
    for row in commits[:PAGE_LIMIT] if isinstance(commits, list) else []:
        if isinstance(row, dict):
            data = (row.get("commit") or {}).get("author") or {}
            add("commit_authors", row.get("author"), None, data.get("date"))

    def role_label(identity):
        # Explicit bot/owner evidence dominates. Other mixed association
        # evidence is reported as unknown, not treated as external.
        evidence = identities[identity]
        if "bot" in evidence:
            return "bot"
        if identity in known_owner:
            return "maintainer"
        if len(evidence) == 1:
            return next(iter(evidence))
        return "unknown"

    windows = {}
    for days in DAYS:
        begin = end - dt.timedelta(days=days)
        records = {}
        pooled = defaultdict(set)
        for role in ROLES:
            counts = defaultdict(set)
            for identity, time in events[role]:
                if time >= begin:
                    label = role_label(identity)
                    counts[label].add(identity)
                    pooled[label].add(identity)
            incomplete = unavailable[role] or capped[role] or malformed[role] or role == "reviewers"
            state = "unavailable" if unavailable[role] and (role != "reviewers" or not counts) else "partial" if incomplete else "bounded"
            records[role] = {
                "coverage": state,
                "groups": {g: count_releasable(counts[g]) if state != "unavailable" and (state != "partial" or counts[g])
                           else {"value": None, "state": "unavailable"} for g in GROUPS},
            }
        records["deduplicated_observed"] = {
            "coverage": "partial",
            "groups": {g: count_releasable(pooled[g]) if pooled[g] else {"value": None, "state": "unavailable"} for g in GROUPS},
        }
        windows[str(days)] = {"start": begin.date().isoformat(), "end_exclusive": end.date().isoformat(), "roles": records}
    return {"windows": windows, "review_pr_cap": REVIEW_PR_LIMIT, "endpoint_page_cap": PAGE_LIMIT,
            "minimum_public_positive_cell": MIN_PUBLIC}


def asset_sample(now, detail):
    assets = detail.get("assets") or {}
    allowed = {}
    for asset_id, asset in assets.items():
        count = asset.get("download_count")
        if type(count) is int and count >= 0 and str(asset_id).isdigit():
            allowed[str(asset_id)] = count
    return {"date": now[:10], "captured_at": now, "counters": allowed,
            "complete": len(assets) == len(allowed)}


def asset_intervals(samples):
    """Per stable asset deltas, never subtract totals across asset membership changes."""
    out = []
    by_day = {x.get("date"): x for x in samples if isinstance(x, dict) and x.get("date")}
    days = sorted(by_day)
    for day1, day2 in zip(days, days[1:]):
        a, b = by_day[day1], by_day[day2]
        first, last = stamp(a.get("captured_at")), stamp(b.get("captured_at"))
        old, new = a.get("counters") or {}, b.get("counters") or {}
        reason = None
        if not first or not last or last <= first or last - first > dt.timedelta(hours=36) or (last.date() - first.date()).days != 1:
            reason = "gap"
        elif not a.get("complete") or not b.get("complete"):
            reason = "partial"
        elif old.keys() != new.keys():
            reason = "asset_set_changed"
        elif any(type(old[k]) is not int or type(new[k]) is not int or new[k] < old[k] for k in old):
            reason = "counter_reset"
        out.append({"start": a.get("captured_at"), "end": b.get("captured_at"),
                    "state": reason or "observed_interval",
                    "downloads": None if reason else sum(new[k] - old[k] for k in old)})
    return out


def merge_dated(before, after, limit=96):
    by_day = {}
    for row in [*(before if isinstance(before,list) else []), *(after if isinstance(after,list) else [])]:
        if isinstance(row, dict) and isinstance(row.get("date"), str):
            day = row["date"]
            if day not in by_day or str(row.get("captured_at", "")) >= str(by_day[day].get("captured_at", "")):
                by_day[day] = row
    return [by_day[d] for d in sorted(by_day)[-limit:]]

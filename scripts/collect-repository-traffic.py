#!/usr/bin/env python3
"""Collect GitHub owner traffic snapshots without exposing credentials."""
import datetime as dt
import http.client
import json
import os
import time
from pathlib import Path
from urllib import error, request

OWNER = "smresponsibilities"
OUT = Path("public/insights/traffic.json")
TOKEN = os.environ.get("INSIGHTS_TRAFFIC_TOKEN", "")
if not TOKEN:
    raise SystemExit("Missing INSIGHTS_TRAFFIC_TOKEN secret (fine-grained Administration: read)")
def get(path):
    req = request.Request("https://api.github.com" + path, headers={
        "Authorization": "Bearer " + TOKEN,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "sm-portfolio-traffic-collector"})
    for attempt in range(3):
            try:
                with request.urlopen(req, timeout=25) as res:
                    return json.load(res), None
            except error.HTTPError as exc:
                return None, "HTTP " + str(exc.code)
            except (error.URLError, http.client.RemoteDisconnected, TimeoutError, ValueError) as exc:
                if attempt == 2:
                    raise
            time.sleep((2, 5, 10)[attempt])

repos = []
page = 1
while True:
    data, failure = get(f"/users/{OWNER}/repos?per_page=100&page={page}&type=owner")
    if failure:
        raise SystemExit("Could not list repositories: " + failure)
    if not isinstance(data, list):
        raise SystemExit("Unexpected repository list")
    repos += [r for r in data if r.get("owner", {}).get("login", "").lower() == OWNER and not r.get("fork")]
    if len(data) < 100:
        break
    page += 1
    if page > 10:
        raise SystemExit("Repository pagination exceeded safety bound")

existing = {}
if OUT.exists():
    try:
        existing = json.loads(OUT.read_text()).get("repositories", {})
        if not isinstance(existing, dict):
            raise ValueError("invalid repository history")
    except (OSError, ValueError, AttributeError) as exc:
        raise SystemExit("Refusing to overwrite unreadable historical traffic: " + str(exc))
now = dt.datetime.now(dt.timezone.utc).isoformat()
result = dict(existing)  # Never drop historical repositories, even if renamed/deleted/private.
for r in repos:
    name = r["name"]
    old = existing.get(name, {})
    entry = dict(old)
    entry.update({"url": r["html_url"], "updated_at": now, "errors": {}})
    for key, endpoint in (("views", "views"), ("clones", "clones"),
                          ("referrers", "popular/referrers"), ("paths", "popular/paths")):
        data, failure = get(f"/repos/{OWNER}/{name}/traffic/{endpoint}")
        if failure:
            entry["errors"][key] = failure
            if key in ("views", "clones"):
                entry[key] = old.get(key, {})
            else:
                entry[key] = old.get(key, [])
            continue
        if key in ("views", "clones"):
            # Merge by UTC day: GitHub returns rolling 14-day counts.
            # Today's value can be partial; retain the larger observed count.
            history = {x["timestamp"]: x for x in old.get(key, {}).get("daily", [])
                       if isinstance(x, dict) and "timestamp" in x}
            for day in data.get(key, []):
                stamp = day["timestamp"]
                previous = history.get(stamp, {})
                history[stamp] = {"timestamp": stamp,
                                  "count": max(day.get("count", 0), previous.get("count", 0)),
                                  "uniques": max(day.get("uniques", 0), previous.get("uniques", 0))}
            entry[key] = {"last14_count": data.get("count"),
                          "last14_uniques": data.get("uniques"),
                          "daily": [history[k] for k in sorted(history)]}
        else:
            # Preserve each dated observation; these API endpoints expose only a current snapshot.
            snapshots = old.get(key + "_history", [])
            if not isinstance(snapshots, list):
                snapshots = []
            if not snapshots or snapshots[-1].get("data") != data:
                snapshots.append({"captured_at": now, "data": data})
            entry[key + "_history"] = snapshots
            entry[key] = data
    result[name] = entry
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({"generated_at": now, "owner": OWNER,
                           "window": "GitHub rolling 14 days; daily history starts at first successful collection",
                           "repositories": result}, indent=2) + "\n")
print(f"Collected {len(result)} non-fork owned repositories; no credentials written.")

#!/usr/bin/env python3
"""Collect GitHub owner traffic snapshots without exposing credentials."""
import datetime as dt
import http.client
import json
import os
import argparse
import re
import time
from pathlib import Path
from urllib import error, request

from insights_github_growth import activity_summary, asset_intervals, asset_sample, merge_dated
from insights_site_growth import crate_history, website_reports

OWNER = "smresponsibilities"
OUT = Path("public/insights/traffic.json")
TOKEN = os.environ.get("INSIGHTS_TRAFFIC_TOKEN", "")

def get(path):
    req = request.Request("https://api.github.com" + path, headers={
        "Authorization": "Bearer " + TOKEN,
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "sm-portfolio-traffic-collector"})
    for attempt in range(3):
        try:
            with request.urlopen(req, timeout=25) as res:
                if res.status == 204:
                    return ([], None) if "/contributors" in path else (None, "HTTP 204 empty response")
                payload = res.read()
                if not payload.strip():
                    return None, "HTTP 200 empty response"
                try:
                    return json.loads(payload), None
                except (ValueError, UnicodeDecodeError):
                    return None, "HTTP 200 invalid JSON"
        except error.HTTPError as exc:
            code = exc.code
            retryable = code in (429, 500, 502, 503, 504)
            if code == 403:
                retryable = (exc.headers.get("Retry-After") is not None
                             or exc.headers.get("X-RateLimit-Remaining") == "0"
                             or "secondary rate limit" in str(exc).lower())
            if retryable and attempt < 2:
                retry_after = exc.headers.get("Retry-After")
                reset = exc.headers.get("X-RateLimit-Reset")
                wait = (2, 5, 10)[attempt]
                if retry_after:
                    try: wait = max(wait, min(60, int(retry_after)))
                    except ValueError: pass
                elif reset:
                    try: wait = max(wait, min(60, int(reset) - int(time.time())))
                    except ValueError: pass
                time.sleep(wait)
                continue
            return None, "HTTP " + str(code)
        except (error.URLError, http.client.RemoteDisconnected,
                TimeoutError, ValueError, OSError) as exc:
            if attempt == 2:
                return None, type(exc).__name__
            time.sleep((2, 5, 10)[attempt])
    return None, "API retry limit reached"

VERIFICATION_SUFFIXES = (".sha256", ".sha512", ".sha1", ".md5", ".sig", ".asc")
ARCHIVE_SUFFIXES = (".tar.gz", ".tar.xz", ".tar.bz2", ".tgz", ".zip", ".deb", ".rpm", ".dmg", ".exe", ".msi", ".msix", ".appimage", ".apk", ".ipa", ".pkg", ".7z", ".rar")

def classify_release_asset(name):
    basename = str(name or "").rsplit("/", 1)[-1].lower()
    if (basename.endswith(VERIFICATION_SUFFIXES)
            or "checksums" in basename or "sha256sums" in basename
            or "sha512sums" in basename):
        return "verification"
    if basename.endswith((".cdx.json", ".spdx.json", ".sbom.json", ".sbom.xml")) or "sbom" in basename:
        return "sbom"
    if basename.endswith(ARCHIVE_SUFFIXES):
        return "platform_archive"
    return "distributable_other"

def merge_history_snapshots(previous, fresh):
    """Merge concurrent observations without replacing more recent samples."""
    merged = dict(previous)
    for name, new in fresh.items():
        old = merged.get(name, {})
        out = dict(old)
        out.update(new)
        for key in ("metadata_history", "operational_history", "release_download_history", "package_download_history"):
            old_samples = old.get(key, [])
            new_samples = new.get(key, [])
            if not isinstance(old_samples, list): old_samples = []
            if not isinstance(new_samples, list): new_samples = []
            by_day = {x["date"]: x for x in old_samples if isinstance(x, dict) and x.get("date")}
            for x in new_samples:
                if isinstance(x, dict) and x.get("date"):
                    day = x["date"]
                    if day not in by_day or str(x.get("captured_at", "")) >= str(by_day[day].get("captured_at", "")):
                        by_day[day] = x
            if old_samples or new_samples:
                out[key] = [by_day[d] for d in sorted(by_day)]
        if "release_asset_samples" in new or "release_asset_samples" in old:
            series = merge_dated(old.get("release_asset_samples"), new.get("release_asset_samples"))
            out["release_asset_samples"] = series
            out["release_asset_intervals"] = asset_intervals(series)
        for key in ("views", "clones"):
            older = old.get(key) or {}
            newer = new.get(key) or {}
            history = {x["timestamp"]: x for x in older.get("daily", []) if isinstance(x, dict) and x.get("timestamp")}
            for x in newer.get("daily", []):
                if not isinstance(x, dict) or not x.get("timestamp"): continue
                prev = history.get(x["timestamp"], {})
                history[x["timestamp"]] = {"timestamp": x["timestamp"],
                    "count": max(x.get("count", 0), prev.get("count", 0)),
                    "uniques": max(x.get("uniques", 0), prev.get("uniques", 0))}
            if older or newer:
                out[key] = {**older, **newer, "daily": [history[d] for d in sorted(history)]}
        merged[name] = out
    return merged

def merge_from_file(path):
    if not path: return
    fresh = json.loads(OUT.read_text())
    base = json.loads(Path(path).read_text())
    # The fresh snapshot is authoritative for public membership; do not resurrect private repos.
    fresh["repositories"] = merge_history_snapshots(
        {k: v for k, v in base.get("repositories", {}).items() if k in fresh["repositories"]},
        fresh["repositories"])
    OUT.write_text(json.dumps(fresh, indent=2) + "\n")

def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--merge-from", type=Path, help="Merge new snapshot into freshly fetched public history")
    return parser.parse_args()

if __name__ == "__main__":
    args = parse_args()
    if args.merge_from:
        merge_from_file(args.merge_from)
        raise SystemExit(0)
    if not TOKEN:
        raise SystemExit("Missing INSIGHTS_TRAFFIC_TOKEN secret (fine-grained Administration: read)")

repos = []
page = 1
while True:
    data, failure = get(f"/users/{OWNER}/repos?per_page=100&page={page}&type=owner")
    if failure:
        raise SystemExit("Could not list repositories: " + failure)
    if not isinstance(data, list):
        raise SystemExit("Unexpected repository list")
    repos += [r for r in data if r.get("owner", {}).get("login", "").lower() == OWNER
              and r.get("private") is False and r.get("visibility", "public") == "public" and not r.get("fork")]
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
as_of = dt.datetime.now(dt.timezone.utc)
now = as_of.isoformat()
result = {}  # Public snapshot must not retain repositories no longer public.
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
    # Repository metadata from the same authenticated listing used for traffic.
    # Store daily snapshots, not just the current stars/forks/issues values.
    metadata = {
        "stars": r.get("stargazers_count"),
        "forks": r.get("forks_count"),
        "open_issues_and_prs": r.get("open_issues_count"),
        "size_kb": r.get("size"),
        "language": r.get("language"),
        "pushed_at": r.get("pushed_at"),
        "created_at": r.get("created_at"),
        "updated_at": r.get("updated_at"),
        "archived": r.get("archived"),
    }
    entry["metadata"] = metadata
    snapshots = old.get("metadata_history", [])
    if not isinstance(snapshots, list):
        snapshots = []
    today = now[:10]
    if not snapshots or snapshots[-1].get("date") != today:
        snapshots.append({"date": today, **metadata})
    else:
        snapshots[-1] = {"date": today, **metadata}
    entry["metadata_history"] = snapshots

    # The opt-in expansion excludes the explicitly out-of-scope job projects.
    growth_enabled = name.lower() not in {"jobscraper", "jobscraper_hourly", "jobscraper-next"}

    # Record operational metrics, preserving prior values on API failure.
    pulls, failure = get(f"/repos/{OWNER}/{name}/pulls?state=open&per_page=100")
    if failure or not isinstance(pulls, list):
        entry["errors"]["pulls"] = failure or "Unexpected pull response"
        entry["open_pull_requests"] = old.get("open_pull_requests")
    else:
        count = len(pulls)
        for p in range(2, 11):
            if len(pulls) < 100:
                break
            pulls, failure = get(f"/repos/{OWNER}/{name}/pulls?state=open&per_page=100&page={p}")
            if failure or not isinstance(pulls, list):
                entry["errors"]["pulls"] = failure or "Unexpected pull response"
                count = old.get("open_pull_requests")
                break
            count += len(pulls)
        if count >= 1000:
            entry["errors"]["pulls"] = "PR pagination limit reached; count unavailable"
            count = old.get("open_pull_requests")
        entry["open_pull_requests"] = count
    runs, failure = get(f"/repos/{OWNER}/{name}/actions/runs?per_page=100")
    if failure or not isinstance(runs, dict):
        entry["errors"]["actions"] = failure or "Unexpected Actions response"
        entry["ci"] = old.get("ci")
    else:
        completed = [x for x in runs.get("workflow_runs", []) if x.get("status") == "completed"]
        successes = sum(x.get("conclusion") == "success" for x in completed)
        entry["ci"] = {"sample_size": len(completed), "success_count": successes,
                       "success_rate": round(100 * successes / len(completed), 1) if completed else None}
    contributors, failure = get(f"/repos/{OWNER}/{name}/contributors?per_page=100")
    # GitHub can return HTTP 200 with an empty body for empty repositories.
    if failure == "ValueError" and r.get("size", 0) == 0:
        contributors, failure = [], None
    if failure or not isinstance(contributors, list):
        entry["errors"]["contributors"] = failure or "Unexpected contributors response"
        entry["contributors_sample"] = old.get("contributors_sample")
    else:
        entry["contributors_sample"] = {"count": len(contributors), "at_least": len(contributors) == 100}
    operations = old.get("operational_history", [])
    if not isinstance(operations, list):
        operations = []
    observation = {"date": today, "open_pull_requests": entry.get("open_pull_requests"),
                   "ci": entry.get("ci"), "contributors_sample": entry.get("contributors_sample")}
    if operations and operations[-1].get("date") == today:
        operations[-1] = observation
    else:
        operations.append(observation)
    entry["operational_history"] = operations

    # Commit activity: daily count of commits on the default branch during
    # GitHub's latest available 100-commit sample; never label it all-time.
    default_branch = r.get("default_branch", "main")
    commits, failure = get(
        f"/repos/{OWNER}/{name}/commits?sha={default_branch}&per_page=100")
    # GitHub returns 409 when a repository has no commits/default branch yet.
    if failure == "HTTP 409" and r.get("size", 0) == 0:
        commits, failure = [], None
    if failure or not isinstance(commits, list):
        entry["errors"]["commits"] = failure or "Unexpected commits response"
        entry["commit_activity"] = old.get("commit_activity")
    else:
        by_day = {}
        for commit in commits:
            stamp = ((commit.get("commit") or {}).get("committer") or {}).get("date")
            if stamp:
                day = stamp[:10]
                by_day[day] = by_day.get(day, 0) + 1
        previous_days = (old.get("commit_activity") or {}).get("by_day", {})
        merged_days = dict(previous_days) if isinstance(previous_days, dict) else {}
        for day, count in by_day.items():
            merged_days[day] = max(count, merged_days.get(day, 0))
        entry["commit_activity"] = {
            "sample_size": len(commits), "sample_limit": 100,
            "by_day": merged_days,
        }
    if growth_enabled:
        entry["github_activity"] = activity_summary(get, OWNER, name, commits, failure, as_of)
    # Package-registry counters are NOT inferred from clone counts.
    # GitHub release assets are tracked separately above.


    # Release assets are real download counters, not repository clones.
    # Fetch all pages (up to 10) so historical releases are included.
    releases = []
    release_failure = None
    for release_page in range(1, 11):
        page_data, release_failure = get(
            f"/repos/{OWNER}/{name}/releases?per_page=100&page={release_page}")
        if release_failure or not isinstance(page_data, list):
            release_failure = release_failure or "Unexpected releases response"
            break
        releases.extend(page_data)
        if len(page_data) < 100:
            break
    if not release_failure and len(releases) == 1000:
        release_failure = "Release pagination limit reached (1000); totals incomplete"
    if release_failure:
        entry["errors"]["releases"] = release_failure
        entry["releases"] = None   # An old asset list cannot establish current public visibility.
        if growth_enabled:
            entry["release_asset_samples"] = merge_dated(old.get("release_asset_samples"),
                [{"date": today, "captured_at": now, "complete": False, "counters": {}}])
            entry["release_asset_intervals"] = asset_intervals(entry["release_asset_samples"])
    else:
        assets = {}
        public_releases = [release for release in releases if release.get("draft") is False and release.get("published_at")]
        for release in public_releases:
            for asset in release.get("assets", []):
                asset_id = str(asset["id"])
                assets[asset_id] = {
                    "name": asset.get("name"),
                    "release": release.get("tag_name"),
                    "download_count": asset.get("download_count"),
                    "created_at": asset.get("created_at"),
                    "updated_at": asset.get("updated_at"),
                }
        total_downloads = sum(int(a.get("download_count") or 0) for a in assets.values())
        totals = {"platform_archive": 0, "distributable_other": 0, "verification": 0, "sbom": 0}
        for asset in assets.values():
            totals[classify_release_asset(asset.get("name"))] += int(asset.get("download_count") or 0)
        binary_downloads = totals["platform_archive"] + totals["distributable_other"]
        entry["releases"] = {
            "release_count": len(public_releases),
            "asset_count": len(assets),
            "download_count": total_downloads,
            "binary_downloads": binary_downloads,
            "distributable_downloads": binary_downloads,
            "platform_archive_downloads": totals["platform_archive"],
            "verification_downloads": totals["verification"],
            "sbom_downloads": totals["sbom"],
            "total_asset_downloads": total_downloads,
            "assets": assets,
        }
        history = old.get("release_download_history", [])
        if not isinstance(history, list):
            history = []
        sample = {"date": today, "downloads": total_downloads,
                  "total_asset_downloads": total_downloads,
                  "distributable_downloads": binary_downloads,
                  "binary_downloads": binary_downloads,
                  "platform_archive_downloads": totals["platform_archive"],
                  "release_count": len(public_releases), "asset_count": len(assets)}
        if not history or history[-1].get("date") != today:
            history.append(sample)
        else:
            history[-1] = sample
        entry["release_download_history"] = history
        if growth_enabled:
            entry["release_asset_samples"] = merge_dated(old.get("release_asset_samples"),
                                                          [asset_sample(now, entry["releases"])])
            entry["release_asset_intervals"] = asset_intervals(entry["release_asset_samples"])

    # Explicit registry mapping prevents falsely attributing similarly named packages.
    if name.lower() == "diypets":
        try:
            req = request.Request("https://crates.io/api/v1/crates/diypets",
                                  headers={"User-Agent": "portfolio-insights/1.0 (github.com/smresponsibilities)"})
            with request.urlopen(req, timeout=15) as response:
                crate = json.load(response)["crate"]
            package = {"registry": "crates.io", "name": "diypets",
                       "downloads": crate.get("downloads"),
                       "recent_downloads": crate.get("recent_downloads")}
            registry_daily = crate_history(crate, as_of)
            entry["package_daily_downloads"] = registry_daily
            if registry_daily["state"] == "unverified_package":
                entry["package_downloads"] = None
                entry["package_download_history"] = []
                result[name] = entry
                continue
            entry["package_downloads"] = package
            snapshots = old.get("package_download_history", [])
            if not isinstance(snapshots, list):
                snapshots = []
            sample = {"date": today, **package}
            if snapshots and snapshots[-1].get("date") == today:
                snapshots[-1] = sample
            else:
                snapshots.append(sample)
            entry["package_download_history"] = snapshots
        except (error.HTTPError, error.URLError, TimeoutError, ValueError, KeyError) as exc:
            entry["errors"]["crates.io"] = type(exc).__name__
            entry["package_downloads"] = old.get("package_downloads")
            entry["package_daily_downloads"] = {"state": "error", "reason": "fetch", "daily": []}
    result[name] = entry
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({"generated_at": now, "owner": OWNER,
                           "window": "GitHub rolling 14 days; daily history starts at first successful collection",
                           "website_reports": website_reports(as_of),
                           "repositories": result}, indent=2) + "\n")
print(f"Collected {len(result)} non-fork owned repositories; no credentials written.")

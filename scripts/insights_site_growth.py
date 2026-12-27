"""Only allowlisted daily aggregates leave these optional read-only providers."""
import datetime as dt
import http.client
import json
import os
from urllib import error, request
from urllib.parse import quote
import re

UA = "portfolio-insights/1.0 (https://github.com/smresponsibilities/smresponsibilities.github.io)"
HOST = "shivammahajan.com"
GSC_PROPERTIES = {f"sc-domain:{HOST}", f"https://{HOST}/"}
SUPPRESSION = 10
PUBLIC_DAYS = 28


class ProviderError(Exception):
    def __init__(self, code):
        super().__init__(code)
        self.code = code


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *_args, **_kwargs):
        return None


def fetch_json(url, token=None, body=None):
    headers = {"User-Agent": UA, "Accept": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if body is not None:
        headers["Content-Type"] = "application/json"
    try:
        req = request.Request(url, data=json.dumps(body).encode() if body is not None else None, headers=headers)
        with request.build_opener(NoRedirect()).open(req, timeout=15) as res:
            return json.loads(res.read(2_000_001).decode())
    except error.HTTPError as exc:
        raise ProviderError({401:"access",403:"access",404:"not_found",429:"quota"}.get(exc.code, "http")) from None
    except (error.URLError, TimeoutError, http.client.HTTPException):
        raise ProviderError("network") from None
    except (ValueError, KeyError, TypeError, AttributeError):
        raise ProviderError("response") from None


def metric_int(value):
    if isinstance(value, str) and re.fullmatch(r"[0-9]{1,16}", value):
        value = int(value)
    if type(value) is not int or not 0 <= value <= 9_007_199_254_740_991:
        raise ProviderError("response")
    return value


def gate(total, part):
    if part > total:
        raise ProviderError("response")
    if total < SUPPRESSION or 0 < part < SUPPRESSION or 0 < total - part < SUPPRESSION:
        return None, None, "suppressed"
    return total, part, "observed"


def compact_day(value):
    try:
        return dt.datetime.strptime(value, "%Y%m%d").date().isoformat()
    except (TypeError, ValueError):
        raise ProviderError("response") from None


def iso_day(value):
    try:
        day = dt.date.fromisoformat(value)
        if day.isoformat() != value:
            raise ValueError()
        return day
    except (TypeError, ValueError):
        raise ProviderError("response") from None


def daily_window(end, days=PUBLIC_DAYS):
    return [(end - dt.timedelta(days=i)).isoformat() for i in range(days - 1, -1, -1)]


def parse_ga4(payload, days, event=False):
    needed = ["eventCount"] if event else ["sessions", "engagedSessions"]
    if [m.get("name") for m in payload.get("dimensionHeaders", ())] != ["date"]:
        raise ProviderError("response")
    if [m.get("name") for m in payload.get("metricHeaders", ())] != needed:
        raise ProviderError("response")
    metadata = payload.get("metadata") or {}
    tainted = bool(metadata.get("subjectToThresholding") or metadata.get("dataLossFromOtherRow"))
    raw = payload.get("rows") or []
    if metric_int(payload.get("rowCount", 0)) != len(raw) or len(raw) > len(days):
        raise ProviderError("response")
    result = {}
    for row in raw:
        d = compact_day(row["dimensionValues"][0]["value"])
        if d not in days or d in result:
            raise ProviderError("response")
        values = [metric_int(v["value"]) for v in row["metricValues"]]
        if len(values) != len(needed):
            raise ProviderError("response")
        if tainted:
            result[d] = {"state": "provider_partial", **dict.fromkeys(needed)}
        elif event:
            result[d] = {"state": "observed" if values[0] >= SUPPRESSION else "suppressed",
                         "eventCount": values[0] if values[0] >= SUPPRESSION else None}
        else:
            total, engaged, state = gate(*values)
            result[d] = {"state": state, "sessions": total, "engagedSessions": engaged}
    return result, tainted


def parse_gsc(payload, days):
    result = {}
    rows = payload.get("rows", [])
    if not isinstance(rows, list) or len(rows) > len(days):
        raise ProviderError("response")
    for row in rows:
        d, = row["keys"]
        if d not in days or d in result:
            raise ProviderError("response")
        impressions, clicks, state = gate(metric_int(row["impressions"]), metric_int(row["clicks"]))
        result[d] = {"state": state, "impressions": impressions, "clicks": clicks}
    return result


def frame(rows, days, fields, extra_partial=False):
    """Only date buckets plus fixed columns; no response objects or identifiers."""
    daily = [{"date": d, **rows.get(d, {"state": "missing", **dict.fromkeys(fields)})} for d in days]
    observed = sum(r["state"] == "observed" for r in daily)
    return {"state": "available" if observed == len(days) and not extra_partial else "partial",
            "start": days[0], "end": days[-1], "returned_days": len(rows),
            "observed_days": observed, "daily": daily}


def website_reports(as_of, env=None, fetch=fetch_json):
    env = os.environ if env is None else env
    token = env.get("INSIGHTS_GOOGLE_ACCESS_TOKEN")
    result = {}
    # Provider dates are distinct. Avoid latest possibly incomplete days;
    # GA4 receives absolute dates interpreted in that property's timezone.
    ga_end = as_of.date() - dt.timedelta(days=3)
    from zoneinfo import ZoneInfo
    gsc_end = as_of.astimezone(ZoneInfo("America/Los_Angeles")).date() - dt.timedelta(days=3)
    ga_days, gsc_days = daily_window(ga_end), daily_window(gsc_end)
    property_id = env.get("INSIGHTS_GA4_PROPERTY_ID", "")
    gsc_property = env.get("INSIGHTS_GSC_PROPERTY", "")

    def wrap(configured, allowed, reader):
        if not configured:
            return {"state":"not_connected", "daily":[]}
        if not allowed:
            return {"state":"error", "reason":"property", "daily":[]}
        if not token:
            return {"state":"error", "reason":"authentication", "daily":[]}
        try:
            return reader()
        except ProviderError as exc:
            return {"state":"error", "reason":exc.code, "daily":[]}
        except (KeyError, ValueError, AttributeError, IndexError, TypeError, OverflowError):
            return {"state":"error", "reason":"response", "daily":[]}

    def ga(event=False):
        host = {"filter":{"fieldName":"hostName","stringFilter":{"matchType":"EXACT","value":HOST,"caseSensitive":False}}}
        where = host if not event else {"andGroup":{"expressions":[host,{"filter":{"fieldName":"eventName","stringFilter":
                 {"matchType":"EXACT","value":"insights_project_cta","caseSensitive":True}}}]}}
        fields = ["eventCount"] if event else ["sessions","engagedSessions"]
        body = {"dateRanges":[{"startDate":ga_days[0],"endDate":ga_days[-1]}],
                "dimensions":[{"name":"date"}], "metrics":[{"name":n} for n in fields],
                "dimensionFilter":where, "keepEmptyRows":False, "limit":str(PUBLIC_DAYS)}
        payload = fetch(f"https://analyticsdata.googleapis.com/v1beta/properties/{property_id}:runReport", token, body)
        rows, tainted = parse_ga4(payload, ga_days, event=event)
        return {**frame(rows, ga_days, fields, tainted), "date_basis":"GA4 property local date"}

    def gsc():
        body = {"startDate":gsc_days[0],"endDate":gsc_days[-1],"dimensions":["date"],
                "type":"web","dataState":"final","aggregationType":"byProperty","rowLimit":PUBLIC_DAYS}
        url = "https://www.googleapis.com/webmasters/v3/sites/" + quote(gsc_property,safe="") + "/searchAnalytics/query"
        return {**frame(parse_gsc(fetch(url,token,body),gsc_days),gsc_days,["clicks","impressions"]),
                "date_basis":"Pacific Time; finalized Web results"}

    ga_allowed = re.fullmatch(r"[1-9][0-9]{0,19}",property_id)
    result["ga4"] = wrap(property_id, ga_allowed, ga)
    result["search_console"] = wrap(gsc_property, gsc_property in GSC_PROPERTIES, gsc)
    result["cta"] = wrap(property_id, ga_allowed, lambda: ga(event=True)) if env.get("INSIGHTS_GA4_CTA_ENABLED") == "1" else {"state":"not_enabled","daily":[]}
    return result


def crate_history(crate, as_of, fetch=fetch_json):
    """crates.io returns latest five versions individually and all remaining summed."""
    repository = crate.get("repository") if isinstance(crate, dict) else None
    if not isinstance(repository, str) or crate.get("id") != "diypets" or repository.rstrip("/").removesuffix(".git") != "https://github.com/smresponsibilities/diypets":
        return {"state":"unverified_package","daily":[]}
    try:
        payload = fetch("https://crates.io/api/v1/crates/diypets/downloads")
        counts = {}
        observed = set(daily_window(as_of.date()-dt.timedelta(days=1),89))
        kinds = [(payload["version_downloads"], lambda row: str(metric_int(row["version"]))),
                 (payload["meta"]["extra_downloads"], lambda _row: "other")]
        seen = set()
        for rows, key in kinds:
            if not isinstance(rows,list) or len(rows) > 550:
                raise ProviderError("response")
            for row in rows:
                day = iso_day(row["date"]).isoformat()
                if day not in observed:
                    continue
                pair = (day,key(row))
                if pair in seen:
                    raise ProviderError("response")
                seen.add(pair)
                counts[day] = counts.get(day,0) + metric_int(row["downloads"])
        daily = [{"date":d,"downloads":counts.get(d)} for d in sorted(observed)]
        return {"state":"available" if len(counts)==len(observed) else "partial","daily":daily,
                "date_basis":"crates.io date; UTC current day omitted","returned_days":len(counts)}
    except ProviderError as exc:
        return {"state":"error","reason":exc.code,"daily":[]}
    except (KeyError, TypeError, ValueError, AttributeError, OverflowError):
        return {"state":"error","reason":"response","daily":[]}

import datetime as dt
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from insights_github_growth import activity_summary, asset_intervals, asset_sample, merge_dated
from insights_site_growth import ProviderError, crate_history, website_reports

AS_OF = dt.datetime(2026,12,27,3,30,tzinfo=dt.timezone.utc)
RECENT = "2026-12-25T00:01:00Z"


def user(login, actor_type="User"):
    return {"login": login, "type": actor_type, "email": "must-not-be-stored@example.com"}


def pr(actor, association, number=7, created=RECENT, merged=RECENT):
    return {"user":actor, "author_association":association, "number":number,
            "created_at":created, "updated_at":RECENT, "merged_at":merged}


class ActivityTests(unittest.TestCase):
    def test_roles_counts_intersect_only_in_explicit_dedup_and_no_identities(self):
        people = [user(f"sensitive-name-{i}") for i in range(5)]
        automation = [user(f"workflow-{i}[bot]", "Bot") for i in range(5)]
        outsiders = [user(f"unmatched-commit-{i}") for i in range(5)]
        pulls = [pr(u,"FIRST_TIME_CONTRIBUTOR",i+1) for i,u in enumerate(people)]
        pulls += [pr(u,"NONE",i+20) for i,u in enumerate(automation)]
        urls = []
        def get(path):
            urls.append(path)
            if "/reviews" in path:
                if path.endswith("1/reviews?per_page=100"):
                    return ([{"user":u,"state":"APPROVED","author_association":"CONTRIBUTOR","submitted_at":RECENT} for u in people],None)
                return ([],None)
            if "/pulls?" in path:
                return (pulls,None)
            # GitHub Issues also returns PRs. They must not reach issue authors.
            return ([{**pr(u,"NONE"),"pull_request":{"result":"should be ignored"}} for u in outsiders] +
                    [pr(people[0],"CONTRIBUTOR")],None)
        commits = [{"author":u,"commit":{"author":{"date":RECENT}}} for u in people+outsiders]
        out=activity_summary(get,"owner","demo",commits,None,AS_OF)
        for window in ("7","30","90"):
            roles=out["windows"][window]["roles"]
            def val(role, group): return roles[role]["groups"][group]["value"]
            self.assertEqual(val("pr_authors","external"),5)
            self.assertEqual(val("commit_authors","external"),5)
            self.assertEqual(val("commit_authors","unknown"),5)
            self.assertEqual(val("pr_authors","bot"),5)
            self.assertEqual(val("first_time_pr_authors","external"),5)
            self.assertEqual(val("merged_pr_authors","external"),5)
            self.assertEqual(val("reviewers","external"),5)
            self.assertEqual(roles["reviewers"]["coverage"],"partial")
            self.assertEqual(val("deduplicated_observed","external"),5)
            self.assertEqual(roles["issue_authors"]["groups"]["external"]["state"],"suppressed")
        self.assertEqual(sum("/reviews" in u for u in urls),8)
        self.assertNotRegex(json.dumps(out),r"sensitive-name|unmatched-commit|workflow-|example\.com")

    def test_same_stable_github_id_is_one_account_after_a_rename(self):
        people=[{**user(f"external-{i}"),"id":i+100} for i in range(5)]
        renamed={**people[0],"login":"new-handle"}
        def get(path):
            if "/pulls?" in path:
                return ([pr(u,"NONE",i+70) for i,u in enumerate(people+[renamed])],None)
            return ([],None)
        roles=activity_summary(get,"owner","demo",[],None,AS_OF)["windows"]["7"]["roles"]
        self.assertEqual(roles["pr_authors"]["groups"]["external"]["value"],5)

    def test_complete_window_uses_per_role_dates_and_malformed_actor_is_unknown_coverage(self):
        older="2026-11-06T11:00:00Z"
        people=[user(f"external-{i}") for i in range(5)]
        def get(path):
            if "/pulls?" in path:
                return ([pr(u,"CONTRIBUTOR",i+10,older,RECENT) for i,u in enumerate(people)],None)
            if "/issues?" in path:
                return ([pr({"login":"orphan"},"NONE")],None)
            return ([],None)
        out=activity_summary(get,"owner","demo",[],"HTTP 403",AS_OF)["windows"]
        self.assertEqual(out["7"]["roles"]["pr_authors"]["groups"]["external"]["value"],0)
        self.assertEqual(out["90"]["roles"]["pr_authors"]["groups"]["external"]["value"],5)
        self.assertEqual(out["7"]["roles"]["merged_pr_authors"]["groups"]["external"]["value"],5)
        self.assertEqual(out["7"]["roles"]["issue_authors"]["coverage"],"partial")
        self.assertEqual(out["7"]["roles"]["commit_authors"]["coverage"],"unavailable")


class AssetTests(unittest.TestCase):
    def test_exact_interval_deltas_and_null_without_cohort_continuity(self):
        def record(day,counters):
            return asset_sample(f"2026-12-{day:02}T04:00:00+00:00",{"assets":{str(k):{"download_count":v} for k,v in counters.items()}})
        seq=[record(19,{10:40}),record(20,{10:42}),record(21,{10:44,12:7}),record(22,{10:30,12:8}),
             record(24,{10:32,12:9}),record(25,{10:35,12:None})]
        out=asset_intervals(seq)
        self.assertEqual([i["downloads"] for i in out],[2,None,None,None,None])
        self.assertEqual([i["state"] for i in out],["observed_interval","asset_set_changed","counter_reset","gap","partial"])

    def test_concurrent_history_uses_latest_observation(self):
        old={"date":"2026-12-24","captured_at":"2026-12-24T05:30:00+00:00","counters":{"1":43}}
        early={"date":"2026-12-24","captured_at":"2026-12-24T01:30:00+00:00","counters":{"1":10}}
        self.assertEqual(merge_dated([old],[early]),[old])


class WebsiteTests(unittest.TestCase):
    @staticmethod
    def env():
        return {"INSIGHTS_GOOGLE_ACCESS_TOKEN":"test-token-never-persist","INSIGHTS_GA4_PROPERTY_ID":"4815162342",
                "INSIGHTS_GSC_PROPERTY":"sc-domain:shivammahajan.com","INSIGHTS_GA4_CTA_ENABLED":"1"}

    def test_absence_and_denied_access_are_not_zeros(self):
        def no_fetch(*_):
            self.fail("Must not call providers before configuration")
        none=website_reports(AS_OF,{},no_fetch)
        self.assertEqual(none["ga4"]["state"],"not_connected")
        self.assertEqual(none["search_console"]["state"],"not_connected")
        self.assertEqual(none["cta"]["state"],"not_enabled")
        configured=self.env();configured["INSIGHTS_GSC_PROPERTY"]="sc-domain:not-shivam.example"
        def fail(*args):
            raise ProviderError("access")
        out=website_reports(AS_OF,configured,fail)
        self.assertEqual(out["search_console"]["reason"],"property")
        self.assertEqual(out["ga4"]["reason"],"access")
        self.assertEqual(out["ga4"]["daily"],[])

    def test_queries_are_site_wide_alpha_dates_and_opt_in_filter(self):
        requests=[]
        def fetch(url,token,body):
            requests.append((url,token,body))
            if "analyticsdata" in url:
                d=body["dateRanges"][0]["endDate"].replace("-","")
                names=[x["name"] for x in body["metrics"]]
                event=len(names)==1
                val= [12] if event else [20,11]  # 9 non-engaged: suppress both to prevent differencing
                return {"dimensionHeaders":[{"name":"date"}],"metricHeaders":[{"name":x} for x in names],
                        "rowCount":1,"raw":"credential-audit-marker",
                        "rows":[{"dimensionValues":[{"value":d}],"metricValues":[{"value":str(x)} for x in val]}]}
            return {"rows":[{"keys":[body["endDate"]],"clicks":15,"impressions":132,"query":"private-query"}]}
        r=website_reports(AS_OF,self.env(),fetch)
        self.assertEqual(r["ga4"]["end"],"2026-12-24")
        self.assertEqual(r["search_console"]["end"],"2026-12-23")
        self.assertEqual(r["ga4"]["daily"][-1]["state"],"suppressed")
        self.assertIsNone(r["ga4"]["daily"][-1]["sessions"])
        self.assertIsNone(r["ga4"]["daily"][-1]["engagedSessions"])
        self.assertEqual(r["ga4"]["daily"][0]["state"],"missing")
        self.assertIsNone(r["ga4"]["daily"][0]["sessions"])
        self.assertEqual(r["search_console"]["daily"][-1]["impressions"],132)
        self.assertEqual(r["cta"]["daily"][-1]["eventCount"],12)
        self.assertNotRegex(json.dumps(r),r"4815162342|test-token|private-query|credential-audit-marker")
        self.assertEqual(requests[0][2]["dimensionFilter"]["filter"]["fieldName"],"hostName")
        self.assertEqual(requests[1][2]["dataState"],"final")
        self.assertEqual(requests[1][2]["dimensions"],["date"])
        self.assertIn("insights_project_cta",json.dumps(requests[2][2]))

    def test_provider_threshold_never_publishes_an_aggregate(self):
        def fetch(_url,_token,body):
            return {"dimensionHeaders":[{"name":"date"}],
                    "metricHeaders":body["metrics"],"rowCount":1,
                    "metadata":{"subjectToThresholding":True},
                    "rows":[{"dimensionValues":[{"value":"20261224"}],
                             "metricValues":[{"value":"100"},{"value":"38"}]}]}
        env={k:v for k,v in self.env().items() if k not in ("INSIGHTS_GSC_PROPERTY","INSIGHTS_GA4_CTA_ENABLED")}
        result=website_reports(AS_OF,env,fetch)["ga4"]
        self.assertEqual(result["daily"][-1]["state"],"provider_partial")
        self.assertIsNone(result["daily"][-1]["sessions"])


class RegistryTests(unittest.TestCase):
    def test_verified_crate_sums_recent_versions_and_other_without_filling_missing_days(self):
        def fetch(url):
            self.assertEqual(url,"https://crates.io/api/v1/crates/diypets/downloads")
            return {"version_downloads":[{"date":"2026-12-25","version":1,"downloads":4},
                                         {"date":"2026-12-25","version":2,"downloads":7},
                                         {"date":"2026-12-27","version":2,"downloads":9}],
                    "meta":{"extra_downloads":[{"date":"2026-12-25","downloads":3}]}}
        out=crate_history({"id":"diypets","repository":"https://github.com/smresponsibilities/diypets"},AS_OF,fetch)
        self.assertEqual(out["state"],"partial")
        self.assertEqual(out["daily"][-2]["downloads"],14)
        self.assertIsNone(out["daily"][-1]["downloads"])
        self.assertEqual(crate_history({"id":"diypets","repository":"https://github.com/other/diypets"},AS_OF,fetch)["state"],"unverified_package")

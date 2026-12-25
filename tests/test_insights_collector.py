import ast
import unittest
import json
import time
import tempfile
from unittest.mock import patch
from urllib import error, request
from email.message import Message
from pathlib import Path

SOURCE = Path("scripts/collect-repository-traffic.py").read_text()
TREE = ast.parse(SOURCE)
NAMES = {"classify_release_asset", "merge_history_snapshots", "merge_from_file", "get"}
nodes = [node for node in TREE.body if (isinstance(node, ast.FunctionDef) and node.name in NAMES) or (isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id in {"VERIFICATION_SUFFIXES", "ARCHIVE_SUFFIXES"} for t in node.targets))]
ns = {"request": request, "error": error, "Path": Path, "json": json, "time": time, "TOKEN": "test-secret", "http": __import__("http").client}
exec(compile(ast.Module(body=nodes, type_ignores=[]), "<collector-functions>", "exec"), ns)

class InsightsCollectorTests(unittest.TestCase):
    def test_asset_classification_and_download_totals(self):
        assets = [
            ("diypets-x86_64-pc-windows-msvc.zip", 297),
            ("diypets-x86_64-pc-windows-msvc.zip.sha256", 52),
            ("diypets-aarch64-apple-darwin.tar.gz", 17),
            ("clickless_0.1.3-1_amd64.deb", 6),
            ("diypets.skill", 5),
            ("SHA256SUMS.txt", 59),
            ("checksums.txt", 4),
            ("diypets.SHA512", 3),
            ("diypets.sig", 2),
            ("diypets.asc", 1),
            ("diypets.cdx.json", 8),
            (None, 0),
        ]
        totals = {k: 0 for k in ("platform_archive", "distributable_other", "verification", "sbom")}
        for name, count in assets:
            totals[ns["classify_release_asset"](name)] += count
        self.assertEqual(sum(totals.values()), 454)
        self.assertEqual(totals["platform_archive"], 320)
        self.assertEqual(totals["platform_archive"] + totals["distributable_other"], 325)
        self.assertEqual(totals["verification"], 121)
        self.assertEqual(totals["sbom"], 8)
        self.assertEqual(ns["classify_release_asset"]("releases/v0.4.4/app.tar.gz.sha256"), "verification")
        self.assertEqual(ns["classify_release_asset"]("checksums.tar.gz"), "verification")
        self.assertEqual(ns["classify_release_asset"]("releases/APP.TAR.GZ.SHA256"), "verification")
        self.assertEqual(ns["classify_release_asset"]("releases/APP.CDX.JSON"), "sbom")

    def test_merge_preserves_days_without_resurrecting_deleted_repositories(self):
        previous = {"public": {"views": {"daily": [{"timestamp": "2026-12-22T00:00:00Z", "count": 12, "uniques": 8}]},
                               "metadata_history": [{"date": "2026-12-22", "stars": 1}]},
                    "private": {"metadata": {"stars": 99}}}
        fresh = {"public": {"views": {"daily": [{"timestamp": "2026-12-22T00:00:00Z", "count": 8, "uniques": 4},
                                                   {"timestamp": "2026-12-23T00:00:00Z", "count": 5, "uniques": 3}]},
                             "metadata_history": [{"date": "2026-12-23", "stars": 2}]}}
        merged = ns["merge_history_snapshots"]({k: v for k, v in previous.items() if k in fresh}, fresh)
        self.assertNotIn("private", merged)
        self.assertEqual(merged["public"]["views"]["daily"][0]["count"], 12)
        self.assertEqual(len(merged["public"]["metadata_history"]), 2)

    def test_disjoint_racing_collectors_preserve_remote_and_local_buckets(self):
        remote = {"public": {"views": {"daily": [
            {"timestamp": "2026-12-22T00:00:00Z", "count": 21, "uniques": 10}]},
            "release_download_history": [{"date": "2026-12-22", "distributable_downloads": 40}]} }
        local = {"public": {"views": {"daily": [
            {"timestamp": "2026-12-23T00:00:00Z", "count": 9, "uniques": 4}]},
            "release_download_history": [{"date": "2026-12-23", "distributable_downloads": 50}]} }
        merged = ns["merge_history_snapshots"](remote, local)["public"]
        self.assertEqual([d["count"] for d in merged["views"]["daily"]], [21, 9])
        self.assertEqual([d["date"] for d in merged["release_download_history"]], ["2026-12-22", "2026-12-23"])

    def test_merge_from_file_keeps_manual_main_advance_and_excludes_private(self):
        with tempfile.TemporaryDirectory() as directory:
            local_path = Path(directory) / "local.json"
            remote_path = Path(directory) / "remote.json"
            local = {"generated_at": "2026-12-24", "repositories": {
                "public": {"views": {"daily": [{"timestamp": "2026-12-24T00:00:00Z", "count": 7}]}}}}
            remote = {"generated_at": "2026-12-23", "repositories": {
                "public": {"views": {"daily": [{"timestamp": "2026-12-23T00:00:00Z", "count": 12}]}},
                "became_private": {"metadata": {"stars": 99}}}}
            local_path.write_text(json.dumps(local))
            remote_path.write_text(json.dumps(remote))
            ns["OUT"] = local_path
            ns["merge_from_file"](remote_path)
            result = json.loads(local_path.read_text())
            self.assertEqual(set(result["repositories"]), {"public"})
            self.assertEqual([x["count"] for x in result["repositories"]["public"]["views"]["daily"]], [12, 7])
            self.assertEqual(result["generated_at"], "2026-12-24")

class HttpEdgeTests(unittest.TestCase):
    def response(self, status, payload=b"[]"):
        class Fake:
            def __enter__(self): return self
            def __exit__(self, *args): return False
            def read(self): return payload
        obj = Fake()
        obj.status = status
        return obj

    def http_error(self, code, headers=None):
        return error.HTTPError("https://api.github.com/test", code, "failure", headers or Message(), None)

    def test_http_204_contributors_only(self):
        with patch.object(request, "urlopen", return_value=self.response(204)):
            self.assertEqual(ns["get"]("/repos/x/y/contributors")[0], [])
            self.assertEqual(ns["get"]("/repos/x/y/traffic/views")[1], "HTTP 204 empty response")

    def test_empty_and_invalid_json(self):
        for payload, expected in [(b"", "HTTP 200 empty response"), (b"not-json", "HTTP 200 invalid JSON")]:
            with self.subTest(payload=payload), patch.object(request, "urlopen", return_value=self.response(200, payload)):
                self.assertEqual(ns["get"]("/repos/x/y/traffic/views")[1], expected)

    def test_403_permission_does_not_retry(self):
        with patch.object(request, "urlopen", side_effect=self.http_error(403)) as fn:
            self.assertEqual(ns["get"]("/test")[1], "HTTP 403")
            self.assertEqual(fn.call_count, 1)

    def test_403_secondary_and_429_retry(self):
        for code in (403, 429):
            headers = Message()
            headers["Retry-After"] = "1"
            with self.subTest(code=code), patch.object(request, "urlopen", side_effect=[
                self.http_error(code, headers), self.response(200, b"{}")
            ]) as fn, patch.object(time, "sleep") as sleeper:
                self.assertEqual(ns["get"]("/test"), ({}, None))
                self.assertEqual(fn.call_count, 2)
                self.assertEqual(sleeper.call_count, 1)

    def test_5xx_retry(self):
        with patch.object(request, "urlopen", side_effect=[self.http_error(503), self.response(200)]) as fn, patch.object(time, "sleep"):
            self.assertEqual(ns["get"]("/test"), ([], None))
            self.assertEqual(fn.call_count, 2)

    def test_token_not_written_in_error(self):
        with patch.object(request, "urlopen", side_effect=self.http_error(403)):
            self.assertNotIn("test-secret", str(ns["get"]("/test")))


if __name__ == "__main__":
    unittest.main()

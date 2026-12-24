import ast
import unittest
from pathlib import Path

SOURCE = Path("scripts/collect-repository-traffic.py").read_text()
TREE = ast.parse(SOURCE)
NAMES = {"classify_release_asset", "merge_history_snapshots"}
nodes = [node for node in TREE.body if isinstance(node, ast.FunctionDef) and node.name in NAMES]
ns = {}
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

if __name__ == "__main__":
    unittest.main()

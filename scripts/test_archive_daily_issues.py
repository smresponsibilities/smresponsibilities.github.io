import json
import unittest
from unittest.mock import Mock
from pathlib import Path
from tempfile import TemporaryDirectory
from archive_daily_issues import archived_days, close_archived
from ingest_linkedin import ingest

class ArchiveIssuesTest(unittest.TestCase):
    def test_only_matching_archived_daily_issues_closed(self):
        run=Mock()
        run.return_value.stdout=json.dumps([[{'number':1,'title':'Day 1255'},{'number':2,'title':'Day 1256'},{'number':3,'title':'Day 1255','pull_request':{}},{'number':4,'title':'Fix Day 1255'}],[{'number':5,'title':'Day 1255'}]])
        self.assertEqual(close_archived({1255,1256},{1255},run),[1,5])
        self.assertEqual(run.call_count,3)
        self.assertEqual(run.call_args.args[0],['gh','issue','close','5','--reason','completed'])
    def test_real_day_1296_issue(self):
        run=Mock()
        run.return_value.stdout=json.dumps([[{'number':107,'title':'Day 1296','state':'open','labels':[{'name':'daily-post'}]}]])
        self.assertEqual(close_archived({1296},{1296},run),[107])
        self.assertEqual(run.call_args.args[0],['gh','issue','close','107','--reason','completed'])
        run.reset_mock()
        self.assertEqual(close_archived({1296},set(),run),[])
        run.assert_not_called()

    def test_no_eligible_days(self):
        run=Mock()
        self.assertEqual(close_archived({1},{2},run),[])
        run.assert_not_called()
    def test_archive_guard(self):
        with TemporaryDirectory() as d:
            p=Path(d)/'archive.json'
            p.write_text('[{"day":1255}]')
            self.assertIn(1255,archived_days(p))
            self.assertNotIn(1256,archived_days(p))
    def test_already_archived_day_reported(self):
        url='https://www.linkedin.com/feed/update/urn:li:activity:1234567890'
        days=set()
        loader=Mock()
        self.assertEqual(ingest([{'day':1255,'url':url}],[url+'?rcm=abc'],loader,days)[0][1],'ALREADY_ARCHIVED')
        self.assertEqual(days,{1255})
        loader.assert_not_called()
    def test_failed_url_not_reported(self):
        days=set()
        self.assertEqual(ingest([],['https://example.com'],archived_days=days)[0][1],'VALIDATION_FAILED')
        self.assertEqual(days,set())

if __name__=='__main__':
    unittest.main()

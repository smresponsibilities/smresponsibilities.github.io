import contextlib
from datetime import date
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('bing', Path(__file__).with_name('auto_fetch_bing.py'))
bing = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bing)
URL = 'https://www.linkedin.com/posts/mahajanshivam_day1256-activity-1234-test'


class FixedDate(date):
    @classmethod
    def today(cls):
        return cls(2026, 10, 19)


class BingTest(unittest.TestCase):
    def run_import(self, content, missing=1256, search_error=None, bing_html=None,
                   google_links=None, alert_links=None, broad_links=None):
        with tempfile.TemporaryDirectory() as directory:
            previous = os.getcwd()
            try:
                os.chdir(directory)
                path = Path('src/data/linkedin-posts.json')
                path.parent.mkdir(parents=True)
                path.write_text(json.dumps([{'day': day} for day in range(1196, 1257) if day != missing]))
                env = {
                    'SERPER_API_KEY': 'mock-key' if google_links is not None or broad_links is not None else '',
                    'GOOGLE_ALERT_RSS_URL': 'https://www.google.com/alerts/feeds/mock' if alert_links is not None else ''
                }
                with (patch.dict(os.environ, env),
                      patch.object(bing, 'date', FixedDate),
                      patch.object(bing, 'fetch_html',
                                   return_value=bing_html if bing_html is not None else f'<a href="{URL}">post</a>',
                                   side_effect=search_error),
                      patch.object(bing, 'fetch_post_content', return_value=content),
                      patch.object(bing, 'search_google_day', return_value=google_links or []),
                      patch.object(bing, 'search_google_recent', return_value=broad_links or []),
                      patch.object(bing, 'fetch_alert_feed', return_value={missing: alert_links or []}),
                      patch.object(bing.subprocess, 'run'),
                      contextlib.redirect_stdout(io.StringIO())):
                    bing.main()
                return json.loads(path.read_text(encoding='utf-8'))
            finally:
                os.chdir(previous)

    def test_backfills_gap_before_latest_day(self):
        posts = self.run_import('#day1254 of #2002daysofcode', missing=1254)
        self.assertTrue(any(post['day'] == 1254 for post in posts))

    def test_rejects_day_prefix(self):
        posts = self.run_import('#day12560 of #2002daysofcode')
        self.assertFalse(any(post['day'] == 1256 for post in posts))

    def test_rejects_lookalike_host(self):
        self.assertEqual(bing.extract_linkedin_urls('<a href="https://evil-linkedin.com/posts/fake">x</a>'), [])

    def test_imports_matching_day(self):
        posts = self.run_import('#day1256 of #2002daysofcode')
        self.assertEqual(next(post for post in posts if post['day'] == 1256)['content'], '#day1256 of #2002daysofcode')

    def test_search_outage_fails_visibly(self):
        with self.assertRaisesRegex(RuntimeError, 'All Bing requests failed'):
            self.run_import('', search_error=OSError('offline'))

    def test_google_search_fallback_imports_only_verified_post(self):
        posts = self.run_import(
            '#day1256 of #2002daysofcode', bing_html='<html>Search results missing</html>',
            google_links=[URL])
        self.assertEqual(next(post for post in posts if post['day'] == 1256)['url'], URL)

    def test_google_candidate_cannot_override_matching_day_validation(self):
        posts = self.run_import(
            '#day1257 of #2002daysofcode', bing_html='<html>No Bing links</html>',
            google_links=[URL])
        self.assertFalse(any(post['day'] == 1256 for post in posts))

    def test_alert_feed_imports_without_google_api_key(self):
        posts = self.run_import(
            '#day1256 of #2002daysofcode', bing_html='<html>No Bing links</html>',
            alert_links=[URL])
        self.assertEqual(next(post for post in posts if post['day'] == 1256)['url'], URL)


    def test_broad_google_search_routes_multiple_days_without_bing(self):
        posts = self.run_import(
            '#day1256 of #2002daysofcode',
            bing_html='<html>No result</html>',
            broad_links=[URL])
        self.assertEqual(len([post for post in posts if post['day'] == 1256]), 1)
        self.assertEqual(posts[-1]['discoverySource'], 'serper')

    def test_broad_candidate_must_match_day_in_full_post_content(self):
        posts = self.run_import(
            '#day1257 of #2002daysofcode',
            bing_html='<html>No result</html>',
            broad_links=[URL])
        self.assertFalse(any(post['day'] == 1256 for post in posts))


if __name__ == '__main__':
    unittest.main()

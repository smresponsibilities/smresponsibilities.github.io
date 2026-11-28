import contextlib
from datetime import date
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from types import SimpleNamespace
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
                   google_links=None, alert_links=None, broad_links=None,
                   broad_error=None, rerun=False):
        def record(url):
            body = content.get(url) if isinstance(content, dict) else content
            return {'content': body, 'publishedAt': '2026-10-19T20:00:00Z'} if body else None
        with tempfile.TemporaryDirectory() as directory:
            previous = os.getcwd()
            try:
                os.chdir(directory)
                path = Path('src/data/linkedin-posts.json')
                path.parent.mkdir(parents=True)
                missing_days = set(missing) if isinstance(missing, (list, tuple, set)) else {missing}
                path.write_text(json.dumps([{'day': day, 'content': 'historical'} for day in range(1196, 1257) if day not in missing_days]))
                env = {
                    'SERPAPI_API_KEY': 'mock-key' if google_links is not None or broad_links is not None else '',
                    'GOOGLE_ALERT_RSS_URL': 'https://www.google.com/alerts/feeds/mock' if alert_links is not None else ''
                }
                with (patch.dict(os.environ, env),
                      patch.object(bing, 'date', FixedDate),
                      patch.object(bing, 'fetch_html',
                                   return_value=bing_html if bing_html is not None else f'<a href="{URL}">post</a>',
                                   side_effect=search_error) as bing_fetch,
                      patch.object(bing, 'fetch_post_content',
                                   side_effect=record),
                      patch.object(bing, 'search_free_day', return_value=google_links or []),
                      patch.object(bing, 'search_free_recent', return_value=broad_links or [], side_effect=broad_error),
                      patch.object(bing, 'fetch_alert_feed', return_value={d: alert_links or [] for d in missing_days}),
                      patch.object(bing.subprocess, 'run'),
                      contextlib.redirect_stdout(io.StringIO())):
                    bing.main()
                    first = path.read_bytes()
                    if rerun:
                        bing.main()
                        self.assertEqual(path.read_bytes(), first, 'Second identical discovery run must be a no-op')
                    bing_fetch.assert_not_called()
                return json.loads(path.read_text(encoding='utf-8'))
            finally:
                os.chdir(previous)

    def test_backfills_gap_before_latest_day(self):
        posts = self.run_import('#day1254 of #2002daysofcode', missing=1254, alert_links=[URL])
        self.assertTrue(any(post['day'] == 1254 for post in posts))

    def test_rejects_day_prefix(self):
        posts = self.run_import('#day12560 of #2002daysofcode', alert_links=[URL])
        self.assertFalse(any(post['day'] == 1256 for post in posts))

    def test_rejects_lookalike_host(self):
        self.assertEqual(bing.extract_linkedin_urls('<a href="https://evil-linkedin.com/posts/fake">x</a>'), [])

    def test_imports_matching_day(self):
        posts = self.run_import('#day1256 of #2002daysofcode', alert_links=[URL])
        self.assertEqual(next(post for post in posts if post['day'] == 1256)['content'], '#day1256 of #2002daysofcode')

    def test_search_outage_fails_visibly(self):
        posts = self.run_import('', search_error=OSError('offline'))
        self.assertFalse(any(p['day'] == 1256 for p in posts))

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
        self.assertEqual(posts[-1]['discoverySource'], 'serpapi')

    def test_broad_candidate_must_match_day_in_full_post_content(self):
        posts = self.run_import(
            '#day1257 of #2002daysofcode',
            bing_html='<html>No result</html>',
            broad_links=[URL])
        self.assertFalse(any(post['day'] == 1256 for post in posts))


    def test_single_broad_search_can_import_two_distinct_days(self):
        first = 'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1235-test'
        second = URL
        posts = self.run_import(
            {first: '#day1255 of #2002daysofcode', second: '#day1256 of #2002daysofcode'},
            missing=[1255, 1256],
            bing_html='<html>No Bing result cards</html>',
            broad_links=[second, first],
            rerun=True)
        self.assertEqual([p['day'] for p in posts if p['day'] in (1255, 1256)], [1255, 1256])
        self.assertEqual([p['discoverySource'] for p in posts if p['day'] in (1255, 1256)], ['serpapi', 'serpapi'])

    def test_same_linkedin_activity_id_is_not_added_as_two_days(self):
        original = 'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1234-First'
        renamed = 'https://www.linkedin.com/posts/mahajanshivam_day1256-2002daysofcode-activity-1234-Second'
        posts = self.run_import(
            {original: '#day1255 of #2002daysofcode', renamed: '#day1256 of #2002daysofcode'},
            missing=[1255, 1256],
            bing_html='<html>No Bing result cards</html>',
            broad_links=[original, renamed])
        newly_added = [p for p in posts if p['day'] in (1255, 1256)]
        self.assertEqual(len(newly_added), 1)
        self.assertEqual(newly_added[0]['url'], original)

    def test_broad_provider_outage_falls_back_to_alerts(self):
        posts = self.run_import(
            '#day1256 of #2002daysofcode',
            broad_links=[], broad_error=TimeoutError('structured search unavailable'), alert_links=[URL])
        self.assertEqual(next(p for p in posts if p['day'] == 1256)['discoverySource'], 'google_alerts')


    def test_broad_candidate_without_day_slug_uses_verified_body_for_routing(self):
        no_day_slug = 'https://www.linkedin.com/posts/mahajanshivam_coding-streak-activity-4321-AbCd'
        posts = self.run_import(
            {no_day_slug: '#day1256 of #2002daysofcode\\nLeetcode: Example'},
            bing_html='<html>No Bing results</html>',
            broad_links=[no_day_slug])
        added = [p for p in posts if p.get('day') == 1256]
        self.assertEqual(len(added), 1)
        self.assertEqual(added[0]['url'], no_day_slug)
        self.assertEqual(added[0]['discoverySource'], 'serpapi')

    def test_broad_unhinted_candidate_rejected_if_body_has_multiple_day_tags(self):
        no_day_slug = 'https://www.linkedin.com/posts/mahajanshivam_coding-streak-activity-4321-AbCd'
        posts = self.run_import(
            {no_day_slug: '#day1256 and #day1257 of #2002daysofcode'},
            bing_html='<html>No Bing results</html>',
            broad_links=[no_day_slug])
        self.assertFalse(any(p.get('day') == 1256 for p in posts))


    def test_invalid_public_preview_never_enters_archive(self):
        with patch.object(bing, 'queue_review', return_value=True) as review:
            posts = self.run_import(
                None, alert_links=[URL])
            self.assertFalse(any(p['day'] == 1256 for p in posts))
            review.assert_called_once_with(1256, URL, 'no_verified_jsonld')

    def test_review_issue_url_is_deduplicated_across_repeated_discoveries(self):
        calls = []
        def fake_run(args, **kwargs):
            calls.append(args)
            if args[:3] == ['gh', 'issue', 'list']:
                return SimpleNamespace(stdout=json.dumps([{'title': 'Day 1256', 'number': 123}]))
            if args[:3] == ['gh', 'issue', 'view']:
                return SimpleNamespace(stdout=json.dumps({
                    'body': 'Pending original content', 'comments': [{'body': f'URL: {URL}'}]}))
            raise AssertionError('Duplicate issue comment must not be posted')
        with patch.object(bing.subprocess, 'run', side_effect=fake_run):
            self.assertTrue(bing.queue_review(1256, URL, 'no_verified_jsonld'))
        self.assertEqual(len(calls), 2)

    def test_review_issue_rejects_wrong_profile_without_touching_github(self):
        with patch.object(bing.subprocess, 'run') as run:
            self.assertFalse(bing.queue_review(
                1256, 'https://www.linkedin.com/posts/attacker_day1256-activity-1234-AbCd',
                'no_verified_jsonld'))
            run.assert_not_called()


if __name__ == '__main__':
    unittest.main()

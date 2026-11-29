import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch

SCRIPT = Path(__file__).with_name('process_issue.py')
TEMPLATE = 'Paste the LinkedIn post URL here, or add a block starting with MANUAL: followed by the post text, or write GLITCH if this day was skipped. Then close this issue.\n'


class ProcessIssueTest(unittest.TestCase):
    def process(self, body, existing=None, title='Day 1255', return_all=False,
                response_html='<script type="application/ld+json">{"@type":"SocialMediaPosting","articleBody":"#day1255 of #2002daysofcode. Verified coding note."}</script>'):
        with tempfile.TemporaryDirectory() as directory:
            previous = os.getcwd()
            try:
                os.chdir(directory)
                path = Path('src/data/linkedin-posts.json')
                path.parent.mkdir(parents=True)
                path.write_text(json.dumps(existing or []), encoding='utf-8')
                with patch.dict(os.environ, ISSUE_BODY=body, ISSUE_TITLE=title, ISSUE_NUMBER=''), patch('requests.get') as get:
                    get.return_value.text = response_html
                    runpy.run_path(str(SCRIPT))
                records = json.loads(path.read_text(encoding='utf-8'))
                return records if return_all else records[0]
            finally:
                os.chdir(previous)

    def test_closed_archived_day_skips_without_comments_or_writes(self):
        self.assert_skip('completed', [{'day': 1255, 'content': 'Original'}])

    def test_not_planned_skips_without_comments_or_writes(self):
        self.assert_skip('not_planned', [])

    def assert_skip(self, reason, existing):
        with tempfile.TemporaryDirectory() as directory:
            previous = os.getcwd()
            try:
                os.chdir(directory)
                path = Path('src/data/linkedin-posts.json')
                path.parent.mkdir(parents=True)
                path.write_text(json.dumps(existing), encoding='utf-8')
                before = path.read_bytes()
                with patch.dict(os.environ, ISSUE_BODY=TEMPLATE, ISSUE_TITLE='Day 1255',
                                ISSUE_NUMBER='123', ISSUE_EVENT_ACTION='closed',
                                ISSUE_STATE_REASON=reason), patch('requests.get') as get, patch('subprocess.run') as run:
                    with self.assertRaises(SystemExit) as exc:
                        runpy.run_path(str(SCRIPT))
                    self.assertEqual(exc.exception.code, 0)
                    get.assert_not_called()
                    run.assert_not_called()
                self.assertEqual(path.read_bytes(), before)
            finally:
                os.chdir(previous)

    def test_template_url_is_not_glitch(self):
        post = self.process(TEMPLATE + '\nhttps://lnkd.in/p/example')
        self.assertNotIn('easterEgg', post)

    def test_manual_replaces_old_glitch(self):
        post = self.process(TEMPLATE + '\nMANUAL:\nToday I solved a graph problem.', [{'day': 1255, 'easterEgg': 'Old false glitch'}])
        self.assertEqual(post['content'], 'Today I solved a graph problem.')
        self.assertNotIn('easterEgg', post)

    def test_explicit_glitch(self):
        post = self.process(TEMPLATE + '\nGLITCH: Count correction')
        self.assertEqual(post['easterEgg'], 'Count correction')

    def test_new_link_same_day_preserves_original_post(self):
        original = {'day': 1255, 'url': 'https://lnkd.in/p/original', 'content': 'Keep original content'}
        records = self.process(TEMPLATE + '\nhttps://lnkd.in/p/second', existing=[original], return_all=True)
        self.assertEqual(len(records), 2)
        self.assertEqual(records[0], original)
        self.assertEqual(records[1]['url'], 'https://lnkd.in/p/second')

    def test_existing_link_updates_only_matching_post(self):
        original = {'day': 1255, 'url': 'https://lnkd.in/p/original', 'content': 'Keep original content'}
        edited = {'day': 1255, 'url': 'https://lnkd.in/p/edited', 'content': 'Outdated content'}
        records = self.process(
            TEMPLATE + '\nhttps://lnkd.in/p/edited\nMANUAL:\nUpdated text with more than ten characters',
            existing=[original, edited], return_all=True)
        self.assertEqual(records[0], original)
        self.assertTrue(records[1]['content'].startswith('Updated text'))
        self.assertEqual(records[1]['url'], edited['url'])

    def test_manual_edit_for_ambiguous_day_is_rejected(self):
        existing = [
            {'day': 1255, 'url': 'https://lnkd.in/p/a', 'content': 'First'},
            {'day': 1255, 'url': 'https://lnkd.in/p/b', 'content': 'Second'},
        ]
        with self.assertRaises(SystemExit):
            self.process('MANUAL:\nA new post body with no unique URL supplied', existing=existing)

    def test_reusing_link_from_another_day_is_rejected(self):
        existing = [{'day': 1244, 'url': 'https://lnkd.in/p/a', 'content': 'Old'}]
        with self.assertRaises(SystemExit):
            self.process(TEMPLATE + '\nhttps://lnkd.in/p/a', existing=existing)


    def test_same_activity_alias_does_not_duplicate_or_replace_original_link(self):
        source = 'https://www.linkedin.com/feed/update/urn%3Ali%3Aactivity%3A1234567890/'
        alternate = 'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1234567890-ABC'
        existing = [{'day': 1255, 'url': source, 'content': 'Original content'}]
        records = self.process('MANUAL:\nFull article text for one original activity\n' + alternate,
                               existing=existing, return_all=True)
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0]['url'], source)
        self.assertEqual(records[0]['day'], 1255)

    def test_truncated_source_is_not_archived_without_manual_content(self):
        with self.assertRaises(SystemExit):
            self.process(
                'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1234567890-ABC',
                response_html='<meta property="og:description" content="#day1255 of #2002daysofcode...">'
            )


    def test_manual_body_upgrades_prior_public_excerpt(self):
        url = 'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1234567890-ABC'
        archived = [{'day': 1255, 'url': url, 'content': '#day1255 snippet',
                     'contentStatus': 'public_excerpt_unverified'}]
        body = url + '\nMANUAL:\n#day1255 of #2002daysofcode\nLeetcode: 3900. Full verified post body.'
        posts = self.process(body, existing=archived, return_all=True)
        self.assertEqual(len(posts), 1)
        self.assertEqual(posts[0]['contentStatus'], 'manual')
        self.assertIn('Full verified post body', posts[0]['content'])

    def test_public_metadata_cannot_downgrade_existing_historical_full_text(self):
        url = 'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1234567890-ABC'
        historical = {'day': 1255, 'url': url, 'content': 'Complete historical author-verified original',
                      'date': '2026-10-18', 'milestone': 'Keep me'}
        posts = self.process(url, existing=[historical], return_all=True)
        self.assertEqual(posts, [historical])


    def test_nontruncated_opengraph_preview_requires_manual_review(self):
        with self.assertRaises(SystemExit):
            self.process(
                'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1234567890-ABC',
                response_html='<meta property="og:description" content="#day1255 of #2002daysofcode Leetcode: 3999. Brief teaser">'
            )

    def test_wrong_day_in_json_ld_cannot_be_archived_as_today(self):
        with self.assertRaises(SystemExit):
            self.process(
                'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-activity-1234567890-ABC',
                response_html='<script type="application/ld+json">{"@type":"SocialMediaPosting","articleBody":"#day1256 of #2002daysofcode Leetcode: 3901."}</script>'
            )


if __name__ == '__main__':
    unittest.main()

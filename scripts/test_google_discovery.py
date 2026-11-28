import json
import unittest
from datetime import date
from unittest.mock import patch, MagicMock

import google_discovery as g

POST = 'https://www.linkedin.com/posts/mahajanshivam_day1291-2002daysofcode-activity-12345678-AbCd'
ANOTHER = 'https://www.linkedin.com/posts/random_user_day1291-2002daysofcode-activity-12345678-AbCd'


class GoogleDiscoveryTest(unittest.TestCase):
    def test_share_post_permalink_is_valid(self):
        share = 'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-2002daysofcode-share-7517608788263124993-ODwJ'
        self.assertEqual(g.canonical_post_url(share + '?trk=profile'), share)

    def test_only_author_owned_post_permalinks(self):
        self.assertEqual(g.canonical_post_url(POST + '?trackingId=1'), POST)
        self.assertIsNone(g.canonical_post_url(ANOTHER))
        self.assertIsNone(g.canonical_post_url('https://www.linkedin.com/in/mahajanshivam/'))
        self.assertIsNone(g.canonical_post_url('https://www.google.com/search?q=site:linkedin.com/posts/mahajanshivam_day1291'))
        self.assertIsNone(g.canonical_post_url('https://evil-linkedin.com/posts/mahajanshivam_day1291-activity-12-abc'))
        self.assertIsNone(g.canonical_post_url('javascript:alert(1)'))
        self.assertIsNone(g.canonical_post_url(None))

    def test_extract_google_redirect_safely(self):
        from urllib.parse import quote
        redirect = 'https://www.google.com/url?url=' + quote(POST, safe='') + '&sa=t'
        self.assertEqual(g.canonical_post_url(redirect), POST)

    def test_serper_extracts_only_author_permalinks(self):
        response = {'organic': [
            {'title': 'Unrelated', 'link': ANOTHER},
            {'title': 'Day 1291', 'link': POST},
            {'title': 'Duplicate', 'link': POST + '?trk=1'},
            {'title': 'Search query', 'link': 'https://www.google.com/search?q=site:linkedin.com/posts/mahajanshivam_day1291'}
        ]}
        self.assertEqual(g.serper_urls(response), [POST])
        self.assertEqual(g.serper_urls([]), [])

    def test_google_budget_keeps_latest_and_rotates_backlog(self):
        days = list(range(1256, 1297))
        first = g.google_days_to_check(days, 8, date(2026, 11, 28))
        second = g.google_days_to_check(days, 8, date(2026, 11, 29))
        self.assertEqual(len(first), 8)
        self.assertTrue({1293, 1294, 1295, 1296} <= first)
        self.assertTrue({1293, 1294, 1295, 1296} <= second)
        self.assertNotEqual(first, second)
        self.assertEqual(g.google_days_to_check(days, 0), set())

    def test_atom_alert_feed(self):
        from urllib.parse import quote
        url = 'https://www.google.com/url?url=' + quote(POST, safe='')
        atom = ('<feed xmlns="http://www.w3.org/2005/Atom"><entry>'
                '<title>#day1291 of #2002daysofcode</title><link href="' + url + '"/>'
                '<content>Leetcode: 4117</content></entry></feed>')
        self.assertEqual(g.parse_alert_feed(atom), {1291: [POST]})

    def test_rss_alert_feed_rejects_wrong_profile(self):
        rss = ('<rss><channel><item><title>#day1291</title>'
               '<link>' + ANOTHER + '</link></item></channel></rss>')
        self.assertEqual(g.parse_alert_feed(rss), {})

    def test_google_search_response_and_no_key(self):
        self.assertEqual(g.search_google_day(1291, ''), [])
        response = MagicMock()
        response.read.return_value = json.dumps({'organic': [{'link': POST}]}).encode('utf-8')
        response.__enter__.return_value = response
        with patch.object(g.urllib.request, 'urlopen', return_value=response) as opened:
            self.assertEqual(g.search_google_day(1291, 'fake-key'), [POST])
            req = opened.call_args.args[0]
            self.assertEqual(req.get_header('X-api-key'), 'fake-key')
            self.assertIn('day1291', req.data.decode('utf-8'))
            self.assertNotIn('fake-key', req.data.decode('utf-8'))

    def test_refuses_arbitrary_alert_url_without_fetching(self):
        with patch.object(g.urllib.request, 'urlopen') as opened:
            with self.assertRaises(ValueError):
                g.fetch_alert_feed('http://169.254.169.254/metadata')
            with self.assertRaises(ValueError):
                g.fetch_alert_feed('https://evil.example.com/alerts/feeds/123')
            opened.assert_not_called()

    def test_alert_feed_redirect_policy_blocks_external_requests(self):
        handler = g._AlertsRedirectHandler()
        request = g.urllib.request.Request('https://www.google.com/alerts/feeds/123')
        with self.assertRaisesRegex(ValueError, 'unsafe redirect'):
            handler.redirect_request(
                request, None, 302, 'Found', {},
                'http://169.254.169.254/latest/meta-data')
        with self.assertRaisesRegex(ValueError, 'unsafe redirect'):
            handler.redirect_request(
                request, None, 302, 'Found', {},
                'https://www.google.com/url?url=https://evil.example')
        with self.assertRaisesRegex(ValueError, 'unsafe redirect'):
            handler.redirect_request(
                request, None, 302, 'Found', {},
                'https://www.google.com:8443/alerts/feeds/123')



    def test_broad_search_uses_one_month_window_and_twenty_results(self):
        response = MagicMock()
        response.read.return_value = json.dumps({'organic': [{'link': POST}]}).encode('utf-8')
        response.__enter__.return_value = response
        with patch.object(g.urllib.request, 'urlopen', return_value=response) as opened:
            self.assertEqual(g.search_google_recent('fake-key'), [POST])
            body = json.loads(opened.call_args.args[0].data)
            self.assertEqual(body['num'], 20)
            self.assertEqual(body['tbs'], 'qdr:m')
            self.assertEqual(body['gl'], 'in')
            self.assertNotIn('day1291', body['q'])
            self.assertIn('2002daysofcode', body['q'])

    def test_day_hint_is_never_parsed_from_a_google_search_query(self):
        self.assertEqual(g.day_hint_from_url(POST), 1291)
        self.assertEqual(g.day_hint_from_url('https://www.google.com/search?q=mahajanshivam_day1291'), None)
        self.assertEqual(g.day_hint_from_url(ANOTHER), None)
        self.assertEqual(g.day_hint_from_url('https://www.linkedin.com/posts/mahajanshivam_project-launch-activity-12345678-AbCd'), None)


    def test_conservative_serper_credit_accounting(self):
        self.assertEqual(g.estimated_serper_credits(10), 1)
        self.assertEqual(g.estimated_serper_credits(20), 2)
        self.assertEqual(g.estimated_serper_credits(100), 2)
        with self.assertRaises(ValueError):
            g.estimated_serper_credits(0)
        with self.assertRaises(ValueError):
            g.estimated_serper_credits(101)
        with self.assertRaises(ValueError):
            g.estimated_serper_credits(True)

    def test_broad_query_can_run_in_ten_result_mode(self):
        response = MagicMock()
        response.read.return_value = json.dumps({'organic': [{'link': POST}]}).encode('utf-8')
        response.__enter__.return_value = response
        with patch.object(g.urllib.request, 'urlopen', return_value=response) as opened:
            self.assertEqual(g.search_google_recent('fake-key', num=10), [POST])
            body = json.loads(opened.call_args.args[0].data)
            self.assertEqual(body['num'], 10)
            self.assertEqual(g.estimated_serper_credits(body['num']), 1)


if __name__ == '__main__':
    unittest.main()

"""Regression tests for $0 recurring search providers and Google Alerts RSS."""
import json
import unittest
from datetime import date
from unittest.mock import patch, MagicMock
from urllib.parse import quote, parse_qs, urlsplit

import google_discovery as g

POST = 'https://www.linkedin.com/posts/mahajanshivam_day1291-2002daysofcode-activity-12345678-AbCd'
WRONG = 'https://www.linkedin.com/posts/random_user_day1291-2002daysofcode-activity-12345678-AbCd'


def mock_response(payload):
    response = MagicMock()
    response.read.return_value = json.dumps(payload).encode('utf-8')
    response.__enter__.return_value = response
    return response


class FreeSearchTest(unittest.TestCase):
    def test_only_own_permalink_is_accepted(self):
        self.assertEqual(g.canonical_post_url(POST + '?trackingId=1'), POST)
        share = POST.replace('-activity-', '-share-')
        self.assertEqual(g.canonical_post_url(share), share)
        for invalid in [WRONG, 'https://evil-linkedin.com/posts/mahajanshivam_fake',
                        'javascript:alert(1)', None,
                        'https://www.google.com/search?q=site:linkedin.com/posts/mahajanshivam_day1291']:
            self.assertIsNone(g.canonical_post_url(invalid))

    def test_google_redirect_is_unwrapped_without_fetch(self):
        wrapped = 'https://www.google.com/url?url=' + quote(POST, safe='')
        self.assertEqual(g.canonical_post_url(wrapped), POST)

    def test_only_real_organic_result_links(self):
        result = {'organic_results': [{'link': WRONG}, {'link': POST},
                                      {'link': POST + '?trk=foo'}, {'link': 'https://google.com'}]}
        self.assertEqual(g.serpapi_urls(result), [POST])
        self.assertEqual(g.serpapi_urls([]), [])

    def test_free_search_uses_official_serpapi_endpoint_and_one_request(self):
        with patch.object(g.urllib.request, 'urlopen', return_value=mock_response(
                {'organic_results': [{'link': POST}]})) as opened:
            result = g.search_free_recent('test-placeholder-key')
            self.assertEqual(result, [POST])
            req = opened.call_args.args[0]
            args = parse_qs(urlsplit(req.full_url).query)
            self.assertEqual(urlsplit(req.full_url).hostname, 'serpapi.com')
            self.assertEqual(args['engine'], ['google'])
            self.assertEqual(args['gl'], ['in'])
            self.assertEqual(args['device'], ['mobile'])
            self.assertEqual(args['num'], ['20'])
            self.assertEqual(args['tbs'], ['qdr:m'])
            self.assertEqual(args['api_key'], ['test-placeholder-key'])
            self.assertNotIn('day1291', args['q'][0])

    def test_targeted_search_and_no_key(self):
        self.assertEqual(g.search_free_day(1291, ''), [])
        with patch.object(g.urllib.request, 'urlopen', return_value=mock_response(
                {'organic_results': [{'link': POST}]})) as opened:
            self.assertEqual(g.search_free_day(1291, 'fake-key'), [POST])
            args = parse_qs(urlsplit(opened.call_args.args[0].full_url).query)
            self.assertIn('day1291', args['q'][0])
            self.assertEqual(args['num'], ['10'])

    def test_provider_error_is_not_misclassified_as_empty_search(self):
        with patch.object(g.urllib.request, 'urlopen',
                          return_value=mock_response({'error': 'quota exhausted'})):
            with self.assertRaisesRegex(ValueError, 'error response'):
                g.search_free_recent('fake-key')

    def test_day_hint_is_never_taken_from_google_query(self):
        self.assertEqual(g.day_hint_from_url(POST), 1291)
        self.assertIsNone(g.day_hint_from_url('https://google.com/search?q=mahajanshivam_day1291'))
        self.assertIsNone(g.day_hint_from_url(WRONG))

    def test_missing_day_rotation_keeps_latest_and_rotates_old(self):
        days = list(range(1256, 1297))
        a = g.google_days_to_check(days, 2, date(2026, 11, 28))
        b = g.google_days_to_check(days, 2, date(2026, 11, 29))
        self.assertEqual(len(a), 2)
        self.assertIn(1296, a)
        self.assertIn(1296, b)
        self.assertNotEqual(a, b)
        self.assertEqual(g.google_days_to_check(days, 0), set())

    def test_alerts_atom_rss_and_wrong_author(self):
        wrapped = 'https://www.google.com/url?url=' + quote(POST, safe='')
        atom = ('<feed xmlns="http://www.w3.org/2005/Atom"><entry>'
                '<title>#day1291 of #2002daysofcode</title>'
                '<link href="' + wrapped + '"/></entry></feed>')
        self.assertEqual(g.parse_alert_feed(atom), {1291: [POST]})
        rss = '<rss><channel><item><title>#day1291</title><link>' + WRONG + '</link></item></channel></rss>'
        self.assertEqual(g.parse_alert_feed(rss), {})

    def test_alerts_reject_unsafe_sources_and_redirects(self):
        with patch.object(g.urllib.request, 'build_opener') as opener:
            for url in ['http://169.254.169.254/metadata',
                        'https://evil.example.com/alerts/feeds/test',
                        'https://www.google.com:8443/alerts/feeds/test']:
                with self.assertRaises(ValueError):
                    g.fetch_alert_feed(url)
            opener.assert_not_called()
        handler = g._AlertsRedirectHandler()
        request = g.urllib.request.Request('https://www.google.com/alerts/feeds/123')
        for target in ['http://169.254.169.254/latest/meta-data',
                       'https://www.google.com/url?url=https://evil.example']:
            with self.assertRaises(ValueError):
                handler.redirect_request(request, None, 302, 'Found', {}, target)


if __name__ == '__main__':
    unittest.main()

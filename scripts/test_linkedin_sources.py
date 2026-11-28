import unittest
from linkedin_identity import canonical_url, post_identity, same_source
from linkedin_content import extract_public_text, looks_truncated

POST = 'https://www.linkedin.com/posts/mahajanshivam_day1293-2002daysofcode-activity-1234567890-xYz'
FEED = 'https://www.linkedin.com/feed/update/urn:li:activity:1234567890/'
FEED_ENCODED = 'https://www.linkedin.com/feed/update/urn%3Ali%3Aactivity%3A1234567890/?trk=test'


class IdentityTest(unittest.TestCase):
    def test_aliases_of_same_activity(self):
        self.assertEqual(post_identity(POST), ('activity', '1234567890'))
        self.assertEqual(post_identity(FEED), ('activity', '1234567890'))
        self.assertEqual(post_identity(FEED_ENCODED), ('activity', '1234567890'))
        self.assertTrue(same_source(POST, FEED))
        self.assertTrue(same_source(FEED, FEED_ENCODED))
        self.assertEqual(canonical_url(FEED_ENCODED), 'https://www.linkedin.com/feed/update/urn:li:activity:1234567890')

    def test_share_post_matches_feed_share_urn(self):
        share_post = 'https://www.linkedin.com/posts/mahajanshivam_day1255-2002daysofcode-share-7517608788263124993-ODwJ'
        feed = 'https://www.linkedin.com/feed/update/urn%3Ali%3Ashare%3A7517608788263124993'
        self.assertEqual(post_identity(share_post), ('share', '7517608788263124993'))
        self.assertTrue(same_source(share_post, feed))

    def test_share_is_not_blindly_merged_with_activity(self):
        share = 'https://www.linkedin.com/feed/update/urn:li:share:1234567890'
        self.assertEqual(post_identity(share), ('share', '1234567890'))
        self.assertFalse(same_source(share, POST))
        self.assertFalse(same_source(POST, POST.replace('1234567890', '1234567891')))

    def test_short_links_preserved_without_unsafe_resolution(self):
        self.assertTrue(same_source('https://lnkd.in/p/demo?trk=1', 'https://lnkd.in/p/demo'))
        self.assertFalse(same_source('https://lnkd.in/p/demo', POST))
        self.assertIsNone(post_identity('https://lnkd.in/p/demo'))

    def test_host_url_controls(self):
        self.assertFalse(same_source('https://evil-linkedin.com/posts/mahajanshivam_foo', POST))
        self.assertIsNone(canonical_url('http://www.linkedin.com/posts/mahajanshivam_foo'))
        self.assertIsNone(canonical_url(None))


class PublicContentTest(unittest.TestCase):
    def test_full_opengraph_metadata(self):
        source = '<html><head><meta property="og:description" content="#day1293 of #2002daysofcode — Leetcode: 3934. Smallest Unique Subarray"></head></html>'
        text, provenance = extract_public_text(source)
        self.assertIn('#day1293', text)
        self.assertEqual(provenance, 'og_description')

    def test_truncated_opengraph_is_rejected(self):
        for suffix in ('...', '…', '... see more', '… Read more'):
            with self.subTest(suffix=suffix):
                markup = '<meta property="og:description" content="#day1293 of #2002daysofcode ' + suffix + '">'
                self.assertEqual(extract_public_text(markup), (None, 'truncated_meta'))
                self.assertTrue(looks_truncated('#day1293 ' + suffix))

    def test_prefers_json_ld_article_body(self):
        markup = (
            '<meta property="og:description" content="#day1293 of #2002daysofcode...">'
            '<script type="application/ld+json">'
            '{"@graph":[{"@type":"WebPage","name":"Example"},'
            '{"@type":"SocialMediaPosting","articleBody":"#day1293 of #2002daysofcode. Full original text and algorithm notes."}]}'
            '</script>'
        )
        text, provenance = extract_public_text(markup)
        self.assertIn('Full original text', text)
        self.assertEqual(provenance, 'json_ld_articleBody')

    def test_authwall_rejected(self):
        self.assertEqual(extract_public_text('<title>Authwall | LinkedIn</title>'), (None, 'authwall'))

    def test_missing_source_rejected(self):
        self.assertEqual(extract_public_text('<html><body>Sign in</body></html>'), (None, 'no_public_description'))


if __name__ == '__main__':
    unittest.main()

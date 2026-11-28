import unittest
import base64
from scrapling_discover import archive_ids, classify, extract, identity, queries, unwrap

class ProbeTests(unittest.TestCase):
    def test_bing_redirect(self):
        url = 'https://www.linkedin.com/feed/update/urn:li:activity:123/'
        token = 'a1' + base64.urlsafe_b64encode(url.encode()).decode().rstrip('=')
        self.assertEqual(unwrap('https://www.bing.com/ck/a?u='+token,'bing'),url)
        self.assertIsNone(identity(unwrap('https://bing.com.evil.com/ck/a?u='+token,'bing')))
    def test_types(self):
        self.assertNotEqual(identity('https://www.linkedin.com/feed/update/urn:li:activity:123'),identity('https://www.linkedin.com/feed/update/urn:li:share:123'))
    def test_archive_fields(self):
        self.assertEqual(archive_ids([{'url':'https://www.linkedin.com/feed/update/urn%3Ali%3Ashare%3A123','content':'https://www.linkedin.com/feed/update/urn:li:activity:456'}]),{'share:123'})
    def test_dom(self):
        from scrapling import Selector
        page=Selector('<html><body><a href="https://www.linkedin.com/feed/update/urn:li:activity:1">outside</a><div id="search"><div id="rso"><h3>Result</h3><a href="/url?q=https%3A%2F%2Fwww.linkedin.com%2Ffeed%2Fupdate%2Furn%3Ali%3Ashare%3A2">inside</a></div></div></body></html>')
        hits,cards=extract(page,'google')
        self.assertEqual(set(hits),{'share:2'})
        self.assertEqual(cards,1)
    def test_challenge(self):
        self.assertEqual(classify(429,'','','',0,{},'google'),'CHALLENGED_CAPTCHA')
        self.assertEqual(classify(200,'','Google Search','enablejs',0,{},'google'),'CHALLENGED_JS_SHELL')
        self.assertEqual(classify(200,'','Bing','',3,{},'bing'),'OK_ZERO_HITS')
        self.assertEqual(classify(200,'','Bing','',3,{'share:1':'x'},'bing'),'OK_WITH_HITS')
        self.assertEqual(classify(500,'','','',0,{},'bing'),'ERROR')
    def test_organic_captcha_word_is_not_block(self):
        self.assertEqual(classify(200,'https://www.google.com/search','Results','captcha script',9,{},'google'),'OK_ZERO_HITS')
    def test_expanded_order(self):
        specs=list(queries([1152,1081,841,1250,1255,1291,1293]))
        self.assertEqual(len(specs),51)
        self.assertEqual(next(s[3] for s in specs if s[0]=='google' and s[1]=='browser'),1152)
    def test_matrix(self):
        specs=list(queries([1081,1255,1291,1293]))
        self.assertEqual(len(specs),33)
        self.assertTrue(all('7454555091623129089' not in s[-1] for s in specs))
if __name__=='__main__':
    unittest.main()

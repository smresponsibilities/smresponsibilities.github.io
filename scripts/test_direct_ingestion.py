import unittest,json
from linkedin_content import verified_post
from ingest_linkedin import ingest, fetch
from unittest.mock import patch, MagicMock
from linkedin_identity import canonical_url
URL='https://www.linkedin.com/feed/update/urn:li:activity:123/'
POST='https://www.linkedin.com/posts/mahajanshivam_day1293-activity-123-abc'
def node():
    return {'@type':'SocialMediaPosting','@id':POST,'author':{'url':'https://in.linkedin.com/in/mahajanshivam'},'articleBody':'#day1293 #2002daysofcode Complete body','datePublished':'2026-11-25T20:00:00Z'}
def html(n):
    return '<script type="application/ld+json">'+json.dumps(n)+'</script>'
class Tests(unittest.TestCase):
    def test_valid(self):
        self.assertEqual(verified_post(html(node()),URL)['day'],1293)
    def test_invalid(self):
        for field,value in [('author',{'url':'https://linkedin.com/in/other'}),('articleBody','truncated...'),('datePublished',None),('@id',POST.replace('123','456'))]:
            n=node(); n[field]=value
            with self.assertRaises(ValueError): verified_post(html(n),URL)
        with self.assertRaises(ValueError): verified_post(html({'nested':node()}),URL)
        with self.assertRaises(ValueError): verified_post('<meta property="og:description" content="preview">',URL)
    def test_batch(self):
        posts=[]
        results=ingest(posts,['https://example.com',URL,POST],lambda u:(html(node()),u))
        self.assertEqual([s for _,s in results],['VALIDATION_FAILED','IMPORTED','ALREADY_ARCHIVED'])
        self.assertEqual(len(posts),1)
        self.assertEqual(posts[0]['date'],'2026-11-25')
    def test_utc_rollover(self):
        n=node(); n['datePublished']='2026-11-28T20:00:00Z'
        posts=[]
        self.assertEqual(ingest(posts,[URL],lambda u:(html(n),u))[0][1],'IMPORTED')
        self.assertEqual(posts[0]['date'],'2026-11-28')
    def test_typed_identity(self):
        from linkedin_identity import same_source
        self.assertFalse(same_source(URL,URL.replace('activity','share')))
    def test_encoded(self):
        posts=[{'url':URL.replace(':','%3A').replace('https%3A','https:')}]
        self.assertEqual(ingest(posts,[POST])[0][1],'ALREADY_ARCHIVED')
    def test_mobile_regional_tracking(self):
        for host in ('m.linkedin.com','in.linkedin.com','uk.linkedin.com','www.linkedin.com'):
            url=URL.replace('www.linkedin.com',host)+'?utm_source=share&rcm=abc#fragment'
            self.assertEqual(canonical_url(url),URL.rstrip('/'))
            posts=[]
            self.assertEqual(ingest(posts,[url],lambda u:(html(node()),u))[0][1],'IMPORTED')
    def test_shortlink_five_redirects(self):
        short='https://lnkd.in/p/gubf5ueW'
        def response(location=None):
            r=MagicMock()
            r.__enter__.return_value=r
            r.is_redirect=location is not None
            r.headers={'Location':location} if location else {}
            r.iter_content.return_value=[html(node()).encode()]
            return r
        chain=[response('/p/step'+str(i)) for i in range(4)]
        chain += [response(POST.replace('www.','m.')+'?rcm=abc'),response()]
        with patch('ingest_linkedin.requests.get',side_effect=chain) as get:
            posts=[]
            self.assertEqual(ingest(posts,[short])[0][1],'IMPORTED')
            self.assertEqual(get.call_count,6)
            self.assertEqual(get.call_args.args[0],POST)
            self.assertFalse(get.call_args.kwargs['allow_redirects'])
        with patch('ingest_linkedin.requests.get',side_effect=[response('/p/again') for _ in range(6)]):
            with self.assertRaises(ValueError): fetch(short)
    def test_redirect_external_rejected(self):
        r=MagicMock()
        r.__enter__.return_value=r
        r.is_redirect=True
        r.headers={'Location':'https://linkedin.com.evil.test/posts/x'}
        with patch('ingest_linkedin.requests.get',return_value=r) as get:
            with self.assertRaises(ValueError): fetch('https://lnkd.in/p/x')
            self.assertEqual(get.call_count,1)
    def test_shortlink_wrong_author(self):
        n=node(); n['author']={'url':'https://linkedin.com/in/other'}
        posts=[]
        self.assertEqual(ingest(posts,['https://lnkd.in/p/x'],lambda u:(html(n),POST))[0][1],'REJECTED_AUTHOR')
        self.assertEqual(posts,[])
    def test_day1296_exact_share_url(self):
        from linkedin_identity import post_identity
        url='https://www.linkedin.com/posts/mahajanshivam_day1296-2002daysofcode-dsa-share-7532463021885997056-2XOD/?rcm=ACoAADxWnPYBi_QNqBSFZsaaOyNk8c1tq4zhbWU'
        for kind in ('share','activity','ugcPost'):
            candidate=url.replace('-share-', '-'+kind+'-')
            self.assertEqual(post_identity(candidate),(kind,'7532463021885997056'))
            n=node()
            n['@id']=canonical_url(candidate)
            n['articleBody']='#day1296 #2002daysofcode Complete body'
            posts=[]
            self.assertEqual(ingest(posts,[candidate],lambda u:(html(n),u))[0][1],'IMPORTED')
            self.assertEqual(posts[0]['day'],1296)
    def test_share_activity_alias(self):
        share='https://www.linkedin.com/posts/mahajanshivam_day1296-2002daysofcode-dsa-share-7532463021885997056-2XOD/?rcm=ACoAADxWnPYBi_QNqBSFZsaaOyNk8c1tq4zhbWU'
        n=node()
        n['@id']='https://www.linkedin.com/feed/update/urn:li:activity:7532463023312060417'
        n['articleBody']='#day1296 #2002daysofcode Complete body'
        posts=[]
        for kind in ('share','ugcPost'):
            url=share.replace('-share-', '-'+kind+'-')
            result=ingest(posts,[url],lambda u:(html(n),u))
            self.assertEqual(result[0][1],'IMPORTED' if kind=='share' else 'ALREADY_ARCHIVED')
        self.assertEqual(ingest(posts,[share],lambda u:(html(n),u))[0][1],'ALREADY_ARCHIVED')
        self.assertEqual(len(posts),1)
        self.assertEqual(posts[0]['url'],n['@id'])
        self.assertEqual(posts[0]['day'],1296)
        self.assertEqual(ingest([], [share.replace('-share-', '-activity-')],lambda u:(html(n),u))[0][1],'VALIDATION_FAILED')
        other=dict(n,author={'url':'https://linkedin.com/in/other'})
        self.assertEqual(ingest([], [share],lambda u:(html(other),u))[0][1],'REJECTED_AUTHOR')
        ambiguous=dict(n, **{'@id':n['@id']+'9'})
        self.assertEqual(ingest([], [share],lambda u:(html([n,ambiguous]),u))[0][1],'VALIDATION_FAILED')

    def test_century_prose_and_conflicting_labels(self):
        n = node()
        n['articleBody'] = 'I finally finish my 1300th day (along with 2071 questions) of our #2002DaysOfCode challenge.'
        self.assertEqual(verified_post(html(n), URL)['day'], 1300)
        for suffix in (' #day1299', ' I completed my 1301st day.'):
            conflicting = dict(n, articleBody=n['articleBody'] + suffix)
            with self.assertRaises(ValueError):
                verified_post(html(conflicting), URL)
        for body in ('Looking forward to my 1300th day #2002DaysOfCode',
                     'I finally finish my 1300th day', 'I finished my 0th day #2002DaysOfCode'):
            with self.assertRaises(ValueError):
                verified_post(html(dict(n, articleBody=body)), URL)

    def test_unsafe_port(self):
        self.assertIsNone(canonical_url('https://linkedin.com:8443/posts/x'))
        self.assertIsNone(canonical_url('https://linkedin.com:bad/posts/x'))
if __name__=='__main__': unittest.main()

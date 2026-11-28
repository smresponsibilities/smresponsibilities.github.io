import unittest,json
from linkedin_content import verified_post
from ingest_linkedin import ingest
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
if __name__=='__main__': unittest.main()

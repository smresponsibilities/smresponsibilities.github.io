import unittest
from reconcile_linkedin_export import reconcile, clean
class Tests(unittest.TestCase):
    def test_append(self):
        old=[{'day':344,'content':'A'},{'day':344,'content':'B'}]
        row={'Date':'2026-11-28 20:00:00','ShareLink':'https://www.linkedin.com/feed/update/urn:li:share:123','ShareCommentary':'#day1293 of #2002daysofcode"\n"hello'}
        result=reconcile(old,[row,row])
        self.assertEqual(len(result),1)
        self.assertEqual(result[0]['date'],'2026-11-28')
        self.assertEqual(result[0]['content'],'#day1293 of #2002daysofcode\nhello')
        self.assertEqual(reconcile(old+result,[row]),[])
        self.assertEqual(old,[{'day':344,'content':'A'},{'day':344,'content':'B'}])
    def test_distinct_posts_same_missing_day_require_review(self):
        a={'Date':'2026-11-28 20:00:00','ShareLink':'https://www.linkedin.com/feed/update/urn:li:share:123','ShareCommentary':'#day1293 of #2002daysofcode first'}
        b=dict(a,ShareLink='https://www.linkedin.com/feed/update/urn:li:share:124',ShareCommentary='#day1293 of #2002daysofcode second')
        self.assertEqual(reconcile([], [a,b]), [])
        self.assertEqual(reconcile([], [b,a]), [])
        self.assertEqual(len(reconcile([], [a,a])), 1)
    def test_quotes(self):
        self.assertEqual(clean('a"\n""\n"b'),'a\n\nb')
if __name__=='__main__': unittest.main()

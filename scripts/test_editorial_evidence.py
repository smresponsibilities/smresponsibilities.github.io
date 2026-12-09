import unittest
import json
from pathlib import Path
from editorial_evidence import audit_journal, validate_draft, digest

class EditorialEvidenceTests(unittest.TestCase):
    def setUp(self):
        self.post={'day':1,'date':'2023-05-13','content':'Started learning Python.'}
        self.source={'type':'journal','day':1,'source_date':'2023-05-13',
                     'content_sha256':digest(self.post['content']),'excerpt':'learning Python'}
        self.claim={'text':'Started learning Python','sources':[self.source]}
        self.entry={'id':'chapter-1','event_type':'learning','state':'draft',
                    'event_date':'2023-05-13','title':'Learning Python','claims':[self.claim]}
    def test_valid_draft(self):
        self.assertEqual(validate_draft([self.entry],[self.post]),[])
    def test_forged_evidence(self):
        self.source['excerpt']='Released an application'
        self.assertTrue(validate_draft([self.entry],[self.post]))
    def test_date_mismatch(self):
        self.source['source_date']='2023-05-14'
        self.assertTrue(validate_draft([self.entry],[self.post]))
    def test_duplicate_entry(self):
        self.assertTrue(validate_draft([self.entry,self.entry],[self.post]))
    def test_release_not_inferred_from_journal(self):
        self.entry['event_type']='release'
        self.assertTrue(validate_draft([self.entry],[self.post]))
    def test_plan_not_finished(self):
        self.entry['event_type']='planned'
        self.entry['completed']=True
        self.assertTrue(validate_draft([self.entry],[self.post]))
    def test_no_automatic_publication(self):
        self.entry['state']='approved'
        self.assertTrue(validate_draft([self.entry],[self.post]))
    def test_private_source_is_not_accepted(self):
        self.source['type']='linkedin_export'
        self.assertTrue(validate_draft([self.entry],[self.post]))
    def test_real_journal_stratified_read_only(self):
        p=Path('src/data/linkedin-posts.json')
        before=p.read_bytes()
        data=json.loads(before)
        report=audit_journal(data)
        self.assertGreaterEqual(report['sample_count'],30)
        self.assertGreaterEqual(report['chapters'],10)
        self.assertEqual(p.read_bytes(),before)
        for s in report['samples']:
            self.assertTrue(s['date_valid'],s)
            self.assertTrue(s['has_content'],s)
if __name__=='__main__':
    unittest.main()

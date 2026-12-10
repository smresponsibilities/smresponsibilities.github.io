"""Recheck all original coding posts against aggregate fingerprints from the owner export.
No private CSV, URLs or post bodies are added by this test.
"""
import hashlib
import json
import re
import unicodedata
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def normalize(text):
    return re.sub(r'[^A-Za-z0-9]', '', unicodedata.normalize('NFKC', text)).lower()

class ExportAuditTests(unittest.TestCase):
    def setUp(self):
        self.posts = json.loads((ROOT/'src/data/linkedin-posts.json').read_text())
        self.audit = json.loads((ROOT/'docs/timeline-review/full-export-audit.json').read_text())
        self.editorial = json.loads((ROOT/'src/data/timeline-editorial.json').read_text())

    def test_original_rows_and_publication_dates(self):
        rows = [(p['day'],p['date'],normalize(p['content'])) for p in self.posts
                if p.get('url') and p['day'] <= 1294]
        self.assertEqual(len(rows), 1300)
        for block in self.audit['blocks']:
            matching = sorted(r for r in rows if block['first'] <= r[0] <= block['last'])
            self.assertEqual(len(matching), block['count'])
            blob = '\n'.join(f'{day}|{date}|{body}' for day,date,body in matching)
            self.assertEqual(hashlib.sha256(blob.encode()).hexdigest(), block['sha256'], block)

    def test_missing_labels_and_summary(self):
        recorded = {p['day'] for p in self.posts if p['day'] <= 1294 and p.get('contentStatus') != 'editorial_note'}
        self.assertEqual(len(recorded),1290)
        self.assertEqual(sorted(set(range(1,1295))-recorded),self.audit['missingLabels'])
        summary = [p for p in self.posts if p['day']==1200]
        self.assertEqual(len(summary),1)
        self.assertEqual(summary[0]['contentStatus'],'editorial_summary')
        self.assertEqual(summary[0]['date'],'2026-08-25')
        self.assertFalse(summary[0].get('url'))
        self.assertIn('1,970',summary[0]['content'])
        self.assertEqual(len([p for p in self.posts if p['day']==1241 and p.get('contentStatus')=='editorial_note']),1)

    def test_day_1300_public_source(self):
        rows = [p for p in self.posts if p['day'] == 1300]
        self.assertEqual(len(rows), 1)
        post = rows[0]
        self.assertEqual(post['date'], '2026-12-02')
        self.assertEqual(post['activityId'], '7533932171028369409')
        self.assertIn('1300th day (along with 2071 questions)', post['content'])
        self.assertNotIn('?', post['url'])
        self.assertIn('2,071', self.editorial['chapters'][-1]['recap'])

    def test_production_chapters_and_milestones(self):
        self.assertEqual(len(self.editorial['chapters']),13)
        self.assertEqual(self.editorial['reviewedThrough'],1300)
        for i,chapter in enumerate(self.editorial['chapters']):
            self.assertEqual(chapter['lo'], i*100+1)
            self.assertEqual(chapter['reviewedThrough'],(i+1)*100)
            self.assertTrue(chapter['recap'].strip())
        for m in self.editorial['milestones']:
            self.assertTrue(any(p['day']==m['day'] and p['date']==m['date'] for p in self.posts),m)
        self.assertEqual(len({m['day'] for m in self.editorial['milestones']}),len(self.editorial['milestones']))
        self.assertEqual([m['day'] for m in self.editorial['milestones'] if m['day']%100==0],list(range(100,1301,100)))
        self.assertNotIn(899,[m['day'] for m in self.editorial['milestones']])
        self.assertNotIn(964,[m['day'] for m in self.editorial['milestones']])

if __name__ == '__main__':
    unittest.main()

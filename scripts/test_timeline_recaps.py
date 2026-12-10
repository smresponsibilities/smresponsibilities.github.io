"""Validate staged recaps against the existing journal without accessing private exports."""
import json
import re
import unicodedata
import unittest
from pathlib import Path

def norm(value):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', value)).strip().casefold()

class RecapReviewTests(unittest.TestCase):
    def test_review_anchors(self):
        root = Path(__file__).resolve().parents[1]
        draft = json.loads((root/'docs/timeline-review/100-day-recaps.json').read_text())
        posts = json.loads((root/'src/data/linkedin-posts.json').read_text())
        self.assertEqual(draft['status'], 'draft_for_owner_review')
        chapters = draft['chapters']
        self.assertEqual(len(chapters), 13)
        seen = 0
        for i, chapter in enumerate(chapters):
            self.assertEqual(chapter['lo'], i*100+1)
            self.assertEqual(chapter['hi'], min((i+1)*100,1294))
            self.assertEqual(chapter['partial'], i == 12)
            self.assertTrue(chapter['title'].strip())
            self.assertTrue(chapter['recap'].strip())
            self.assertGreaterEqual(len(chapter['sources']), 3)
            for source in chapter['sources']:
                day, stamp, anchor = source['day'], source['date'], source['anchor']
                self.assertTrue(chapter['lo'] <= day <= chapter['hi'])
                self.assertTrue(anchor.strip())
                self.assertEqual(source['journal'], f'/blog/day-{day}/')
                self.assertTrue(any(p.get('day') == day and p.get('date') == stamp
                                    and norm(anchor) in norm(p.get('content') or '')
                                    for p in posts), source)
                seen += 1
        self.assertGreaterEqual(seen, 61)
if __name__ == '__main__':
    unittest.main()

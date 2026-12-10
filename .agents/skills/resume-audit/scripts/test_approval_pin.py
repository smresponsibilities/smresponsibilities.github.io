"""Synthetic approval-boundary tests; never use real candidate files."""
import hashlib
import json
import unittest

from approval_pin import check_pin

SOURCE = b'{"text":"Repaired a queue."}'
LEDGER = b'{"approvedText":"Repaired a queue.","source":"synthetic record"}'


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def pin(source=SOURCE, ledger=LEDGER, **overrides):
    return json.dumps(dict(schema=1, source_sha256=digest(source),
                           ledger_sha256=digest(ledger), **overrides)).encode()


class ApprovalPinTests(unittest.TestCase):
    def test_clean(self):
        self.assertEqual(check_pin(SOURCE, LEDGER, pin()), 'PASS')

    def test_source_only(self):
        self.assertEqual(check_pin(SOURCE+b' ', LEDGER, pin()), 'source-pin-mismatch')

    def test_ledger_only(self):
        self.assertEqual(check_pin(SOURCE, LEDGER+b' ', pin()), 'ledger-pin-mismatch')

    def test_coordinated_edit(self):
        self.assertNotEqual(check_pin(SOURCE.replace(b'queue', b'service'),
                                      LEDGER.replace(b'queue', b'service'), pin()), 'PASS')

    def test_missing(self):
        self.assertEqual(check_pin(SOURCE, LEDGER, None), 'approval-pin-missing')

    def test_malformed(self):
        for raw in (b'', b'[]', b'{', b'{}', b'null', b'\xff', b'{' + b' '*4096):
            with self.subTest(raw=raw[:12]):
                self.assertEqual(check_pin(SOURCE, LEDGER, raw), 'invalid-approval-pin')

    def test_extra_fields(self):
        self.assertEqual(check_pin(SOURCE, LEDGER, pin(extra=True)), 'invalid-approval-pin')

    def test_duplicate_key(self):
        raw = pin().replace(b'{', b'{"schema":1,', 1)
        self.assertEqual(check_pin(SOURCE, LEDGER, raw), 'invalid-approval-pin')

    def test_bad_hash(self):
        for bad in ('a'*63, 'g'*64, '', None, 123):
            obj = json.loads(pin()); obj['source_sha256'] = bad
            self.assertEqual(check_pin(SOURCE, LEDGER, json.dumps(obj).encode()), 'invalid-approval-pin')

    def test_bad_schema(self):
        for bad in (True, 2, '1', 1.0):
            obj = json.loads(pin()); obj['schema'] = bad
            self.assertEqual(check_pin(SOURCE, LEDGER, json.dumps(obj).encode()), 'invalid-approval-pin')

    def test_each_byte_change(self):
        for original, other, source_first in ((SOURCE, LEDGER, True), (LEDGER, SOURCE, False)):
            for i in range(len(original)):
                modified = original[:i] + bytes([original[i] ^ 1]) + original[i+1:]
                args = (modified, other) if source_first else (other, modified)
                self.assertNotEqual(check_pin(*args, pin()), 'PASS')

    def test_new_pin_not_authentication(self):
        changed = SOURCE.replace(b'queue', b'service')
        changed_ledger = LEDGER.replace(b'queue', b'service')
        self.assertEqual(check_pin(changed, changed_ledger, pin(changed, changed_ledger)), 'PASS')


if __name__ == '__main__':
    unittest.main()

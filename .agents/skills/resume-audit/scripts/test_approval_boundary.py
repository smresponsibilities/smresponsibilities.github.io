"""Native boundary tests with fake renderer and gate; not a document-render test."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import approved_delivery as delivery
from test_approval_pin import SOURCE, LEDGER, pin


class ApprovalBoundaryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.source = self.root / 'source.json'
        self.ledger = self.root / 'ledger.json'
        self.pin = self.root / 'pin.json'
        self.out = self.root / 'out'
        self.source.write_bytes(SOURCE)
        self.ledger.write_bytes(LEDGER)
        self.pin.write_bytes(pin())
        self.guard = patch.object(delivery, 'gate', return_value='PASS')
        self.gate = self.guard.start()
        self.addCleanup(self.guard.stop)
        self.renderer = patch.object(delivery, 'build', side_effect=self.fake_build)
        self.build = self.renderer.start()
        self.addCleanup(self.renderer.stop)

    @staticmethod
    def fake_build(source, staged, *args):
        staged.mkdir()
        (staged / 'delivery.json').write_text('{}', encoding='utf-8')
        return {'status': 'REVIEW REQUIRED'}

    def call(self, **kwargs):
        return delivery.approved_delivery(self.source, self.ledger, self.out,
                                          pin_path=self.pin, **kwargs)

    def test_valid(self):
        result = self.call()
        self.assertEqual(result['approval_pin'], 'HASH MATCH')
        self.assertEqual(result['status'], 'REVIEW REQUIRED')
        self.gate.assert_called_once()
        self.build.assert_called_once()
        manifest = json.loads((self.out / 'delivery.json').read_text())
        self.assertEqual(manifest['approval_pin_sha256'], delivery.digest(pin()))

    def test_missing(self):
        result = delivery.approved_delivery(self.source, self.ledger, self.out)
        self.assertEqual(result['status'], 'NOT TESTED')
        self.gate.assert_not_called()
        self.build.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_coordinated_tampering(self):
        self.source.write_bytes(SOURCE.replace(b'queue', b'service'))
        self.ledger.write_bytes(LEDGER.replace(b'queue', b'service'))
        self.assertEqual(self.call()['reason'], 'source-pin-mismatch')
        self.gate.assert_not_called()
        self.build.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_ledger_tampering(self):
        self.ledger.write_bytes(LEDGER + b' ')
        self.assertEqual(self.call()['reason'], 'ledger-pin-mismatch')
        self.gate.assert_not_called()
        self.build.assert_not_called()

    def test_bad_pin(self):
        self.pin.write_bytes(b'{}')
        self.assertEqual(self.call()['reason'], 'invalid-approval-pin')
        self.gate.assert_not_called()
        self.build.assert_not_called()

    def test_gate_failure(self):
        self.gate.return_value = 'FAIL'
        self.assertEqual(self.call()['reason'], 'source-approval-gate')
        self.build.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_pin_mutates_during_build(self):
        def mutate(*args):
            result = self.fake_build(*args)
            self.pin.write_bytes(pin() + b' ')
            return result
        self.build.side_effect = mutate
        self.assertEqual(self.call()['reason'], 'input-changed-during-operation')
        self.assertFalse(self.out.exists())

    def test_verify_old_manifest(self):
        self.call()
        path = self.out / 'delivery.json'
        manifest = json.loads(path.read_text())
        del manifest['approval_pin_sha256']
        path.write_text(json.dumps(manifest))
        with patch.object(delivery, 'verify_bundle') as verifier:
            self.assertEqual(self.call(verify=True)['reason'], 'approval-hash-mismatch')
            verifier.assert_not_called()

    def test_verify_pin_substitution(self):
        self.call()
        self.pin.write_bytes(pin() + b' ')
        with patch.object(delivery, 'verify_bundle') as verifier:
            self.assertEqual(self.call(verify=True)['reason'], 'approval-hash-mismatch')
            verifier.assert_not_called()


if __name__ == '__main__':
    unittest.main()

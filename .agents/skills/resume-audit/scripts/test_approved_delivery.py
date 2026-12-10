"""Native synthetic source-approval integration tests."""
import copy
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch

from approved_delivery import approved_delivery, digest
from test_build_resume import fixture


def ledger_for(source):
    facts, claims, bindings = [], [], []
    for i, block in enumerate(source['blocks']):
        fact, claim = f'f{i}', f'c{i}'
        facts.append({'id': fact, 'source': 'synthetic fixture', 'status': 'verified'})
        claims.append({'id': claim, 'factIds': [fact], 'status': 'verified', 'approved': True,
                       'approvedText': ''.join(r['text'] for r in block['runs']),
                       'approvedLinks': [[r['text'], r['url']] for r in block['runs'] if 'url' in r]})
        bindings.append({'kind': block['kind'], 'claimId': claim})
    return {'facts': facts, 'claims': claims, 'approvedBlocks': bindings, 'requirements': [],
            'locks': [], 'retained': [], 'approvedChanges': [],
            'checks': [{'id': 'synthetic-review', 'status': 'PASS', 'evidence': 'fixture'}]}


def run():
    count = 0
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        data = fixture()
        approved = ledger_for(data)
        src, led, out = root/'source.json', root/'ledger.json', root/'output'
        def write(s=data, l=approved):
            src.write_text(json.dumps(s), encoding='utf-8')
            led.write_text(json.dumps(l), encoding='utf-8')
        write()
        pin = root/'approval-pin.json'
        approved_pin = json.dumps({'schema': 1, 'source_sha256': digest(src.read_bytes()), 'ledger_sha256': digest(led.read_bytes())})
        pin.write_text(approved_pin, encoding='utf-8')
        def deliver(*args, **kwargs):
            return approved_delivery(*args, **kwargs, pin_path=pin)
        cli = Path(__file__).with_name('build_resume.py')
        proc = subprocess.run([sys.executable, str(cli), str(src), str(out)], capture_output=True)
        assert proc.returncode != 0 and not out.exists(); count += 1
        proc = subprocess.run([sys.executable, str(cli), str(src), str(out), '--ledger', str(led)], capture_output=True)
        assert proc.returncode != 0 and not out.exists(); count += 1
        assert approved_delivery(src, led, out)['reason'] == 'approval-pin-missing'; count += 1
        result = deliver(src, led, out)
        assert result['status'] == 'REVIEW REQUIRED' and result['approval_gate'] == 'PASS' and result['approval_pin'] == 'HASH MATCH', result
        count += 1
        assert deliver(src, led, out, verify=True)['status'] == 'REVIEW REQUIRED'; count += 1
        changed = copy.deepcopy(data); changed['blocks'][-1]['runs'][0]['text'] += ' unapproved'
        write(changed)
        assert deliver(src, led, root/'bad')['status'] == 'FAIL' and not (root/'bad').exists(); count += 1
        assert deliver(src, led, out, verify=True)['status'] == 'FAIL'; count += 1
        altered = copy.deepcopy(approved); altered['facts'][0]['source'] = 'different record'
        write(data, altered)
        assert deliver(src, led, out, verify=True)['reason'] == 'ledger-pin-mismatch'; count += 1
        altered['claims'][0]['approved'] = False
        write(data, altered)
        pin.write_text(json.dumps({'schema': 1, 'source_sha256': digest(src.read_bytes()), 'ledger_sha256': digest(led.read_bytes())}), encoding='utf-8')
        assert deliver(src, led, root/'denied')['reason'] == 'source-approval-gate'; count += 1
        pin.write_text(approved_pin, encoding='utf-8')
        write(changed, ledger_for(changed))
        assert deliver(src, led, root/'coordinated')['reason'] == 'source-pin-mismatch'; count += 1
        assert not (root/'coordinated').exists()
        write()
        with patch('approved_delivery.shutil.which', return_value=None):
            assert deliver(src, led, root/'missing-node')['status'] == 'NOT TESTED'
        assert not (root/'missing-node').exists(); count += 1
        import approved_delivery as module
        real_build = module.build
        def change_during_build(*args):
            result = real_build(*args)
            src.write_text(json.dumps(changed), encoding='utf-8')
            return result
        with patch('approved_delivery.build', side_effect=change_during_build):
            assert deliver(src, led, root/'race')['reason'] == 'input-changed-during-operation'
        assert not (root/'race').exists(); count += 1
        write()
        pin.write_text(approved_pin+' ', encoding='utf-8')
        assert deliver(src, led, out, verify=True)['reason'] == 'approval-hash-mismatch'; count += 1
        pin.write_text(approved_pin, encoding='utf-8')
        (out/'page-1.png').write_bytes(b'changed')
        assert deliver(src, led, out, verify=True)['reason'] == 'bundle-hash-mismatch'; count += 1
    print(f'{count}/{count} native approval integration cases passed')


if __name__ == '__main__':
    run()

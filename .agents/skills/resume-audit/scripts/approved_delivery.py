"""Require the approved ledger at the public generation/verification boundary."""
import hashlib
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from build_resume import build, private, verify_bundle, verify_content, validate
from approval_pin import check_pin


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def snapshot(path):
    with path.open('rb') as handle:
        raw = handle.read(1_000_001)
    if len(raw) > 1_000_000:
        raise ValueError('Input too large')
    return raw


def gate(ledger, source):
    node = shutil.which('node')
    if not node:
        return 'NOT TESTED'
    cli = Path(__file__).resolve().parent.parent / 'source_gate_cli.mjs'
    try:
        result = subprocess.run([node, str(cli), str(ledger), str(source)],
                                capture_output=True, timeout=30)
        status = json.loads(result.stdout)['status']
    except (OSError, ValueError, KeyError, subprocess.TimeoutExpired, TypeError):
        return 'NOT TESTED'
    if result.returncode == 0 and status == 'PASS':
        return 'PASS'
    if result.returncode == 1 and status == 'FAIL':
        return 'FAIL'
    return 'NOT TESTED'


def approved_delivery(source, ledger, output, max_pages=1, paper='letter', verify=False, pin_path=None):
    if pin_path is None:
        return {'status': 'NOT TESTED', 'reason': 'approval-pin-missing'}
    source, ledger, output, pin_path = private(source), private(ledger), private(output), private(pin_path)
    if len({source, ledger, pin_path}) != 3 or not output.parent.is_dir():
        raise ValueError('Invalid paths')
    raw, approval, pin = snapshot(source), snapshot(ledger), snapshot(pin_path)
    pinned = check_pin(raw, approval, pin)
    if pinned != 'PASS':
        return {'status': 'FAIL', 'reason': pinned}
    with tempfile.TemporaryDirectory(dir=output.parent, prefix='.approved-resume-') as tmp:
        temp = Path(tmp)
        src, led = temp / 'source.json', temp / 'ledger.json'
        src.write_bytes(raw)
        led.write_bytes(approval)
        status = gate(led, src)
        if status != 'PASS':
            return {'status': status, 'reason': 'source-approval-gate'}
        if verify:
            manifest = json.loads((output / 'delivery.json').read_text(encoding='utf-8'))
            if (manifest.get('approval_sha256') != digest(approval) or manifest.get('approval_gate') != 'PASS'
                    or manifest.get('approval_pin_sha256') != digest(pin)):
                return {'status': 'FAIL', 'reason': 'approval-hash-mismatch'}
            if verify_bundle(src, output)['status'] != 'HASH MATCH':
                return {'status': 'FAIL', 'reason': 'bundle-hash-mismatch'}
            checks, flags = verify_content(validate(json.loads(raw)), output / 'resume.docx',
                                           output / 'resume.pdf', max_pages)
            if flags or any(v is False for v in checks.values()):
                return {'status': 'FAIL', 'reason': 'artifact-content-mismatch', 'flags': flags}
            result = {'status': 'REVIEW REQUIRED', 'approval_gate': 'PASS', 'checks': checks,
                      'visual_review': 'NOT TESTED'}
        else:
            if output.exists():
                raise FileExistsError('Output exists')
            staged = temp / 'delivery'
            result = build(src, staged, max_pages, paper)
            if result['status'] != 'REVIEW REQUIRED':
                return result
            manifest_path = staged / 'delivery.json'
            manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
            manifest.update(approval_sha256=digest(approval), approval_gate='PASS', approval_pin_sha256=digest(pin))
            manifest_path.write_text(json.dumps(manifest, indent=2), encoding='utf-8')
        if snapshot(source) != raw or snapshot(ledger) != approval or snapshot(pin_path) != pin:
            return {'status': 'FAIL', 'reason': 'input-changed-during-operation'}
        if not verify:
            if output.exists():
                raise FileExistsError('Output exists')
            staged.rename(output)
            result['approval_gate'] = 'PASS'
        result['approval_pin'] = 'HASH MATCH'
        return result

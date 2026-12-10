"""Actual native approved delivery and preview binding; synthetic content only."""
import copy
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

import fitz
from test_build_resume import fixture, block
from test_approved_delivery import ledger_for


CLI = Path(__file__).with_name('build_resume.py')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    rows = []
    with tempfile.TemporaryDirectory(prefix='resume-preview-binding-') as td:
        root = Path(td)
        data = fixture()
        data['blocks'] += [block('bullet', 'Reviewed a documented queue failure and added a bounded retry mechanism.') for _ in range(70)]
        source, ledger, pin, original = (root / n for n in ('source.json', 'ledger.json', 'pin.json', 'original'))
        source.write_text(json.dumps(data), encoding='utf-8')
        ledger.write_text(json.dumps(ledger_for(data)), encoding='utf-8')
        pin.write_text(json.dumps({'schema': 1, 'source_sha256': digest(source), 'ledger_sha256': digest(ledger)}), encoding='utf-8')

        def invoke(output, verify=False):
            cmd = [sys.executable, str(CLI), str(source), str(output), '--ledger', str(ledger), '--approval-pin', str(pin), '--max-pages', '4', '--paper', 'a4']
            if verify:
                cmd.append('--verify')
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
            assert not proc.stderr, proc.stderr
            return proc.returncode, json.loads(proc.stdout)

        code, result = invoke(original)
        assert code == 0 and result['status'] == 'REVIEW REQUIRED' and result['pages'] == 2, result
        assert all(v is True for v in result['checks'].values()), result
        with fitz.open(original / 'resume.pdf') as pdf:
            assert len(pdf) == 2
        def record(name, output, expected):
            code, result = invoke(output, verify=True)
            rows.append({'id': name, 'expectedExit': expected, 'actualExit': code,
                         'status': result['status'], 'reason': result.get('reason'), 'pass': code == expected})

        record('clean', original, 0)
        def variant(name, mutate, rehash=True):
            out = root / name
            shutil.copytree(original, out)
            manifest_path = out / 'delivery.json'
            manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
            mutate(out, manifest)
            if rehash:
                manifest['files'] = {p.name: digest(p) for p in out.iterdir() if p.name != 'delivery.json'}
            manifest_path.write_text(json.dumps(manifest), encoding='utf-8')
            record(name, out, 1)

        def missing(out, manifest):
            (out / 'page-2.png').unlink()
            manifest['pages'] = 1
        variant('omitted-page-preview', missing)
        variant('duplicate-preview', lambda out, m: shutil.copyfile(out / 'page-1.png', out / 'page-2.png'))
        def swapped(out, manifest):
            a, b = out / 'page-1.png', out / 'page-2.png'
            first = a.read_bytes()
            a.write_bytes(b.read_bytes())
            b.write_bytes(first)
        variant('swapped-previews', swapped)
        def blank(out, manifest):
            image = fitz.Pixmap(str(out / 'page-1.png'))
            image.clear_with(255)
            image.save(out / 'page-1.png')
        variant('blank-preview', blank)
        variant('invalid-preview-format', lambda out, m: (out / 'page-1.png').write_bytes(b'not a PNG'))
        variant('ordinary-hash-mismatch', lambda out, m: (out / 'page-1.png').write_bytes(b'changed'), False)
        def extra(out, manifest):
            shutil.copyfile(out / 'page-2.png', out / 'page-3.png')
            manifest['pages'] = 3
        variant('extra-preview', extra)
    failed = sum(not r['pass'] for r in rows)
    print(json.dumps({'count': len(rows), 'failed': failed, 'rows': rows}, indent=2))
    return int(bool(failed))


if __name__ == '__main__':
    raise SystemExit(main())

"""Native byte-reader regressions; optional trusted original source for baseline replay."""
import argparse
import ast
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile


def reader(baseline):
    if not baseline:
        from private_snapshot import snapshot
        return snapshot
    # Extract only the original function from an explicitly supplied trusted source.
    # This tests native reader behavior, not the rest of approved_delivery.
    tree = ast.parse(Path(baseline).read_text(encoding='utf-8'))
    function, = [node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == 'snapshot']
    namespace = {}
    exec(compile(ast.Module(body=[function], type_ignores=[]), '<original-snapshot>', 'exec'), namespace)
    return namespace['snapshot']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', help='Trusted original approved_delivery.py for reader-only replay')
    parser.add_argument('--worker', type=Path)
    args = parser.parse_args()
    if args.worker is not None:
        try:
            raw = reader(args.baseline)(args.worker)
            result = {'status': 'READ', 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}
        except (OSError, ValueError):
            result = {'status': 'REJECTED'}
        print(json.dumps(result))
        return 0
    results = []
    skipped = []
    with tempfile.TemporaryDirectory(prefix='resume-snapshot-') as tmp:
        root = Path(tmp)
        def check(name, path, expected):
            command = [sys.executable, str(Path(__file__).resolve()), '--worker', str(path)]
            if args.baseline:
                command += ['--baseline', args.baseline]
            try:
                p = subprocess.run(command, capture_output=True, text=True, timeout=2)
                actual = json.loads(p.stdout) if p.returncode == 0 and not p.stderr else {'status': 'ERROR'}
            except subprocess.TimeoutExpired:
                actual = {'status': 'TIMEOUT'}
            except (ValueError, OSError):
                actual = {'status': 'ERROR'}
            results.append({'id': name, 'expected': expected, 'actual': actual, 'pass': actual == expected})
        reject = {'status': 'REJECTED'}
        def file_case(name, data):
            path = root / name
            path.write_bytes(data)
            expected = {'status': 'READ', 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
            check(name, path, expected if len(data) <= 1_000_000 else reject)
            return path, expected
        regular, expected = file_case('regular', b'{"schema":1}\n')
        file_case('empty', b'')
        file_case('exact-cap', b'x' * 1_000_000)
        file_case('overflow', b'x' * 1_000_001)
        file_case('binary-preserved', bytes(range(256)))
        file_case('multibyte-preserved', 'नमूना 𐐀'.encode('utf-8'))
        file_case('multi-chunk', b'abc' * 50_000)
        check('directory', root, reject)
        check('missing', root / 'missing', reject)
        sparse = root / 'sparse'
        with sparse.open('wb') as handle:
            handle.truncate(20_000_000)
        check('sparse-overflow', sparse, reject)
        alias = root / 'alias'
        try:
            alias.symlink_to(regular)
        except (OSError, NotImplementedError):
            skipped.append('symlink-unavailable')
        else:
            check('symlink-regular', alias, expected)
            alias.unlink()
            alias.symlink_to(root / 'missing')
            check('symlink-dangling', alias, reject)
        if hasattr(os, 'mkfifo') and hasattr(os, 'O_NONBLOCK'):
            fifo = root / 'fifo'
            os.mkfifo(fifo)
            check('fifo-no-writer', fifo, reject)
            if not skipped:
                alias.unlink()
                alias.symlink_to(fifo)
                check('symlink-fifo', alias, reject)
        else:
            skipped.append('fifo-unavailable')
        if os.name == 'posix' and Path('/dev/null').exists():
            check('character-device', Path('/dev/null'), reject)
        else:
            skipped.append('character-device-unavailable')
    failed = sum(not row['pass'] for row in results)
    print(json.dumps({'count': len(results), 'failed': failed, 'skipped': skipped, 'results': results}, indent=2))
    return 1 if failed else 0


if __name__ == '__main__':
    raise SystemExit(main())

"""Run skill-local synthetic tests; no downloads, private packets, or production CI changes."""
import argparse
import json
import os
from pathlib import Path
import platform
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = {
    'tests.mjs', 'quality_tests.mjs', 'quality_coverage_tests.mjs', 'bullet_context_tests.mjs',
    'bullet_context_native_tests.mjs', 'contract_tests.mjs', 'ownership_contract_tests.mjs', 'jd_logic_tests.mjs',
    'keyword_tests.mjs', 'metric_quantity_tests.mjs', 'metric_retention_tests.mjs', 'metric_relations_tests.mjs',
    'metric_safety_tests.mjs', 'metric_safety_native_tests.mjs',
    'metric_semantic_tests.mjs', 'metric_text_tests.mjs', 'private_packet_tests.mjs',
    'research_intake_tests.mjs', 'scorecard_tests.mjs', 'writing_tests.mjs',
    'writing_v22_tests.mjs', 'role_writing_tests.mjs', 'claim_review_tests.mjs', 'example_routing_tests.mjs', 'final_stress_tests.mjs', 'claim_review_native_tests.mjs', 'source_gate_native_tests.mjs', 'benchmarks/blind_eval_tests.mjs', 'benchmarks/blind_pin_native_tests.mjs',
    'benchmarks/compare_ten_tests.mjs', 'benchmarks/compare_ten_selection_tests.mjs', 'scripts/test_approval_boundary.py',
    'scripts/test_approval_pin.py', 'scripts/test_approved_delivery.py',
    'scripts/test_build_resume.py', 'scripts/test_layout_check.py',
    'scripts/test_link_parity.py', 'scripts/test_pdf_check.py', 'scripts/test_text_quality.py', 'scripts/test_private_snapshot.py', 'scripts/test_preview_binding.py', 'scripts/test_offline_nli.py',
}


def git(*args):
    try:
        r = subprocess.run(['git', '-C', str(ROOT), *args], capture_output=True,
                           text=True, timeout=10, check=True)
        return r.stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--expected-head', help='Exact checkout revision; mismatch prevents execution')
    parser.add_argument('--only', action='append', default=[], help='Exact suite path; repeat for partial runs')
    parser.add_argument('--timeout', type=int, default=180, help='Per-test process timeout in seconds (1–1800)')
    args = parser.parse_args()
    if not 1 <= args.timeout <= 1800:
        parser.error('invalid timeout')
    head = git('rev-parse', 'HEAD')
    dirty = git('status', '--porcelain', '--untracked-files=all', '--', '.')
    if args.expected_head and (head != args.expected_head or dirty != ''):
        print(json.dumps({'status': 'NOT TESTED', 'reason': 'checkout-mismatch-or-dirty', 'head': head}))
        return 2
    discovered = {str(p.relative_to(ROOT)).replace(os.sep, '/') for pattern in
                  ('*_tests.mjs', 'benchmarks/*_tests.mjs', 'scripts/test_*.py')
                  for p in ROOT.glob(pattern) if p.is_file()}
    suite = REQUIRED | discovered
    if any(path not in suite for path in args.only):
        parser.error('unknown test path')
    selected = sorted(set(args.only) if args.only else suite)
    rows = []
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    with tempfile.TemporaryDirectory(prefix='resume-native-suite-') as work:
        for index, name in enumerate(selected):
            path = ROOT / name
            if not path.is_file() or path.is_symlink() or not path.resolve().is_relative_to(ROOT):
                rows.append({'test': name, 'status': 'NOT TESTED', 'reason': 'missing-or-unsafe-path'})
                continue
            command = [sys.executable if path.suffix == '.py' else 'node', str(path)]
            start = time.monotonic()
            with open(Path(work) / str(index), 'w+b') as log:
                try:
                    r = subprocess.run(command, cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT,
                                       timeout=args.timeout, check=False)
                    row = {'test': name, 'status': 'EXIT 0' if r.returncode == 0 else 'FAILED',
                           'exit': r.returncode}
                except subprocess.TimeoutExpired:
                    row = {'test': name, 'status': 'NOT TESTED', 'reason': 'timeout'}
                except OSError:
                    row = {'test': name, 'status': 'NOT TESTED', 'reason': 'runtime-unavailable'}
                # Do not publish raw stdout/stderr: even a test failure can contain local paths.
                row['outputBytes'] = log.tell()
            row['seconds'] = round(time.monotonic() - start, 3)
            rows.append(row)
    passed = sum(row['status'] == 'EXIT 0' for row in rows)
    complete = not args.only and passed == len(selected)
    bound = bool(args.expected_head and head == args.expected_head and dirty == '')
    status = 'COMPLETE EXIT-ZERO RUN' if complete else 'PARTIAL' if passed == len(selected) else 'INCOMPLETE'
    print(json.dumps({'status': status, 'head': head, 'checkoutBound': bound,
                      'platform': platform.platform(), 'python': platform.python_version(),
                      'selected': len(selected), 'required': len(REQUIRED), 'exitZero': passed,
                      'rows': rows, 'limitations': 'Exit-zero is process completion, not assertion count or proof of no internal skips. No independent model runs.'}, indent=2))
    return 0 if passed == len(selected) else 1


if __name__ == '__main__':
    raise SystemExit(main())

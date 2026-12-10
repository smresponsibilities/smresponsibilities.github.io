"""End-to-end synthetic tests. No real candidate data."""
import copy
import json
import tempfile
from pathlib import Path

from build_resume import build, verify_bundle, validate, private, verify_content


def block(kind, text, url=None):
    run = {'text': text}
    if url:
        run['url'] = url
    return {'kind': kind, 'runs': [run]}


def fixture():
    return {'schema': 1, 'blocks': [block('name', 'Example Candidate'), block('contact', 'candidate@example.org'), block('contact', 'example.org/project', 'https://example.org/project'), block('section', 'EDUCATION'), block('heading', 'Example Institute | 2020 - 2024'), block('body', 'Bachelor of Engineering'), block('section', 'EXPERIENCE'), block('heading', 'Example Studio | Software Engineer'), *[block('bullet', t) for t in ['Reduced query latency from 80 ms to 40 ms by indexing the account table.', 'Repaired a deadlock in the background worker and added a regression test.', 'Processed 120 jobs per run using a persistent queue.']], block('section', 'PROJECTS'), block('heading', 'Local Queue'), *[block('bullet', t) for t in ['Published a command-line tool for inspecting scheduled tasks.', 'Recorded 320 archive downloads in one month; downloads are not unique users.', 'Added retry limits and preserved failed items for manual inspection.']], block('section', 'SKILLS'), block('body', 'Python, SQL, Git, Linux'), block('section', 'ACHIEVEMENTS'), block('bullet', 'Contributed a reviewed patch to a fictional open-source project.')]}


def run():
    count = 0
    def expect_error(fn):
        try:
            fn()
        except (ValueError, RuntimeError):
            return
        raise AssertionError('Expected rejection')
    with tempfile.TemporaryDirectory() as td:
        root = Path(td)
        source = root / 'source.json'
        data = fixture()
        source.write_text(json.dumps(data), encoding='utf-8')
        out = root / 'clean'
        report = build(source, out)
        assert report['status'] == 'REVIEW REQUIRED' and report['pages'] == 1, report
        assert all(v is True for v in report['checks'].values()), report
        assert verify_bundle(source, out)['status'] == 'HASH MATCH'
        count += 1
        print('one-page DOCX/PDF round trip and second parser: PASS')
        expect_error(lambda: build(source, out)); count += 1
        source.write_text(json.dumps(data, indent=2), encoding='utf-8')
        assert verify_bundle(source, out)['status'] == 'FAIL'; count += 1
        source.write_text(json.dumps(data), encoding='utf-8')
        (out / 'page-1.png').write_bytes(b'changed')
        assert verify_bundle(source, out)['status'] == 'FAIL'; count += 1
        long = copy.deepcopy(data)
        long['blocks'] += [block('bullet', 'Reviewed a documented queue failure and added a bounded retry mechanism.') for _ in range(70)]
        source.write_text(json.dumps(long), encoding='utf-8')
        assert build(source, root/'overflow')['status'] == 'FAIL' and not (root/'overflow').exists(); count += 1
        result = build(source, root/'multipage', 4, 'a4')
        assert result['status']=='REVIEW REQUIRED' and result['pages']>1, result; count += 1
        for url in ['javascript:alert(1)', 'https://example.invalid/YOUR_LINK', 'https://user:pass@example.org', 'https://example.org/\n']:
            bad = fixture(); bad['blocks'][2]['runs'][0]['url'] = url
            expect_error(lambda: validate(bad)); count += 1
        bad = fixture(); bad['blocks'][1]['runs'][0]['text'] += '\u200b'
        expect_error(lambda: validate(bad)); count += 1
        bad = fixture(); bad['blocks'][0]['kind']='bullet'
        expect_error(lambda: validate(bad)); count += 1
        (root/'repo').mkdir(); (root/'repo'/'.git').mkdir()
        expect_error(lambda: private(root/'repo'/'output')); count += 1
        changed = fixture(); changed['blocks'][6]['runs'][0]['text'] += ' unapproved'
        checks, _ = verify_content(changed['blocks'], out/'resume.docx', out/'resume.pdf', 1)
        assert not checks['docx_text_exact'] and not checks['pdf_text_exact']; count += 1
    print(f'{count}/{count} pipeline cases passed')


if __name__ == '__main__':
    run()

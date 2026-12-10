"""Opt-in offline CPU NLI for reviewed atomic English pairs; never approves claims."""
import argparse
import contextlib
import hashlib
import json
import math
import os
from pathlib import Path
import re
import stat
import unicodedata
from importlib.metadata import version

from private_snapshot import snapshot

MODEL = 'cross-encoder/nli-deberta-v3-small'
REVISION = 'cba1e0c5d971cc0c6260540183c6809e1458567e'
WEIGHT_SHA256 = 'ebc79588dd73ccfb6a3f6078519cfbf512c5305384c5ea1845bc71cd32216e86'
FILES = {'config.json', 'model.safetensors', 'spm.model', 'added_tokens.json',
         'special_tokens_map.json', 'tokenizer_config.json'}
LABELS = ('contradiction', 'entailment', 'neutral')
MAX_TOKENS = 512
MAX_PAIRS = 128
MIN_SCORE = .90
MIN_MARGIN = .25
DIGEST = re.compile(r'[a-f0-9]{64}\Z')
ID = re.compile(r'[A-Za-z0-9_-]{1,80}\Z')
RUNTIME = {'transformers': '4.57.6', 'torch': '2.10.0', 'tokenizers': '0.22.2',
           'safetensors': '0.7.0', 'sentencepiece': '0.2.1', 'huggingface-hub': '0.36.0'}


def unique(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError('duplicate-key')
        result[key] = value
    return result


def parse(raw):
    return json.loads(raw.decode('utf-8'), object_pairs_hook=unique,
                      parse_constant=lambda _: (_ for _ in ()).throw(ValueError('invalid-number')))


def check_private(path):
    path = Path(path).resolve()
    if any((p / '.git').exists() for p in (path, *path.parents)):
        raise ValueError('repository-path')
    return path


def file_hash(path, limit):
    # Trusted, stable local directory; this is not a race-resistant filesystem sandbox.
    if path.is_symlink():
        raise ValueError('model-symlink')
    fd = os.open(path, os.O_RDONLY | getattr(os, 'O_NONBLOCK', 0) | getattr(os, 'O_BINARY', 0))
    try:
        info = os.fstat(fd)
        if not stat.S_ISREG(info.st_mode) or not 0 < info.st_size <= limit:
            raise ValueError('model-file-size')
        h = hashlib.sha256()
        n = 0
        while True:
            chunk = os.read(fd, 1024 * 1024)
            if not chunk:
                break
            n += len(chunk)
            if n > limit:
                raise ValueError('model-file-size')
            h.update(chunk)
        return h.hexdigest()
    finally:
        os.close(fd)


def validate_manifest(raw, pin):
    if not isinstance(pin, str) or not DIGEST.fullmatch(pin) or len(raw) > 16_384 or hashlib.sha256(raw).hexdigest() != pin:
        raise ValueError('model-manifest-pin')
    m = parse(raw)
    if (not isinstance(m, dict) or set(m) != {'schema', 'model', 'revision', 'files'}
            or type(m['schema']) is not int or m['schema'] != 1 or m['model'] != MODEL or m['revision'] != REVISION
            or not isinstance(m['files'], dict) or set(m['files']) != FILES
            or any(not isinstance(v, str) or not DIGEST.fullmatch(v) for v in m['files'].values())
            or m['files']['model.safetensors'] != WEIGHT_SHA256):
        raise ValueError('invalid-model-manifest')
    return m


def verify_assets(directory, manifest):
    if directory.is_symlink() or not directory.is_dir() or {p.name for p in directory.iterdir()} != FILES:
        raise ValueError('model-directory-shape')
    for name, expected in manifest['files'].items():
        if file_hash(directory / name, 700_000_000 if name == 'model.safetensors' else 16_000_000) != expected:
            raise ValueError('model-file-hash')
    config = parse(snapshot(directory / 'config.json'))
    if (config.get('model_type') != 'deberta-v2' or config.get('id2label') != dict(zip(('0', '1', '2'), LABELS))
            or config.get('label2id') != dict(zip(LABELS, range(3))) or config.get('max_position_embeddings') != MAX_TOKENS
            or config.get('architectures') != ['DebertaV2ForSequenceClassification'] or 'auto_map' in config):
        raise ValueError('model-config')


def validate_packet(packet):
    if not isinstance(packet, dict) or set(packet) != {'schema', 'pairs'} or type(packet['schema']) is not int or packet['schema'] != 1:
        raise ValueError('packet-schema')
    pairs = packet['pairs']
    if not isinstance(pairs, list) or not 1 <= len(pairs) <= MAX_PAIRS:
        raise ValueError('pair-count')
    ids = set()
    for p in pairs:
        if (not isinstance(p, dict) or set(p) != {'id', 'premise', 'hypothesis', 'language'}
                or not isinstance(p['id'], str) or not ID.fullmatch(p['id']) or p['id'] in ids
                or not isinstance(p['language'], str) or not re.fullmatch(r'[a-z]{2,3}', p['language'])):
            raise ValueError('pair-schema')
        ids.add(p['id'])
        for key in ('premise', 'hypothesis'):
            t = p[key]
            if not isinstance(t, str) or not t.strip() or len(t) > 16_384:
                raise ValueError('pair-text')
    return pairs


def input_reason(p):
    if p['language'] != 'en':
        return 'unsupported-language'
    for key in ('premise', 'hypothesis'):
        if any((unicodedata.category(c) in ('Cc', 'Cf', 'Cs') and c not in '\t\r\n') or c in '\ufffd\ufffe\uffff' for c in p[key]):
            return 'source-safety-review'
    return None


def abstain(p, reason):
    return {'id': p['id'], 'decision': 'ABSTAIN', 'reason': reason, 'manualReviewRequired': True}


def decide(p, logits, torch):
    if tuple(logits.shape) != (3,) or not bool(torch.isfinite(logits).all()):
        return abstain(p, 'invalid-logits')
    probabilities = torch.softmax(logits.to(dtype=torch.float64, device='cpu'), dim=0).tolist()
    if not all(math.isfinite(v) for v in probabilities):
        return abstain(p, 'invalid-scores')
    order = sorted(range(3), key=lambda i: probabilities[i], reverse=True)
    top, second = order[:2]
    accepted = probabilities[top] >= MIN_SCORE and probabilities[top] - probabilities[second] >= MIN_MARGIN
    return {'id': p['id'], 'decision': LABELS[top].upper() if accepted else 'ABSTAIN',
            'reason': 'model-advisory' if accepted else 'uncertain-model', 'argmax': LABELS[top].upper(),
            'scores': dict(zip(LABELS, probabilities)), 'manualReviewRequired': True}


def load_runtime(directory):
    # Set before third-party imports. No remote code, downloads, pickle, GPU or API fallback.
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', HF_HUB_DISABLE_TELEMETRY='1',
                      DO_NOT_TRACK='1', TOKENIZERS_PARALLELISM='false')
    for package, expected in RUNTIME.items():
        if version(package).split('+')[0] != expected:
            raise ValueError('runtime-version')
    import torch
    from transformers import AutoTokenizer, AutoModelForSequenceClassification
    torch.set_num_threads(2)
    tokenizer = AutoTokenizer.from_pretrained(str(directory), use_fast=False, local_files_only=True, trust_remote_code=False)
    model, info = AutoModelForSequenceClassification.from_pretrained(str(directory), local_files_only=True,
        trust_remote_code=False, use_safetensors=True, output_loading_info=True)
    if any(info.get(k) for k in ('missing_keys', 'unexpected_keys', 'mismatched_keys', 'error_msgs')):
        raise ValueError('model-loading-mismatch')
    if model.config.id2label != dict(enumerate(LABELS)) or model.config.num_labels != 3:
        raise ValueError('model-label-order')
    return torch, tokenizer, model.to('cpu').eval()


def infer_pair(p, torch, tokenizer, model):
    reason = input_reason(p)
    if reason:
        return abstain(p, reason)
    # Never truncate either sentence; a deleted qualifier may reverse the meaning.
    features = tokenizer(p['premise'], p['hypothesis'], truncation=False, return_tensors='pt')
    n = features['input_ids'].shape[-1]
    if not 0 < n <= MAX_TOKENS:
        return abstain(p, 'token-budget')
    with torch.inference_mode():
        logits = model(**features).logits
    if tuple(logits.shape) != (1, 3):
        return abstain(p, 'invalid-logits')
    return decide(p, logits[0], torch)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('packet', type=Path)
    parser.add_argument('--model-dir', type=Path, required=True)
    parser.add_argument('--manifest', type=Path, required=True)
    parser.add_argument('--manifest-sha256', required=True)
    args = parser.parse_args()
    try:
        pairs = validate_packet(parse(snapshot(check_private(args.packet))))
        manifest = validate_manifest(snapshot(check_private(args.manifest)), args.manifest_sha256)
        verify_assets(args.model_dir, manifest)
        # Hide Python library diagnostics that may contain private inputs; not a process sandbox.
        with open(os.devnull, 'w', encoding='utf-8') as quiet, contextlib.redirect_stdout(quiet), contextlib.redirect_stderr(quiet):
            torch, tokenizer, model = load_runtime(args.model_dir)
            rows = [infer_pair(p, torch, tokenizer, model) for p in pairs]
        # Recheck exact assets after computation; do not use a concurrently edited model directory.
        verify_assets(args.model_dir, manifest)
        report = {'status': 'REVIEW REQUIRED', 'model': MODEL, 'revision': REVISION,
                  'manifestSha256': args.manifest_sha256, 'runtime': {k: version(k) for k in RUNTIME},
                  'thresholds': {'minScore': MIN_SCORE, 'minMargin': MIN_MARGIN}, 'rows': rows,
                  'manualReviewRequired': True, 'limitations': 'Uncalibrated model scores; not evidence truth, ownership, approval, or hiring prediction. All prior review gates remain mandatory.'}
    except Exception as exc:
        # Do not echo candidate input, model path, library messages or tracebacks.
        print(json.dumps({'status': 'NOT TESTED', 'errorType': type(exc).__name__, 'rows': [], 'manualReviewRequired': True}))
        return 2
    print(json.dumps(report, allow_nan=False, indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

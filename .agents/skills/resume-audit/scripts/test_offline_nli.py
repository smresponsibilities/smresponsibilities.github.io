"""Native boundary/score tests; no pretrained model or independent NLI accuracy claim."""
import copy
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from types import SimpleNamespace

import torch
import offline_nli as n


def run():
    rows = []
    def test(name, fn):
        try:
            assert fn()
            rows.append({'id': name, 'pass': True})
        except Exception as exc:
            rows.append({'id': name, 'pass': False, 'errorType': type(exc).__name__})
    def rejects(fn):
        try:
            fn()
        except (ValueError, OSError, RuntimeError):
            return True
        return False
    p = {'id': 'P1', 'language': 'en', 'premise': 'PRIVATE_CONTENT_SENTINEL documented a queue.', 'hypothesis': 'Implemented a queue.'}
    valid = {'schema': 1, 'pairs': [p]}
    test('valid-packet', lambda: n.validate_packet(valid) == [p])
    for name, mutation in [
        ('boolean-schema', lambda a: a.update(schema=True)),
        ('empty-pairs', lambda a: a.update(pairs=[])),
        ('extra-packet-field', lambda a: a.update(extra=True)),
        ('duplicate-pair', lambda a: a['pairs'].append(a['pairs'][0])),
        ('over-pair-cap', lambda a: a.update(pairs=[dict(p,id=f'P{i}') for i in range(129)])),
        ('empty-hypothesis', lambda a: a['pairs'][0].update(hypothesis=' ')),
        ('over-char-cap', lambda a: a['pairs'][0].update(premise='x'*16385)),
        ('id-leak-shape', lambda a: a['pairs'][0].update(id='candidate name')),
        ('gold-label-in-input', lambda a: a['pairs'][0].update(label='entailment')),
        ('language-not-string', lambda a: a['pairs'][0].update(language=None)),
    ]:
        bad = copy.deepcopy(valid); mutation(bad)
        test(name, lambda bad=bad: rejects(lambda: n.validate_packet(bad)))
    for name, raw in [('duplicate-json-key', b'{"schema":1,"schema":1}'), ('json-nan', b'{"a":NaN}'), ('malformed-utf8', b'\xff')]:
        test(name, lambda raw=raw: rejects(lambda: n.parse(raw)))
    m = {'schema': 1, 'model': n.MODEL, 'revision': n.REVISION, 'files': {f: 'a'*64 for f in n.FILES}}
    m['files']['model.safetensors'] = n.WEIGHT_SHA256
    serialize = lambda x: json.dumps(x, sort_keys=True).encode()
    pin = lambda raw: hashlib.sha256(raw).hexdigest()
    raw = serialize(m)
    test('valid-manifest-schema-not-assets', lambda: n.validate_manifest(raw,pin(raw)) == m)
    test('wrong-manifest-pin', lambda: rejects(lambda: n.validate_manifest(raw,'0'*64)))
    for name, mutation in [
        ('wrong-revision',lambda a:a.update(revision='main')),
        ('wrong-model-weight',lambda a:a['files'].update({'model.safetensors':'b'*64})),
        ('missing-tokenizer-pin',lambda a:a['files'].pop('spm.model')),
        ('unapproved-pickle',lambda a:a['files'].update({'pytorch_model.bin':'b'*64})),
        ('path-traversal',lambda a:a['files'].update({'../config.json':'b'*64})),
    ]:
        bad=copy.deepcopy(m);mutation(bad);b=serialize(bad)
        test(name,lambda b=b: rejects(lambda:n.validate_manifest(b,pin(b))))
    test('unsupported-language',lambda:n.input_reason(dict(p,language='hi'))=='unsupported-language')
    for name, suffix in [('invisible','\u200b'),('lone-surrogate','\ud800'),('replacement','\ufffd')]:
        test(name,lambda suffix=suffix:n.input_reason(dict(p,hypothesis=p['hypothesis']+suffix))=='source-safety-review')
    for name, logits, expected in [
        ('contradiction-order',[8.,0.,0.],'CONTRADICTION'),('entailment-order',[0.,8.,0.],'ENTAILMENT'),
        ('neutral-order',[0.,0.,8.],'NEUTRAL'),('low-confidence',[1.,2.,1.],'ABSTAIN'),
        ('tie',[8.,8.,0.],'ABSTAIN'),('stable-large-logits',[1000.,1010.,1000.],'ENTAILMENT'),
        ('non-finite',[0.,float('nan'),1.],'ABSTAIN'),('infinite',[0.,float('inf'),1.],'ABSTAIN'),
        ('wrong-shape',[1.,2.],'ABSTAIN'),
    ]:
        def check(logits=logits,expected=expected):
            out=n.decide(p,torch.tensor(logits),torch)
            return out['decision']==expected and out['manualReviewRequired'] is True and 'PRIVATE_CONTENT' not in json.dumps(out)
        test(name,check)
    # Explicit test doubles for tokenizer/model, but real CPU torch tensors/linear computation.
    class Tokenizer:
        def __init__(self,length):self.length=length;self.calls=0
        def __call__(self,a,b,**kwargs):
            assert a==p['premise'] and b==p['hypothesis'] and kwargs['truncation'] is False
            self.calls+=1
            return {'input_ids':torch.zeros((1,self.length),dtype=torch.long)}
    class FixtureModel(torch.nn.Module):
        def __init__(self):
            super().__init__();self.calls=0;self.head=torch.nn.Linear(1,3)
            with torch.no_grad():self.head.weight.zero_();self.head.bias.copy_(torch.tensor([0.,8.,0.]))
        def forward(self,input_ids):
            assert torch.is_inference_mode_enabled();self.calls+=1
            return SimpleNamespace(logits=self.head(input_ids[:,:1].float()))
    for length, expected, calls in [(512,'ENTAILMENT',1),(513,'ABSTAIN',0),(0,'ABSTAIN',0)]:
        tok,model=Tokenizer(length),FixtureModel().eval()
        test(f'token-boundary-{length}',lambda tok=tok,model=model,expected=expected,calls=calls:n.infer_pair(p,torch,tok,model)['decision']==expected and tok.calls==1 and model.calls==calls)
    tok,model=Tokenizer(1),FixtureModel().eval()
    test('safety-before-tokenizer',lambda:n.infer_pair(dict(p,language='hi'),torch,tok,model)['decision']=='ABSTAIN' and tok.calls==0 and model.calls==0)
    with tempfile.TemporaryDirectory(prefix='nli-boundary-') as td:
        root=Path(td);path=root/'data';path.write_bytes(b'abc')
        test('file-hash-exact',lambda:n.file_hash(path,3)==hashlib.sha256(b'abc').hexdigest())
        test('file-size-limit',lambda:rejects(lambda:n.file_hash(path,2)))
        test('directory-file-rejected',lambda:rejects(lambda:n.file_hash(root,100)))
        (root/'link').symlink_to(path)
        test('symlink-file-rejected',lambda:rejects(lambda:n.file_hash(root/'link',100)))
        if hasattr(os,'mkfifo'):
            fifo=root/'fifo';os.mkfifo(fifo)
            test('fifo-nonblocking-rejected',lambda:rejects(lambda:n.file_hash(fifo,100)))
        packet=root/'PRIVATE_PATH_SENTINEL.json';packet.write_bytes(serialize(valid))
        manifest=root/'manifest.json';manifest.write_bytes(raw)
        modeldir=root/'model';modeldir.mkdir()
        def cli(expect=2,pin_value=pin(raw)):
            proc=subprocess.run([sys.executable,str(Path(n.__file__)),str(packet),'--model-dir',str(modeldir),'--manifest',str(manifest),'--manifest-sha256',pin_value],capture_output=True,text=True,timeout=10)
            return proc.returncode==expect and not proc.stderr and 'PRIVATE_' not in proc.stdout and json.loads(proc.stdout)['status']=='NOT TESTED' and json.loads(proc.stdout)['rows']==[]
        test('native-cli-missing-assets',cli)
        for f in n.FILES:(modeldir/f).write_text('synthetic fixture, not pretrained weights')
        test('native-cli-wrong-asset-bytes',cli)
        test('native-cli-wrong-pin',lambda:cli(pin_value='0'*64))
        packet.write_bytes(b'\xff');test('native-cli-malformed-input',cli)
        packet.write_bytes(serialize(valid));(root/'.git').mkdir();test('native-cli-repository-path',cli)
    result={'count':len(rows),'failed':sum(not x['pass'] for x in rows),'pretrainedInferenceRuns':0,'testDoubles':'tokenizer and tiny torch linear fixture only for infer_pair boundary tests','rows':rows}
    print(json.dumps(result,indent=2));return int(bool(result['failed']))


if __name__=='__main__':
    raise SystemExit(run())

# Optional offline semantic inference (V34)

**Status:** implemented native boundary-tested adapter. Pretrained weights not downloaded or executed; no validated model quality, runtime compatibility or calibrated probability. Do not replace the V33 manual claim review with this optional layer.

## Model and installation

Selected English cross-encoder: [cross-encoder/nli-deberta-v3-small](https://huggingface.co/cross-encoder/nli-deberta-v3-small/blob/cba1e0c5d971cc0c6260540183c6809e1458567e/README.md), revision cba1e0c5d971cc0c6260540183c6809e1458567e, Apache-2.0 model card, model trained on SNLI and MNLI. Use the [original safetensors checkpoint](https://huggingface.co/cross-encoder/nli-deberta-v3-small/blob/cba1e0c5d971cc0c6260540183c6809e1458567e/model.safetensors), published SHA-256 ebc79588dd73ccfb6a3f6078519cfbf512c5305384c5ea1845bc71cd32216e86 (568 MB), and [pinned config](https://huggingface.co/cross-encoder/nli-deberta-v3-small/blob/cba1e0c5d971cc0c6260540183c6809e1458567e/config.json). Official label indices 0 contradiction, 1 entailment, 2 neutral. These historical weights are a practical candidate, not SOTA. The 28cb1de revision researched earlier is not the selected runtime pin.

In a separate trusted environment, provision only the six named model assets from the immutable revision. Use a new empty local directory outside the repository. The pinned revision does not contain tokenizer.json; slow SentencePiece tokenization is intentional. A separate online provisioning step must be done without private resume inputs or outputs. For example, with a compatible Hugging Face CLI installed:
```sh
hf download cross-encoder/nli-deberta-v3-small --revision cba1e0c5d971cc0c6260540183c6809e1458567e config.json model.safetensors spm.model added_tokens.json special_tokens_map.json tokenizer_config.json --local-dir MODEL_DOWNLOAD_DIR
```
Copy only the six reviewed regular files into a separate clean model directory (no cache, symlinks, pickle, executable code or extras). Use `scripts/requirements-nli.txt` as proposed direct pins in an isolated environment; installation and transitive versions are not yet verified. Use reviewed CPU PyTorch packages, retain an exact environment lock and wheel hashes before publishing model results. Runtime verifies the six package versions (CPU build suffix allowed), not the full dependency tree. Do not downgrade a shared environment.

Independently verify source and tokenizer provenance before preparing the model manifest; retain the manifest digest separately, do not recompute it from a possibly modified model directory during inference. The weight SHA is fixed by the upstream published checkpoint; other file hashes are operator-reviewed pins, not asserted upstream hashes. Manifest schema:

```json
{
  "schema": 1,
  "model": "cross-encoder/nli-deberta-v3-small",
  "revision": "cba1e0c5d971cc0c6260540183c6809e1458567e",
  "files": {
    "config.json": "REVIEWED_SHA256",
    "model.safetensors": "ebc79588dd73ccfb6a3f6078519cfbf512c5305384c5ea1845bc71cd32216e86",
    "spm.model": "REVIEWED_SHA256",
    "added_tokens.json": "REVIEWED_SHA256",
    "special_tokens_map.json": "REVIEWED_SHA256",
    "tokenizer_config.json": "REVIEWED_SHA256"
  }
}
```

Replace each placeholder with the separately reviewed lowercase digest. The CLI does not download anything or create this trust record. Local hash checks are not authentication of a reviewer and cannot protect against an attacker who also changes the separately retained trust record; use a stable trusted directory and isolated network-disabled process for high-sensitivity work.

## Inference and scope

First run the V33 claim review on every factual claim. Independently inspect the evidence, scope, actor, project, time window and modality. Split compound claims into atomic propositions without silently changing wording. Choose exact source passages (not invented summaries); pair each individual premise with the claim hypothesis. Do not pool unrelated records or infer that the union of several unrelated sources entails a claim. Mark language from reviewed input, not a guessed automatic language detector.

Private packet outside Git worktree (synthetic example):
```json
{"schema":1,"pairs":[{"id":"P1","premise":"The team documented a planned queue migration.","hypothesis":"I shipped the queue migration.","language":"en"}]}
```

```sh
python scripts/offline_nli.py PRIVATE_PAIRS.json --model-dir REVIEWED_LOCAL_MODEL_DIR --manifest PRIVATE_MODEL_MANIFEST.json --manifest-sha256 SEPARATELY_RETAINED_SHA256
```

Input uses the bounded 1 MB private snapshot reader; 128 pairs max per call, each sentence <= 16,384 characters. Tokenize premise then hypothesis with no truncation, reject pairs over 512 tokens (including special tokens); return ABSTAIN for unsupported language or suspect Unicode. The runner uses CPU evaluation, torch inference mode, local-only model/tokenizer, no remote code, safetensors only, explicit label mapping, no downloads/API fallback. Weight/tokenizer hashes are checked before and after execution. It is not an OS network sandbox, race-proof filesystem or a guarantee that library/native diagnostics can never escape. Use reviewed dependencies and disconnected environment. Missing assets, malformed data, incompatible libraries and runtime exceptions return NOT TESTED and no rows; do not pretend inference occurred.

Outputs contain opaque IDs, argmax, softmax scores, advisory decisions and reasons, not sentence text. Fixed experimental minimum score .90 and margin .25 are **uncalibrated**, not factual probabilities; uncertain scores abstain. Every output has manualReviewRequired=true, including ENTAILMENT. A model can miss negation, actor swap, causation, dates, status and contradictions; never clear a V33 or numeric review, scope check, source gate or independent approval pin. A high score does not authenticate evidence, claim ownership or authorize publishing.

## Evaluation requirements

Before reporting a usable model result, actually load the pinned checkpoint offline and run model-card sanity examples, repeated run parity, score/label parity against the documented reference, overlength tests with the actual tokenizer, and at least two independent external suites. Freeze input IDs and model settings before prediction; keep gold labels separate. Evaluate raw argmax accuracy, supported/unsupported recall, full three-way confusion matrix, selective accuracy and coverage with abstention, error examples, false entailment rate and runtime/RSS on the same samples. Do not optimize thresholds on the held-out split. HANS V33/V34 examples are exposed, suitable for retrospective comparison only; use fresh external NLI and independent resume-specific held-out cases for new claims. Compare modern models using actual inference at matching tasks and budgets. Independent whole-resume blinded generation and recruiter grading are separate requirements.

Reproduce local boundary tests: `python scripts/test_offline_nli.py`. Native Linux Python 3.13.5 / torch 2.10.0+cpu, 48/48 authored tests passed. Score computation uses real torch; only tokenization/inference-boundary tests use explicitly synthetic tokenizer and tiny linear model doubles, not a pretrained encoder. Actual checkpoint inference 0. See [V34-RESULTS.md](V34-RESULTS.md).

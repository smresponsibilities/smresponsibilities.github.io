import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const workflow = readFileSync(new URL('../.github/workflows/gem-bluff-production.yml', import.meta.url), 'utf8');
const task = workflow.split('name: Check live health, verify rollback version, deploy and verify')[1];
const script = task?.match(/\n        run: \|\n([\s\S]*?)\n          gem=https:\/\//)?.[1];
assert.ok(script, 'the checked-in deploy preflight must be found before any network call');
assert.match(workflow, /use_legacy_credentials:\n(?:[^\n]+\n)*?\s+default: false\n/);
assert.match(task, /LEGACY_TOKEN: \$\{\{ secrets\.CLOUDFARE_API_TOKEN \}\}/);
assert.match(task, /LEGACY_ACCOUNT: \$\{\{ secrets\.CLOUDFARE_ACCOUNT_ID \}\}/);
const dedicated = { GEM_TOKEN: 'fake-dedicated', GEM_ACCOUNT: 'a'.repeat(32) };
const legacy = { LEGACY_TOKEN: 'fake-legacy', LEGACY_ACCOUNT: 'b'.repeat(32) };
const run = (extra = {}) => spawnSync('bash', ['-e', '-o', 'pipefail', '-c', script + '\n[[ -z ${GEM_TOKEN+x}${GEM_ACCOUNT+x}${LEGACY_TOKEN+x}${LEGACY_ACCOUNT+x} ]]\nprintf "%s:%s" "$CLOUDFLARE_ACCOUNT_ID" "$CLOUDFLARE_API_TOKEN"'], {
  encoding: 'utf8',
  env: { PATH: process.env.PATH, GEM_TOKEN: '', GEM_ACCOUNT: '', LEGACY_TOKEN: '', LEGACY_ACCOUNT: '', EXPECTED_VERSION: '', USE_LEGACY_CREDENTIALS: 'false', ...extra },
});
const success = (env, account, token) => {
  const result = run(env);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stdout, account + ':' + token);
};
const failure = (env, expected) => {
  const result = run(env);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout + result.stderr, expected);
  assert.doesNotMatch(result.stdout + result.stderr, /fake-/);
};
success(dedicated, dedicated.GEM_ACCOUNT, dedicated.GEM_TOKEN);
success({ ...dedicated, ...legacy, USE_LEGACY_CREDENTIALS: 'true' }, dedicated.GEM_ACCOUNT, dedicated.GEM_TOKEN);
success({ ...legacy, USE_LEGACY_CREDENTIALS: 'true' }, legacy.LEGACY_ACCOUNT, legacy.LEGACY_TOKEN);
failure(legacy, /explicitly enable/);
failure({ ...legacy, GEM_TOKEN: dedicated.GEM_TOKEN, USE_LEGACY_CREDENTIALS: 'true' }, /dedicated.*incomplete/);
failure({ ...legacy, GEM_ACCOUNT: dedicated.GEM_ACCOUNT, USE_LEGACY_CREDENTIALS: 'true' }, /dedicated.*incomplete/);
failure({ LEGACY_TOKEN: legacy.LEGACY_TOKEN, USE_LEGACY_CREDENTIALS: 'true' }, /both CLOUDFARE/);
failure({ LEGACY_ACCOUNT: legacy.LEGACY_ACCOUNT, USE_LEGACY_CREDENTIALS: 'true' }, /both CLOUDFARE/);
failure({ ...legacy, LEGACY_ACCOUNT: 'bad', USE_LEGACY_CREDENTIALS: 'true' }, /account ID is malformed/);
failure({ ...dedicated, EXPECTED_VERSION: 'bad' }, /not a lowercase UUID/);
console.log('PASS 10 workflow credential preflight cases without network or real secrets');

const verifyJob = workflow.split('  gem-bluff-verify-only:')[1];
assert.match(verifyJob, /github.ref == 'refs\/heads\/main' && inputs.verify_only/);
assert.doesNotMatch(verifyJob, /secrets\.|wrangler|environment:/);
assert.match(workflow, /github.ref == 'refs\/heads\/main' && !inputs.verify_only/);
assert.match(task, /\$account_api\/workers\/subdomain[\s\S]*?\[\[ "\$subdomain" = peetal \]\][\s\S]*?wrangler@.* deploy/);
const smokePath = new URL('../scripts/verify-gem-bluff-public.sh', import.meta.url).pathname;
const mock = `
  curl() { printf '%s' "$STATUS"; }
  openssl() { echo fake-key; }
  sleep() { tries=$((tries+1)); printf 'wait:%s\\n' "$1"; }
  timeout() {
    [[ "$*" = "75s node scripts/test-gem-bluff-public-worker.mjs" ]] || return 192
    printf 'attempt:%s\\n' "$tries"
    [[ "$tries" -ge "$PASS_AT" ]]
  }
  tries=0
  source "$1"
`;
for (const [verifyOnly, status, passAt, expectedWaits, expectedExit] of [
  [false, '403', 1, [0], 0],
  [false, '403', 3, [0, 15, 30], 0],
  [false, '403', 5, [0, 15, 30, 45], 1],
  [true, '403', 2, [0], 1],
  [true, '403', 1, [0], 0],
  [false, '101', 1, [], 1],
]) {
  const checked = spawnSync('bash', ['-c', mock, 'stub', smokePath], {
    encoding: 'utf8', env: { PATH: process.env.PATH, VERIFY_ONLY: String(verifyOnly),
      STATUS: status, PASS_AT: String(passAt) },
  });
  assert.equal(checked.status, expectedExit, checked.stdout + checked.stderr);
  assert.deepEqual([...checked.stdout.matchAll(/^wait:(\d+)$/gm)].map(m=>Number(m[1])), expectedWaits);
  assert.equal([...checked.stdout.matchAll(/^attempt:/gm)].length, expectedWaits.length);
}
console.log('PASS 6 public gate cases with mocked HTTP, sleeps, and worker probes');

#!/usr/bin/env bash
set -euo pipefail

code="$(curl --silent --show-error --max-time 15 -o /dev/null -w '%{http_code}' --http1.1 \
  -H 'Origin: https://example.invalid' -H 'Connection: Upgrade' -H 'Upgrade: websocket' \
  -H 'Sec-WebSocket-Version: 13' -H "Sec-WebSocket-Key: $(openssl rand -base64 16)" \
  https://gem-bluff-rooms.peetal.workers.dev/room/ORIGINCHEK)"
test "$code" = 403
# The API may report the new active version before every edge and
# Durable Object serves it. Each smoke run uses brand-new room IDs.
# Verification-only is single-pass: it must not disguise live failures.
delays=(0)
if [[ "${VERIFY_ONLY:-false}" != true ]]; then delays=(0 15 30 45); fi
passed=false
for delay in "${delays[@]}"; do
  sleep "$delay"
  printf 'Public WebSocket verification (after %ss wait)\n' "$delay" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
  if timeout 75s node scripts/test-gem-bluff-public-worker.mjs 2>&1 | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"; then
    passed=true
    break
  fi
done
if [[ "$passed" != true ]]; then
  echo '::error::Public Gem Bluff gameplay did not verify. No automatic rollback or second deploy was attempted.'
  exit 1
fi
echo 'Physical two-phone acceptance is still required before indexing.' >> "${GITHUB_STEP_SUMMARY:-/dev/null}"

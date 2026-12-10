# Optional hosted Bouquet Studio service

The GitHub Pages editor remains fully local by default. The hosted API is not deployed and the frontend config is deliberately empty. It is an invite-only single-instance Node 22.18+ service using SQLite. Do not enable it on a public site until the operator has reviewed privacy, security, retention, abuse, moderation, backups and email costs.

## Run locally or behind a TLS reverse proxy

Set environment variables (use generated high-entropy values, never commit secrets):
- BOUQUET_ORIGIN: exact frontend origin, e.g. https://your-domain.example
- BOUQUET_APP_URL: canonical clean frontend URL ending in /bouquet/
- BOUQUET_JOIN_CODE: invitation secret, 16+ characters
- BOUQUET_ADMIN_TOKEN: moderator bearer, 32+ URL-safe characters
- BOUQUET_DB: private persistent database path outside web root
- PORT: loopback port (default 8787)
- Optional RESEND_API_KEY and BOUQUET_FROM: verified sender and restricted email provider key. Leave unset to disable all scheduled delivery.

Run node services/bouquet-hosted/start.mjs. Place behind an HTTPS reverse proxy with request/body limits; bind only to loopback as supplied. Use one process, durable volume and controlled invitations. Set HOSTED_API_BASE in public/bouquet/hosted-config.js to the actual configured HTTPS origin, then deploy the frontend. Do not infer arbitrary service URLs from gifts. The service does not expose a public filesystem or user-supplied HTML.

## Features and limits

- Workspace capability credential: 256 random bits, SHA-256 hash stored, no password recovery. Copy it to another device to connect. Disconnect removes the in-memory credential; delete workspace deletes its records. Unencrypted vault data is readable by the service operator.
- Explicit 12-entry vault replacement with optimistic version checks. No background sync or conflict overwrite.
- Short random 144-bit hosted gift IDs; server-side not-before and expiry (up to 366 days from creation); deletion revokes future retrievals. Optional encrypted payload, local passphrase. Downloaded copies cannot be revoked.
- Gallery: a submission requires explicit consent, sanitized design only, no private letter/card/photos/voice/handwriting. The user supplies a public title; moderation must inspect it as well as the design. Only approved rows returned. No remote image URLs or arbitrary markup. Moderator: GET /v1/moderation with Authorization: Bearer <moderator token>, then PUT /v1/moderation/<id> with JSON {"status":"approved"} or {"status":"rejected"}. Owner may delete. No automatic approval, no comments or social tracking.
- Email: explicit consenting single recipient, fixed subject/body and a hosted link, maximum five submissions per workspace/day and twenty queued. Provider secret optional. Delivery worker checks expiry/revocation, marks sending before request, uses provider idempotency key. On uncertain failure or crash it marks uncertain and does not auto-resend; operator must reconcile. Recipient email removed when terminal. A dispatched email cannot be unsent. Link revocation remains effective for future retrieval.
- Request body caps, strict CORS, hashed bearer credentials, owner predicates, prepared SQL, bounded joins and rate limits. Process-local rate limiting is not a production anti-abuse perimeter; configure the reverse proxy and provider quotas, rotate invite/moderator secrets, audit and backup database, and document deletion/retention. No claim of external penetration test, full multi-tenant hardening or provider delivery certification.

## Tests

node --test tests/bouquet-hosted.test.mjs tests/bouquet-hosted-browser.test.mjs

The API tests use in-memory SQLite, controlled time and fake email transport. No real email, deployment or billing. See the post-130 audit for exact CI and remaining gates.

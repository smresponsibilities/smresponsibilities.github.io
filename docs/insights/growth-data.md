# Portfolio Insights: growth data and opt-in Google reports

The [Growth Audit](https://shivammahajan.com/insights/growth-audit.html) reads only the public Insights snapshot. GitHub, Google Analytics, Search Console and crates.io have different measurement units and dates. Do not add their totals, align them into a user journey, or compute traffic-to-star conversion from them.

| Signal | Readout | Limits |
|---|---|---|
| GitHub traffic | Views/clones and repository uniques from traffic endpoints | Unclassified: neither human visitors nor bots are counted separately. Sampled workflow runs are known operational automation; they cannot be matched to traffic. Uniques across repos or paths can overlap. |
| Participation | Unique observed accounts per repository, role, and 7/30/90 complete UTC days; one separate de-duplicated row | Up to 100 records per endpoint and 100 reviews for each of up to 8 recently updated PRs. GitHub account type, association and the owner signal determine the category; conflicting evidence or an unlinked commit stays unknown. Review activity is always partial. Counts do not reconstruct lifetime first contributions. Positive cells below five are withheld. PRs are excluded from the Issues sample via GitHub's pull_request marker. |
| Stars/forks | Separate cumulative readings and signed net change on consecutive UTC observation dates | A gap stays blank; subtraction across missing days is not a daily value. |
| GitHub releases | Downloads for the same published asset IDs between consecutive observations | Different asset membership, regression/reset, incomplete response or missed observation makes interval delta unavailable. These include verification assets and are not unique downloads or installs. |
| crates.io | Published DIYPets crate: provider-dated downloads for latest five versions plus the remainder | Crate ID and repository metadata must both match. Missing dates and unverified package identity remain unavailable. No current-day reading. |
| GA4 | Host-filtered session and engaged-session totals by GA4 property date; optional aggregate CTA event count | Engagement is a GA4 session criterion, not proof of a human. No client, referrer, device, or page/query dimensions; omit incomplete, privacy-limited and small daily cells. |
| Search Console | Finalized Web clicks and impressions, date only, property aggregation | Pacific dates. Report may omit days. This is not an index report or rank estimate. No query strings, page paths or drilldowns. |

## Connect a provider (owner action, optional)

No GA4 property or tracker is assumed. If you want GA4, create or confirm a **web** property and a web stream for 'shivammahajan.com'; verify the host on that stream and install analytics only through your own properly configured consent flow. Until the property is set, the site shows **Not connected**. Do not use a Measurement ID (G-...) as the numeric Data API property ID.

1. In a Google Cloud project, enable IAM Service Account Credentials and the relevant Google APIs: **Google Analytics Data API** and/or **Google Search Console API**. Use a dedicated service account. No credential JSON key is needed.
2. Create a Workload Identity Pool and OIDC provider for 'https://token.actions.githubusercontent.com'. Map 'google.subject=assertion.sub' and 'attribute.repository=assertion.repository'. Restrict the provider condition to the immutable owner ID ('116661430'), the exact repository, the main branch, and the existing collector workflow:
   ```
   assertion.repository_owner_id == '116661430' &&
   assertion.repository == 'smresponsibilities/smresponsibilities.github.io' &&
   assertion.ref == 'refs/heads/main' &&
   assertion.workflow_ref == 'smresponsibilities/smresponsibilities.github.io/.github/workflows/repository-traffic-insights.yml@refs/heads/main'
   ```
3. Allow only the matching pool repository principal set to impersonate that service account with 'roles/iam.workloadIdentityUser'. Add that account as **Viewer** on the exact GA4 property; if using Search Console, add it as a read-only/restricted user to the verified property. Confirm the property in Console: 'sc-domain:shivammahajan.com' or only the exact https prefix 'https://shivammahajan.com/'. No property ownership, indexing access, or account-admin scope is needed.
4. In the Portfolio repository's **Actions variables** (not the public workspace), set 'INSIGHTS_WIF_PROVIDER' to the full provider resource path and 'INSIGHTS_GOOGLE_SERVICE_ACCOUNT' to the dedicated account email. Set 'INSIGHTS_GA4_PROPERTY_ID' to the numeric property ID and/or 'INSIGHTS_GSC_PROPERTY' to one of the exact owned values above. Use only what you want collected. The workflow requests read-only Analytics and Search Console scopes and passes a short-lived token only to the local collector step. It does not write credential files or expose the token in the dashboard.
5. The existing daily collector uses these variables **only on the default branch**. Its normal build/publication path is unchanged; do not manually run the private workflow merely to preview changes or test auth. PR checks use local fixtures and never call private providers. Authentication and access failures show unavailable metadata only, not a cached value masquerading as current. If permissions are revoked, remove the corresponding variable to show Not connected.

### Optional CTA reporting

The catalog's three tagged links default to **no tracking**. The handler accepts trusted clicks to allowlisted project entry paths and has no network, storage or tagging code. A future owner-approved consent integration can supply 'globalThis.smDexConsentAnalytics' with 'hasAnalyticsConsent()' and 'record(name)'; the adapter must check consent on every click and dispatch only 'insights_project_cta', with no per-user or destination parameters. Turn on 'INSIGHTS_GA4_CTA_ENABLED=1' only once that adapter and the GA4 data stream are tested together. Confirm a deny/revoke never sends an event before activating reporting. No adapter or new GA4/Yandex/Clarity tag is installed by this patch.

## Local regression commands

```sh
python3 -m unittest discover -s tests -p 'test_*insights*.py' -v
node --test tests/test_insights_dashboard.mjs tests/test_insights_growth_audit.mjs
```

The public collector stores only allowlisted Google fields, and publishes days as observed, withheld, unavailable, or provider-limited rather than defaulting missing data to zero. Synthesized examples exist in tests only. Positive website metrics below ten, and companion totals that could reveal such a small cell, are withheld.

References: [GA4 Data API runReport](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport), [Search Analytics query fields](https://developers.google.com/webmaster-tools/v1/searchanalytics/query), [Google keyless GitHub setup](https://cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines), [GitHub Traffic API](https://docs.github.com/en/rest/metrics/traffic), [GitHub release assets](https://docs.github.com/en/rest/releases/assets), [crates.io crate-level downloads implementation](https://github.com/rust-lang/crates.io/blob/main/src/controllers/krate/downloads.rs).

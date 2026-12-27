# Project & Directory Insights — machine-readable guide

> Public, read-only GitHub repository insights for SM'S DEX. This is a static-data interface, not an MCP server or live GitHub API.

- Human dashboard: https://shivammahajan.com/insights/
- Public JSON snapshot: https://shivammahajan.com/insights/traffic.json
- Portfolio index for language models: https://shivammahajan.com/llms.txt
- Expanded portfolio guide: https://shivammahajan.com/llms-full.txt
- Source: https://github.com/smresponsibilities/smresponsibilities.github.io/blob/main/public/insights/index.html
- Snapshot source: https://github.com/smresponsibilities/smresponsibilities.github.io/blob/main/public/insights/traffic.json

## How an agent should use the snapshot

1. GET the JSON URL. Confirm a successful response and valid JSON.
2. Read `generated_at`, `owner`, and `window`. Report the snapshot timestamp alongside every traffic number.
3. Iterate `repositories` by repository name. Each entry can contain `url`, `updated_at`, `errors`, `views`, `clones`, referrers, and popular paths.
4. For `views` and `clones`, `last14_count` and `last14_uniques` represent GitHub's rolling 14-day snapshot; `daily` holds captured UTC buckets. Do not assume the sum of daily buckets equals GitHub's rolling total.
5. For 14-day daily charts, end at the latest valid captured daily bucket not after `generated_at`. Missing buckets are unavailable, not zero. Check repository coverage when aggregating.
6. Do not sum unique visitors across repositories and describe the result as unique people. The same person may visit multiple repositories.
7. A referrer or path absent from a snapshot is not proof that it had zero traffic. Errors and unavailable fields must be disclosed.
8. For live stars, forks, PRs, releases, or CI, fetch current GitHub data separately. This snapshot is not a real-time GitHub feed.

## Example questions

- Which repositories had the most GitHub views in the latest available snapshot?
- How did Clickless views and clones change across captured UTC days?
- Which referrers appear in the available traffic snapshot?
- Which repositories have incomplete traffic coverage or API errors?

## Boundaries

This file and the JSON endpoint are publicly readable and do not require authentication. They provide no tool execution, repository write access, secret analytics, or private GitHub data. Do not present them as an MCP endpoint. An actual remote MCP service would require a separately deployed server, transport, access controls, and operations.

## Growth Audit fields

- Open the linked Growth Audit for the repository/window controls. GitHub views and clones remain unclassified. Workflow activity is a separate automation measure.
- Per-repository github_activity.windows uses complete UTC dates and independently classifies observed role accounts; cells can be withheld, partial or unavailable. The deduplicated row is across the measured roles only. Do not add the roles together.
- release_asset_intervals holds exact observation time pairs and null on gaps, counter resets, or changed release-asset membership. package_daily_downloads is the separate dated crates.io report where DIYPets identity is verified. Neither measures installs.
- website_reports is optional. Its dates and coverage are provider specific: GA4 property-local date and Search Console finalized Web Pacific dates. It contains no terms, browsing history, tracking identifiers or credentials. An absent report is not a zero. Do not derive a funnel across these providers.

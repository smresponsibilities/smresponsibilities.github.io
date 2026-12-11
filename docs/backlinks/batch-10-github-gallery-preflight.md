# Batch 10 — GitHub gallery contribution preflight

Reviewed 2026-12-09. Follow-up to [batch 09](batch-09-independent-editorial-and-galleries.md). Existing candidate advanced, not a new discovery or submission.

## Frozen upstream evidence

Repository: [guilyx/awesome-github-pages-portfolios](https://github.com/guilyx/awesome-github-pages-portfolios), master at `4df8322097cbb04dfcb2698b1282e4724b47163c`.
- GitHub metadata: 479 stars, not archived, not a fork, latest push 2026-12-01.
- 31 PRs returned by all-state list, three open, five merged since 2026-11-09; latest merge 2026-11-20.
- All 42 portfolio YAML files read at the frozen SHA; no match for Shivam Mahajan, shivammahajan or smresponsibilities. Generated README and 31 PR titles/bodies/authors/head labels checked, no match. Separate scoped PR search returned zero. Other aliases, issues, native account history and full private historical dedup still need review.
- Gallery has actual peer direct ordinary anchors documented in batch 09.
- [CONTRIBUTING](https://github.com/guilyx/awesome-github-pages-portfolios/blob/4df8322097cbb04dfcb2698b1282e4724b47163c/CONTRIBUTING.md), [schema](https://github.com/guilyx/awesome-github-pages-portfolios/blob/4df8322097cbb04dfcb2698b1282e4724b47163c/schema/portfolio.schema.json), [PR template](https://github.com/guilyx/awesome-github-pages-portfolios/blob/4df8322097cbb04dfcb2698b1282e4724b47163c/.github/PULL_REQUEST_TEMPLATE.md), [code of conduct](https://github.com/guilyx/awesome-github-pages-portfolios/blob/4df8322097cbb04dfcb2698b1282e4724b47163c/CODE_OF_CONDUCT.md), [validator](https://github.com/guilyx/awesome-github-pages-portfolios/blob/4df8322097cbb04dfcb2698b1282e4724b47163c/scripts/validate.mjs), data loader and workflow inspected. Tree includes idea/problem issue templates; their full content not yet read. No AGENTS.md path in inspected tree. Contribution under CC0; owner must confirm applicable terms and conduct checklist, no consent on their behalf.
- Own repo API shows public, has_pages=true, homepage https://shivammahajan.com/, GPL-3.0. Own deploy workflow uses GitHub Pages deployment action and post-deployment checks. Live homepage previously extracted. Deployment API attempt rejected by connector endpoint allowlist; exact latest successful deployment not reverified.

## Proposed single-file contribution (not submitted)

`data/portfolios/shivam-mahajan.yml`

```yaml
name: Shivam Mahajan
repo: smresponsibilities/smresponsibilities.github.io
demo: https://shivammahajan.com/
description: Interactive Pokédex-inspired developer portfolio built with Astro, with project case studies and a coding journal.
tags: [astro, typescript, interactive]
```

114-character factual description; three unique lowercase tags, required fields present, HTTPS, valid filename. Local Python PyYAML parse and Draft7Validator with URI format checker passed on reproduced schema constraints for these fields. Separate field precheck using retrieved schema patterns also passed. These are **candidate prechecks**, not actual upstream AJV or CI execution. No generated README edits.

## Exact remaining execution blockers

- Local `git ls-remote https://github.com/guilyx/awesome-github-pages-portfolios.git refs/heads/master` failed: Could not resolve host github.com. Node 22.16.0/npm 10.9.2 available, but no upstream checkout/dependency install. Actual npm test, full validation, build NOT_RUN.
- Lookup of smresponsibilities/awesome-github-pages-portfolios returned 404; no confirmed accessible fork. Connected tool inventory lacks fork action. Do not create upstream branch or write upstream directly. Fork only after remaining gates.
- Complete issue/form/AI rule, historical and owner consent gates; recheck exact upstream head before any contribution.

## Owner or authorized environment handoff

After gates clear, use an isolated branch on an owner-approved fork, checkout frozen/current master, add only the YAML above, install locked dependencies using npm ci, run npm test, commit candidate, run npm run validate -- --online --base origin/master (ensure origin/master is the actual upstream baseline or use verified upstream/master), npm run build:site; inspect git diff --stat and exact diff. Rebase/revalidate if upstream changes. Open at most one appropriate PR, no merge. Fill PR checklist truthfully; do not claim agreement to terms or completed tests not actually confirmed.

Status: HELD for exact upstream validation, permission/consent and fork access, not READY. No new external PR, spend, link acquisition or production edit. Inventory remains 81 research records, 11 competitor ordinary-link channels and nine existing own-link hosts. No changes to project release or scheduler.

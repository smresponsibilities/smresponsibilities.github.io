# Contributing to SM'S DEX

There are two ways to contribute: join the public developer roster or improve the portfolio itself.

## Join the developer roster

Use the [Become a Pokémon issue form](https://github.com/smresponsibilities/smresponsibilities.github.io/issues/new?template=become-a-pokemon.yml). Submit only your own entry. Your GitHub username and avatar will be public; do not include email addresses, private information or details about other people. Follow the form's field limits and keep the Dex entry in third person. Submissions are reviewed before inclusion.

## Improve the site

Read [AGENTS.md](AGENTS.md), [BUILD.md](BUILD.md), [CANON.md](CANON.md) and [DECISIONS.md](DECISIONS.md) before proposing changes. GitHub Issues are reserved for roster submissions; development tickets follow the [local issue tracker conventions](docs/agents/issue-tracker.md). Do not modify an already claimed ticket. Small accessibility fixes, reproducible browser bugs and documentation corrections are welcome.

Fork the repo, branch from main, and install Node.js 22.12 or later.

```sh
npm ci
npm run dev
npm test
npm run build
```

The build includes prebuild data tasks and postbuild audits; report any unavailable network/data dependencies and actual check outcomes. For UI changes, check mobile and desktop layouts, keyboard navigation, reduced motion and audio opt-in. Do not alter personal content, roster entries, LinkedIn ingestion or deployment configuration as part of unrelated changes.

## Pull requests

Describe the issue, the smallest proposed change and actual validation. Include screenshots for visual changes. Disclose material AI assistance; review every line, avoid bulk generated content and never invent test results. Do not submit unlicensed assets or imply official affiliation with Pokémon or Nintendo. Contributions follow the repository's GPL license. Maintainer review is required before merging.

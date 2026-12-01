# Contributing

Thanks for helping. Issues and pull requests are welcome in **English or Spanish** (español bienvenido).

## Ground rules

This repository is governed by Mini Modules itself. CI runs `mmf check` and `mmf diff` on every pull request, so:

- **Specs and code travel in separate PRs.** To change behaviour, first open a PR that edits or adds a requirement under `.mmf/modules/*/requirements/` (or a document under `spec/`). Once merged, implement it in a second PR. Maintainers can apply the `mmf:spec-change` label when a combined PR is justified.
- **Tag what you implement.** Put the requirement ID in a comment next to the code and in the test name.
- **Do not delete tests** without a maintainer applying `mmf:test-deletion`.

## Kinds of contribution

| Change | Where | Process |
|---|---|---|
| Typo, docs wording | `docs/`, READMEs | Direct PR |
| Format or rule change | `spec/`, `schemas/` | Issue first, then a spec PR with an ADR in `docs/decisions/` |
| New CLI behaviour | `src/` | Requirement PR → implementation PR |
| Bug fix | `src/`, `test/` | PR with a failing test that the fix makes pass |
| Adapter (OpenSpec, Spec Kit, languages) | Open an issue to agree on the interface first | |

## Development

```bash
npm install
npm test               # builds and runs the end-to-end tests
node dist/cli.js check # dogfood on this repository
node dist/cli.js check --root examples/auth-service
```

Requirements: Node.js 20 or newer, Git.

## Using AI agents to contribute

Welcome. Point your agent at [`AGENTS.md`](AGENTS.md). You are responsible for what you submit; please read the diff before opening the PR.

## Code of conduct

Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).

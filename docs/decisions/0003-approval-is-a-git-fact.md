# ADR-0003: Approval is a Git fact, not a field

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
`status: approved` is text in a file. An agent with write access can change `draft` to `approved`, or edit an approved requirement to match buggy code. A governance model that trusts that field is decorative.

## Decision
- `status` in frontmatter describes intent; **authority** comes from Git: a spec change is approved when it is merged through a pull request reviewed by the spec owners (CODEOWNERS + branch protection).
- `mmf diff` enforces what can be checked deterministically on a PR:
  - **Spec/code separation:** a PR that modifies approved requirements or contracts *and* source code fails unless `--allow-spec-change` is passed. In CI that flag is driven by a PR label that only maintainers can apply.
  - **Test deletion:** deleting test files fails unless `--allow-test-deletion`.
  - **Scope:** every changed file must belong to a declared module (or an explicitly shared path).
- MMF does not implement its own approval database or user identities.

## Consequences
- Works with GitHub, GitLab, Gitea and Bitbucket, which all support code owners and required checks.
- An agent can still *propose* spec changes; it cannot land them together with the code they would justify.
- Teams without branch protection get warnings but not real enforcement. The docs say so explicitly.

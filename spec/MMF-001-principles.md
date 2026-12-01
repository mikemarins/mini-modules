# MMF-001 — Principles

Each principle states the rule, why it exists, and how v0.1 enforces it.

## P1. Code has no authority over approved specifications
An agent can introduce a defect and then edit the requirement to describe the defect.
**Enforcement:** `spec-and-code-change` (MMF-007) blocks a change that edits approved requirements, contracts or module definitions together with code.

## P2. Enforcement happens outside the agent
Instructions in a prompt or an `AGENTS.md` file are guidance, not control.
**Enforcement:** checks run as a CLI in CI, as a required status check. The agent's own assessment is never an input.

## P3. Approval is a fact of version control
A `status: approved` field is text anyone with write access can type.
**Enforcement:** authority comes from merged, reviewed changes (CODEOWNERS, branch protection). MMF verifies that spec changes travel separately so that review is meaningful.

## P4. Normative, observed and inferred are different things
A requirement written by stakeholders, a behavior observed in code and a guess by an AI must never be confused.
**Enforcement:** the `origin` field; `origin: inferred` cannot be `approved` (schema rule).

## P5. Links live next to what changes
Trace links stored in the requirement rot on every refactor and force edits to approved specs.
**Enforcement:** links are tags in code and tests; the graph is derived (MMF-003 §5).

## P6. Every changed file has an owner
A change that touches files no module claims cannot be reviewed against any spec.
**Enforcement:** `unowned-file`, `out-of-scope`.

## P7. Tests are evidence, not obstacles
Deleting a failing test is the fastest way to make CI green.
**Enforcement:** `test-deletion`.

## P8. Binary gates before scores
Weighted scores hide critical failures and invite gaming.
**Enforcement:** each rule is `error`, `warn` or `off`; no aggregate score in v0.1.

## P9. Local-first and tool-agnostic
**Enforcement:** single CLI, no network access, text files and Git only.

## P10. The framework follows its own rules
**Enforcement:** this repository is governed by `mmf.yaml` and `.mmf/modules/`, and CI runs `mmf check` and `mmf diff` on every pull request.

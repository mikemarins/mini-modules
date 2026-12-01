# Mini Modules

**Verifiable guardrails for AI-assisted software.**
Write down what the system must do. Let any AI agent build it. Mini Modules checks, in CI, that the change stayed inside its boundaries, that every approved requirement is implemented and tested, and that nobody — human or agent — rewrote the spec to match the bug.

[Español](README.es.md) · [Specification](spec/) · [Decisions](docs/decisions/) · [Example](examples/auth-service/)

> **Status: 0.1 draft.** The format and rules may change before 1.0. Feedback is very welcome.

---

## Why

Instructions in a prompt or an `AGENTS.md` file tell an agent what to do. Nothing checks that it did it. In practice agents:

- edit files outside the task,
- delete or weaken the failing test,
- "fix" a requirement so it describes what the code happens to do,
- implement features nobody approved, or skip ones that were.

Spec-driven workflows such as [GitHub Spec Kit](https://github.com/github/spec-kit) and [OpenSpec](https://github.com/Fission-AI/OpenSpec) help humans and agents agree on a spec. **Mini Modules verifies that the result respects it** — deterministically, outside the agent, as a required CI check. Use it alone or alongside those tools.

## What it does

| Command | What it checks |
|---|---|
| `mmf check` | Specs are valid; every **approved** requirement has code *and* a test tagged with its ID; no code references unknown or retired requirements |
| `mmf diff --base main` | The change only touches files owned by a module; it does not edit approved specs, contracts or module boundaries **together with code**; it does not delete tests |
| `mmf trace` | Prints the requirement → code → test matrix |
| `mmf context <module>` | Prints a module's scope and requirements, ready to paste into (or be read by) an agent |

No AI provider, no API keys, no server. Plain files in your repo, any programming language.

```text
$ mmf diff --base main

error .mmf/modules/auth/requirements/REQ-AUTH-005.md
      Protected approved requirement changed in the same change as 2 code file(s).
      Split it into a spec-only PR, or re-run with --allow-spec-change after human review [spec-and-code-change]
error tests/users/users.repository.test.ts
      Test file deleted. Re-run with --allow-test-deletion if a reviewer approved it [test-deletion]

FAILED  2 error(s), 0 warning(s)
```

## Quick start

```bash
npx mini-modules init --github          # mmf.yaml, AGENTS.md rules block, CI workflow
npx mini-modules new module auth --paths "src/auth/**,tests/auth/**"
npx mini-modules new req auth REQ-AUTH-001 "Sign in with email and password"
```

Edit the requirement, set `status: approved` in a reviewed PR, then tag the code and tests:

```ts
// @req REQ-AUTH-001
export function signIn(email: string, password: string) { … }

test("signs in with valid credentials [REQ-AUTH-001]", () => { … });
```

```bash
npx mini-modules check
npx mini-modules diff --base origin/main
```

> The binary is called `mmf`. After `npm i -D mini-modules` you can run `npx mmf …`.

## Core ideas

**Module** — a *governance boundary*: a name, owners and the paths it governs. Not a package or microservice. Code does not have to move; `module.yaml` can live in `.mmf/modules/`.

```yaml
# .mmf/modules/auth/module.yaml
id: auth
name: Authentication
owners: ["@security-team"]
paths: ["src/auth/**", "tests/auth/**"]
contracts: ["src/auth/auth.contract.ts"]
dependsOn: [users]
```

**Requirement** — one Markdown file with frontmatter. Readable in a PR, parseable by tools.

```markdown
---
id: REQ-AUTH-005
title: Lock the account after repeated failed attempts
type: security
status: approved
verification: test
origin: stakeholder
---
The system SHALL lock an account for 15 minutes after 5 consecutive failed sign-in attempts.
```

**Trace tag** — the requirement ID written in code or a test name. Links live next to the code, so refactors do not silently break them and approved specs never need editing to keep links current.

**Inferred is not approved** — requirements reconstructed by AI from legacy code carry `origin: inferred` and the schema forbids approving them until a human confirms the origin.

## Making it a real gate

`mmf` reports. Your repository settings enforce:

1. Make the `mmf` workflow a **required status check** on `main`.
2. Add **CODEOWNERS** for `mmf.yaml`, `**/module.yaml`, requirement folders and `.github/workflows/`.
3. Only maintainers can apply the `mmf:spec-change` / `mmf:test-deletion` labels that unlock exceptions.

See [MMF-007](spec/MMF-007-gates.md) for every rule.

## Using it with AI agents

`mmf init` adds a short rules block to `AGENTS.md`, the file read by Codex, Cursor, Copilot, Jules, Amp and others (Claude Code users can reference it from `CLAUDE.md`). The block tells the agent to look up its scope with `mmf context`, tag what it implements, never change specs together with code, and run `mmf check` and `mmf diff` before finishing. CI catches it when it does not.

## Roadmap

| Version | Scope |
|---|---|
| **0.1** | Format, `check`, `diff`, `trace`, `context`, `init`, GitHub workflow |
| 0.2 | Read OpenSpec and Spec Kit specs through adapters; PR summary comment |
| 0.3 | Module dependency rules on real imports (TypeScript, C#) |
| 0.4 | MCP server so agents can query scope and self-check |
| 0.5 | Assisted onboarding of legacy code: generates `inferred` candidates only |

The original concept and the review that produced this scope are in [`docs/`](docs/).

## Contributing

Issues and pull requests are welcome in English or Spanish. Read [CONTRIBUTING.md](CONTRIBUTING.md). This repository follows its own rules: CI runs `mmf check` and `mmf diff` on itself.

## License

[Apache-2.0](LICENSE)

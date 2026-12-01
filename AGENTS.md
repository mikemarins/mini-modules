# AGENTS.md

## Project

Mini Modules: a specification and a TypeScript CLI (`mmf`) that verify AI-assisted changes against approved specs.

- Build and test: `npm install && npm test`
- Dogfood: `node dist/cli.js check` and `node dist/cli.js check --root examples/auth-service`
- Modules in this repo: `cli` (src, test, templates) and `specification` (spec, schemas). See `.mmf/modules/`.
- Requirement ids in this repo use the prefix `REQ-MMF-`. Fixture ids in tests (`REQ-AUTH-…`) are built at runtime on purpose.
- Keep runtime dependencies at four (`yaml`, `ajv`, `fast-glob`, `picomatch`) unless an ADR says otherwise.
- Record design decisions as ADRs in `docs/decisions/`.

<!-- mmf:start -->
## Mini Modules — rules for AI agents

This repository is governed by [Mini Modules](https://github.com/arte-facts/mini-modules).
Specs are the source of truth; CI enforces the rules below, so breaking them fails the PR.

1. **Find your scope first.** Run `npx mmf context <module>` and read the approved requirements before editing.
2. **Stay inside the module.** Only edit files matched by the module's `paths`. If the task needs another module, say so instead of editing it.
3. **Tag what you implement.** Put the requirement id in the code and in the tests that verify it:
   `// @req REQ-AUTH-001` in code, and `[REQ-AUTH-001]` in the test name.
4. **Never change the spec to fit the code.** Do not edit approved requirements, contracts, `module.yaml` or `mmf.yaml` in the same change as code. If the spec looks wrong, stop and propose a separate spec change with `status: proposed`.
5. **Never delete or weaken tests** to make a check pass.
6. **Mark guesses as guesses.** Requirements you infer from code use `origin: inferred` and `status: proposed`. Only humans approve.
7. **Verify before finishing.** Run `npx mmf check` and `npx mmf diff --base main` and fix every error.
<!-- mmf:end -->

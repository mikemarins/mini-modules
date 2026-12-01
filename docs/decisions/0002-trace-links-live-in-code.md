# ADR-0002: Trace links live in code and tests, not in requirements

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
v0.1 stored `implementation: AuthService.LoginAsync` and `tests: [...]` inside each requirement. Symbol names change on every refactor, so links rot silently. Worse, keeping them current means editing *approved* requirements whenever code moves, which conflicts with the principle that code has no authority over approved specs.

## Decision
Links are declared where the implementation lives, as tags in comments or test names:

```ts
// @req REQ-AUTH-001
export async function login(...) {}

test("rejects wrong password [REQ-AUTH-002]", ...)
```

The traceability graph is derived by scanning the repository. Whether a tagged file counts as *implementation* or *test* is decided by the `trace.tests` globs in `mmf.yaml`.

## Consequences
- Requirements stay stable when code is refactored.
- Renaming or deleting a tagged function removes the link visibly in the diff.
- Links are file-level in v0 (not symbol-level). Symbol-level identity is an open question (see v0.1 §18).
- Prior art: OpenFastTrace uses the same model.

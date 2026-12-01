# MMF-007 — Verification rules and change gates

Version 0.1 (draft). Every rule has a default severity and can be set to `error`, `warn` or `off` in `mmf.yaml`.

## 1. Static rules (`mmf check`)

Evaluated on the current working tree.

| Rule | Default | Fails when |
|---|---|---|
| `schema` | error | `mmf.yaml`, a `module.yaml` or requirement frontmatter is invalid, or an ID does not match `trace.idPattern` |
| `duplicate-id` | error | Two modules or two requirements share an ID |
| `unknown-module` | error | `dependsOn` or `--modules` names a module that does not exist |
| `module-mismatch` | warn | A requirement's `module` differs from the module whose folder contains it |
| `missing-implementation` | error | An `approved` requirement has no implementation link |
| `missing-test` | error | An `approved` requirement with `verification: test` has no test link |
| `unknown-reference` | error | Code or tests reference an ID no requirement declares |
| `inactive-reference` | warn | Code or tests reference a superseded, rejected or deprecated requirement |
| `overlapping-ownership` | warn | A file is matched by the `paths` of more than one module |

## 2. Change gates (`mmf diff --base <ref>`)

Evaluated on files changed between the merge base of `<ref>` and the working tree (including untracked files).

| Rule | Default | Fails when | Override |
|---|---|---|---|
| `unowned-file` | error | A changed file belongs to no module and is not `shared` | Add it to a module or to `shared` |
| `out-of-scope` | error | With `--modules a,b`, a changed file belongs only to other modules | Widen `--modules` |
| `spec-and-code-change` | error | The change touches **protected files** *and* code | `--allow-spec-change` |
| `test-deletion` | error | A file matching `trace.tests` is deleted | `--allow-test-deletion` |

**Protected files** are:
- `mmf.yaml`;
- every `module.yaml`;
- files matching a module's `contracts`;
- requirement files whose status is `approved` either before or after the change.

**Code** is any changed file owned by a module's `paths` that is not protected.

### 2.1 Why overrides are flags

The CLI cannot know who is running it. In CI the override flags MUST be derived from something an agent cannot grant itself, such as a pull request label restricted to maintainers. The reference workflow in [`templates/github-workflow.yml`](../templates/github-workflow.yml) maps the labels `mmf:spec-change` and `mmf:test-deletion` to the flags.

### 2.2 Recommended repository settings

The gates are only as strong as the repository settings around them:

1. Make the `mmf` job a **required status check** on the default branch.
2. Add **CODEOWNERS** entries for `mmf.yaml`, `**/module.yaml`, requirement folders and `.github/workflows/`, and require code-owner review.
3. Restrict who can apply `mmf:*` labels.

Without these, MMF reports problems but cannot prevent a merge.

## 3. Exit codes

| Code | Meaning |
|---|---|
| 0 | No rule at `error` severity failed |
| 1 | At least one rule at `error` severity failed |
| 2 | Usage or runtime error (bad arguments, unknown Git ref) |

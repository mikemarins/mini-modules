# MMF-003 — File format

Version 0.1 (draft). Schemas: [`/schemas`](../schemas).

## 1. Overview

A Mini Modules project has three kinds of files:

| File | Where | Purpose |
|---|---|---|
| `mmf.yaml` | Repository root | Discovery, trace settings, rule severities |
| `module.yaml` | Anywhere | Declares a module: a governance boundary over a set of paths |
| Requirement `.md` | Under the module's `requirements` glob | One requirement per file: frontmatter + prose |

All paths and globs are repository-relative, POSIX-style, unless stated otherwise.

## 2. `mmf.yaml`

```yaml
version: 1                       # REQUIRED
modules: ["**/module.yaml"]      # globs for module discovery
ignore: ["vendor/**"]            # added to built-in ignores (node_modules, dist, .git…)
shared: ["README*", ".github/**"]  # files any change may touch
trace:
  include: ["**/*.{ts,cs,py}"]   # files scanned for requirement ids
  tests:   ["**/*.test.*", "**/tests/**"]   # which of them are tests
  idPattern: "REQ-[A-Z0-9]+(?:-[A-Za-z0-9]+)+"
rules:                           # error | warn | off (see MMF-007)
  unowned-file: warn
```

If `mmf.yaml` is absent, tools MUST apply the defaults in the schema and SHOULD tell the user.

## 3. `module.yaml`

```yaml
id: auth                         # REQUIRED, ^[a-z][a-z0-9-]*$, unique in the project
name: Authentication             # REQUIRED
description: Sign-in and sessions.
owners: ["@security-team"]       # same syntax as CODEOWNERS
paths:                           # REQUIRED, files this module governs
  - "src/auth/**"
  - "tests/auth/**"
requirements: "requirements/**/*.md"   # relative to this file's directory (default shown)
contracts: ["src/auth/auth.contract.ts"]  # protected public interfaces
dependsOn: [users]               # modules this one may depend on
```

A module is a **governance boundary**, not a package, microservice or language module. `module.yaml` MAY live next to the code or elsewhere (for example `.mmf/modules/auth/module.yaml`), so existing projects do not need to move code.

A file SHOULD be owned by at most one module (`overlapping-ownership`).

## 4. Requirements

One Markdown file per requirement, starting with YAML frontmatter:

```markdown
---
id: REQ-AUTH-005                 # REQUIRED, unique, MUST match trace.idPattern
title: Lock the account after repeated failures   # REQUIRED
status: approved                 # REQUIRED, see §4.1
type: security                   # functional|security|audit|performance|usability|compliance|technical|other
version: 1.0.0                   # semver of the requirement text
verification: test               # test|manual|analysis|inspection (default test)
origin: stakeholder              # stakeholder|change-request|regulation|observed|inferred
supersededBy: REQ-AUTH-012       # when status is superseded
tags: [CHG-001]
---

## Statement
The system SHALL lock an account for 15 minutes after 5 consecutive failed attempts.

## Acceptance criteria
- **Given** … **when** … **then** …
```

The body is free Markdown. Writing the statement with SHALL and acceptance criteria as Given/When/Then is RECOMMENDED.

### 4.1 Status

| Status | Meaning | Must be traced? |
|---|---|---|
| `draft` | Being written | No |
| `proposed` | Ready for review | No |
| `approved` | Agreed; code is judged against it | **Yes** |
| `superseded` | Replaced by `supersededBy` | References warn |
| `rejected` | Will not be built | References warn |
| `deprecated` | Being removed | References warn |

`status` records intent. Authority comes from Git review (MMF-001 P3).

### 4.2 Origin

`origin: inferred` marks requirements reconstructed by tools or AI from existing code. Such requirements MUST NOT have `status: approved`. A human promotes them by changing `origin` (typically to `observed` or `stakeholder`) in a reviewed change.

### 4.3 Identifiers

IDs MUST be unique across the project. Sequential IDs (`REQ-AUTH-007`) and descriptive IDs (`REQ-AUTH-otp-verification`) are both valid; descriptive IDs avoid collisions between parallel branches.

## 5. Trace tags

A file links to a requirement by containing its ID anywhere: a comment, a test name, a Gherkin tag.

```ts
// @req REQ-AUTH-005
private registerFailure(userId: string) { … }
```
```ts
test("locks after 5 failures [REQ-AUTH-005]", …)
```
```gherkin
@REQ-AUTH-005
Scenario: Account is locked
```

- Files matching `trace.include` are scanned; requirement files are not.
- A file matching `trace.tests` provides a **test** link; any other scanned file provides an **implementation** link.
- Links are file-level in v0.1. The `@req` prefix is a RECOMMENDED convention for readability; it is not required.

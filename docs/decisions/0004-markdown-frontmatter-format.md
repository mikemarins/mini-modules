# ADR-0004: Markdown + YAML frontmatter as the spec format

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
v0.1 used pure YAML for requirements. Pure YAML is awkward to read and review, and long prose inside YAML strings degrades quickly.

## Decision
- One requirement per Markdown file. Frontmatter holds machine-readable metadata (`id`, `title`, `module`, `type`, `status`, `version`). The body holds the human statement and acceptance criteria.
- Module identity lives in `module.yaml` next to the code it governs.
- Project configuration lives in `mmf.yaml` at the repository root.
- All three are validated with JSON Schema (files in `/schemas`), so editors can offer autocompletion.

## Consequences
- Specs render nicely on GitHub and are reviewable line by line.
- Same family of format as Spec Kit and OpenSpec, which simplifies adapters.
- Use cases and business rules can be added later as additional document kinds without breaking existing files.

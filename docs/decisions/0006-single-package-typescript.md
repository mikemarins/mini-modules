# ADR-0006: Single TypeScript package, Apache-2.0

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
v0.1 proposed an Nx monorepo with 14 packages. There is not yet code for more than one.

## Decision
- One package, `mini-modules`, exposing the `mmf` binary. Runs with `npx`.
- Node.js ≥ 20, TypeScript, four runtime dependencies (`yaml`, `ajv`, `fast-glob`, `picomatch`).
- Split into workspaces only when a second package has real users (likely the MCP server).
- License: Apache-2.0 for both the specification and the CLI.

## Consequences
- Low contribution friction.
- The analyzed projects can be in any language: MMF only reads text files and Git diffs.

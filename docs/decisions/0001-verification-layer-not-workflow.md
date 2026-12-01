# ADR-0001: MMF is a verification layer, not another spec workflow

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
The v0.1 proposal described nine engines covering requirement generation, use-case generation, skills, code generation, validation, governance, traceability, documentation and change management.

Spec-driven workflows for AI agents already exist with large communities: GitHub Spec Kit and OpenSpec. Both help humans and agents *agree* on a spec before coding. Neither deterministically *blocks* a change that drifts from the approved spec; compliance depends on the agent following the workflow.

## Decision
MMF focuses on deterministic verification that runs outside the agent (locally and in CI):

1. Structural validity of specs.
2. Traceability from approved requirements to code and tests.
3. Change gates on pull requests (scope, protected specs, test deletion).

Generation of requirements, use cases and code is delegated to whichever agent or workflow the team already uses. MMF will read other formats (OpenSpec, Spec Kit) through adapters.

## Consequences
- The MVP needs no AI provider, no API keys and no network.
- MMF is useful to teams already invested in another workflow.
- The "AI Development Engine", "Use Case Engine" and "Skills Engine" from v0.1 move out of the core roadmap.

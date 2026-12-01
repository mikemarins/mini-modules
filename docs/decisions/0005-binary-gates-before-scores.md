# ADR-0005: Binary gates before health scores

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
v0.1 proposed a weighted Module Health Score and a minimum code coverage of 80 %. Weighted indices hide critical failures and invite gaming; code coverage is the metric an agent most easily inflates with trivial tests. Several indicators ("Security 90 %") had no definition.

## Decision
- v0 reports pass/fail gates and one count: approved requirements with implementation and test links / total approved requirements.
- Each rule has a configurable severity (`error`, `warn`, `off`).
- Code coverage stays in the team's existing tools; MMF does not duplicate it.

## Consequences
- Simple to explain and impossible to "average away" a failure.
- A composite score can be proposed later, once real projects produce data to calibrate it.

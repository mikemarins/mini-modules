---
id: REQ-MMF-CHECK-002
title: Reject invalid specs, duplicate ids and unknown references
type: functional
status: approved
version: 1.0.0
verification: test
origin: stakeholder
---

`mmf check` SHALL validate every spec file against its JSON Schema and report duplicate ids and references to undeclared requirements (MMF-007 §1). Inferred requirements SHALL NOT be accepted as approved.

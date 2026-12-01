---
id: REQ-MMF-DIFF-001
title: Block protected spec changes made together with code
type: security
status: approved
version: 1.0.0
verification: test
origin: stakeholder
---

`mmf diff` SHALL fail with `spec-and-code-change` when a change modifies protected files (`mmf.yaml`, `module.yaml`, contracts, approved requirements) and code, unless `--allow-spec-change` is given (MMF-007 §2).

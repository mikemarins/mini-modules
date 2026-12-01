---
id: REQ-MMF-DIFF-002
title: Block test deletion
type: security
status: approved
version: 1.0.0
verification: test
origin: stakeholder
---

`mmf diff` SHALL fail with `test-deletion` when a file matching `trace.tests` is deleted, unless `--allow-test-deletion` is given.

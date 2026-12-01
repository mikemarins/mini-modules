---
id: REQ-MMF-DIFF-003
title: Every changed file has an owner and stays in scope
type: functional
status: approved
version: 1.0.0
verification: test
origin: stakeholder
---

`mmf diff` SHALL fail with `unowned-file` for changed files outside every module and `shared`, and with `out-of-scope` for files outside the modules given in `--modules`.

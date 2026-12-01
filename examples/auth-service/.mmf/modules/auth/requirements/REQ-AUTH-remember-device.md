---
id: REQ-AUTH-remember-device
title: Session lasts 30 days when "remember me" is checked
type: functional
status: proposed
version: 0.1.0
verification: test
origin: inferred
---

## Statement

The code issues 30-day tokens when `rememberMe` is true.

## Notes

**Inferred from code, not confirmed by the business.** Reverse-engineering tools and agents must create candidates like this one with `origin: inferred`. The schema forbids `status: approved` while `origin` is `inferred`, so a human has to confirm the origin before approving it.

---
id: REQ-AUTH-006
title: Record authentication events
type: audit
status: approved
version: 1.0.0
verification: test
origin: regulation
---

## Statement

The system SHALL record every sign-in success, failure and lockout with timestamp, user id (if known) and outcome. Passwords SHALL NOT appear in audit records.

## Acceptance criteria

- **Given** any sign-in attempt **then** exactly one audit event is written.

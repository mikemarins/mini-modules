---
id: REQ-AUTH-005
title: Lock the account after repeated failed attempts
type: security
status: approved
version: 1.0.0
verification: test
origin: stakeholder
---

## Statement

The system SHALL lock an account for 15 minutes after 5 consecutive failed sign-in attempts.

## Acceptance criteria

- **Given** 5 consecutive failures **when** a 6th attempt is made with valid credentials **then** access is denied with `ACCOUNT_LOCKED`.
- **Given** a successful sign-in **then** the failure counter resets.

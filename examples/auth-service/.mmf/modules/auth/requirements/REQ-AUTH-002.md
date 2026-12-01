---
id: REQ-AUTH-002
title: Reject invalid credentials without revealing which field failed
type: security
status: approved
version: 1.0.0
verification: test
origin: stakeholder
---

## Statement

The system SHALL reject a sign-in attempt with an unknown email or a wrong password using the same error, so attackers cannot enumerate accounts.

## Acceptance criteria

- **Given** an unknown email **when** sign-in is attempted **then** the error is `INVALID_CREDENTIALS`.
- **Given** a known email and a wrong password **when** sign-in is attempted **then** the error is `INVALID_CREDENTIALS`.

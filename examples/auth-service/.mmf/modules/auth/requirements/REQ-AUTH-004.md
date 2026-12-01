---
id: REQ-AUTH-004
title: Store passwords with a slow, salted hash
type: security
status: approved
version: 1.0.0
verification: test
origin: regulation
---

## Statement

The system SHALL store passwords only as salted hashes produced by scrypt (or a stronger KDF approved by the security team). Plain-text passwords SHALL NOT be persisted or logged.

## Acceptance criteria

- **Given** a password **when** it is hashed twice **then** the two hashes differ (unique salt).
- **Given** a stored hash **when** the correct password is verified **then** verification succeeds using a constant-time comparison.

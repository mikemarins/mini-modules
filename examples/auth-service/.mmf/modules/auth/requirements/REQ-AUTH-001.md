---
id: REQ-AUTH-001
title: Sign in with email and password
type: functional
status: approved
version: 1.0.0
verification: test
origin: stakeholder
---

## Statement

The system SHALL let a registered, active user sign in with their email address and password.

## Acceptance criteria

- **Given** a registered, active user **when** they submit valid credentials **then** they receive an access token.
- **Given** an email with surrounding spaces or uppercase letters **when** it is submitted **then** it is normalized before lookup.

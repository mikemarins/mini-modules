---
id: REQ-AUTH-otp-verification
title: Second factor with one-time password
type: security
status: proposed
version: 0.1.0
verification: test
origin: change-request
tags: [CHG-001]
---

## Statement

After a valid password, the system SHALL require a 6-digit one-time password before issuing an access token, for users who enabled MFA.

## Notes

Proposed by change request CHG-001. It is `proposed`, so `mmf check` does not require code or tests yet.
Descriptive ids such as this one avoid collisions when two branches add requirements at the same time.

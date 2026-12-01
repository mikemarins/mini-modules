import { randomUUID } from "node:crypto";
import type { UsersRepository } from "../users/users.repository";
import type { AuditLog } from "./audit";
import type { SignInRequest, SignInResult } from "./auth.contract";
import { verifyPassword } from "./password";

const MAX_FAILURES = 5; // REQ-AUTH-005
const LOCK_MS = 15 * 60 * 1000;

export class AuthService {
  private failures = new Map<string, { count: number; lockedUntil?: number }>();

  constructor(private users: UsersRepository, private audit: AuditLog, private now = () => Date.now()) {}

  // @req REQ-AUTH-001 sign in with email + password
  // @req REQ-AUTH-002 single error for unknown email / wrong password
  // @req REQ-AUTH-006 one audit event per attempt
  signIn(req: SignInRequest): SignInResult {
    const user = this.users.findByEmail(req.email);
    const state = user ? this.failures.get(user.id) : undefined;

    if (user && state?.lockedUntil && state.lockedUntil > this.now()) {
      this.audit.write({ at: new Date(this.now()), userId: user.id, outcome: "locked" });
      return { ok: false, error: "ACCOUNT_LOCKED" };
    }

    if (!user || !verifyPassword(req.password, user.passwordHash)) {
      if (user) this.registerFailure(user.id);
      this.audit.write({ at: new Date(this.now()), userId: user?.id, outcome: "failure" });
      return { ok: false, error: "INVALID_CREDENTIALS" };
    }

    this.failures.delete(user.id);
    this.audit.write({ at: new Date(this.now()), userId: user.id, outcome: "success" });
    return { ok: true, token: randomUUID() };
  }

  // @req REQ-AUTH-005
  private registerFailure(userId: string) {
    const s = this.failures.get(userId) ?? { count: 0 };
    s.count += 1;
    if (s.count >= MAX_FAILURES) s.lockedUntil = this.now() + LOCK_MS;
    this.failures.set(userId, s);
  }
}

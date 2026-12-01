import { strict as assert } from "node:assert";
import { test } from "node:test";
import { MemoryAuditLog } from "../../src/auth/audit";
import { AuthService } from "../../src/auth/auth.service";
import { hashPassword, verifyPassword } from "../../src/auth/password";
import { UsersRepository } from "../../src/users/users.repository";

function setup() {
  const users = new UsersRepository([{ id: "u1", email: "ana@example.com", passwordHash: hashPassword("s3cret!") }]);
  const audit = new MemoryAuditLog();
  let clock = 0;
  const service = new AuthService(users, audit, () => clock);
  return { service, audit, advance: (ms: number) => (clock += ms) };
}

test("signs in with valid credentials [REQ-AUTH-001]", () => {
  const { service } = setup();
  const res = service.signIn({ email: " Ana@Example.com ", password: "s3cret!" });
  assert.equal(res.ok, true);
});

test("same error for unknown email and wrong password [REQ-AUTH-002]", () => {
  const { service } = setup();
  assert.deepEqual(service.signIn({ email: "nobody@example.com", password: "x" }), { ok: false, error: "INVALID_CREDENTIALS" });
  assert.deepEqual(service.signIn({ email: "ana@example.com", password: "wrong" }), { ok: false, error: "INVALID_CREDENTIALS" });
});

test("hashes are salted and verify correctly [REQ-AUTH-004]", () => {
  const a = hashPassword("pw");
  assert.notEqual(a, hashPassword("pw"));
  assert.equal(verifyPassword("pw", a), true);
});

test("locks after 5 failures [REQ-AUTH-005]", () => {
  const { service } = setup();
  for (let i = 0; i < 5; i++) service.signIn({ email: "ana@example.com", password: "wrong" });
  assert.deepEqual(service.signIn({ email: "ana@example.com", password: "s3cret!" }), { ok: false, error: "ACCOUNT_LOCKED" });
});

test("writes one audit event per attempt [REQ-AUTH-006]", () => {
  const { service, audit } = setup();
  service.signIn({ email: "ana@example.com", password: "wrong" });
  service.signIn({ email: "ana@example.com", password: "s3cret!" });
  assert.deepEqual(audit.events.map((e) => e.outcome), ["failure", "success"]);
});

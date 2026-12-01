import { strict as assert } from "node:assert";
import { test } from "node:test";
import { UsersRepository } from "../../src/users/users.repository";

test("finds users by normalized email [REQ-USERS-001]", () => {
  const repo = new UsersRepository([{ id: "u1", email: "ana@example.com", passwordHash: "x" }]);
  assert.equal(repo.findByEmail("  ANA@example.com ")?.id, "u1");
});

// End-to-end tests: copy the example into a temp git repo, mutate it, run the CLI.
import { strict as assert } from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url));
const cli = join(repo, "dist/cli.js");
const example = join(repo, "examples/auth-service");
// Fixture ids are assembled at runtime so this file never matches the repo's own trace pattern.
const ID = (s) => ["REQ", ...s.split("-")].join("-");

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "mmf-"));
  cpSync(example, dir, { recursive: true });
  const git = (...a) => execFileSync("git", a, { cwd: dir, stdio: "pipe" });
  git("init", "-q", "-b", "main");
  git("-c", "user.email=t@t", "-c", "user.name=t", "add", "-A");
  git("-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "base");
  return { dir, git, file: (p) => join(dir, p) };
}

function mmf(dir, ...args) {
  const r = spawnSync("node", [cli, ...args, "--root", dir, "--json"], { encoding: "utf8" });
  const out = r.stdout ? JSON.parse(r.stdout) : {};
  return { code: r.status, out, rules: (out.issues ?? []).filter((i) => i.severity === "error").map((i) => i.rule) };
}

test("example project passes check", () => {
  const { dir } = fixture();
  const r = mmf(dir, "check");
  assert.equal(r.code, 0, JSON.stringify(r.out.issues));
  rmSync(dir, { recursive: true });
});

test("approved requirement without a test fails [REQ-MMF-CHECK-001]", () => {
  const { dir, file } = fixture();
  const t = file("tests/users/users.repository.test.ts");
  writeFileSync(t, readFileSync(t, "utf8").replace(`[${ID("USERS-001")}]`, ""));
  const r = mmf(dir, "check");
  assert.equal(r.code, 1);
  assert.deepEqual(r.rules, ["missing-test"]);
});

test("reference to an undeclared requirement fails [REQ-MMF-CHECK-002]", () => {
  const { dir, file } = fixture();
  appendFileSync(file("src/auth/password.ts"), `\n// @req ${ID("AUTH-999")}\n`);
  assert.ok(mmf(dir, "check").rules.includes("unknown-reference"));
});

test("duplicate requirement ids fail [REQ-MMF-CHECK-002]", () => {
  const { dir, file } = fixture();
  cpSync(file(".mmf/modules/auth/requirements/REQ-AUTH-001.md"), file(".mmf/modules/auth/requirements/copy.md"));
  assert.ok(mmf(dir, "check").rules.includes("duplicate-id"));
});

test("inferred requirements cannot be approved [REQ-MMF-CHECK-002]", () => {
  const { dir, file } = fixture();
  const p = file(".mmf/modules/auth/requirements/REQ-AUTH-remember-device.md");
  writeFileSync(p, readFileSync(p, "utf8").replace("status: proposed", "status: approved"));
  assert.ok(mmf(dir, "check").rules.includes("schema"));
});

test("diff: code-only change inside the module passes", () => {
  const { dir, file } = fixture();
  appendFileSync(file("src/auth/password.ts"), "\nexport const MIN_LENGTH = 12;\n");
  const r = mmf(dir, "diff", "--base", "main");
  assert.equal(r.code, 0, JSON.stringify(r.out.issues));
});

test("diff: editing an approved requirement together with code is blocked [REQ-MMF-DIFF-001]", () => {
  const { dir, file } = fixture();
  const p = file(".mmf/modules/auth/requirements/REQ-AUTH-005.md");
  writeFileSync(p, readFileSync(p, "utf8").replace("5 consecutive", "50 consecutive"));
  const s = file("src/auth/auth.service.ts");
  writeFileSync(s, readFileSync(s, "utf8").replace("MAX_FAILURES = 5", "MAX_FAILURES = 50"));
  const r = mmf(dir, "diff", "--base", "main");
  assert.equal(r.code, 1);
  assert.deepEqual(r.rules, ["spec-and-code-change"]);
  assert.equal(mmf(dir, "diff", "--base", "main", "--allow-spec-change").code, 0);
});

test("diff: widening module.yaml paths together with code is blocked [REQ-MMF-DIFF-001]", () => {
  const { dir, file } = fixture();
  const m = file(".mmf/modules/auth/module.yaml");
  writeFileSync(m, readFileSync(m, "utf8").replace(`  - "tests/auth/**"`, `  - "tests/auth/**"\n  - "src/users/**"`));
  appendFileSync(file("src/auth/password.ts"), "\n// tweak\n");
  assert.deepEqual(mmf(dir, "diff", "--base", "main").rules, ["spec-and-code-change"]);
});

test("diff: spec-only change passes (reviewed separately)", () => {
  const { dir, file } = fixture();
  const p = file(".mmf/modules/auth/requirements/REQ-AUTH-005.md");
  writeFileSync(p, readFileSync(p, "utf8").replace("15 minutes", "30 minutes"));
  assert.equal(mmf(dir, "diff", "--base", "main").code, 0);
});

test("diff: deleting a test is blocked [REQ-MMF-DIFF-002]", () => {
  const { dir, file } = fixture();
  rmSync(file("tests/users/users.repository.test.ts"));
  const r = mmf(dir, "diff", "--base", "main");
  assert.ok(r.rules.includes("test-deletion"));
});

test("diff: files outside every module are blocked [REQ-MMF-DIFF-003]", () => {
  const { dir, file } = fixture();
  writeFileSync(file("src/payments.ts"), "export const x = 1;\n");
  assert.deepEqual(mmf(dir, "diff", "--base", "main").rules, ["unowned-file"]);
});

test("diff: --modules restricts the change to the task scope [REQ-MMF-DIFF-003]", () => {
  const { dir, file } = fixture();
  appendFileSync(file("src/users/users.repository.ts"), "\n// tweak\n");
  assert.deepEqual(mmf(dir, "diff", "--base", "main", "--modules", "auth").rules, ["out-of-scope"]);
  assert.equal(mmf(dir, "diff", "--base", "main", "--modules", "users").code, 0);
});

test("diff: changing mmf.yaml together with code is blocked [REQ-MMF-DIFF-001]", () => {
  const { dir, file } = fixture();
  const c = file("mmf.yaml");
  writeFileSync(c, readFileSync(c, "utf8").replace("missing-test: error", "missing-test: off"));
  appendFileSync(file("src/auth/password.ts"), "\n// tweak\n");
  assert.deepEqual(mmf(dir, "diff", "--base", "main").rules, ["spec-and-code-change"]);
});

test("init writes config and an idempotent AGENTS.md block [REQ-MMF-AGENT-001]", () => {
  const dir = mkdtempSync(join(tmpdir(), "mmf-init-"));
  writeFileSync(join(dir, "AGENTS.md"), "# Project\n\nExisting notes.\n");
  execFileSync("node", [cli, "init", "--root", dir]);
  execFileSync("node", [cli, "init", "--root", dir]);
  const agents = readFileSync(join(dir, "AGENTS.md"), "utf8");
  assert.ok(agents.includes("Existing notes."));
  assert.equal(agents.split("<!-- mmf:start -->").length, 2);
  assert.ok(readFileSync(join(dir, "mmf.yaml"), "utf8").includes("version: 1"));
});

test("context prints scope and active requirements for agents [REQ-MMF-AGENT-001]", () => {
  const r = spawnSync("node", [cli, "context", "auth", "--root", example], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /src\/auth\/\*\*/);
  assert.match(r.stdout, new RegExp(ID("AUTH-005")));
});

test("diff: a contract outside module paths is protected, not unowned [REQ-MMF-DIFF-001]", () => {
  const { dir, file, git } = fixture();
  const m = file(".mmf/modules/auth/module.yaml");
  writeFileSync(m, readFileSync(m, "utf8").replace(`"src/auth/auth.contract.ts"`, `"contracts/auth.d.ts"`));
  mkdirSync(file("contracts"));
  writeFileSync(file("contracts/auth.d.ts"), "export type A = 1;\n");
  git("-c", "user.email=t@t", "-c", "user.name=t", "add", "-A");
  git("-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "contract");
  writeFileSync(file("contracts/auth.d.ts"), "export type A = 2;\n");
  assert.equal(mmf(dir, "diff", "--base", "HEAD").code, 0, "contract-only change passes");
  appendFileSync(file("src/auth/password.ts"), "\n// tweak\n");
  assert.deepEqual(mmf(dir, "diff", "--base", "HEAD").rules, ["spec-and-code-change"]);
});

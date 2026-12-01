import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { CONFIG_FILE } from "./config.js";
import { Project } from "./model.js";

// @req REQ-MMF-AGENT-001
export const AGENTS_START = "<!-- mmf:start -->";
export const AGENTS_END = "<!-- mmf:end -->";

export const AGENTS_BLOCK = `${AGENTS_START}
## Mini Modules — rules for AI agents

This repository is governed by [Mini Modules](https://github.com/arte-facts/mini-modules).
Specs are the source of truth; CI enforces the rules below, so breaking them fails the PR.

1. **Find your scope first.** Run \`npx mmf context <module>\` and read the approved requirements before editing.
2. **Stay inside the module.** Only edit files matched by the module's \`paths\`. If the task needs another module, say so instead of editing it.
3. **Tag what you implement.** Put the requirement id in the code and in the tests that verify it:
   \`// @req REQ-AUTH-001\` in code, and \`[REQ-AUTH-001]\` in the test name.
4. **Never change the spec to fit the code.** Do not edit approved requirements, contracts, \`module.yaml\` or \`mmf.yaml\` in the same change as code. If the spec looks wrong, stop and propose a separate spec change with \`status: proposed\`.
5. **Never delete or weaken tests** to make a check pass.
6. **Mark guesses as guesses.** Requirements you infer from code use \`origin: inferred\` and \`status: proposed\`. Only humans approve.
7. **Verify before finishing.** Run \`npx mmf check\` and \`npx mmf diff --base main\` and fix every error.
${AGENTS_END}
`;

const CONFIG_TEMPLATE = `# Mini Modules configuration — https://github.com/arte-facts/mini-modules
# yaml-language-server: $schema=https://raw.githubusercontent.com/arte-facts/mini-modules/main/schemas/mmf.config.schema.json
version: 1

# Where module.yaml files live. Modules can sit next to the code or under .mmf/modules/.
modules:
  - "**/module.yaml"

# Files any change may touch without belonging to a module.
shared:
  - "README*"
  - "AGENTS.md"
  - ".github/**"
  - "**/package.json"
  - "**/package-lock.json"

trace:
  # Requirement ids look like REQ-AUTH-001 or REQ-AUTH-otp-validation.
  idPattern: "REQ-[A-Z0-9]+(?:-[A-Za-z0-9]+)+"

# error | warn | off
rules:
  missing-implementation: error
  missing-test: error
  unowned-file: warn          # start lenient on existing repos, tighten later
  spec-and-code-change: error
  test-deletion: error
`;

export function init(root: string, opts: { github: boolean }): string[] {
  const done: string[] = [];
  const cfg = join(root, CONFIG_FILE);
  if (!existsSync(cfg)) {
    writeFileSync(cfg, CONFIG_TEMPLATE);
    done.push(`created ${CONFIG_FILE}`);
  } else done.push(`kept existing ${CONFIG_FILE}`);

  const agents = join(root, "AGENTS.md");
  const current = existsSync(agents) ? readFileSync(agents, "utf8") : "";
  if (current.includes(AGENTS_START)) {
    const updated = current.replace(new RegExp(`${AGENTS_START}[\\s\\S]*?${AGENTS_END}\\n?`), AGENTS_BLOCK);
    writeFileSync(agents, updated);
    done.push("updated Mini Modules block in AGENTS.md");
  } else {
    writeFileSync(agents, current ? `${current.trimEnd()}\n\n${AGENTS_BLOCK}` : `# AGENTS.md\n\n${AGENTS_BLOCK}`);
    done.push(current ? "appended Mini Modules block to AGENTS.md" : "created AGENTS.md");
  }

  if (opts.github) {
    const wf = join(root, ".github/workflows/mmf.yml");
    if (!existsSync(wf)) {
      mkdirSync(dirname(wf), { recursive: true });
      writeFileSync(wf, readFileSync(new URL("../templates/github-workflow.yml", import.meta.url), "utf8"));
      done.push("created .github/workflows/mmf.yml");
    } else done.push("kept existing .github/workflows/mmf.yml");
  }
  return done;
}

export function newModule(root: string, id: string, paths: string[], dir?: string): string {
  if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error(`Module id "${id}" must be lowercase letters, digits and dashes`);
  const base = dir ?? posix.join(".mmf/modules", id);
  const file = posix.join(base, "module.yaml");
  if (existsSync(join(root, file))) throw new Error(`${file} already exists`);
  mkdirSync(join(root, base, "requirements"), { recursive: true });
  const name = id.replace(/(^|-)([a-z])/g, (_, s, ch) => `${s ? " " : ""}${ch.toUpperCase()}`);
  const pathLines = (paths.length ? paths : [`src/${id}/**`]).map((p) => `  - "${p}"`).join("\n");
  writeFileSync(
    join(root, file),
    `# yaml-language-server: $schema=https://raw.githubusercontent.com/arte-facts/mini-modules/main/schemas/module.schema.json
id: ${id}
name: ${name}
description: ""
owners: []
# Files this module governs (repo-relative). Code does not need to move.
paths:
${pathLines}
contracts: []
dependsOn: []
`,
  );
  return file;
}

export function newRequirement(root: string, project: Project, moduleId: string, id: string, title: string): string {
  const m = project.modules.find((x) => x.id === moduleId);
  if (!m) throw new Error(`Unknown module "${moduleId}"`);
  if (project.requirements.some((r) => r.id === id)) throw new Error(`Requirement ${id} already exists`);
  const dir = m.dir ? posix.join(m.dir, "requirements") : "requirements";
  const file = posix.join(dir, `${id}.md`);
  mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(
    join(root, file),
    `---
id: ${id}
title: ${title}
type: functional
status: draft
version: 0.1.0
verification: test
origin: stakeholder
---

## Statement

The system SHALL …

## Acceptance criteria

- **Given** … **when** … **then** …

## Notes

Context, rationale, links to the change request.
`,
  );
  return file;
}

export function context(project: Project, moduleId: string): string {
  const m = project.modules.find((x) => x.id === moduleId);
  if (!m) throw new Error(`Unknown module "${moduleId}". Known: ${project.modules.map((x) => x.id).join(", ") || "(none)"}`);
  const reqs = project.requirements.filter((r) => r.module === m.id && !["superseded", "rejected", "deprecated"].includes(r.status));
  const list = (xs: string[]) => (xs.length ? xs.map((x) => `- \`${x}\``).join("\n") : "- (none)");
  const out = [
    `# Module: ${m.name} (\`${m.id}\`)`,
    m.description ? `\n${m.description}` : "",
    `\n## You may edit\n${list(m.paths)}`,
    `\n## Protected (do not edit together with code)\n${list([m.file, ...m.contracts, `${m.dir ? m.dir + "/" : ""}${m.requirements} (approved)`])}`,
    `\n## Allowed dependencies\n${list(m.dependsOn)}`,
    m.owners.length ? `\n## Owners\n${m.owners.join(", ")}` : "",
    `\n## Requirements`,
  ];
  for (const r of reqs) {
    out.push(`\n### ${r.id} — ${r.title}\n_status: ${r.status} · type: ${r.type} · verification: ${r.verification}_\n\n${r.body.trim()}`);
  }
  if (reqs.length === 0) out.push("\n(no active requirements)");
  return out.filter(Boolean).join("\n") + "\n";
}

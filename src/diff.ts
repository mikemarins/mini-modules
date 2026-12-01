import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CONFIG_FILE } from "./config.js";
import { addIssue, splitFrontmatter } from "./load.js";
import { Project } from "./model.js";
import { isContract, isShared, matcher, ownership } from "./trace.js";

export interface DiffOptions {
  base: string;
  /** Restrict code changes to these module ids (task scope). */
  modules?: string[];
  allowSpecChange?: boolean;
  allowTestDeletion?: boolean;
}

export interface ChangedFile {
  path: string;
  status: "A" | "M" | "D" | "R";
}

export interface DiffSummary {
  base: string;
  changed: ChangedFile[];
  code: { file: string; modules: string[] }[];
  protected: { file: string; reason: string }[];
}

function git(root: string, args: string[]): string {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

export function changedFiles(root: string, base: string): { files: ChangedFile[]; resolvedBase: string } {
  let resolvedBase = base;
  try {
    resolvedBase = git(root, ["merge-base", base, "HEAD"]).trim();
  } catch {
    git(root, ["rev-parse", "--verify", `${base}^{commit}`]); // throws a readable error if base is unknown
  }
  const files: ChangedFile[] = [];
  const out = git(root, ["diff", "--name-status", "-M", resolvedBase]);
  for (const line of out.split("\n").filter(Boolean)) {
    const [code, ...paths] = line.split("\t");
    const s = code[0];
    if (s === "R" || s === "C") {
      if (s === "R") files.push({ path: paths[0], status: "R" });
      files.push({ path: paths[1], status: "A" });
    } else if (s === "D") files.push({ path: paths[0], status: "D" });
    else if (s === "A") files.push({ path: paths[0], status: "A" });
    else files.push({ path: paths[0], status: "M" });
  }
  const untracked = git(root, ["ls-files", "--others", "--exclude-standard"]);
  for (const path of untracked.split("\n").filter(Boolean)) {
    if (!files.some((f) => f.path === path)) files.push({ path, status: "A" });
  }
  return { files, resolvedBase };
}

function statusAt(root: string, ref: string | null, path: string): string | undefined {
  let text: string;
  try {
    if (ref) text = git(root, ["show", `${ref}:${path}`]);
    else if (existsSync(join(root, path))) text = readFileSync(join(root, path), "utf8");
    else return undefined;
  } catch {
    return undefined;
  }
  const { data } = splitFrontmatter(text);
  return (data as { status?: string } | undefined)?.status;
}

// @req REQ-MMF-DIFF-001 spec/code separation
// @req REQ-MMF-DIFF-002 test deletion
// @req REQ-MMF-DIFF-003 ownership and scope
/** Pull-request gate: scope, spec/code separation and test deletion (ADR-0003). */
export function runDiff(project: Project, opts: DiffOptions): DiffSummary {
  const { root, config, modules, issues } = project;
  const { files, resolvedBase } = changedFiles(root, opts.base);
  const isTest = matcher(config.trace.tests);
  const ignored = matcher(config.ignore);
  const scope = opts.modules?.length ? new Set(opts.modules) : undefined;
  for (const id of scope ?? []) {
    if (!modules.some((m) => m.id === id)) addIssue(issues, config, "unknown-module", `--modules references unknown module "${id}"`);
  }

  const summary: DiffSummary = { base: resolvedBase, changed: files, code: [], protected: [] };

  for (const f of files) {
    if (ignored(f.path)) continue;

    if (f.path === CONFIG_FILE) {
      summary.protected.push({ file: f.path, reason: "project configuration" });
      continue;
    }

    const own = ownership(f.path, modules);
    const contract = isContract(f.path, modules);

    if (own.bySpec) {
      if (own.bySpec.file === f.path) {
        summary.protected.push({ file: f.path, reason: `module definition (${own.bySpec.id})` });
      } else {
        const before = statusAt(root, resolvedBase, f.path);
        const after = statusAt(root, null, f.path);
        if (before === "approved" || after === "approved") {
          summary.protected.push({ file: f.path, reason: `approved requirement (${before ?? "new"} → ${after ?? "deleted"})` });
        }
      }
      if (scope && !scope.has(own.bySpec.id)) {
        addIssue(issues, config, "out-of-scope", `Spec of module "${own.bySpec.id}" changed, but this change is scoped to: ${[...scope].join(", ")}`, f.path);
      }
      continue;
    }

    if (f.status === "D" && isTest(f.path) && !opts.allowTestDeletion) {
      addIssue(issues, config, "test-deletion", `Test file deleted. Re-run with --allow-test-deletion if a reviewer approved it`, f.path);
    }

    if (contract) {
      // Contracts are owned by the module that declares them, even outside its `paths`.
      summary.protected.push({ file: f.path, reason: `contract (${contract.id})` });
      if (scope && !scope.has(contract.id)) {
        addIssue(issues, config, "out-of-scope", `Contract of module "${contract.id}" changed, but this change is scoped to: ${[...scope].join(", ")}`, f.path);
      }
      continue;
    }

    if (own.byPaths.length === 0) {
      if (!isShared(f.path, config)) {
        addIssue(issues, config, "unowned-file", `Changed file does not belong to any module and is not in "shared"`, f.path);
      }
      continue;
    }

    summary.code.push({ file: f.path, modules: own.byPaths.map((m) => m.id) });
    if (scope && !own.byPaths.some((m) => scope.has(m.id))) {
      addIssue(issues, config, "out-of-scope", `Belongs to ${own.byPaths.map((m) => m.id).join(", ")}, but this change is scoped to: ${[...scope].join(", ")}`, f.path);
    }
  }

  if (summary.protected.length > 0 && summary.code.length > 0 && !opts.allowSpecChange) {
    for (const p of summary.protected) {
      addIssue(
        issues,
        config,
        "spec-and-code-change",
        `Protected ${p.reason} changed in the same change as ${summary.code.length} code file(s). ` +
          `Split it into a spec-only PR, or re-run with --allow-spec-change after human review`,
        p.file,
      );
    }
  }

  return summary;
}

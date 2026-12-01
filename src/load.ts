import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
import fg from "fast-glob";
import { parse } from "yaml";
import { loadConfig } from "./config.js";
import { Config, Issue, Module, Project, Requirement, RuleId } from "./model.js";
import { formatErrors, validateModule, validateRequirement } from "./schema.js";

export function addIssue(issues: Issue[], config: Config, rule: RuleId, message: string, file?: string, line?: number) {
  const severity = config.rules[rule];
  if (severity === "off") return;
  issues.push({ rule, severity, message, file, line });
}

export function splitFrontmatter(text: string): { data: unknown; body: string; error?: string } {
  const normalized = text.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return { data: undefined, body: normalized, error: "missing YAML frontmatter (file must start with ---)" };
  const end = normalized.indexOf("\n---", 4);
  if (end === -1) return { data: undefined, body: normalized, error: "unterminated YAML frontmatter" };
  try {
    return { data: parse(normalized.slice(4, end)) ?? {}, body: normalized.slice(end + 4).replace(/^[^\n]*\n/, "") };
  } catch (e) {
    return { data: undefined, body: "", error: `invalid YAML frontmatter: ${(e as Error).message}` };
  }
}

// @req REQ-MMF-CHECK-002 schema validation and duplicate ids
export function loadProject(root: string): Project & { configFound: boolean } {
  const issues: Issue[] = [];
  const { config, found } = loadConfig(root, issues);

  const moduleFiles = fg.sync(config.modules, { cwd: root, ignore: config.ignore, dot: true }).sort();
  const modules: Module[] = [];
  for (const file of moduleFiles) {
    let raw: unknown;
    try {
      raw = parse(readFileSync(join(root, file), "utf8"));
    } catch (e) {
      addIssue(issues, config, "schema", `Invalid YAML: ${(e as Error).message}`, file);
      continue;
    }
    if (!validateModule(raw)) {
      addIssue(issues, config, "schema", formatErrors(validateModule.errors), file);
      continue;
    }
    const m = raw as Omit<Module, "file" | "dir">;
    const dir = posix.dirname(file);
    modules.push({
      id: m.id,
      name: m.name,
      description: m.description,
      owners: m.owners ?? [],
      paths: m.paths,
      requirements: m.requirements ?? "requirements/**/*.md",
      contracts: m.contracts ?? [],
      dependsOn: m.dependsOn ?? [],
      file,
      dir: dir === "." ? "" : dir,
    });
  }

  const seenModules = new Map<string, string>();
  for (const m of modules) {
    const prev = seenModules.get(m.id);
    if (prev) addIssue(issues, config, "duplicate-id", `Module id "${m.id}" is also declared in ${prev}`, m.file);
    else seenModules.set(m.id, m.file);
  }
  for (const m of modules) {
    for (const dep of m.dependsOn) {
      if (!seenModules.has(dep)) addIssue(issues, config, "unknown-module", `dependsOn references unknown module "${dep}"`, m.file);
    }
  }

  const requirements: Requirement[] = [];
  for (const m of modules) {
    const pattern = m.dir ? posix.join(m.dir, m.requirements) : m.requirements;
    const files = fg.sync(pattern, { cwd: root, ignore: config.ignore, dot: true }).sort();
    for (const file of files) {
      const { data, body, error } = splitFrontmatter(readFileSync(join(root, file), "utf8"));
      if (error) {
        addIssue(issues, config, "schema", error, file, 1);
        continue;
      }
      if (!validateRequirement(data)) {
        addIssue(issues, config, "schema", formatErrors(validateRequirement.errors), file, 1);
        continue;
      }
      const r = data as Omit<Requirement, "file" | "body" | "module" | "tags"> & { module?: string; tags?: string[] };
      if (r.module && r.module !== m.id) {
        addIssue(issues, config, "module-mismatch", `Requirement ${r.id} declares module "${r.module}" but lives in module "${m.id}"`, file, 1);
      }
      if (!new RegExp(`^(?:${config.trace.idPattern})$`).test(r.id)) {
        addIssue(issues, config, "schema", `Requirement id "${r.id}" does not match trace.idPattern; it can never be traced`, file, 1);
      }
      requirements.push({
        id: r.id,
        title: r.title,
        module: r.module ?? m.id,
        type: r.type ?? "functional",
        status: r.status,
        version: r.version,
        verification: r.verification ?? "test",
        origin: r.origin,
        supersededBy: r.supersededBy,
        tags: r.tags ?? [],
        file,
        body,
      });
    }
  }

  const seenReqs = new Map<string, string>();
  for (const r of requirements) {
    const prev = seenReqs.get(r.id);
    if (prev) addIssue(issues, config, "duplicate-id", `Requirement id ${r.id} is also declared in ${prev}`, r.file, 1);
    else seenReqs.set(r.id, r.file);
    if (r.supersededBy && !requirements.some((o) => o.id === r.supersededBy)) {
      addIssue(issues, config, "unknown-reference", `supersededBy references unknown requirement ${r.supersededBy}`, r.file, 1);
    }
  }

  return { root, config, modules, requirements, issues, configFound: found };
}

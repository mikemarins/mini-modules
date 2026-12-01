import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
import fg from "fast-glob";
import picomatch from "picomatch";
import { Config, Module, Project, TraceLink } from "./model.js";

export function matcher(globs: string[]): (file: string) => boolean {
  if (globs.length === 0) return () => false;
  return picomatch(globs, { dot: true });
}

/** Scan every traced file for requirement IDs. Links are file-level (ADR-0002). */
export function collectLinks(project: Project): TraceLink[] {
  const { root, config } = project;
  const isTest = matcher(config.trace.tests);
  const files = fg.sync(config.trace.include, { cwd: root, ignore: config.ignore, dot: true }).sort();
  const links: TraceLink[] = [];
  for (const file of files) {
    const re = new RegExp(config.trace.idPattern, "g");
    const kind = isTest(file) ? "test" : "impl";
    const lines = readFileSync(join(root, file), "utf8").split(/\r?\n/);
    const seenInFile = new Set<string>();
    lines.forEach((text, i) => {
      for (const match of text.matchAll(re)) {
        const id = match[0];
        if (seenInFile.has(id)) continue;
        seenInFile.add(id);
        links.push({ id, file, line: i + 1, kind });
      }
    });
  }
  return links;
}

export interface Ownership {
  /** Modules that own the file through `paths`. */
  byPaths: Module[];
  /** Module whose spec files (module.yaml, requirements) include this file. */
  bySpec?: Module;
}

export function ownership(file: string, modules: Module[]): Ownership {
  const byPaths = modules.filter((m) => matcher(m.paths)(file));
  const bySpec = modules.find((m) => m.file === file || isRequirementFile(file, m));
  return { byPaths, bySpec };
}

export function isRequirementFile(file: string, m: Module): boolean {
  const pattern = m.dir ? posix.join(m.dir, m.requirements) : m.requirements;
  return picomatch(pattern, { dot: true })(file);
}

export function isContract(file: string, modules: Module[]): Module | undefined {
  return modules.find((m) => matcher(m.contracts)(file));
}

export function isShared(file: string, config: Config): boolean {
  return matcher(config.shared)(file);
}

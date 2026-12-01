import fg from "fast-glob";
import { addIssue } from "./load.js";
import { INACTIVE, Project, Requirement, TraceLink } from "./model.js";
import { collectLinks, ownership } from "./trace.js";

export interface TraceRow {
  requirement: Requirement;
  impl: TraceLink[];
  tests: TraceLink[];
  state: "covered" | "missing-implementation" | "missing-test" | "missing-both" | "not-required";
}

export function buildMatrix(project: Project, links: TraceLink[]): TraceRow[] {
  return project.requirements.map((requirement) => {
    const own = links.filter((l) => l.id === requirement.id);
    const impl = own.filter((l) => l.kind === "impl");
    const tests = own.filter((l) => l.kind === "test");
    const needsTest = requirement.verification === "test";
    let state: TraceRow["state"];
    if (requirement.status !== "approved") state = "not-required";
    else if (impl.length === 0 && needsTest && tests.length === 0) state = "missing-both";
    else if (impl.length === 0) state = "missing-implementation";
    else if (needsTest && tests.length === 0) state = "missing-test";
    else state = "covered";
    return { requirement, impl, tests, state };
  });
}

// @req REQ-MMF-CHECK-001 approved requirements need impl + test links
// @req REQ-MMF-CHECK-002 unknown references
/** Static checks over the current working tree. */
export function runCheck(project: Project): { links: TraceLink[]; matrix: TraceRow[] } {
  const { config, issues } = project;
  const links = collectLinks(project);
  const matrix = buildMatrix(project, links);

  for (const row of matrix) {
    const r = row.requirement;
    if (row.state === "missing-implementation" || row.state === "missing-both") {
      addIssue(issues, config, "missing-implementation", `Approved requirement ${r.id} has no implementation tagged with its id`, r.file, 1);
    }
    if (row.state === "missing-test" || row.state === "missing-both") {
      addIssue(issues, config, "missing-test", `Approved requirement ${r.id} has no test tagged with its id`, r.file, 1);
    }
  }

  const byId = new Map(project.requirements.map((r) => [r.id, r]));
  for (const link of links) {
    const r = byId.get(link.id);
    if (!r) {
      addIssue(issues, config, "unknown-reference", `${link.id} is referenced but no requirement declares it`, link.file, link.line);
    } else if (INACTIVE.includes(r.status)) {
      const hint = r.supersededBy ? ` (superseded by ${r.supersededBy})` : "";
      addIssue(issues, config, "inactive-reference", `${link.id} is ${r.status}${hint} but still referenced`, link.file, link.line);
    }
  }

  const governed = fg.sync(project.modules.flatMap((m) => m.paths), { cwd: project.root, ignore: config.ignore, dot: true });
  for (const file of governed) {
    const { byPaths } = ownership(file, project.modules);
    if (byPaths.length > 1) {
      addIssue(issues, config, "overlapping-ownership", `Owned by several modules: ${byPaths.map((m) => m.id).join(", ")}`, file);
    }
  }

  return { links, matrix };
}

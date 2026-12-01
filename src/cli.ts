#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runCheck } from "./check.js";
import { runDiff } from "./diff.js";
import { loadProject } from "./load.js";
import { bold, dim, printIssues, printMatrix, printSummary } from "./report.js";
import { context, init, newModule, newRequirement } from "./scaffold.js";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };

const HELP = `mmf ${pkg.version} — Mini Modules: verifiable guardrails for AI-assisted software

Usage
  mmf init [--github]                      Create mmf.yaml and the agent rules block in AGENTS.md
  mmf new module <id> [--paths <glob,...>] [--dir <path>]
  mmf new req <module> <REQ-ID> "<title>"  Create a draft requirement
  mmf check                                Validate specs and requirement traceability
  mmf diff --base <ref> [--modules a,b]    Gate a change: scope, spec/code separation, test deletion
           [--allow-spec-change] [--allow-test-deletion]
  mmf trace                                Print the requirement → code → test matrix
  mmf context <module>                     Print a module's scope and requirements (for agents)

Global options
  --root <dir>    Project root (default: current directory)
  --json          Machine-readable output (check, diff, trace)
  -h, --help      Show help
  -v, --version   Show version

Exit codes: 0 ok · 1 rule errors · 2 usage or runtime error`;

interface Args {
  _: string[];
  flags: Record<string, string | boolean>;
}

function parseArgs(argv: string[]): Args {
  const out: Args = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h") out.flags.help = true;
    else if (a === "-v") out.flags.version = true;
    else if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=", 2);
      if (v !== undefined) out.flags[k] = v;
      else if (["base", "root", "modules", "paths", "dir"].includes(k)) out.flags[k] = argv[++i] ?? "";
      else out.flags[k] = true;
    } else out._.push(a);
  }
  return out;
}

const list = (v: string | boolean | undefined) =>
  typeof v === "string" ? v.split(",").map((s) => s.trim()).filter(Boolean) : [];

function main(argv: string[]): number {
  const args = parseArgs(argv);
  const [cmd, ...rest] = args._;
  if (args.flags.version) return console.log(pkg.version), 0;
  if (args.flags.help || !cmd) return console.log(HELP), cmd || args.flags.help ? 0 : 2;

  const root = resolve(typeof args.flags.root === "string" ? args.flags.root : process.cwd());
  const json = Boolean(args.flags.json);

  switch (cmd) {
    case "init": {
      for (const line of init(root, { github: Boolean(args.flags.github) })) console.log(`✔ ${line}`);
      console.log(dim("\nNext: mmf new module <id> --paths \"src/<id>/**\""));
      return 0;
    }

    case "new": {
      const [kind, a, b, ...titleParts] = rest;
      if (kind === "module" && a) {
        const file = newModule(root, a, list(args.flags.paths), typeof args.flags.dir === "string" ? args.flags.dir : undefined);
        console.log(`✔ created ${file}`);
        return 0;
      }
      if ((kind === "req" || kind === "requirement") && a && b) {
        const project = loadProject(root);
        const file = newRequirement(root, project, a, b, titleParts.join(" ") || "Untitled requirement");
        console.log(`✔ created ${file} (status: draft)`);
        return 0;
      }
      console.error("Usage: mmf new module <id> [--paths ...] | mmf new req <module> <REQ-ID> \"<title>\"");
      return 2;
    }

    case "check":
    case "trace": {
      const project = loadProject(root);
      const { matrix, links } = runCheck(project);
      if (json) {
        console.log(JSON.stringify({
          modules: project.modules.map(({ id, name, file, paths }) => ({ id, name, file, paths })),
          matrix: matrix.map((r) => ({ id: r.requirement.id, status: r.requirement.status, module: r.requirement.module, state: r.state, impl: r.impl.map((l) => `${l.file}:${l.line}`), tests: r.tests.map((l) => `${l.file}:${l.line}`) })),
          links: links.length,
          issues: cmd === "check" ? project.issues : undefined,
        }, null, 2));
        return cmd === "check" && project.issues.some((i) => i.severity === "error") ? 1 : 0;
      }
      if (!project.configFound) console.log(dim(`No mmf.yaml found in ${root}; using defaults. Run "mmf init".\n`));
      if (cmd === "trace") {
        printMatrix(matrix);
        return 0;
      }
      console.log(bold(`mmf check`) + dim(`  ${project.modules.length} module(s), ${project.requirements.length} requirement(s), ${links.length} trace link(s)\n`));
      const { errors, warnings } = printIssues(project.issues);
      printSummary(errors, warnings);
      return errors > 0 ? 1 : 0;
    }

    case "diff": {
      const base = typeof args.flags.base === "string" ? args.flags.base : process.env.MMF_BASE;
      if (!base) {
        console.error("mmf diff needs --base <ref> (for example --base origin/main)");
        return 2;
      }
      const project = loadProject(root);
      const schemaErrors = project.issues.length;
      const summary = runDiff(project, {
        base,
        modules: list(args.flags.modules),
        allowSpecChange: Boolean(args.flags["allow-spec-change"]),
        allowTestDeletion: Boolean(args.flags["allow-test-deletion"]),
      });
      if (json) {
        console.log(JSON.stringify({ ...summary, issues: project.issues }, null, 2));
        return project.issues.some((i) => i.severity === "error") ? 1 : 0;
      }
      console.log(bold("mmf diff") + dim(`  base ${summary.base.slice(0, 12)} · ${summary.changed.length} changed file(s) · ${summary.code.length} code · ${summary.protected.length} protected\n`));
      if (schemaErrors) console.log(dim(`(includes ${schemaErrors} spec loading issue(s); run "mmf check" for details)\n`));
      const { errors, warnings } = printIssues(project.issues);
      printSummary(errors, warnings);
      return errors > 0 ? 1 : 0;
    }

    case "context": {
      const id = rest[0];
      if (!id) {
        console.error("Usage: mmf context <module>");
        return 2;
      }
      process.stdout.write(context(loadProject(root), id));
      return 0;
    }

    default:
      console.error(`Unknown command "${cmd}".\n\n${HELP}`);
      return 2;
  }
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (e) {
  console.error(`mmf: ${(e as Error).message}`);
  process.exitCode = 2;
}

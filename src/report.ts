import { Issue } from "./model.js";
import type { TraceRow } from "./check.js";

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code: number) => (s: string) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : s);
export const red = c(31), yellow = c(33), green = c(32), dim = c(2), bold = c(1);

export function printIssues(issues: Issue[]): { errors: number; warnings: number } {
  const sorted = [...issues].sort((a, b) =>
    a.severity === b.severity ? (a.file ?? "").localeCompare(b.file ?? "") : a.severity === "error" ? -1 : 1,
  );
  for (const i of sorted) {
    const where = i.file ? `${i.file}${i.line ? `:${i.line}` : ""}` : "(project)";
    const tag = i.severity === "error" ? red("error") : yellow("warn ");
    console.log(`${tag} ${where}\n      ${i.message} ${dim(`[${i.rule}]`)}`);
    if (process.env.GITHUB_ACTIONS === "true") {
      const kind = i.severity === "error" ? "error" : "warning";
      const loc = i.file ? ` file=${i.file}${i.line ? `,line=${i.line}` : ""}` : "";
      console.log(`::${kind}${loc},title=mmf ${i.rule}::${i.message.replace(/\n/g, " ")}`);
    }
  }
  return {
    errors: issues.filter((i) => i.severity === "error").length,
    warnings: issues.filter((i) => i.severity === "warn").length,
  };
}

export function printSummary(errors: number, warnings: number) {
  const status = errors > 0 ? red(bold("FAILED")) : warnings > 0 ? yellow(bold("PASSED with warnings")) : green(bold("PASSED"));
  console.log(`${errors + warnings > 0 ? "\n" : ""}${status}  ${errors} error(s), ${warnings} warning(s)`);
}

export function printMatrix(rows: TraceRow[]) {
  if (rows.length === 0) {
    console.log("No requirements found.");
    return;
  }
  const icon: Record<TraceRow["state"], string> = {
    covered: green("✔ covered"),
    "missing-implementation": red("✖ no impl"),
    "missing-test": red("✖ no test"),
    "missing-both": red("✖ no impl/test"),
    "not-required": dim("· n/a"),
  };
  const width = Math.max(...rows.map((r) => r.requirement.id.length), 2);
  console.log(bold(`${"ID".padEnd(width)}  ${"STATUS".padEnd(10)}  ${"MODULE".padEnd(14)}  IMPL  TEST  STATE`));
  for (const r of rows) {
    const q = r.requirement;
    console.log(
      `${q.id.padEnd(width)}  ${q.status.padEnd(10)}  ${q.module.padEnd(14)}  ${String(r.impl.length).padStart(4)}  ${String(r.tests.length).padStart(4)}  ${icon[r.state]}`,
    );
  }
  const approved = rows.filter((r) => r.requirement.status === "approved");
  const covered = approved.filter((r) => r.state === "covered").length;
  console.log(`\nApproved requirements traced to implementation and verification: ${covered}/${approved.length}`);
}
// test

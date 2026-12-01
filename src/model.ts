export type Severity = "error" | "warn" | "off";

export type RuleId =
  | "schema"
  | "duplicate-id"
  | "unknown-module"
  | "module-mismatch"
  | "missing-implementation"
  | "missing-test"
  | "unknown-reference"
  | "inactive-reference"
  | "overlapping-ownership"
  | "unowned-file"
  | "out-of-scope"
  | "spec-and-code-change"
  | "test-deletion";

export const DEFAULT_RULES: Record<RuleId, Severity> = {
  schema: "error",
  "duplicate-id": "error",
  "unknown-module": "error",
  "module-mismatch": "warn",
  "missing-implementation": "error",
  "missing-test": "error",
  "unknown-reference": "error",
  "inactive-reference": "warn",
  "overlapping-ownership": "warn",
  "unowned-file": "error",
  "out-of-scope": "error",
  "spec-and-code-change": "error",
  "test-deletion": "error",
};

export interface Config {
  version: 1;
  modules: string[];
  ignore: string[];
  shared: string[];
  trace: { include: string[]; tests: string[]; idPattern: string };
  rules: Record<RuleId, Severity>;
}

export interface Module {
  id: string;
  name: string;
  description?: string;
  owners: string[];
  paths: string[];
  requirements: string;
  contracts: string[];
  dependsOn: string[];
  /** Repo-relative path of module.yaml */
  file: string;
  /** Repo-relative directory containing module.yaml */
  dir: string;
}

export type ReqStatus = "draft" | "proposed" | "approved" | "superseded" | "rejected" | "deprecated";
export const INACTIVE: ReqStatus[] = ["superseded", "rejected", "deprecated"];

export interface Requirement {
  id: string;
  title: string;
  module: string;
  type: string;
  status: ReqStatus;
  version?: string;
  verification: "test" | "manual" | "analysis" | "inspection";
  origin?: string;
  supersededBy?: string;
  tags: string[];
  file: string;
  body: string;
}

export interface Issue {
  rule: RuleId;
  severity: Exclude<Severity, "off">;
  message: string;
  file?: string;
  line?: number;
}

export interface TraceLink {
  id: string;
  file: string;
  line: number;
  kind: "impl" | "test";
}

export interface Project {
  root: string;
  config: Config;
  modules: Module[];
  requirements: Requirement[];
  issues: Issue[];
}

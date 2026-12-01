import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { Config, DEFAULT_RULES, Issue, RuleId } from "./model.js";
import { formatErrors, validateConfig } from "./schema.js";

export const CONFIG_FILE = "mmf.yaml";

export const DEFAULT_CONFIG: Config = {
  version: 1,
  modules: ["**/module.yaml"],
  ignore: ["**/node_modules/**", "**/dist/**", "**/build/**", "**/bin/**", "**/obj/**", "**/.git/**", "**/coverage/**"],
  shared: [
    "mmf.yaml",
    "README*",
    "LICENSE*",
    "CHANGELOG*",
    "AGENTS.md",
    "CLAUDE.md",
    ".github/**",
    ".gitignore",
    "**/package.json",
    "**/package-lock.json",
    "**/pnpm-lock.yaml",
    "**/yarn.lock",
  ],
  trace: {
    include: ["**/*.{ts,tsx,js,jsx,mjs,cjs,cs,java,kt,go,py,rb,php,rs,swift,scala,dart,vue,svelte,feature,sql}"],
    tests: [
      "**/*.test.*",
      "**/*.spec.*",
      "**/*_test.*",
      "**/test_*.py",
      "**/*Tests.cs",
      "**/*Test.java",
      "**/*.feature",
      "**/test/**",
      "**/tests/**",
      "**/__tests__/**",
      "**/e2e/**",
    ],
    idPattern: "REQ-[A-Z0-9]+(?:-[A-Za-z0-9]+)+",
  },
  rules: { ...DEFAULT_RULES },
};

export function loadConfig(root: string, issues: Issue[]): { config: Config; found: boolean } {
  const path = join(root, CONFIG_FILE);
  if (!existsSync(path)) return { config: structuredClone(DEFAULT_CONFIG), found: false };

  let raw: unknown;
  try {
    raw = parse(readFileSync(path, "utf8")) ?? {};
  } catch (e) {
    issues.push({ rule: "schema", severity: "error", file: CONFIG_FILE, message: `Invalid YAML: ${(e as Error).message}` });
    return { config: structuredClone(DEFAULT_CONFIG), found: true };
  }
  if (!validateConfig(raw)) {
    issues.push({ rule: "schema", severity: "error", file: CONFIG_FILE, message: formatErrors(validateConfig.errors) });
  }
  const user = (raw ?? {}) as Partial<Config>;
  const config: Config = {
    version: 1,
    modules: user.modules ?? DEFAULT_CONFIG.modules,
    ignore: [...DEFAULT_CONFIG.ignore, ...(user.ignore ?? [])],
    shared: user.shared ?? DEFAULT_CONFIG.shared,
    trace: { ...DEFAULT_CONFIG.trace, ...(user.trace ?? {}) },
    rules: { ...DEFAULT_RULES, ...((user.rules ?? {}) as Partial<Record<RuleId, Config["rules"][RuleId]>>) },
  };
  try {
    new RegExp(config.trace.idPattern);
  } catch {
    issues.push({ rule: "schema", severity: "error", file: CONFIG_FILE, message: `trace.idPattern is not a valid regular expression` });
    config.trace.idPattern = DEFAULT_CONFIG.trace.idPattern;
  }
  return { config, found: true };
}

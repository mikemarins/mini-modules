import { readFileSync } from "node:fs";
import AjvModule, { ErrorObject } from "ajv";

// ajv ships CommonJS; normalize the default export under NodeNext.
type AjvCtor = typeof AjvModule.default;
const Ajv: AjvCtor = (AjvModule as unknown as { default: AjvCtor }).default ?? (AjvModule as unknown as AjvCtor);

const ajv = new Ajv({ allErrors: true, useDefaults: true, strict: false });

function load(name: string) {
  const url = new URL(`../schemas/${name}`, import.meta.url);
  return ajv.compile(JSON.parse(readFileSync(url, "utf8")));
}

export const validateConfig = load("mmf.config.schema.json");
export const validateModule = load("module.schema.json");
export const validateRequirement = load("requirement.schema.json");

export function formatErrors(errors: ErrorObject[] | null | undefined): string {
  return (errors ?? [])
    .map((e) => `${e.instancePath || "(root)"} ${e.message ?? "is invalid"}${
      e.params && "allowedValues" in e.params ? `: ${(e.params as { allowedValues: unknown[] }).allowedValues.join(", ")}` : ""
    }`)
    .join("; ");
}

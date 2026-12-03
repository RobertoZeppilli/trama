import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The keys of block.json, documented in docs/agents/consumer.md. Any other key is an error: a Block does not list other Blocks.
const KEYS = ["description", "components", "dependencies"];

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

function manifestErrors(path: string): string[] {
  if (!existsSync(path)) return ["the file is missing"];
  let manifest: unknown;
  try {
    manifest = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    return [`invalid JSON: ${String(error)}`];
  }
  if (!isObject(manifest)) return ["must be a JSON object"];
  const { description, components, dependencies } = manifest;
  const errors = Object.keys(manifest)
    .filter((key) => !KEYS.includes(key))
    .map((key) => `unknown key "${key}"`);
  if (!isText(description)) errors.push("description must be a non-empty string");
  if (!Array.isArray(components)) errors.push("components must be an array");
  else {
    for (const name of components) {
      if (typeof name !== "string" || !/^[a-z-]+$/.test(name) || !existsSync(new URL(`../src/components/${name}.tsx`, import.meta.url))) errors.push(`components: "${name}" is not a file name in src/components/`);
    }
  }
  if (!isObject(dependencies)) errors.push("dependencies must be an object of package names and ranges");
  else {
    for (const [name, range] of Object.entries(dependencies)) {
      if (!isText(range)) errors.push(`dependencies: "${name}" needs a version range`);
    }
  }
  return errors;
}

/** One message per problem in the block.json of each folder of `blocksDir`. */
export function blockJsonErrors(blocksDir: string): string[] {
  // Git keeps no empty folder: without Blocks there is no blocks/.
  if (!existsSync(blocksDir)) return [];
  return readdirSync(blocksDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const path = join(blocksDir, entry.name, "block.json");
      return manifestErrors(path).map((error) => `${path}: ${error}`);
    });
}

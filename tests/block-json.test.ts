import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { blockJsonErrors } from "../scripts/block-json.ts";

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const valid = { description: "A login form.", components: ["button"], dependencies: { zod: "^3" } };

function blocks(manifest: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), "trama-block-json-"));
  dirs.push(dir);
  mkdirSync(join(dir, "login-form"));
  if (manifest !== undefined) writeFileSync(join(dir, "login-form", "block.json"), typeof manifest === "string" ? manifest : JSON.stringify(manifest));
  return dir;
}

describe("block.json", () => {
  it("is valid in every folder of blocks/ and in the fixtures", () => {
    expect(blockJsonErrors("blocks")).toEqual([]);
    expect(blockJsonErrors("tests/fixtures/blocks")).toEqual([]);
  });

  it("accepts a complete manifest", () => {
    expect(blockJsonErrors(blocks(valid))).toEqual([]);
  });

  it.each([
    ["no file", undefined, "block.json"],
    ["invalid JSON", "{", "JSON"],
    ["not an object", [], "object"],
    ["no description", { ...valid, description: undefined }, "description"],
    ["empty description", { ...valid, description: " " }, "description"],
    ["no components", { ...valid, components: undefined }, "components"],
    ["unknown component", { ...valid, components: ["buton"] }, "buton"],
    ["no dependencies", { ...valid, dependencies: undefined }, "dependencies"],
    ["dependency without a range", { ...valid, dependencies: { zod: "" } }, "zod"],
    ["a list of other Blocks", { ...valid, blocks: ["signup-form"] }, '"blocks"'],
  ])("reports the Block with %s", (_, manifest, detail) => {
    const errors = blockJsonErrors(blocks(manifest));
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("login-form");
    expect(errors[0]).toContain(detail);
  });
});

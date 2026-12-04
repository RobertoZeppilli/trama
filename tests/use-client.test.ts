import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { missingUseClient } from "../scripts/use-client";

it("reports a file that calls useRender without the directive", () => {
  expect(missingUseClient("badge.tsx", "export function Badge() {\n  return useRender({});\n}")).toBe("badge.tsx");
});

it("reports a hook called with a type argument", () => {
  expect(missingUseClient("a.tsx", "const x = useState<string>();")).toBe("a.tsx");
});

it("reports a file that creates a context", () => {
  expect(missingUseClient("a.tsx", "const Context = createContext<string | null>(null);")).toBe("a.tsx");
});

it("reports a directive that is not the first statement", () => {
  expect(missingUseClient("a.tsx", 'import { x } from "y";\n"use client";\nuseRender({});')).toBe("a.tsx");
});

it("accepts the directive as first statement, even after a comment", () => {
  expect(missingUseClient("a.tsx", '// note\n"use client";\nuseRender({});')).toBeNull();
});

it("ignores a file without hooks and without the directive", () => {
  expect(missingUseClient("input.tsx", "export function Input() {\n  return <input />;\n}")).toBeNull();
});

it("ignores a hook mentioned only in a comment", () => {
  expect(missingUseClient("a.tsx", "/**\n * Use `useThing()`.\n */\nexport const a = 1; \n  // useRender()")).toBeNull();
});

it("every component file that needs the directive declares it", () => {
  const directory = new URL("../src/components/", import.meta.url);
  const files = readdirSync(directory).filter((name) => !/\.(test|stories)\.tsx?$/.test(name));
  expect(files).toContain("badge.tsx");
  expect(files.map((name) => missingUseClient(name, readFileSync(new URL(name, directory), "utf8"))).filter(Boolean)).toEqual([]);
});

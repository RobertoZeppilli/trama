import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";

const script = resolve("scripts/release.ts");
const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8" });

it("skips publishing when the version is already tagged on origin (#86)", () => {
  const dir = mkdtempSync(join(tmpdir(), "trama-release-"));
  const origin = join(dir, "origin.git");
  const work = join(dir, "work");
  git(dir, "init", "--bare", "-q", origin);
  git(dir, "init", "-q", work);
  writeFileSync(join(work, "package.json"), JSON.stringify({ name: "@robzepdev/trama", version: "0.3.0" }));
  git(work, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "init");
  git(work, "tag", "@robzepdev/trama@0.3.0");
  git(work, "remote", "add", "origin", origin);
  git(work, "push", "-q", "origin", "HEAD:main", "--tags");

  // No pnpm/changeset in the temp dir: reaching the publish step would throw.
  const out = execFileSync("node", [script], { cwd: work, encoding: "utf8" });
  expect(out).toContain("@robzepdev/trama@0.3.0 is already tagged on origin");
  expect(out).not.toContain("New tag:");
});

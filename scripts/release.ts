import { execFileSync } from "node:child_process";

// changesets/action detects published packages by parsing "New tag: <name>@<version>" lines
// from the publish output. @changesets/cli v3 no longer prints them, so we print them here.
// shortcut: assumes a publish run tags HEAD, true for the Version packages merge commit.
const run = (cmd: string, args: string[]) =>
  execFileSync(cmd, args, { encoding: "utf8", stdio: ["inherit", "pipe", "inherit"], shell: process.platform === "win32" });

process.stdout.write(run("pnpm", ["exec", "changeset", "publish"]));
for (const tag of run("git", ["tag", "--points-at", "HEAD"]).split("\n").filter(Boolean)) {
  console.log(`New tag: ${tag}`);
}

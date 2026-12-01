import { execFileSync } from "node:child_process";

// changesets/action detects published packages by parsing "New tag: <name>@<version>" lines
// from the publish output. @changesets/cli v3 no longer prints them, so we print them here.
// shortcut: assumes a publish run tags HEAD, true for the Version packages merge commit.
const shell = process.platform === "win32";

// inherit stdio so the CLI output (including failures) reaches the CI log
execFileSync("pnpm", ["exec", "changeset", "publish"], { stdio: "inherit", shell });
const tags = execFileSync("git", ["tag", "--points-at", "HEAD"], { encoding: "utf8", shell });
for (const tag of tags.split("\n").filter(Boolean)) {
  console.log(`New tag: ${tag}`);
}

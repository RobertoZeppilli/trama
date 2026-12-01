import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// changesets/action detects published packages by parsing "New tag: <name>@<version>" lines
// from the publish output. @changesets/cli v3 no longer prints them, so we print them here.
// shortcut: tags are read from HEAD, so it only works on the Version packages merge commit; upgrade if publish ever runs on another commit.
const shell = process.platform === "win32";

// A merge right after a release finds the version missing from the lagging registry and
// publishing again fails with E409 (#86). The release tag on origin is the reliable signal.
const { name, version } = JSON.parse(readFileSync("package.json", "utf8")) as { name: string; version: string };
const tag = `${name}@${version}`;
if (execFileSync("git", ["ls-remote", "--tags", "origin", `refs/tags/${tag}`], { encoding: "utf8", shell }).trim()) {
  console.log(`${tag} is already tagged on origin, nothing to publish.`);
  process.exit(0);
}

// inherit stdio so the CLI output (including failures) reaches the CI log
execFileSync("pnpm", ["exec", "changeset", "publish"], { stdio: "inherit", shell });
const tags = execFileSync("git", ["tag", "--points-at", "HEAD"], { encoding: "utf8", shell });
for (const t of tags.split("\n").filter(Boolean)) {
  console.log(`New tag: ${t}`);
}

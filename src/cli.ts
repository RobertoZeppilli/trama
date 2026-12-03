#!/usr/bin/env node
import { existsSync, globSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

const PACKAGE = "@robzepdev/trama";
const DOCS_LINE = `@node_modules/${PACKAGE}/dist/AGENTS.md`;
const DEFAULT_THEME = "brutalista";

const HELP = `Usage: trama <command> [options]

Commands:
  init    Import the trama CSS and a theme, and point your agent file to the docs

Options:
  --theme <name>  Theme imported by init (default: ${DEFAULT_THEME})
  --cwd <dir>     Project to work on (default: the current directory)
  --dry-run       Print what would be written, write nothing
  --force         Overwrite existing files (init only adds lines, so it never needs it)
  -h, --help      Show this help`;

// A failure the user can fix: printed without a stack trace.
class CliError extends Error {}

interface Change {
  path: string;
  content: string;
  added: string[];
}

// Same relative path from src/cli.ts and from dist/cli.mjs.
const themes = () =>
  readdirSync(new URL("../themes/", import.meta.url))
    .filter((file) => file.endsWith(".css"))
    .map((file) => file.slice(0, -".css".length))
    .sort();

// Blanks comments, keeping every offset; strings are matched first because a glob such as "../*" is not a comment.
const withoutComments = (css: string) => css.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\/\*[\s\S]*?\*\//g, (match, string?: string) => string ?? " ".repeat(match.length));

// End offset of the `@import` of a specifier, or undefined when the stylesheet does not have it.
function importEnd(css: string, specifier: string): number | undefined {
  const match = new RegExp(`@import\\s+(["'])${specifier.replace(/[./]/g, "\\$&")}\\1[^;]*;`).exec(withoutComments(css));
  return match ? match.index + match[0].length : undefined;
}

function findStylesheet(cwd: string): string {
  const found = globSync("**/*.css", { cwd, exclude: ["**/node_modules", "**/dist", "**/build", "**/out", "**/coverage"] })
    .filter((file) => importEnd(readFileSync(join(cwd, file), "utf8"), "tailwindcss") !== undefined)
    .sort();
  const [first, ...others] = found;
  if (first === undefined) throw new CliError(`No stylesheet in ${cwd} has @import "tailwindcss". Install Tailwind CSS v4, add that line to your global stylesheet and run init again.`);
  if (others.length) throw new CliError(`More than one stylesheet has @import "tailwindcss": ${found.join(", ")}. Run init with --cwd on a folder that holds only one of them.`);
  return join(cwd, first);
}

function stylesheetChange(path: string, requested: string | undefined): { change: Change | undefined; theme: string } {
  const css = readFileSync(path, "utf8");
  const present = themes().filter((name) => importEnd(css, `${PACKAGE}/themes/${name}.css`) !== undefined);
  // Without --theme an imported theme stays: adding the default one would change how the project looks.
  const theme = requested ?? (present.includes(DEFAULT_THEME) ? DEFAULT_THEME : (present[0] ?? DEFAULT_THEME));
  const styles = `${PACKAGE}/styles.css`;
  const stylesEnd = importEnd(css, styles);
  const added = [...(stylesEnd === undefined ? [styles] : []), ...(present.includes(theme) ? [] : [`${PACKAGE}/themes/${theme}.css`])].map((specifier) => `@import "${specifier}";`);
  if (!added.length) return { change: undefined, theme };
  const at = stylesEnd ?? importEnd(css, "tailwindcss")!; // findStylesheet only returns files that have it.
  const eol = css.includes("\r\n") ? "\r\n" : "\n";
  const content = css.slice(0, at) + added.map((line) => eol + line).join("") + css.slice(at);
  return { change: { path, content, added }, theme };
}

function agentFileChange(cwd: string): Change | undefined {
  const path = [join(cwd, "AGENTS.md"), join(cwd, "CLAUDE.md")].find((file) => existsSync(file)) ?? join(cwd, "AGENTS.md");
  const text = existsSync(path) ? readFileSync(path, "utf8") : "";
  if (text.split("\n").some((line) => line.trim() === DOCS_LINE)) return undefined;
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const separator = text && !text.endsWith("\n") ? eol : "";
  return { path, content: text + separator + DOCS_LINE + eol, added: [DOCS_LINE] };
}

function init(cwd: string, requested: string | undefined, dryRun: boolean): void {
  const available = themes();
  if (requested !== undefined && !available.includes(requested)) throw new CliError(`Unknown theme "${requested}". Available themes: ${available.join(", ")}.`);
  // Every change is computed before the first write, so a failure leaves the project untouched.
  const stylesheet = stylesheetChange(findStylesheet(cwd), requested);
  const changes = [stylesheet.change, agentFileChange(cwd)].filter((change) => change !== undefined);

  console.log(`Theme: ${stylesheet.theme}`);
  for (const { path, content, added } of changes) {
    if (!dryRun) writeFileSync(path, content);
    console.log(`${dryRun ? "Would write" : "Wrote"} ${path}`);
    for (const line of added) console.log(`  + ${line}`);
  }
  if (!changes.length) console.log("Nothing to change.");
  console.log(`\nSet the theme and, to force light or dark, the scheme on your <html> element (init does not edit your layout):\n  <html data-theme="${stylesheet.theme}" data-scheme="dark">\ndata-scheme is "light" or "dark"; leave it out to follow the system.`);
}

function main(args: string[]): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      theme: { type: "string" },
      cwd: { type: "string" },
      "dry-run": { type: "boolean" },
      // Shared by the commands that write; init has no file to overwrite.
      force: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, ...rest] = positionals;
  if (values.help || command === undefined) return console.log(HELP);
  if (command !== "init" || rest.length) throw new CliError(`Unknown command "${positionals.join(" ")}".\n\n${HELP}`);
  init(values.cwd ?? process.cwd(), values.theme, values["dry-run"] ?? false);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  // parseArgs errors (unknown flag, missing value) carry a code and are the user's to fix too.
  console.error(error instanceof Error && (error instanceof CliError || "code" in error) ? error.message : error);
  process.exitCode = 1;
}

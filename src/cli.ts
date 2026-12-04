#!/usr/bin/env node
import { copyFileSync, existsSync, globSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const PACKAGE = "@robzepdev/trama";
const DOCS_LINE = `@node_modules/${PACKAGE}/dist/AGENTS.md`;
const DEFAULT_THEME = "brutalista";

const HELP = `Usage: trama <command> [options]

Commands:
  init           Import the trama CSS and a theme, and point your agent file to the docs
  docs [name]    List the components and Blocks, or print the docs page of one
  swizzle <name> Copy the source of a component into your project, which then owns it
  add <block>    Copy a Block into your project and print how to install its dependencies

Options:
  --json          Print docs as JSON
  --theme <name>  Theme imported by init (default: ${DEFAULT_THEME})
  --path <dir>    Folder swizzle writes to (default: components/trama) and add creates the
                  Block folder in (default: components/blocks), both under src/ if present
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

// Same relative path from src/cli.ts and from dist/cli.mjs. Component pages sit in dist/docs, Block pages in dist/docs/blocks.
function docsEntries() {
  return (["component", "block"] as const).flatMap((type) => {
    const dir = new URL(`../dist/docs/${type === "block" ? "blocks/" : ""}`, import.meta.url);
    // A package without Blocks has no blocks folder; a missing dist/docs is an error.
    if (type === "block" && !existsSync(dir)) return [];
    return readdirSync(dir)
      .filter((file) => file.endsWith(".md") && file !== "index.md")
      .sort()
      .map((file) => {
        const content = readFileSync(new URL(file, dir), "utf8");
        // The page title is the exported name: `# InputOTP`.
        return { name: content.split("\n", 1)[0]!.replace(/^#\s*/, "").trim(), type, content };
      });
  });
}

// `input-otp`, `InputOTP` and `inputotp` are the same name.
const key = (name: string) => name.toLowerCase().replaceAll("-", "");
const slug = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();

// Levenshtein distance, one row at a time.
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[b.length]!;
}

// The three names closest to a mistyped one.
const closest = (name: string, names: string[]) =>
  names
    .map((candidate) => ({ candidate, distance: distance(key(name), key(candidate)) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map(({ candidate }) => candidate)
    .join(", ");

function docs(name: string | undefined, json: boolean): void {
  const entries = docsEntries();
  if (name === undefined) {
    if (json) return console.log(JSON.stringify(entries, null, 2));
    const names = (type: "component" | "block") => entries.filter((entry) => entry.type === type).map((entry) => `  ${entry.name}`);
    const blocks = names("block");
    return console.log(["Components:", ...names("component"), "", "Blocks:", ...(blocks.length ? blocks : ["  none"]), "", "Read a page with: trama docs <name>"].join("\n"));
  }
  const entry = entries.find((e) => key(e.name) === key(name));
  if (!entry) {
    throw new CliError(`Unknown component or block "${name}". Did you mean: ${closest(name, entries.map((e) => slug(e.name)))}?\nRun trama docs to list them all.`);
  }
  // The page goes out byte for byte, without the newline console.log would add.
  process.stdout.write(json ? `${JSON.stringify(entry, null, 2)}\n` : entry.content);
}

// The packages a source imports besides react and trama: a copied file resolves them from the consumer's project.
function requiredPackages(source: string): string[] {
  const { dependencies = {}, peerDependencies = {} } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const ranges: Record<string, string> = { ...dependencies, ...peerDependencies };
  const imported = [...source.matchAll(/\bfrom\s+"((?:@[^/"]+\/)?[^./"][^/"]*)[^"]*"/g)].map((match) => match[1]!);
  return [...new Set(imported)]
    .filter((name) => name !== PACKAGE && name !== "react" && name !== "react-dom" && ranges[name] !== undefined)
    .sort()
    .map((name) => `${name}@${ranges[name]}`);
}

// align and gap are deprecated exports of the package, so a copied file gets its own tables instead of importing them.
function inlineStackTables(source: string, sources: URL): string {
  return source.replace(/^import \{ ([^}]*) \} from "\.\/stack";/m, (_, names: string) => {
    const stack = readFileSync(new URL("stack.tsx", sources), "utf8");
    return names
      .split(", ")
      .map((name) => {
        const table = new RegExp(`^export (const ${name} = \\{$[\\s\\S]*?^\\} as const;)`, "m").exec(stack);
        // Anything else imported from stack would be silently dropped.
        if (!table) throw new Error(`stack.tsx has no table "${name}".`);
        return table[1];
      })
      .join("\n\n");
  });
}

function swizzle(name: string, cwd: string, folder: string | undefined, force: boolean, dryRun: boolean): void {
  // Same relative path from src/cli.ts and from dist/cli.mjs: the package ships these sources for this command.
  const sources = new URL("../src/components/", import.meta.url);
  // overlay.tsx holds shared helpers, which a copied file imports from the package.
  const available = readdirSync(sources)
    .filter((file) => /^[a-z-]+\.tsx$/.test(file) && file !== "overlay.tsx")
    .map((file) => file.slice(0, -".tsx".length))
    .sort();
  const component = available.find((candidate) => key(candidate) === key(name));
  if (!component) throw new CliError(`Unknown component "${name}". Did you mean: ${closest(name, available)}?\nRun trama docs to list them all.`);
  if (!existsSync(cwd)) throw new CliError(`The folder ${cwd} does not exist.`);
  const path = resolve(cwd, folder ?? join(existsSync(join(cwd, "src")) ? "src" : "", "components", "trama"), `${component}.tsx`);
  if (!force && existsSync(path)) throw new CliError(`${path} already exists. Use --force to overwrite it.`);
  const content = inlineStackTables(readFileSync(new URL(`${component}.tsx`, sources), "utf8"), sources).replace(/(\bfrom\s+)"\.\.?\/[^"]*"/g, `$1"${PACKAGE}"`);

  if (!dryRun) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  console.log(`${dryRun ? "Would write" : "Wrote"} ${path}`);
  const packages = requiredPackages(content);
  if (packages.length) console.log(`\nThe file imports these packages. Add the ones your project does not list:\n  ${packages.join(" ")}`);
}

const LOCKFILES = [
  ["pnpm-lock.yaml", "pnpm add"],
  ["package-lock.json", "npm install"],
  ["yarn.lock", "yarn add"],
  ["bun.lock", "bun add"],
  ["bun.lockb", "bun add"],
] as const;

// A workspace keeps its lockfile at the root, so the search climbs up to the repository root.
function installCommand(dir: string): string {
  const found = LOCKFILES.find(([file]) => existsSync(join(dir, file)));
  if (found) return found[1];
  const parent = dirname(dir);
  return parent === dir || existsSync(join(dir, ".git")) ? "npm install" : installCommand(parent);
}

function add(name: string, cwd: string, folder: string | undefined, force: boolean, dryRun: boolean): void {
  // Same relative path from src/cli.ts and from dist/cli.mjs.
  const blocks = new URL("../blocks/", import.meta.url);
  const available = existsSync(blocks)
    ? readdirSync(blocks, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    : [];
  const block = available.find((candidate) => key(candidate) === key(name));
  if (!block) throw new CliError(available.length ? `Unknown block "${name}". Did you mean: ${closest(name, available)}?\nRun trama docs to list them all.` : `Unknown block "${name}". This version of ${PACKAGE} has no Blocks.`);
  if (!existsSync(cwd)) throw new CliError(`The folder ${cwd} does not exist.`);
  const source = fileURLToPath(new URL(`${block}/`, blocks));
  const target = resolve(cwd, folder ?? join(existsSync(join(cwd, "src")) ? "src" : "", "components", "blocks"), block);
  const files = readdirSync(source, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(source, join(entry.parentPath, entry.name)))
    .filter((file) => file !== "block.json" && !/\.stories\.[a-z]+$/.test(file))
    .sort();
  // Checked before the first write, so a failure leaves the project untouched.
  const present = files.map((file) => join(target, file)).filter((path) => existsSync(path));
  if (!force && present.length) throw new CliError(`Already present:\n  ${present.join("\n  ")}\nUse --force to overwrite.`);

  for (const file of files) {
    const path = join(target, file);
    if (!dryRun) {
      mkdirSync(dirname(path), { recursive: true });
      copyFileSync(join(source, file), path);
    }
    console.log(`${dryRun ? "Would write" : "Wrote"} ${path}`);
  }
  const { dependencies }: { dependencies: Record<string, string> } = JSON.parse(readFileSync(join(source, "block.json"), "utf8"));
  // A range such as ">=1 <2" has to reach the package manager as one argument.
  const packages = Object.entries(dependencies).map(([dependency, range]) => (/[\s<>|*]/.test(range) ? `"${dependency}@${range}"` : `${dependency}@${range}`));
  if (packages.length) console.log(`\nInstall the dependencies of the block:\n  ${installCommand(resolve(cwd))} ${packages.join(" ")}`);
}

function main(args: string[]): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      theme: { type: "string" },
      cwd: { type: "string" },
      path: { type: "string" },
      "dry-run": { type: "boolean" },
      // Shared by the commands that write; init has no file to overwrite.
      force: { type: "boolean" },
      json: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, ...rest] = positionals;
  if (values.help || command === undefined) return console.log(HELP);
  if (command === "docs" && rest.length <= 1) return docs(rest[0], values.json ?? false);
  if (command === "swizzle" && rest.length === 1) return swizzle(rest[0]!, values.cwd ?? process.cwd(), values.path, values.force ?? false, values["dry-run"] ?? false);
  if (command === "add" && rest.length === 1) return add(rest[0]!, values.cwd ?? process.cwd(), values.path, values.force ?? false, values["dry-run"] ?? false);
  if (command !== "init" || rest.length)throw new CliError(`Unknown command "${positionals.join(" ")}".\n\n${HELP}`);
  init(values.cwd ?? process.cwd(), values.theme, values["dry-run"] ?? false);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  // parseArgs errors (unknown flag, missing value) carry a code and are the user's to fix too.
  console.error(error instanceof Error && (error instanceof CliError || "code" in error) ? error.message : error);
  process.exitCode = 1;
}

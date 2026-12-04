import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
// shortcut: typescript/unstable/sync has no stability guarantee, hence typescript is pinned to ~7.0; recheck the API on every minor bump.
import { API, SignatureKind, SymbolFlags } from "typescript/unstable/sync";

interface Package {
  name: string;
  exports: Record<string, string | { default: string }>;
  peerDependencies: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
}

// Every public JavaScript path of the package, `.` and the subpaths of ADR 0003: the `exports` entries that point into dist/.
function entryPoints({ name, exports }: Package): { specifier: string; source: string }[] {
  return Object.entries(exports).flatMap(([path, target]) =>
    typeof target === "string" ? [] : [{ specifier: name + path.slice(1), source: target.default.replace("./dist/", "src/").replace(/\.mjs$/, ".ts") }],
  );
}

// Uppercase value exports of an entry point, the candidate components: `export { Button } from "./components/button"`.
// `export type { ... }` does not match, so types are skipped. The generator keeps only those that are React components.
export function componentExports(indexSource: string): { name: string; file: string }[] {
  return [...indexSource.matchAll(/export\s*\{([^}]*)\}\s*from\s*"([^"]+)"/g)].flatMap(([, names, path]) =>
    names!
      .split(",")
      .map((n) => n.trim())
      // Lowercase exports (e.g. `toast`) are functions, not components: they have no `<Name>Props` to document.
      .filter((n) => /^[A-Z]/.test(n))
      .map((name) => ({ name, file: `src/${path!.replace(/^\.\//, "")}.tsx` })),
  );
}

// The second replace splits an acronym from the next word: InputOTPSlot -> input-otp-slot.
export const pageName = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();

interface Prop {
  name: string;
  type: string;
  optional: boolean;
  default: string | undefined;
  description: string;
}

interface Component {
  name: string;
  specifier: string;
  peers: string[];
  description: string;
  props: Prop[];
  domProps: boolean;
  examples: string[];
}

function renderPage({ name, specifier, peers, description, props, domProps, examples }: Component): string {
  const sections = props.map((p) =>
    [
      `### \`${p.name}\``,
      `Type: \`${p.type}\`${p.optional ? "" : " (required)"}${p.default ? `, default: ${p.default}` : ""}`,
      "",
      p.description || "No description.",
    ].join("\n"),
  );
  const out = [
    `# ${name}`,
    "",
    description,
    "",
    "```tsx",
    `import { ${name} } from "${specifier}";`,
    "```",
    "",
    ...(peers.length ? ["Needs an optional peer dependency, installed in your project:", "", "```sh", `pnpm add ${peers.join(" ")}`, "```", ""] : []),
    "## Props",
    "",
    ...(domProps ? ["Every other prop of the underlying DOM element is accepted as well.", ""] : []),
    sections.join("\n\n"),
  ];
  if (examples.length) out.push("", "## Examples", "", ...examples.flatMap((e) => ["```tsx", e, "```", ""]));
  return out.join("\n").trimEnd() + "\n";
}

// Stories with a `render` function are the readable examples; `play`-only stories are tests.
function storyExamples(storySource: string): string[] {
  return storySource
    .split(/\n(?=export const )/)
    .filter((block) => block.startsWith("export const ") && /\brender:/.test(block) && !/\bplay:/.test(block))
    .map((block) => block.trim());
}

// `toast` is a function, not a component, so it has no generated page: the index and the ToastProvider page, which llms.txt links, document it.
const TOAST_SECTION = `## toast()

\`toast(options): string\` shows a toast from anywhere, also outside React, and returns its id. \`options\` accepts \`title\`, \`description\`, \`type\` and \`timeout\` (milliseconds, \`0\` keeps it open). \`toast.close(id?)\` closes one toast, or all when called without an id. Mount \`ToastProvider\` once near the root first.

\`\`\`tsx
import { toast } from "@robzepdev/trama";

const id = toast({ title: "Changes saved", description: "Your profile is up to date." });
toast.close(id);
\`\`\`
`;

// One page per folder of blocks/, from its block.json. The title is the exported name: app-shell -> AppShell.
function writeBlockPages(blocksDir: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(blocksDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const manifest: { description: string; components: string[]; dependencies: Record<string, string> } = JSON.parse(readFileSync(join(blocksDir, entry.name, "block.json"), "utf8"));
    const title = entry.name.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase());
    const list = (heading: string, items: string[]) => (items.length ? ["", `## ${heading}`, "", ...items.map((item) => `- \`${item}\``)] : []);
    const page = [
      `# ${title}`,
      "",
      manifest.description,
      "",
      "A Block: copy it into your project, which then owns it.",
      "",
      "```sh",
      `pnpm exec trama add ${entry.name}`,
      "```",
      ...list("Components", manifest.components),
      ...list("Dependencies", Object.entries(manifest.dependencies).map(([name, range]) => `${name}@${range}`)),
    ];
    writeFileSync(join(outDir, `${entry.name}.md`), page.join("\n") + "\n");
  }
}

export function generateAgentDocs({ root, outDir }: { root: string; outDir: string }): void {
  const pkg: Package = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const candidates = entryPoints(pkg).flatMap(({ specifier, source }) => componentExports(readFileSync(join(root, source), "utf8")).map((c) => ({ ...c, specifier, source })));
  const optionalPeers = Object.entries(pkg.peerDependenciesMeta ?? {}).flatMap(([peer, meta]) => (meta.optional ? [peer] : []));
  mkdirSync(join(outDir, "docs"), { recursive: true });

  const api = new API({ cwd: root });
  try {
    // A non-component may come from a `.ts` file, so only the files that exist as `.tsx` are opened.
    const files = candidates.flatMap((c) => [c.source, c.file]).filter((file) => existsSync(join(root, file)));
    const snapshot = api.updateSnapshot({ openFiles: [...new Set(files)].map((file) => join(root, file)) });
    const projectOf = (file: string) => {
      const project = snapshot.getDefaultProjectForFile(join(root, file));
      if (!project) throw new Error(`No TypeScript project contains ${file}`);
      return project;
    };
    // The symbol an entry point exports as `name`, if it is a React component, that is a value that can be called.
    // shortcut: class components have no call signature and get no page; check construct signatures if the library ever has one.
    const componentSymbolOf = (source: string, name: string) => {
      const { checker, program } = projectOf(source);
      const entry = program.getSourceFile(join(root, source));
      const module = entry && checker.getSymbolAtLocation(entry);
      const exported = module && checker.getMemberInModuleExports(module, name);
      if (!exported) throw new Error(`Cannot resolve the export ${name} of ${source}`);
      const symbol = exported.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      const type = symbol.flags & SymbolFlags.Value ? checker.getTypeOfSymbol(symbol) : undefined;
      return type && checker.getSignaturesOfType(type, SignatureKind.Call).length > 0 ? symbol : undefined;
    };
    const index: string[] = [];

    for (const { name, file, specifier, source: entrySource } of candidates) {
      const componentSymbol = componentSymbolOf(entrySource, name);
      if (!componentSymbol) continue;
      const path = join(root, file);
      const { checker } = projectOf(file);
      const source = readFileSync(path, "utf8");
      const positionOf = (needle: string) => {
        // `\b`: "function Calendar" must not match `function CalendarRoot`.
        const at = source.search(new RegExp(`${needle}\\b`));
        if (at < 0) throw new Error(`${file} must contain "${needle}"`);
        // Position of the identifier, which is the last word of the needle.
        return at + needle.length - needle.split(" ").pop()!.length;
      };

      // A `type` when the props are a union, such as the selection modes of Calendar.
      const propsSymbol = checker.getSymbolAtPosition(path, positionOf(`${source.includes(`type ${name}Props =`) ? "type" : "interface"} ${name}Props`));
      if (!propsSymbol) throw new Error(`Cannot resolve ${name}Props in ${file}`);

      const declared = checker.getDeclaredTypeOfSymbol(propsSymbol);
      // A union only has the properties common to all its members, so each member is read on its own.
      const members = (declared.isUnionType() ? declared.getTypes() : [declared]).map((m) => checker.getPropertiesOfType(m));
      const names = new Set(members.flatMap((m) => m.map((s) => s.name)));

      const all = [...names].map((prop) => ({ prop, symbols: members.flatMap((m) => m.filter((s) => s.name === prop)) }));
      // Plain DOM attributes come from @types/react and are not part of this library's API.
      const own = all.filter(({ symbols }) => !symbols.every((s) => s.declarations.every((d) => d.path.includes("/@types/react/"))));

      const props = own
        .map(({ prop, symbols }): Prop => {
          const types = symbols.map((s) => {
            const type = checker.getTypeOfSymbol(s);
            // `NonNullable<X | undefined>`, needed by `exactOptionalPropertyTypes` to redeclare a prop, reads as X.
            return (type ? checker.typeToString(type) : "unknown").replace(/\s+/g, " ").replace(/NonNullable<(.+) \| undefined>/, "$1");
          });
          const tags = symbols.flatMap((s) => s.getJsDocTags(checker));
          return {
            name: prop,
            type: [...new Set(types)].join(" | "),
            optional: symbols.length < members.length || symbols.some((s) => (s.flags & SymbolFlags.Optional) !== 0),
            default: tags.find((t) => t.name === "default")?.text?.trim(),
            description: symbols.map((s) => s.getDocumentationComment(checker).trim()).find(Boolean) ?? "",
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      const storiesPath = join(root, file.replace(/\.tsx$/, ".stories.tsx"));
      let examples: string[] = [];
      try {
        examples = storyExamples(readFileSync(storiesPath, "utf8"));
      } catch {
        // A component without stories just has no examples section.
      }

      const description = componentSymbol.getDocumentationComment(checker).trim();
      // A peer may be imported by one of its subpaths, such as `@shadcn/react/questionnaire`.
      const peers = optionalPeers.filter((peer) => source.includes(`from "${peer}"`) || source.includes(`from "${peer}/`)).map((peer) => `${peer}@${pkg.peerDependencies[peer]}`);
      const page = renderPage({ name, specifier, peers, description, props, domProps: own.length < all.length, examples });
      writeFileSync(join(outDir, "docs", `${pageName(name)}.md`), name === "ToastProvider" ? `${page}\n${TOAST_SECTION}` : page);
      const subpath = specifier === pkg.name ? "" : ` (\`${specifier}\`)`;
      index.push(`- [${name}](./${pageName(name)}.md)${subpath}: ${description.split(/(?<=\.)\s/)[0] ?? ""}`.trimEnd());
    }

    writeFileSync(join(outDir, "docs", "index.md"), `# trama components\n\n${index.join("\n")}\n\n${TOAST_SECTION}`);
  } finally {
    api.close();
  }

  writeBlockPages(join(root, "blocks"), join(outDir, "docs", "blocks"));
  writeFileSync(join(outDir, "AGENTS.md"), readFileSync(join(root, "docs/agents/consumer.md"), "utf8"));
}

// CLI: node scripts/agent-docs.ts, run after tsdown has written dist/.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateAgentDocs({ root: process.cwd(), outDir: join(process.cwd(), "dist") });
}

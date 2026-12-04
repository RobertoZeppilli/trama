import { execSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const PACKAGE = "@robzepdev/trama";

class CheckError extends Error {
  constructor(check: string, reason: string) {
    super(`Check "${check}" failed: ${reason}`);
  }
}

const requireLine = (check: string, file: string, text: string, line: string) => {
  if (!text.split(/\r?\n/).includes(line)) throw new CheckError(check, `${file} lacks ${line}`);
};

// Throws when the global CSS left by `trama init` misses an import.
export function checkInitCss(css: string): void {
  for (const path of ["styles.css", "themes/brutalista.css"]) requireLine("init", "the global CSS", css, `@import "${PACKAGE}/${path}";`);
}

function check(name: string, run: () => void): void {
  try {
    run();
  } catch (error) {
    throw error instanceof CheckError ? error : new CheckError(name, error instanceof Error ? error.message : String(error));
  }
  console.log(`ok ${name}`);
}

// A command string, because pnpm is a .cmd file on Windows. A failure carries the output: tsc reports on stdout.
function sh(command: string, cwd: string): string {
  try {
    return execSync(command, { cwd, encoding: "utf8", stdio: "pipe", maxBuffer: 64 * 1024 * 1024 });
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: string; stderr?: string }; // The shape execSync throws.
    throw new Error([`${command} failed`, stdout, stderr].filter(Boolean).join("\n"));
  }
}

// The consumer takes the same ranges the repository builds with.
function consumerManifest(root: string, tarball: string) {
  const { dependencies, devDependencies } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as Record<"dependencies" | "devDependencies", Record<string, string>>;
  const pick = (from: Record<string, string>, names: string[]) => Object.fromEntries(names.map((name) => [name, from[name]]));
  return {
    name: "trama-smoke-consumer",
    private: true,
    type: "module",
    // @base-ui/react is what `swizzle dialog` asks the project to list.
    dependencies: { [PACKAGE]: `file:${tarball}`, ...pick(devDependencies, ["react", "react-dom", "tailwindcss"]), ...pick(dependencies, ["@base-ui/react"]) },
    devDependencies: pick(devDependencies, ["typescript", "@types/react"]),
  };
}

const TSCONFIG = {
  compilerOptions: { target: "ES2023", module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, exactOptionalPropertyTypes: true, noEmit: true, skipLibCheck: true },
  include: ["src"],
};

function smokePack(root: string): void {
  const temp = mkdtempSync(join(tmpdir(), "trama-smoke-"));
  const consumer = join(temp, "consumer");
  const read = (file: string) => readFileSync(join(consumer, file), "utf8");
  const write = (file: string, content: string) => writeFileSync(join(consumer, file), content);
  try {
    check("pack", () => {
      sh("pnpm build", root);
      sh(`pnpm pack --pack-destination "${temp}"`, root);
    });

    check("install", () => {
      const tarball = readdirSync(temp).find((file) => file.endsWith(".tgz"));
      if (!tarball) throw new Error(`pnpm pack left no tarball in ${temp}`);
      mkdirSync(join(consumer, "src"), { recursive: true });
      write("package.json", JSON.stringify(consumerManifest(root, `../${tarball}`), null, 2));
      write("tsconfig.json", JSON.stringify(TSCONFIG, null, 2));
      write("src/globals.css", '@import "tailwindcss";\n');
      write("AGENTS.md", "# Consumer\n");
      // CI makes a frozen lockfile the default, and this project is born without one.
      sh("pnpm install --no-frozen-lockfile", consumer);
    });

    check("init", () => {
      sh("pnpm exec trama init", consumer);
      checkInitCss(read("src/globals.css"));
      requireLine("init", "AGENTS.md", read("AGENTS.md"), `@node_modules/${PACKAGE}/dist/AGENTS.md`);
    });

    check("swizzle dialog + tsc", () => {
      sh("pnpm exec trama swizzle dialog", consumer);
      if (!existsSync(join(consumer, "src/components/trama/dialog.tsx"))) throw new Error("src/components/trama/dialog.tsx was not written");
      sh("pnpm exec tsc --noEmit", consumer);
    });

    check("docs", () => {
      const list = sh("pnpm exec trama docs", consumer);
      for (const name of ["Button", "Grid"]) requireLine("docs", "the `trama docs` list", list, `  ${name}`);
      const page: unknown = JSON.parse(sh("pnpm exec trama docs button --json", consumer));
      if (typeof page !== "object" || page === null || !("name" in page) || !("type" in page) || page.name !== "Button" || page.type !== "component") {
        throw new Error('`trama docs button --json` is not {name: "Button", type: "component"}');
      }
    });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

// CLI: pnpm run smoke:pack
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    smokePack(process.cwd());
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

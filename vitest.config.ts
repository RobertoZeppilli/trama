import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// Pre-bundled up front: discovered mid-run, an optional peer makes Vite reload and fail the tests.
const peers = [
  "react-day-picker",
  "@tanstack/react-table",
  "recharts",
  "embla-carousel-react",
  "react-resizable-panels",
  "@shadcn/react/message-scroller",
  "@shadcn/react/questionnaire",
  "shiki/core",
  "shiki/engine/javascript",
  // CodeBlock imports each grammar on first use.
  ...["css", "diff", "html", "javascript", "json", "jsx", "markdown", "python", "shellscript", "sql", "tsx", "typescript", "yaml"].map((lang) => `shiki/langs/${lang}.mjs`),
];

// Read from the sources, so a newly imported Base UI part needs no edit here.
const baseUi = globSync("src/**/*.{ts,tsx}", { cwd: import.meta.dirname }).flatMap((file) =>
  Array.from(readFileSync(join(import.meta.dirname, file), "utf8").matchAll(/["'](@base-ui\/react\/[\w/-]+)["']/g), (match) => match[1]!),
);

const include = [...peers, ...new Set(baseUi)];

export default defineConfig({
  test: {
    projects: [
      { test: { name: "unit", include: ["tests/**/*.test.ts"], exclude: ["tests/cli/**"] } },
      { test: { name: "cli", environment: "node", include: ["tests/cli/**/*.test.ts"] } },
      {
        // Tailwind must run so the utilities exist when computed styles are read.
        plugins: [tailwindcss()],
        optimizeDeps: { include },
        test: {
          name: "browser",
          include: ["src/**/*.browser.test.tsx"],
          browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: "chromium" }] },
          // The preview imports the stylesheets and themes the browser tests read computed styles from.
          setupFiles: [".storybook/vitest.setup.ts"],
        },
      },
      {
        plugins: [storybookTest({ configDir: ".storybook" })],
        optimizeDeps: { include },
        test: {
          name: "storybook",
          browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: "chromium" }] },
          setupFiles: [".storybook/vitest.setup.ts"],
        },
      },
    ],
  },
});

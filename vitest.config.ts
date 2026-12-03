import tailwindcss from "@tailwindcss/vite";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      { test: { name: "unit", include: ["tests/**/*.test.ts"] } },
      {
        // Tailwind must run so the utilities exist when computed styles are read.
        plugins: [tailwindcss()],
        // Pre-bundled up front: discovered mid-run, an optional peer makes Vite reload and fail the tests.
        optimizeDeps: { include: ["react-day-picker", "recharts", "embla-carousel-react", "react-resizable-panels", "@shadcn/react/message-scroller", "@shadcn/react/questionnaire"] },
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
        optimizeDeps: { include: ["react-day-picker", "recharts", "embla-carousel-react", "react-resizable-panels", "@shadcn/react/message-scroller", "@shadcn/react/questionnaire"] },
        test: {
          name: "storybook",
          browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: "chromium" }] },
          setupFiles: [".storybook/vitest.setup.ts"],
        },
      },
    ],
  },
});

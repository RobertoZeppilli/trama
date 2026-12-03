import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.stories.tsx", "../blocks/**/*.stories.tsx", "../docs/storybook/**/*.mdx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-vitest", "@storybook/addon-a11y", "@storybook/addon-themes"],
  // tsconfigPaths resolves the @robzepdev/trama imports of the Blocks to the sources.
  viteFinal: (config) => ({ ...config, plugins: [...(config.plugins ?? []), tailwindcss()], resolve: { ...config.resolve, tsconfigPaths: true } }),
};

export default config;

import { defineConfig } from "tsdown";

// unbundle keeps one file per module, so "use client" stays only on the files that declare it.
export default defineConfig({
  // One entry per public path: `.` and each subpath of `exports` in package.json (ADR 0003), plus the `trama` bin.
  entry: ["src/index.ts", "src/calendar.ts", "src/chart.ts", "src/carousel.ts", "src/resizable.ts", "src/message-scroller.ts", "src/questionnaire.ts", "src/code-block.ts", "src/cli.ts"],
  format: "esm",
  unbundle: true,
  dts: true,
  clean: true,
});

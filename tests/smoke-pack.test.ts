import { describe, expect, it } from "vitest";
import { checkInitCss } from "../scripts/smoke-pack.ts";

const tailwind = '@import "tailwindcss";';
const styles = '@import "@robzepdev/trama/styles.css";';
const theme = '@import "@robzepdev/trama/themes/brutalista.css";';

describe("checkInitCss", () => {
  it("accepts a stylesheet with the trama styles and the theme", () => {
    expect(() => checkInitCss([tailwind, styles, theme, ""].join("\r\n"))).not.toThrow();
  });

  it("names the init check when the theme import is missing", () => {
    expect(() => checkInitCss([tailwind, styles, ""].join("\n"))).toThrow(`Check "init" failed: the global CSS lacks ${theme}`);
  });

  it("names the init check when the styles import is missing", () => {
    expect(() => checkInitCss([tailwind, theme, ""].join("\n"))).toThrow(`Check "init" failed: the global CSS lacks ${styles}`);
  });
});

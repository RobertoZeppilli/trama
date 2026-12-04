import { expect, it } from "vitest";
import { missingChangeset } from "../scripts/changeset-check";

it("fails when src/ changes without a changeset", () => {
  expect(missingChangeset(["src/components/Button.tsx"])).toBe(true);
});

it("fails when themes/ changes without a changeset", () => {
  expect(missingChangeset(["themes/dark.css", ".changeset/README.md", ".changeset/config.json"])).toBe(true);
});

it("passes when src/ changes together with a changeset", () => {
  expect(missingChangeset(["src/index.ts", ".changeset/brave-owls-sing.md"])).toBe(false);
});

it("passes when only tests and stories change under src/ or themes/", () => {
  expect(missingChangeset(["src/components/menu.browser.test.tsx", "src/components/menu.stories.tsx"])).toBe(false);
  expect(missingChangeset(["src/lib/cn.test.ts", "src/components/menu.test.tsx", "themes/dark.test.ts"])).toBe(false);
});

it("fails when a component changes next to a test without a changeset", () => {
  expect(missingChangeset(["src/components/menu.browser.test.tsx", "src/components/menu.tsx"])).toBe(true);
});

it("passes on a docs/CI-only change", () => {
  expect(missingChangeset(["README.md", "docs/adr/0001.md", ".github/workflows/ci.yml"])).toBe(false);
});

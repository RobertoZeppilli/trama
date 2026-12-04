# trama

React components on Base UI with the shadcn/ui API, styled with Tailwind v4 through theme tokens.

## Docs

One page per component (props, `variant`/`size` values, examples): [docs/index.md](./docs/index.md). Read the page before you use a component. Incompatible changes: [CHANGELOG.md](../CHANGELOG.md).

## Rules

- Polymorphism goes through `render`, never `asChild` or `as`: `<Button render={<a href="/x" />}>Go</Button>`.
- No `dark:` classes. Colors come from tokens (`bg-primary`, `text-foreground`, `border-border`); the theme and the scheme switch them with `data-theme` and `data-scheme` on `<html>`.
- Import the CSS once, after Tailwind: `@import "@robzepdev/trama/styles.css";` and one `@import "@robzepdev/trama/themes/<name>.css";` per theme (`brutalista`, `neon`, `carta`).
- `className` is merged with the internal classes and wins on conflicts. Do not restyle a component with a global stylesheet.
- Use only the documented `variant` and `size` values. Do not invent new ones.

## Subpaths

A component that needs an external library is imported from its own subpath, never from `@robzepdev/trama`. The library is an optional peer dependency: install it in the project that imports the subpath.

| Import | Install |
| --- | --- |
| `import { Calendar } from "@robzepdev/trama/calendar"` | `pnpm add react-day-picker@^10` |
| `import { ChartContainer } from "@robzepdev/trama/chart"` | `pnpm add recharts@^3` |
| `import { Carousel } from "@robzepdev/trama/carousel"` | `pnpm add embla-carousel-react@^8` |
| `import { ResizablePanelGroup } from "@robzepdev/trama/resizable"` | `pnpm add react-resizable-panels@^4` |
| `import { MessageScroller } from "@robzepdev/trama/message-scroller"` | `pnpm add @shadcn/react@^0.3` |
| `import { Questionnaire } from "@robzepdev/trama/questionnaire"` | `pnpm add @shadcn/react@^0.3` |
| `import { CodeBlock } from "@robzepdev/trama/code-block"` | `pnpm add shiki@^4` |

## Swizzle

When `className` and the props are not enough, `pnpm exec trama swizzle <component>` copies the source into `components/trama/` (under `src/` if present). The copy belongs to your project: import the component from it, and know that package updates no longer reach it.

## Blocks

A Block is a composition of components for a page section or a whole page. `pnpm exec trama add <block>` copies it into `components/blocks/<block>/` (under `src/` if present, or `<dir>/<block>/` with `--path <dir>`). The copy belongs to your project. `add` installs nothing: it prints the command for the external dependencies, with the package manager of your lockfile (`npm` without one). It never overwrites a file without `--force`, and `--dry-run` writes nothing.

Every Block has a `block.json`, which `add` does not copy. All three keys are required and no other key is allowed; it does not list other Blocks.

| Key | Value |
| --- | --- |
| `description` | Non-empty string: what the Block is for. |
| `components` | Array of the trama components it uses, named as their files (`"button"`, `"input-otp"`). |
| `dependencies` | Object of external packages and version ranges, `{}` if none: `{ "react-day-picker": "^10" }`. |

## Layout recipes

`Stack`, `Grid`, `Switcher` and `Split` are components. For the rest, compose them with Tailwind utilities on the design tokens:

- Cluster (items that wrap on several lines): `<Stack direction="row" wrap="wrap" gap="2">`.
- Center (column of limited width, centered): `<div className="mx-auto w-full max-w-3xl px-4">`.
- Cover (fills the height, one child centered): `<div className="flex min-h-svh flex-col"><div className="my-auto">…</div></div>`.
- Reel (horizontal scroll): `<div className="flex gap-4 overflow-x-auto" tabIndex={0}>`, with `shrink-0` on the children. `tabIndex={0}` lets keyboard users scroll it.
- Frame (fixed aspect ratio): `<div className="aspect-video overflow-hidden"><img className="size-full object-cover" /></div>`.
- There is no `Box`: use a `div` with `className` on the tokens (`p-4`, `border-ui border-border`, `bg-muted`).

## Stability

From 1.0.0 a major release happens only for an incompatible change: one that can break your project when you update without touching your code. That means removing or renaming a prop, a `variant` or `size` value, a part, a `data-slot` attribute, a token of the token contract or an import path. The promise also covers:

- `cn` and the `Responsive` type;
- the subpath import paths, and which path each component comes from;
- the CLI commands and flags;
- the format of `block.json`.

It does not cover the content of the Blocks, which you copy and own, or a visual change inside an existing theme.

A deprecated API is marked `@deprecated` in a minor release and keeps working until the next major, which removes it.

## Self-check

Before you finish: `grep -rE "\basChild\b|\bdark:[a-z[!-]" src` finds nothing in the code that uses trama (it matches `dark:` classes and the `asChild` prop, not a `dark` key in an object), and every `variant`/`size` you wrote appears on the component's page.

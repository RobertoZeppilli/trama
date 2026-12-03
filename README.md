# Trama

## Subpaths

Most components come from `@robzepdev/trama`. The ones built on an external library have their own import path, and the library is an optional peer dependency: you install it only if you import that path.

| Import path | Components | Peer dependency |
| --- | --- | --- |
| `@robzepdev/trama/calendar` | `Calendar`, `CalendarDayButton` | `react-day-picker@^10` |
| `@robzepdev/trama/chart` | `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent` | `recharts@^3` |
| `@robzepdev/trama/carousel` | `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext` | `embla-carousel-react@^8` |
| `@robzepdev/trama/resizable` | `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` | `react-resizable-panels@^4` |
| `@robzepdev/trama/message-scroller` | `MessageScrollerProvider`, `MessageScroller`, `MessageScrollerViewport`, `MessageScrollerContent`, `MessageScrollerItem`, `MessageScrollerButton` | `@shadcn/react@^0.3` |
| `@robzepdev/trama/questionnaire` | `Questionnaire` and its `Questionnaire*` parts | `@shadcn/react@^0.3` |
| `@robzepdev/trama/code-block` | `CodeBlock` and its `CodeBlock*` parts | `shiki@^4` |

Install only the library of the path you import, for example:

```sh
pnpm add react-day-picker@^10
```

```tsx
import { Calendar } from "@robzepdev/trama/calendar";
```

## Using trama with an AI agent

Paste this block into the `AGENTS.md` (or `CLAUDE.md`) of the project that installs `@robzepdev/trama`. The last line makes the agent load the docs shipped in the package, so they always match the installed version.

<!-- trama:agents:start v0.4.1 -->

````md
## trama (v0.4.1)

UI components on Base UI with the shadcn/ui API, styled through Tailwind v4 theme tokens.

- Import the CSS once, after Tailwind, in your global stylesheet:
  `@import "@robzepdev/trama/styles.css";` and one theme, `@import "@robzepdev/trama/themes/brutalista.css";`, `@import "@robzepdev/trama/themes/neon.css";` or `@import "@robzepdev/trama/themes/carta.css";`.
- Switch theme and scheme with `data-theme` and `data-scheme` on `<html>`.
- Polymorphism goes through `render`, never `asChild` or `as`.
- No `dark:` classes: colors come from tokens such as `bg-primary` and `text-foreground`.
- Use only the `variant` and `size` values listed on the component's page.
- Self-check before you finish: `grep -rE "\basChild\b|\bdark:[a-z[!-]" src` finds nothing in the code that uses trama.

Docs for each component, with props, values and examples:
@node_modules/@robzepdev/trama/dist/AGENTS.md
````

<!-- trama:agents:end -->

`version-packages` updates the version in the markers and in the heading; `pnpm test` fails when they differ from `package.json`.

## Stability

From 1.0.0 a major release happens only for an incompatible change: one that can break your project when you update without touching your code. That means removing or renaming a prop, a `variant` or `size` value, a part, a `data-slot` attribute, a token of the token contract or an import path. The promise also covers:

- `cn` and the `Responsive` type;
- the subpath import paths, and which path each component comes from;
- the CLI commands and flags;
- the format of `block.json`.

It does not cover the content of the Blocks, which you copy and own, or a visual change inside an existing theme.

A deprecated API is marked `@deprecated` in a minor release and keeps working until the next major, which removes it.

## For maintainers

Releases are driven by Changesets through `.github/workflows/release.yml`. On every push to `main` the workflow keeps a "Version packages" PR open; merging it publishes to npm, tags the commit and creates the GitHub Release.

### Repo secret

- `RELEASE_PAT`: fine-grained personal access token for this repo with `Contents: read and write` and `Pull requests: read and write`. A PAT is used instead of `GITHUB_TOKEN` so that checks run on the "Version packages" PR.

There is no `NPM_TOKEN`.

### npm configuration

- Publish the first version by hand (`pnpm publish --access public`): a trusted publisher can only be configured on a package that already exists.
- On npmjs.com, package `@robzepdev/trama` → Settings → Trusted Publisher → GitHub Actions: organization/user `RobertoZeppilli`, repository `trama`, workflow `release.yml`.
- `package.json` must keep `repository` pointing at `https://github.com/RobertoZeppilli/trama`, or npm rejects the publish with provenance.

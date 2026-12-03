---
"@robzepdev/trama": major
---

trama 1.0.0.

- Catalog: the components of shadcn/ui on top of Base UI, with its names, parts and `variant`/`size` values where they exist, styled through the theme tokens.
- Layout: `Stack`, `Grid`, `Switcher`, `Split` and `Text`, with props on the theme tokens.
- Subpaths: components that need an external library have their own import path (`calendar`, `chart`, `carousel`, `resizable`, `message-scroller`, `questionnaire`, `code-block`), and the library is an optional peer dependency.
- CLI: `trama init`, `trama add`, `trama swizzle` and `trama docs`.
- Blocks: page sections and whole pages that `trama add` copies into your project.

From this release a major version happens only for an incompatible change, and a deprecated API is marked `@deprecated` in a minor release before the next major removes it. The Stability section of the README says what the promise covers.

# trama

## 1.1.0

### Minor Changes

- d21e151: New optional component tokens in the contract: `--ui-code-keyword`, `--ui-code-string` and `--ui-code-comment` color the syntax in `CodeBlock`. A theme without them looks as before. Brutalista now defines them.
- fa05885: `align` and `gap` are deprecated and will be removed in 2.0. They are internal helpers of the layout components: do not use them. `trama swizzle` now defines them inside the copied file of `grid`, `split` and `switcher`, which no longer imports them from the package. Files you swizzled before this version still import them: swizzle them again with `--force`, or copy the two tables into the file, before you move to 2.0.

### Patch Changes

- ff6f338: The `NumberField` input now has its top and bottom border, as wide as `--ui-border-width`, through the new `border-y-ui` utility. The `toast()` section is also on the `ToastProvider` docs page, so it can be reached from `llms.txt`.

## 1.0.0

### Major Changes

- 9348c0f: trama 1.0.0.
  
  - Catalog: the components of shadcn/ui on top of Base UI, with its names, parts and `variant`/`size` values where they exist, styled through the theme tokens.
  - Layout: `Stack`, `Grid`, `Switcher`, `Split` and `Text`, with props on the theme tokens.
  - Subpaths: components that need an external library have their own import path (`calendar`, `chart`, `carousel`, `resizable`, `message-scroller`, `questionnaire`, `code-block`), and the library is an optional peer dependency.
  - CLI: `trama init`, `trama add`, `trama swizzle` and `trama docs`.
  - Blocks: page sections and whole pages that `trama add` copies into your project.
  
  From this release a major version happens only for an incompatible change, and a deprecated API is marked `@deprecated` in a minor release before the next major removes it. The Stability section of the README says what the promise covers.

### Minor Changes

- b191ce9: Add four page shell Blocks, copied with `trama add <name>`: `app-shell` (off-canvas sidebar, header with the sidebar trigger and a breadcrumb), `app-shell-icon` (sidebar that collapses to icons with tooltips), `app-shell-inset` and `app-shell-floating`.
- bdad891: Add three authentication Blocks, copied with `trama add <name>`: `login` (email and password), `signup` (name, email and password) and `otp` (six digit code). Each is a full page form that shows validation errors through `Field`; sending is up to your `onSubmit`.
- e89d3a2: Add `Calendar` and `CalendarDayButton` with the API of shadcn/ui on the new subpath `@robzepdev/trama/calendar`. They need `react-day-picker@^10`, an optional peer dependency that you install only if you import the subpath.
- 3d2502a: Add `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext` and the `useCarousel` hook with the API of shadcn/ui on the new subpath `@robzepdev/trama/carousel`, and `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` on `@robzepdev/trama/resizable`. They need `embla-carousel-react@^8` and `react-resizable-panels@^4`, optional peer dependencies that you install only if you import the subpath.
- e973e93: Add `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent` and the `ChartConfig` type with the API of shadcn/ui on the new subpath `@robzepdev/trama/chart`. They need `recharts@^3`, an optional peer dependency that you install only if you import the subpath.
- 6861ced: Add the `chat` Block, copied with `trama add chat`: a scrolling conversation with an attached file and a message field, with no shell of its own. It needs `@shadcn/react@^0.3`.
- faf59f8: Add the chat components `Bubble`, `Message`, `Attachment`, `Marker` and `Trace`, with the names, parts and `variant`/`size` values of shadcn/ui. `Message` tells the sender apart with `align` (`end` for the user, `start` for the assistant). Colors stay inside the token contract, so `destructive` bubbles are solid and running steps and uploads pulse instead of shimmering.
- 35b7ba4: Add `trama add <block>`. It copies a Block into `components/blocks/<block>/` (under `src/` if present, or in `<dir>/<block>/` with `--path <dir>`), without its `block.json` and stories, and prints the command that installs its external dependencies with the package manager of your lockfile (`npm` without one). It never overwrites a file without `--force`, and `--dry-run` writes nothing. The package now ships the `blocks/` folder, where each Block describes itself in a `block.json`.
- 37c3830: Add `trama docs`. Without a name it lists the components and Blocks of the installed package; `trama docs <name>` prints the docs page of one, and suggests the closest names when it does not exist. `--json` prints the name, the type (`component` or `block`) and the page as JSON.
- 394821d: Add the `trama` command. `trama init [--theme <name>]` imports the stylesheet and a theme (default `brutalista`) after `@import "tailwindcss"` and adds the line that loads the agent docs to `AGENTS.md` or `CLAUDE.md`. Use `--cwd` to point it at another folder and `--dry-run` to see the changes without writing them.
- fab36e7: Add `trama swizzle <component>`. It copies the source of a component into `components/trama/<name>.tsx` (under `src/` if present, or in the folder given with `--path`), with the internal imports pointing to `@robzepdev/trama`. It never overwrites a file without `--force`, and `--dry-run` writes nothing. The package now ships the sources of `src/components/` and exports the helpers they share.
- 1bc6855: Add `CodeBlock` with its parts and the `useHighlightedCode` hook on the new subpath `@robzepdev/trama/code-block`, with the API of shadcn/ui and a `language` prop that highlights the code in the colors of the theme. It needs `shiki@^4`, an optional peer dependency that you install only if you import this subpath.
- 0b8cce3: Complete Menu, Card, Field and Select with the missing shadcn parts: `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuSub`, `MenuSubTrigger`, `MenuSubContent`, `MenuShortcut`, `CardAction`, `FieldGroup`, `FieldSet`, `FieldLegend`, `FieldSeparator`, `SelectScrollUpButton` and `SelectScrollDownButton`. `CardHeader` is now a grid so a `CardAction` sits at its end.
- 8c25883: Add the `dashboard` Block, copied with `trama add dashboard`: metric cards, a revenue chart and a table of recent orders, with no shell of its own. It needs `recharts`.
- 827a048: Add three Blocks, copied with `trama add <name>`, with no shell of their own: `data-table` (sorting, a filter and pagination; it needs `@tanstack/react-table@^9`), `date-picker` (a calendar in a popover; you hold the date in `selected` and `onSelect`; it needs `react-day-picker@^10`) and `typography` (headings, paragraphs, lists and a quote).
- 90d4d9d: Add `Accordion`, `Collapsible` and `Tabs`, with the parts of shadcn/ui on top of Base UI. `Accordion` uses Base UI's `multiple` and array `value` instead of `type`. `TabsList` takes `variant` (`default` or `line`) and activates tabs with the arrow keys unless `activateOnFocus` is `false`.
- 4b8325b: Add the intrinsic layout components `Grid` (as many columns as fit a minimum width), `Switcher` (row that becomes a column below a container width) and `Split` (narrow column beside a wide one, stacked when narrow). Widths take names of the `--container-*` scale, `gap` and `align` accept responsive objects like `Stack`. The agent docs now include recipes for Cluster, Center, Cover, Reel and Frame.
- 5916202: Add `Popover`, `Tooltip` and `HoverCard`. `Popover` and `Tooltip` have the names and parts of shadcn/ui (without `PopoverAnchor`) and are built on Base UI; `HoverCard` is built on Base UI's PreviewCard. Their popups render in a portal and take the theme and scheme of the trigger's subtree.
- 7bcaf0f: Add `ContextMenu`, `Menubar` and `NavigationMenu`, with the parts of shadcn/ui on top of Base UI. `ContextMenu` and `Menubar` have no `Portal` part and no `inset` prop, and `navigationMenuTriggerStyle` is not exported. `MenuItem` takes `variant` (`default` or `destructive`) and `MenuContent` takes `alignOffset`.
- f9360f5: Add `MessageScroller` with its parts and hooks on the new subpath `@robzepdev/trama/message-scroller`, and `Questionnaire` with its parts on `@robzepdev/trama/questionnaire`, with the API of shadcn/ui. Both need `@shadcn/react@^0.3`, an optional peer dependency that you install only if you import one of these subpaths. Unlike shadcn/ui, `MessageScrollerProvider` has `autoScroll` on by default.
- 71bad15: Add `AlertDialog`, `Sheet` and `Drawer`. `AlertDialog` and `Sheet` (`side` of `top`, `right`, `bottom` or `left`) have the names and parts of shadcn/ui and are built on Base UI; `Drawer` is built on Base UI's Drawer. Their popups render in a portal and take the theme and scheme of the trigger's subtree.
- df85a93: Add the `not-found` Block, copied with `trama add not-found`: a full page with a centered `Empty`, a title, a description and a link back to `/`.
- 343a859: Add `InputOTP`, `Avatar`, `ScrollArea` and `DirectionProvider`. `InputOTP` keeps the names and parts of shadcn/ui but is built on Base UI's OTP Field instead of input-otp: the value changes through `onValueChange` and some input-otp props are not supported (listed on the `InputOTP` docs page). `Avatar` and `ScrollArea` have the parts of shadcn/ui on top of Base UI, and `DirectionProvider` is Base UI's own, exported with `useDirection`.
- 473aa11: Add `Autocomplete`, `Combobox`, `Command` and `InputGroup`. `Combobox` and `InputGroup` have the parts of shadcn/ui on top of Base UI, and `Autocomplete` has the Base UI parts in flat form. `Command` keeps the names and parts of shadcn/ui but is built on Base UI's Autocomplete instead of cmdk: matching is "contains" without sorting, and some cmdk props are not supported (listed on the `Command` docs page).
- a900ac2: Add the `settings` Block, copied with `trama add settings`: section navigation beside a profile form, with no shell of its own.
- 2ee3ce4: Add `Sidebar` with `SidebarProvider`, `useSidebar` and the parts of shadcn/ui, including `collapsible` and `variant`. It opens in a `Sheet` on mobile and shows tooltips when collapsed to icons. It uses the `card` and `accent` tokens and writes no cookie.
- cfc22b7: Add the form controls `Textarea`, `NativeSelect`, `Switch`, `RadioGroup` and `CheckboxGroup`, with the names, parts and sizes of shadcn/ui. `Switch`, `RadioGroup` and `CheckboxGroup` are built on Base UI; `Textarea` and `NativeSelect` are native elements styled like `Input`. All of them are linked to the label, description and error of a `Field`.
- f698cc5: Add the static components `Alert`, `Badge`, `Kbd`, `Skeleton`, `Spinner`, `Separator`, `Label` and `AspectRatio`, with the names, parts and variants of shadcn/ui. `Separator` is built on Base UI, the others are plain markup that accepts `render`.
- d040af7: Add `Breadcrumb`, `Pagination`, `Table`, `Empty` and `Item`, with the names, parts and `variant`/`size` values of shadcn/ui. `PaginationLink` stays a plain link styled like a `Button`, `ItemGroup` has no `role="list"`, and the ellipsis parts of `Breadcrumb` and `Pagination` expose their "More" text to screen readers.
- b59e195: `ToastProvider` accepts a `toastManager` prop and `createToastManager` is now exported, so several providers on one page can each show their own toasts. Without `toastManager`, `toast()` works as before.
- bffec3b: Add `Toggle`, `ToggleGroup`, `Toolbar` and `ButtonGroup`. `Toggle` and `ToggleGroup` have the names, `variant` and `size` of shadcn/ui and are built on Base UI; `Toolbar` uses Base UI's parts in flat form; `ButtonGroup` has the markup of shadcn/ui.
- c6c7304: Add the value components `Slider`, `NumberField`, `Meter` and `Progress`, built on Base UI. `Slider` follows the shadcn/ui API; `NumberField` and `Meter` are not in shadcn/ui, so they expose Base UI's parts in flat form.

### Patch Changes

- 1dd4ab5: `trama docs` now lists the Blocks and prints a page for each one: what it is for, the `trama add` command, the components it uses and its external dependencies. The Storybook site publishes the same pages, with an `llms.txt` that links them.

## 0.4.1

### Patch Changes

- a8411d1: The repository moved to `github.com/RobertoZeppilli/trama`; `repository` in `package.json` points there.

## 0.4.0

### Minor Changes

- c8665ce: Export `cn`, `classes` and the `Responsive` and `Breakpoint` types from the package root, so a component copied into a project can import its helpers from `@robzepdev/trama`.

## 0.3.0

### Minor Changes

- 6d8adf8: Add the `carta` theme (warm paper, near-black ink, a single blue for actions), with light and dark schemes.

## 0.2.0

### Minor Changes

- 84078d4: Add the `--ui-overlay` token to the contract, defined by every theme for light and dark, and use it for the `Dialog` backdrop. The backdrop used `foreground` at 50%, which lightened the page in dark schemes. Custom themes must define `--ui-overlay`.

## 0.1.2

### Patch Changes

- 51eccb3: Agent docs: explain that `FieldError` needs `match={invalid}` to hide while the field is valid, document `toast()` in the index, make the Select example self-contained, and narrow the self-check so it no longer flags a `dark` key in an object.

## 0.1.1

### Patch Changes

- fca67aa: Stabilize Select and Menu keyboard tests by waiting for the highlighted item before each key.

## 0.1.0

### Minor Changes

- 34cdb6b: Ship docs for agents in the package: one Markdown page per component and an index under `dist/docs/`, plus `dist/AGENTS.md` with the rules for people using trama. `Button` now documents `disabled`.
- 1f521e5: Add `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` and `CardFooter`. Surface, text, shadow and radius come from the theme tokens.
- e89aa05: Add `Checkbox`, built on Base UI. It works controlled (`checked`, `onCheckedChange`) and uncontrolled (`defaultChecked`), and supports `indeterminate`. Put it inside Base UI's `Field` to get a label.
- 86eb711: Add `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter` and `DialogClose`. Focus is trapped while open, Escape closes it and returns focus to the trigger, and the portaled popup takes the theme and scheme of the subtree it opens from.
- 4eacb43: Add `Field`, `FieldLabel`, `FieldDescription`, `FieldError` and `Input`, built on Base UI. Inside `Field`, the input is linked to its label, description and error (`aria-describedby`, `aria-invalid`).
- fb69436: Add `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuGroup`, `MenuLabel` and `MenuSeparator`. Arrow keys move between items, Enter activates one, Escape closes the menu and returns focus to the trigger, and the portaled popup takes the theme and scheme of the subtree it opens from.
- a515dd8: Add `Select` with trigger, value, content, item, group, label and separator parts. The popup opens in a portal and takes the theme and scheme of the subtree it was opened from.
- 806c566: Add `Stack`, a flex layout component. `direction`, `gap`, `align`, `justify` and `wrap` take a single value or a mobile-first responsive object like `{ initial: "2", md: "4" }`.
- 4fa99e4: Add `Text`, a layout component for text. `size` follows the theme's type scale and takes a single value or a responsive object like `{ initial: "base", md: "xl" }`. `tone` is `normal`, `muted` or `destructive`. `render` changes the element, e.g. `render={<h1 />}`.
- 7eb9416: Add `ToastProvider` and `toast()`. Mount the provider once; call `toast({ title, description })` from anywhere in the app. Toasts are announced in a live region, can be closed from the keyboard, and their motion is disabled under `prefers-reduced-motion`.

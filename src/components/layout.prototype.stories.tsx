// PROTOTYPE, throwaway (#82). Not exported, lives only on branch prototype/layout-intrinseci.
// Question: which intrinsic layouts enter trama, with which names and closed-value props?
// Three API variants, one story each (Storybook sidebar is the switcher). Drag the frame's corner
// or use the width buttons: no breakpoints involved, the layout reacts to the frame's width.
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Stack } from "./stack";

const meta = { title: "Prototype/Layout intrinseci" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// --- harness ---------------------------------------------------------------

function Frame({ label, code, children }: { label: string; code: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => e && setW(Math.round(e.contentRect.width)));
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const set = (px: number) => ref.current && (ref.current.style.width = `${px}px`);
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
        <strong>{label}</strong>
        <span className="text-muted-foreground">{w}px</span>
        {[320, 480, 640, 960, 1200].map((px) => (
          <button key={px} type="button" onClick={() => set(px)} className="rounded border-ui border-border px-2">
            {px}
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto rounded bg-muted p-2 text-xs text-foreground">{code}</pre>
      <div ref={ref} className="w-[960px] max-w-full resize-x overflow-auto border-ui border-dashed border-border p-3">
        {children}
      </div>
    </section>
  );
}

const box = "rounded-md border-ui border-border bg-muted px-3 py-2 text-foreground";
const items = (n: number) => Array.from({ length: n }, (_, i) => <div key={i} className={box}>Item {i + 1}</div>);
const nav = <nav className={cn(box, "min-h-40")}>Side: filtri, nav</nav>;
const main = <main className={cn(box, "min-h-40")}>Contenuto principale, si prende tutto lo spazio rimasto</main>;

// --- closed scales (subset of --container-*) ---------------------------------

const gridMin = {
  "3xs": "grid-cols-[repeat(auto-fit,minmax(min(var(--container-3xs),100%),1fr))]",
  "2xs": "grid-cols-[repeat(auto-fit,minmax(min(var(--container-2xs),100%),1fr))]",
  xs: "grid-cols-[repeat(auto-fit,minmax(min(var(--container-xs),100%),1fr))]",
  sm: "grid-cols-[repeat(auto-fit,minmax(min(var(--container-sm),100%),1fr))]",
} as const;

const switchAt = {
  md: "*:basis-[calc((var(--container-md)-100%)*999)]",
  xl: "*:basis-[calc((var(--container-xl)-100%)*999)]",
  "3xl": "*:basis-[calc((var(--container-3xl)-100%)*999)]",
} as const;

// More than `limit` children: always a column (Every Layout's Switcher limit).
const switchLimit = {
  2: "has-[>:nth-child(3)]:*:basis-full",
  3: "has-[>:nth-child(4)]:*:basis-full",
  4: "has-[>:nth-child(5)]:*:basis-full",
} as const;

const sideWidth = {
  "3xs": { start: "*:first:basis-(--container-3xs)", end: "*:last:basis-(--container-3xs)" },
  xs: { start: "*:first:basis-(--container-xs)", end: "*:last:basis-(--container-xs)" },
} as const;

const gap = { "2": "gap-2", "4": "gap-4", "6": "gap-6" } as const;

// --- Variant A: three components (Every Layout / Bedrock) -------------------

function Grid({ min = "3xs", gap: g = "4", children }: { min?: keyof typeof gridMin; gap?: keyof typeof gap; children: ReactNode }) {
  return <div data-slot="grid" className={cn("grid", gridMin[min], gap[g])}>{children}</div>;
}

function Switcher(p: { threshold?: keyof typeof switchAt; limit?: keyof typeof switchLimit; gap?: keyof typeof gap; children: ReactNode }) {
  const { threshold = "xl", limit = 4, gap: g = "4", children } = p;
  return <div data-slot="switcher" className={cn("flex flex-wrap *:grow", switchAt[threshold], switchLimit[limit], gap[g])}>{children}</div>;
}

// Named Split, not Sidebar: shadcn's Sidebar (app navigation) enters the 1.0 catalog (#81).
function Split(p: { side?: "start" | "end"; sideWidth?: keyof typeof sideWidth; gap?: keyof typeof gap; children: [ReactNode, ReactNode] }) {
  const { side = "start", sideWidth: sw = "3xs", gap: g = "4", children } = p;
  const narrow = side === "start" ? "*:first:grow" : "*:last:grow";
  const wide = side === "start" ? "*:last:basis-0 *:last:grow-999 *:last:min-w-1/2" : "*:first:basis-0 *:first:grow-999 *:first:min-w-1/2";
  return <div data-slot="split" className={cn("flex flex-wrap", narrow, sideWidth[sw][side], wide, gap[g])}>{children}</div>;
}

export const A_TreComponenti: Story = {
  name: "A · Grid, Switcher, Split",
  render: () => (
    <div className="flex flex-col gap-8 p-4">
      <Frame label="Grid" code={`<Grid min="3xs" gap="4">…6 card</Grid>`}>
        <Grid min="3xs">{items(6)}</Grid>
      </Frame>
      <Frame label="Switcher" code={`<Switcher threshold="xl" limit={4}>…3 item</Switcher>`}>
        <Switcher threshold="xl">{items(3)}</Switcher>
      </Frame>
      <Frame label="Split" code={`<Split side="start" sideWidth="3xs">{nav}{main}</Split>`}>
        <Split>{[nav, main]}</Split>
      </Frame>
    </div>
  ),
};

// --- Variant B: Grid + a prop on Stack, Split as a recipe -------------------

// Stack gains `switchAt`: below the threshold the row becomes a column, intrinsically.
function StackB({ switchAt: s, gap: g = "4", children }: { switchAt?: keyof typeof switchAt; gap?: keyof typeof gap; children: ReactNode }) {
  return (
    <Stack direction="row" wrap="wrap" className={cn(s && ["*:grow", switchAt[s]], gap[g])}>
      {children}
    </Stack>
  );
}

export const B_StackEsteso: Story = {
  name: "B · Grid + Stack switchAt, Split ricetta",
  render: () => (
    <div className="flex flex-col gap-8 p-4">
      <Frame label="Grid" code={`<Grid min="3xs" gap="4">…6 card</Grid>`}>
        <Grid min="3xs">{items(6)}</Grid>
      </Frame>
      <Frame label="Stack switchAt" code={`<Stack direction="row" switchAt="xl" gap="4">…3 item</Stack>`}>
        <StackB switchAt="xl">{items(3)}</StackB>
      </Frame>
      <Frame
        label="Split (ricetta nelle docs)"
        code={`<div className="flex flex-wrap gap-4">\n  <nav className="grow basis-(--container-3xs)">…</nav>\n  <main className="basis-0 grow-999 min-w-1/2">…</main>\n</div>`}
      >
        <div className="flex flex-wrap gap-4">
          <nav className={cn(box, "min-h-40 grow basis-(--container-3xs)")}>Side: filtri, nav</nav>
          <main className={cn(box, "min-h-40 basis-0 grow-999 min-w-1/2")}>Contenuto principale</main>
        </div>
      </Frame>
    </div>
  ),
};

// --- Variant C: no components, only recipes in the agent docs ---------------

export const C_SoloRicette: Story = {
  name: "C · Solo ricette (utility)",
  render: () => (
    <div className="flex flex-col gap-8 p-4">
      <Frame label="Grid (ricetta)" code={`<div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(var(--container-3xs),100%),1fr))]">`}>
        <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(var(--container-3xs),100%),1fr))]">{items(6)}</div>
      </Frame>
      <Frame label="Switcher (ricetta)" code={`<div className="flex flex-wrap gap-4 *:grow *:basis-[calc((var(--container-xl)-100%)*999)]">`}>
        <div className="flex flex-wrap gap-4 *:grow *:basis-[calc((var(--container-xl)-100%)*999)]">{items(3)}</div>
      </Frame>
      <Frame label="Split (ricetta)" code={`<div className="flex flex-wrap gap-4">\n  <nav className="grow basis-(--container-3xs)">…</nav>\n  <main className="basis-0 grow-999 min-w-1/2">…</main>\n</div>`}>
        <div className="flex flex-wrap gap-4">
          <nav className={cn(box, "min-h-40 grow basis-(--container-3xs)")}>Side: filtri, nav</nav>
          <main className={cn(box, "min-h-40 basis-0 grow-999 min-w-1/2")}>Contenuto principale</main>
        </div>
      </Frame>
    </div>
  ),
};

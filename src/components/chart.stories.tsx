import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, XAxis } from "recharts";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig, type ChartTooltipContentProps } from "./chart";

const meta = {
  title: "Chart",
  component: ChartContainer,
  // Every story renders its own chart.
  args: { config: {}, children: <BarChart /> },
} satisfies Meta<typeof ChartContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

const config = {
  desktop: { label: "Desktop", color: "var(--ui-primary)" },
  mobile: { label: "Mobile", color: "var(--ui-muted-foreground)" },
} satisfies ChartConfig;

const data = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
];

// `defaultIndex` keeps the tooltip open, so that it is seen by the assertions and by axe.
function OpenTooltip({ single = false, ...props }: ChartTooltipContentProps & { single?: boolean }) {
  return (
    <ChartContainer config={config} className="w-full max-w-xl">
      <BarChart accessibilityLayer data={data}>
        <XAxis dataKey="month" />
        <ChartTooltip defaultIndex={1} isAnimationActive={false} content={<ChartTooltipContent {...props} />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" isAnimationActive={false} />
        {!single && <Bar dataKey="mobile" fill="var(--color-mobile)" isAnimationActive={false} />}
      </BarChart>
    </ChartContainer>
  );
}

async function openTooltip(canvasElement: HTMLElement) {
  return waitFor(() => {
    const tooltip = canvasElement.querySelector<HTMLElement>('[data-slot="chart-tooltip-content"]');
    if (!tooltip) throw new Error("the tooltip is not open");
    return tooltip;
  });
}

const indicators = (tooltip: HTMLElement) => [...tooltip.querySelectorAll<HTMLElement>("[data-indicator]")];

/** The color a contract token resolves to where `element` is. */
function tokenColor(element: Element, token: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  element.parentElement!.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}

export const Default: Story = {
  render: () => (
    <ChartContainer config={{ desktop: { label: "Desktop", color: "var(--ui-primary)" }, mobile: { label: "Mobile", color: "var(--ui-muted-foreground)" } }} className="w-full max-w-xl">
      <BarChart accessibilityLayer data={[{ month: "Jan", desktop: 186, mobile: 80 }, { month: "Feb", desktop: 305, mobile: 200 }, { month: "Mar", desktop: 237, mobile: 120 }, { month: "Apr", desktop: 173, mobile: 190 }]}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} isAnimationActive={false} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  ),
};

export const Tooltip: Story = {
  render: () => <OpenTooltip />,
  play: async ({ canvasElement }) => {
    const tooltip = await openTooltip(canvasElement);
    for (const text of ["Feb", "Desktop", "305", "Mobile", "200"]) await expect(within(tooltip).getByText(text)).toBeVisible();
    const [dot] = indicators(tooltip);
    await expect(dot!.offsetWidth).toBe(dot!.offsetHeight);
    await expect(getComputedStyle(dot!).backgroundColor).toBe(tokenColor(tooltip, "--ui-primary"));
  },
};

export const LineIndicator: Story = {
  render: () => <OpenTooltip indicator="line" />,
  play: async ({ canvasElement }) => {
    const [line] = indicators(await openTooltip(canvasElement));
    await expect(line!.offsetHeight).toBeGreaterThan(line!.offsetWidth);
  },
};

export const DashedIndicator: Story = {
  render: () => <OpenTooltip indicator="dashed" single />,
  play: async ({ canvasElement }) => {
    const tooltip = await openTooltip(canvasElement);
    const [dashed] = indicators(tooltip);
    await expect(getComputedStyle(dashed!).borderLeftStyle).toBe("dashed");
    await expect(getComputedStyle(dashed!).borderLeftColor).toBe(tokenColor(tooltip, "--ui-primary"));
    await expect(within(tooltip).getByText("Feb")).toBeVisible();
  },
};

export const WithoutLabelAndIndicator: Story = {
  render: () => <OpenTooltip hideLabel hideIndicator />,
  play: async ({ canvasElement }) => {
    const tooltip = await openTooltip(canvasElement);
    await expect(within(tooltip).queryByText("Feb")).toBeNull();
    await expect(indicators(tooltip)).toHaveLength(0);
  },
};

export const Formatters: Story = {
  render: () => <OpenTooltip labelFormatter={(label) => `Month: ${String(label)}`} formatter={(value, name) => `${String(name)} = ${String(value)}`} />,
  play: async ({ canvasElement }) => {
    const tooltip = await openTooltip(canvasElement);
    await expect(within(tooltip).getByText("Month: Feb")).toBeVisible();
    await expect(within(tooltip).getByText("desktop = 305")).toBeVisible();
  },
};

const Square = () => (
  <svg aria-hidden viewBox="0 0 12 12" fill="currentColor" data-testid="icon">
    <rect width="12" height="12" />
  </svg>
);

const withIcons = { desktop: { ...config.desktop, icon: Square }, mobile: { ...config.mobile, icon: Square } } satisfies ChartConfig;

export const LinesWithIconsAndTopLegend: Story = {
  render: () => (
    <ChartContainer config={withIcons} className="w-full max-w-xl">
      <LineChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" />
        <ChartLegend verticalAlign="top" content={<ChartLegendContent />} />
        <Line dataKey="desktop" stroke="var(--color-desktop)" isAnimationActive={false} />
        <Line dataKey="mobile" stroke="var(--color-mobile)" isAnimationActive={false} />
      </LineChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findAllByTestId("icon")).toHaveLength(2);
    const legend = canvasElement.querySelector<HTMLElement>('[data-slot="chart-legend-content"]')!;
    // recharts drops the first and last ticks of a line chart when they would overflow.
    const tick = await canvas.findByText("Feb");
    await expect(legend.getBoundingClientRect().bottom).toBeLessThan(tick.getBoundingClientRect().top);
    // The grays of recharts are replaced by the tokens.
    await expect(getComputedStyle(tick).fill).toBe(tokenColor(legend, "--ui-muted-foreground"));
    await expect(getComputedStyle(canvasElement.querySelector(".recharts-cartesian-grid line")!).stroke).toBe(tokenColor(legend, "--ui-border"));
  },
};

export const HiddenLegendIcons: Story = {
  render: () => (
    <ChartContainer config={withIcons} className="w-full max-w-xl">
      <BarChart data={data}>
        <ChartLegend content={<ChartLegendContent hideIcon />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" isAnimationActive={false} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Desktop")).toBeVisible();
    await expect(canvas.queryByTestId("icon")).toBeNull();
  },
};

const legendHandlers = { onClick: fn(), onMouseEnter: fn(), onMouseLeave: fn() };

export const LegendHandlers: Story = {
  render: () => (
    <ChartContainer config={config} className="w-full max-w-xl">
      <BarChart data={data}>
        <ChartLegend {...legendHandlers} content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" isAnimationActive={false} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    const item = await within(canvasElement).findByText("Desktop");
    await userEvent.click(item);
    await userEvent.unhover(item);
    for (const handler of Object.values(legendHandlers)) {
      await expect(handler).toHaveBeenLastCalledWith(expect.objectContaining({ dataKey: "desktop" }), 0, expect.anything());
    }
  },
};

export const PieSlices: Story = {
  render: () => (
    <ChartContainer config={{ chrome: { label: "Chrome", color: "var(--ui-primary)" }, safari: { label: "Safari", color: "var(--ui-muted-foreground)" } }} className="w-full max-w-xl">
      <PieChart>
        <ChartLegend content={<ChartLegendContent nameKey="browser" />} />
        <Pie data={[{ browser: "chrome", visitors: 275, fill: "var(--color-chrome)" }, { browser: "safari", visitors: 200, fill: "var(--color-safari)" }]} dataKey="visitors" nameKey="browser" isAnimationActive={false} />
      </PieChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Chrome")).toBeVisible();
    await expect(canvas.getByText("Safari")).toBeVisible();
  },
};

export const Radars: Story = {
  render: () => (
    <ChartContainer config={{ desktop: { label: "Desktop", color: "var(--ui-primary)" } }} className="w-full max-w-xl">
      <RadarChart data={[{ month: "Jan", desktop: 186 }, { month: "Feb", desktop: 305 }, { month: "Mar", desktop: 237 }]}>
        <PolarGrid />
        <PolarAngleAxis dataKey="month" />
        <Radar dataKey="desktop" fill="var(--color-desktop)" fillOpacity={0.6} isAnimationActive={false} />
      </RadarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector('[data-slot="chart"]')!;
    const tick = await within(canvasElement).findByText("Feb");
    await expect(getComputedStyle(tick).fill).toBe(tokenColor(chart, "--ui-muted-foreground"));
    await expect(getComputedStyle(canvasElement.querySelector(".recharts-polar-grid-angle line")!).stroke).toBe(tokenColor(chart, "--ui-border"));
  },
};

export const KeyboardFocus: Story = {
  render: () => <OpenTooltip />,
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement);
    await userEvent.tab();
    const focused = document.activeElement!;
    await expect(canvasElement.querySelector('[data-slot="chart"]')!.contains(focused)).toBe(true);
    await expect(getComputedStyle(focused).outlineStyle).toBe("solid");
    await expect(getComputedStyle(focused).outlineColor).toBe(tokenColor(canvasElement.querySelector('[data-slot="chart"]')!, "--ui-ring"));
  },
};

export const Styled: Story = {
  render: () => (
    <ChartContainer config={config} className="aspect-square w-64">
      <BarChart data={data}>
        <ChartTooltip defaultIndex={0} isAnimationActive={false} content={<ChartTooltipContent className="px-8" />} />
        <ChartLegend content={<ChartLegendContent className="gap-8" />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" isAnimationActive={false} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector<HTMLElement>('[data-slot="chart"]')!;
    // The consumer's classes beat `aspect-video`, `px-2.5` and `gap-4`.
    await expect(chart.offsetHeight).toBe(chart.offsetWidth);
    const tooltip = await openTooltip(canvasElement);
    const legend = canvasElement.querySelector<HTMLElement>('[data-slot="chart-legend-content"]')!;
    const unit = parseFloat(getComputedStyle(chart).width) / 64;
    await expect(parseFloat(getComputedStyle(tooltip).paddingLeft)).toBeCloseTo(8 * unit, 0);
    await expect(parseFloat(getComputedStyle(legend).columnGap)).toBeCloseTo(8 * unit, 0);
  },
};

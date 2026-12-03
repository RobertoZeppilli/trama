"use client";

import { createContext, useContext, type ComponentProps, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { Legend, ResponsiveContainer, Tooltip, type LegendPayload, type LegendProps, type TooltipContentProps, type TooltipProps } from "recharts";
import { cn } from "../lib/cn";

/** Label, icon and color of each series of a chart, keyed by `dataKey` (or by name, for the slices of a pie). */
export type ChartConfig = Record<
  string,
  {
    /** Text shown in the legend and in the tooltip. */
    label?: ReactNode;
    /** Shown instead of the color swatch. */
    icon?: ComponentType;
    /** CSS color of the series, from a contract token such as `var(--ui-primary)`. Read it as `var(--color-<key>)`. */
    color?: string;
  }
>;

const ChartContext = createContext<ChartConfig | null>(null);

function useChartConfig() {
  const config = useContext(ChartContext);
  if (!config) throw new Error("ChartTooltipContent and ChartLegendContent must be used within a ChartContainer");
  return config;
}

export interface ChartContainerProps extends ComponentProps<"div"> {
  /** Label, icon and color of each series, keyed by `dataKey` (or by name, for the slices of a pie). */
  config: ChartConfig;
  /** One recharts chart, such as `BarChart` or `PieChart`: it takes the size of the container. */
  children: ComponentProps<typeof ResponsiveContainer>["children"];
  /** Size of the chart until the container is measured, also on the server. @default { width: 320, height: 200 } */
  initialDimension?: { width: number; height: number };
}

/**
 * Responsive box of a recharts chart, with the API of shadcn/ui's Chart: import it from `@robzepdev/trama/chart` and install the `recharts` peer dependency.
 * Each `color` of the `config` becomes the CSS variable `--color-<key>`, to use as `fill="var(--color-desktop)"`.
 *
 * Differences from shadcn/ui:
 * - there are no `--chart-*` tokens: series colors come from the tokens of the contract, such as `var(--ui-primary)`;
 * - a series has no `theme: { light, dark }`: the tokens already follow the scheme, and `light-dark()` works in `color`;
 * - the colors are set in the `style` of the container, so there is no `ChartStyle` part;
 * - focus inside the chart (arrow keys read the values) shows the ring of the theme.
 */
export function ChartContainer({ className, style, config, children, initialDimension = { width: 320, height: 200 }, ...props }: ChartContainerProps) {
  const colors = Object.fromEntries(Object.entries(config).flatMap(([key, { color }]) => (color ? [[`--color-${key}`, color]] : [])));
  return (
    <ChartContext value={config}>
      <div
        data-slot="chart"
        {...props}
        style={{ ...colors, ...style }}
        className={cn(
          "flex aspect-video justify-center text-xs",
          // recharts hardcodes grays and white: these selectors put the tokens back. Tick labels get theirs in an inline `style`, hence the `!`.
          "[&_[class*='-axis-tick-value']]:fill-muted-foreground!",
          "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-sector[stroke='#fff']]:stroke-transparent",
          "[&_:focus-visible]:outline-solid [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-ring",
          className,
        )}
      >
        <ResponsiveContainer initialDimension={initialDimension}>{children}</ResponsiveContainer>
      </div>
    </ChartContext>
  );
}

const read = (source: unknown, key: string): unknown => (typeof source === "object" && source !== null ? Reflect.get(source, key) : undefined);

// The entry of the config for a series: `key` is either a config key or a field of the item (or of its datum) that holds one.
function configOf(config: ChartConfig, item: unknown, key: string) {
  const direct = read(item, key);
  const name = typeof direct === "string" ? direct : read(read(item, "payload"), key);
  return (typeof name === "string" ? config[name] : undefined) ?? config[key];
}

// recharts clones the `content` element with every prop of Tooltip or Legend: only DOM attributes may reach the div.
const DOM_PROP = /^(?:data-|aria-|on(?!BBox)[A-Z])|^(?:id|role|title|style|tabIndex|lang|dir|hidden)$/;
const domProps = (props: object) => Object.fromEntries(Object.entries(props).filter(([name]) => DOM_PROP.test(name)));

// The props that recharts leaves without TSDoc are redeclared, so that the agent docs describe them.
export interface ChartTooltipProps extends TooltipProps {
  /** Point whose tooltip is open before any interaction. */
  defaultIndex?: Exclude<TooltipProps["defaultIndex"], undefined>;
  /** Classes of the title of recharts' default content. `ChartTooltipContent` has its own `labelClassName`. */
  labelClassName?: Exclude<TooltipProps["labelClassName"], undefined>;
  /** Drops the series with the same value of this field, or of the result of this function. */
  payloadUniqBy?: Exclude<TooltipProps["payloadUniqBy"], undefined>;
  /** Places the tooltip on the other side of the pointer, per axis. */
  reverseDirection?: Exclude<TooltipProps["reverseDirection"], undefined>;
  /** Moves the tooltip with `translate3d` instead of `translate`. @default false */
  useTranslate3d?: Exclude<TooltipProps["useTranslate3d"], undefined>;
  /** Classes of the box that recharts positions around the content. */
  wrapperClassName?: Exclude<TooltipProps["wrapperClassName"], undefined>;
}

/**
 * recharts' `Tooltip`, as in shadcn/ui: put it inside the chart, with `content={<ChartTooltipContent />}`.
 * It has no `data-slot`, `ref` or `className` of its own: they go on `ChartTooltipContent`.
 */
export const ChartTooltip = Tooltip;

export interface ChartTooltipContentProps extends Omit<ComponentProps<"div">, "color" | "content"> {
  /** Whether the tooltip is shown. Set by `ChartTooltip`. */
  active?: boolean | undefined;
  /** The series at the active point. Set by `ChartTooltip`. */
  payload?: TooltipContentProps["payload"] | undefined;
  /** The category of the active point. Set by `ChartTooltip`. */
  label?: ReactNode;
  /** Renders the title of the tooltip. */
  labelFormatter?: TooltipProps["labelFormatter"] | undefined;
  /** Classes of the title of the tooltip. */
  labelClassName?: string | undefined;
  /** Renders the whole row of a series. */
  formatter?: TooltipProps["formatter"] | undefined;
  /** Color of every indicator, instead of the color of each series. */
  color?: string | undefined;
  /** Hides the title. @default false */
  hideLabel?: boolean;
  /** Hides the color indicators. @default false */
  hideIndicator?: boolean;
  /** Shape of the color indicator. Same values as shadcn/ui. @default "dot" */
  indicator?: "dot" | "line" | "dashed";
  /** Field of the series, or of its datum, that holds the config key of its name. */
  nameKey?: string | undefined;
  /** Field of the series, or of its datum, that holds the config key of the title. */
  labelKey?: string | undefined;
}

/** Box of `ChartTooltip`, with the labels, icons and colors of the `ChartConfig`. */
export function ChartTooltipContent({ active, payload, label, labelFormatter, labelClassName, formatter, color, hideLabel = false, hideIndicator = false, indicator = "dot", nameKey, labelKey, className, ref, ...props }: ChartTooltipContentProps) {
  const config = useChartConfig();
  if (!active || !payload?.length) return null;

  const [first] = payload;
  const labelEntry = configOf(config, first, String(labelKey ?? first?.dataKey ?? first?.name ?? "value"));
  const value = !labelKey && typeof label === "string" ? (config[label]?.label ?? label) : labelEntry?.label;
  const title = hideLabel ? null : labelFormatter ? labelFormatter(value, payload) : value;
  const heading = title ? <div className={cn("font-medium", labelClassName)}>{title}</div> : null;
  // With a single series and a tall indicator the title sits next to it.
  const nested = payload.length === 1 && indicator !== "dot";

  return (
    <div
      data-slot="chart-tooltip-content"
      {...domProps(props)}
      ref={ref}
      className={cn("grid min-w-32 items-start gap-1.5 rounded-md border-ui border-border bg-popover px-2.5 py-1.5 font-sans text-xs text-popover-foreground shadow-md", className)}
    >
      {nested ? null : heading}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const entry = configOf(config, item, String(nameKey ?? item.name ?? item.dataKey ?? "value"));
            const swatch: string | undefined = color ?? item.payload?.fill ?? item.color;
            const Icon = entry?.icon;
            return (
              <div key={index} className={cn("flex w-full flex-wrap items-stretch gap-2 [&>svg]:size-2.5 [&>svg]:text-muted-foreground", indicator === "dot" && "items-center")}>
                {formatter && item.value !== undefined && item.name !== undefined ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {Icon ? (
                      <Icon />
                    ) : hideIndicator ? null : (
                      <div
                        data-indicator={indicator}
                        className={cn(
                          "shrink-0 rounded-xs",
                          indicator === "dot" && "size-2.5",
                          indicator === "line" && "w-1",
                          indicator === "dashed" && "w-0 border-ui border-dashed",
                          nested && indicator === "dashed" && "my-0.5",
                        )}
                        // The color of a series is data, known only at run time.
                        style={indicator === "dashed" ? { borderColor: swatch } : ({ backgroundColor: swatch } satisfies CSSProperties)}
                      />
                    )}
                    <div className={cn("flex flex-1 justify-between gap-2 leading-none", nested ? "items-end" : "items-center")}>
                      <div className="grid gap-1.5">
                        {nested ? heading : null}
                        <span className="text-muted-foreground">{entry?.label ?? item.name}</span>
                      </div>
                      {item.value !== undefined && <span className="font-mono font-medium tabular-nums">{typeof item.value === "number" ? item.value.toLocaleString() : String(item.value)}</span>}
                    </div>
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

// recharts also types every SVG attribute on `Legend`, without TSDoc: only the props of the legend itself are listed.
export interface ChartLegendProps
  extends Pick<LegendProps, "align" | "content" | "formatter" | "height" | "iconSize" | "iconType" | "inactiveColor" | "itemSorter" | "labelStyle" | "layout" | "offset" | "onClick" | "onMouseEnter" | "onMouseLeave" | "portal" | "position" | "verticalAlign" | "width" | "wrapperStyle"> {
  /** Horizontal alignment of the legend. @default "center" */
  align?: Exclude<LegendProps["align"], undefined>;
  /** Side of the chart the legend is on. @default "bottom" */
  verticalAlign?: Exclude<LegendProps["verticalAlign"], undefined>;
}

/**
 * recharts' `Legend`, as in shadcn/ui: put it inside the chart, with `content={<ChartLegendContent />}`.
 * It has no `data-slot`, `ref` or `className` of its own: they go on `ChartLegendContent`.
 */
export const ChartLegend = Legend;

export interface ChartLegendContentProps extends Omit<ComponentProps<"div">, "content" | "onClick" | "onMouseEnter" | "onMouseLeave"> {
  /** Called when an item of the legend is clicked, with its series. Set by `ChartLegend`. */
  onClick?: LegendProps["onClick"] | undefined;
  /** Called when the pointer enters an item of the legend, with its series. Set by `ChartLegend`. */
  onMouseEnter?: LegendProps["onMouseEnter"] | undefined;
  /** Called when the pointer leaves an item of the legend, with its series. Set by `ChartLegend`. */
  onMouseLeave?: LegendProps["onMouseLeave"] | undefined;
  /** The series of the chart. Set by `ChartLegend`. */
  payload?: ReadonlyArray<LegendPayload> | undefined;
  /** Side of the chart the legend is on, which decides where its space goes. Set by `ChartLegend`. @default "bottom" */
  verticalAlign?: "top" | "middle" | "bottom" | undefined;
  /** Shows the color swatch also for the series that have an icon. @default false */
  hideIcon?: boolean;
  /** Field of the series, or of its datum, that holds the config key of its name. */
  nameKey?: string | undefined;
}

/** Legend of `ChartLegend`, with the labels and icons of the `ChartConfig`. */
export function ChartLegendContent({ payload, verticalAlign = "bottom", hideIcon = false, nameKey, onClick, onMouseEnter, onMouseLeave, className, ref, ...props }: ChartLegendContentProps) {
  const config = useChartConfig();
  if (!payload?.length) return null;

  return (
    <div data-slot="chart-legend-content" {...domProps(props)} ref={ref} className={cn("flex flex-wrap items-center justify-center gap-4 text-foreground", verticalAlign === "top" ? "pb-3" : "pt-3", className)}>
      {payload.map((item, index) => {
        // Skipped here and not filtered out, so that the handlers get the same index as in recharts' own legend.
        if (item.type === "none") return null;
        const entry = configOf(config, item, String(nameKey ?? item.dataKey ?? "value"));
        const Icon = hideIcon ? undefined : entry?.icon;
        return (
          <div
            key={index}
            className="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground"
            onClick={(event) => onClick?.(item, index, event)}
            onMouseEnter={(event) => onMouseEnter?.(item, index, event)}
            onMouseLeave={(event) => onMouseLeave?.(item, index, event)}
          >
            {Icon ? <Icon /> : <div className="size-2 shrink-0 rounded-xs" style={{ backgroundColor: item.color }} />}
            {entry?.label}
          </div>
        );
      })}
    </div>
  );
}

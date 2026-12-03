// Subpath `@robzepdev/trama/chart` (ADR 0003): never export it from index.ts, which must not reach recharts.
export { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig, type ChartContainerProps, type ChartLegendContentProps, type ChartLegendProps, type ChartTooltipContentProps, type ChartTooltipProps } from "./components/chart";

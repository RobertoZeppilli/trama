import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "./trace";

const dot = (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <circle cx="8" cy="8" r="3" />
  </svg>
);

const meta = {
  title: "Trace",
  component: Trace,
  decorators: [(Story) => <div className="flex max-w-md flex-col gap-4 p-4"><Story /></div>],
  render: (args) => (
    <Trace {...args}>
      <TraceLine>
        <TraceIcon>{dot}</TraceIcon>
        <TraceTitle>Searched for minimumReleaseAge</TraceTitle>
        <TraceDescription>1.2s</TraceDescription>
      </TraceLine>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>{dot}</TraceIcon>
            <TraceTitle>Ran node --version</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>v24.18.0</TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
} satisfies Meta<typeof Trace>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Statuses: Story = {
  render: () => (
    <Trace>
      {(["running", "error", "pending"] as const).map((status) => (
        <TraceLine key={status} status={status}>
          <TraceIcon>{dot}</TraceIcon>
          <TraceTitle>Step {status}</TraceTitle>
          <TraceDescription>3s</TraceDescription>
        </TraceLine>
      ))}
    </Trace>
  ),
};

export const Open: Story = {
  render: () => (
    <Trace>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceIcon>{dot}</TraceIcon>
            <TraceTitle>Ran the tests</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>2 tests failed.</TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
};

export const LinkedLine: Story = {
  render: () => (
    <Trace>
      <a href="#log">
        <TraceLine>
          <TraceIcon>{dot}</TraceIcon>
          <TraceTitle>Read the log</TraceTitle>
        </TraceLine>
      </a>
    </Trace>
  ),
};

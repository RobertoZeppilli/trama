import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup, type ResizablePanelGroupProps } from "./resizable";

function Pane({ children }: { children: string }) {
  return <div className="flex h-full items-center justify-center p-4 text-sm font-medium">{children}</div>;
}

function Split({ withHandle = false, disabled = false, ...props }: ResizablePanelGroupProps & { withHandle?: boolean }) {
  return (
    <div className="h-48 w-full max-w-sm">
      <ResizablePanelGroup {...props} className="rounded-lg border-ui border-border">
        <ResizablePanel defaultSize="40">
          <Pane>One</Pane>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize panels" withHandle={withHandle} disabled={disabled} />
        <ResizablePanel defaultSize="60">
          <Pane>Two</Pane>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

const refs = { group: createRef<HTMLDivElement>(), panel: createRef<HTMLDivElement>(), handle: createRef<HTMLDivElement>() };

const meta = {
  title: "Resizable",
  component: ResizablePanelGroup,
} satisfies Meta<typeof ResizablePanelGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const firstPanel = (canvasElement: HTMLElement) => canvasElement.querySelector('[data-slot="resizable-panel"]')!;

export const Default: Story = { render: () => <Split /> };

export const WithHandle: Story = {
  render: () => <Split withHandle />,
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", { name: "Resize panels" });
    const before = firstPanel(canvasElement).getBoundingClientRect().width;
    await userEvent.tab();
    await expect(handle).toHaveFocus();
    await expect(getComputedStyle(handle).outlineStyle).toBe("solid");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(firstPanel(canvasElement).getBoundingClientRect().width).toBeLessThan(before - 1));
  },
};

export const Vertical: Story = {
  render: () => <Split orientation="vertical" withHandle />,
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", { name: "Resize panels" });
    const before = firstPanel(canvasElement).getBoundingClientRect().height;
    // The line lies flat between the two panels.
    await expect(handle.offsetWidth).toBeGreaterThan(handle.offsetHeight);
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(firstPanel(canvasElement).getBoundingClientRect().height).toBeGreaterThan(before + 1));
  },
};

export const Disabled: Story = {
  render: () => <Split disabled />,
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", { name: "Resize panels" });
    const before = firstPanel(canvasElement).getBoundingClientRect().width;
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(firstPanel(canvasElement).getBoundingClientRect().width).toBe(before);
  },
};

export const Nested: Story = {
  render: () => (
    <div className="h-64 w-full max-w-sm">
      <ResizablePanelGroup className="rounded-lg border-ui border-border">
        <ResizablePanel defaultSize="50">
          <Pane>One</Pane>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize columns" />
        <ResizablePanel defaultSize="50">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel>
              <Pane>Two</Pane>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize rows" />
            <ResizablePanel>
              <Pane>Three</Pane>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

export const Styled: Story = {
  render: () => (
    <div className="h-32 w-full max-w-sm">
      <ResizablePanelGroup ref={refs.group} className="h-24">
        <ResizablePanel ref={refs.panel} className="bg-muted">
          <Pane>One</Pane>
        </ResizablePanel>
        <ResizableHandle ref={refs.handle} aria-label="Resize panels" className="w-2" />
        <ResizablePanel>
          <Pane>Two</Pane>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const slots = (name: string) => canvasElement.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
    await expect(refs.group.current).toBe(slots("resizable-panel-group"));
    await expect(refs.panel.current).toBe(slots("resizable-panel"));
    await expect(refs.handle.current).toBe(slots("resizable-handle"));
    // The consumer's `w-2` beats the width of the line.
    await expect(slots("resizable-handle").offsetWidth).toBeGreaterThanOrEqual(8);
    await expect(getComputedStyle(slots("resizable-panel").firstElementChild!).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  },
};

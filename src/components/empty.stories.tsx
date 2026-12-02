import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./empty";

const folder = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M2 4h4l2 2h6v7H2z" />
  </svg>
);

const meta = {
  title: "Empty",
  component: Empty,
  decorators: [(Story) => <div className="p-4"><Story /></div>],
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{folder}</EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create a project to start working.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Create project</Button>
      </EmptyContent>
    </Empty>
  ),
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Outline: Story = {
  render: () => (
    <Empty className="border-ui border-border">
      <EmptyHeader>
        <EmptyMedia>
          <span className="text-2xl" aria-hidden="true">?</span>
        </EmptyMedia>
        <EmptyTitle render={<h2 />}>No results</EmptyTitle>
        <EmptyDescription>
          Try another search or <a href="#help">read the help</a>.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

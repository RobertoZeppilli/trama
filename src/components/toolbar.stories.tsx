import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarSeparator } from "./toolbar";

const meta = {
  title: "Toolbar",
  component: Toolbar,
  args: { "aria-label": "Editor" },
  render: (args) => (
    <Toolbar className="m-4 w-fit" {...args}>
      <ToolbarButton>Cut</ToolbarButton>
      <ToolbarButton>Copy</ToolbarButton>
      <ToolbarButton>Paste</ToolbarButton>
    </Toolbar>
  ),
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllParts: Story = {
  render: (args) => (
    <Toolbar className="m-4 w-fit" {...args}>
      <ToolbarGroup>
        <ToolbarButton>Cut</ToolbarButton>
        <ToolbarButton disabled>Copy</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarInput aria-label="Find" placeholder="Find" />
      <ToolbarLink href="#help">Help</ToolbarLink>
    </Toolbar>
  ),
};

export const Vertical: Story = { args: { orientation: "vertical" } };

export const WithToggleGroup: Story = {
  render: (args) => (
    <Toolbar className="m-4 w-fit" {...args}>
      <ToggleGroup aria-label="Text style" defaultValue={["bold"]}>
        <ToolbarButton render={<ToggleGroupItem value="bold" />}>Bold</ToolbarButton>
        <ToolbarButton render={<ToggleGroupItem value="italic" />}>Italic</ToolbarButton>
      </ToggleGroup>
    </Toolbar>
  ),
};

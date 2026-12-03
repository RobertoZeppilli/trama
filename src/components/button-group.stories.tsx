import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "./button-group";

const meta = {
  title: "ButtonGroup",
  component: ButtonGroup,
  args: { "aria-label": "Page" },
  render: (args) => (
    <ButtonGroup className="m-4" {...args}>
      <Button variant="outline">Previous</Button>
      <Button variant="outline">Next</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: "vertical" } };

export const WithTextAndSeparator: Story = {
  render: (args) => (
    <ButtonGroup className="m-4" {...args}>
      <ButtonGroupText>Page 2</ButtonGroupText>
      <Button variant="secondary">Previous</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary">Next</Button>
    </ButtonGroup>
  ),
};

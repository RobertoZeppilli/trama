import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from "./input-group";

const meta = {
  title: "InputGroup",
  component: InputGroup,
  decorators: [
    (Story) => (
      <div className="flex w-80 flex-col gap-4 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <InputGroup>
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label="Domain" placeholder="example.com" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton>Copy</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const AddonFocusesInput: Story = {
  ...Default,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("https://"));
    await expect(canvas.getByRole("textbox", { name: "Domain" })).toHaveFocus();
  },
};

export const FocusRing: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Domain" });
    const group = input.parentElement!;
    await expect(getComputedStyle(group).outlineStyle).toBe("none");
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(group).outlineStyle).toBe("solid");
    // The button has its own ring, so the group's one goes away.
    await userEvent.tab();
    await expect(getComputedStyle(group).outlineStyle).toBe("none");
    await expect(getComputedStyle(canvas.getByRole("button", { name: "Copy" })).outlineStyle).toBe("solid");
  },
};

export const ButtonSizes: Story = {
  render: () => (
    <>
      {(["xs", "sm", "icon-xs", "icon-sm"] as const).map((size) => (
        <InputGroup key={size}>
          <InputGroupInput aria-label={size} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size={size} aria-label={`Run ${size}`}>
              {size.startsWith("icon") ? "→" : size}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    const height = (size: string) => canvas.getByRole("button", { name: `Run ${size}` }).getBoundingClientRect().height;
    await expect(["xs", "sm", "icon-xs", "icon-sm"].map(height)).toEqual([24, 28, 24, 28]);
  },
};

export const BlockAddons: Story = {
  render: () => (
    <InputGroup>
      <InputGroupAddon align="block-start">
        <InputGroupText>Message</InputGroupText>
      </InputGroupAddon>
      <InputGroupTextarea aria-label="Message" />
      <InputGroupAddon align="block-end">
        <InputGroupButton variant="default" size="sm">
          Send
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    const top = (node: Element) => node.getBoundingClientRect().top;
    await expect(top(canvas.getByText("Message"))).toBeLessThan(top(textarea));
    await expect(top(canvas.getByRole("button", { name: "Send" }))).toBeGreaterThanOrEqual(textarea.getBoundingClientRect().bottom);
  },
};

export const DisabledAndInvalid: Story = {
  render: () => (
    <>
      <InputGroup>
        <InputGroupInput aria-label="Disabled" disabled />
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Invalid" aria-invalid />
      </InputGroup>
    </>
  ),
  play: async ({ canvas }) => {
    const group = (name: string) => getComputedStyle(canvas.getByRole("textbox", { name }).parentElement!);
    await expect(group("Disabled").opacity).toBe("0.5");
    await expect(group("Invalid").borderTopColor).not.toBe(group("Disabled").borderTopColor);
  },
};

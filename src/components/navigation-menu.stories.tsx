import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./navigation-menu";

const meta = {
  title: "NavigationMenu",
  component: NavigationMenu,
  // The popup lives in a portal outside the story root, so axe has to look at the whole body.
  // Base UI's focus guards are aria-hidden tabbable sentinels that pass focus on at once; axe forgives them only in modal popups.
  parameters: { a11y: { context: { include: "body", exclude: "[data-base-ui-focus-guard]" } }, layout: "fullscreen" },
} satisfies Meta<typeof NavigationMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="p-4">
      <NavigationMenu aria-label="Main" {...args}>
        <NavigationMenuList>
          <NavigationMenuItem value="products">
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent className="w-64">
              <NavigationMenuLink href="#editor">Editor</NavigationMenuLink>
              <NavigationMenuLink href="#hosting">Hosting</NavigationMenuLink>
            </NavigationMenuContent>
            <NavigationMenuIndicator />
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#pricing" active>
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  ),
};

export const Open: Story = {
  ...Default,
  args: { defaultValue: "products" },
  play: async () => {
    await waitFor(() => expect(screen.getByRole("link", { name: "Editor" })).toBeVisible());
  },
};

export const Keyboard: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Products" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    // A focus indicator must actually paint, not just move focus (WCAG 2.4.7).
    await expect(getComputedStyle(trigger).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("link", { name: "Editor" })).toBeVisible());
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  },
};

export const InThemedSubtree: Story = {
  render: () => (
    <div className="p-4" data-theme="neon" data-scheme="dark">
      <div className="bg-background p-4 text-foreground">
        <NavigationMenu aria-label="Themed" defaultValue="products">
          <NavigationMenuList>
            <NavigationMenuItem value="products">
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="#editor">Editor</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  ),
};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsListProps } from "./tabs";

const meta = {
  title: "Tabs",
  component: Tabs,
  // `variant` belongs to TabsList, so the stories pick it through a parameter.
  render: (args, { parameters }) => {
    const variant: TabsListProps["variant"] = parameters.variant;
    return (
      <div className="max-w-md p-4">
        <Tabs defaultValue="account" {...args}>
          <TabsList aria-label="Settings" variant={variant ?? "default"}>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="billing" disabled>
              Billing
            </TabsTrigger>
          </TabsList>
          <TabsContent value="account">Change your name and email.</TabsContent>
          <TabsContent value="password">Change your password.</TabsContent>
          <TabsContent value="billing">See your invoices.</TabsContent>
        </Tabs>
      </div>
    );
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Line: Story = { parameters: { variant: "line" } };

export const Vertical: Story = { args: { orientation: "vertical" } };

export const VerticalLine: Story = { args: { orientation: "vertical" }, parameters: { variant: "line" } };

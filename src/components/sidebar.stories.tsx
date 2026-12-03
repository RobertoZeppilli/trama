import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "./sidebar";

const Dot = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

function Example({ defaultOpen = true, loading = false, ...props }: React.ComponentProps<typeof Sidebar> & { defaultOpen?: boolean; loading?: boolean }) {
  const inset = (
    <SidebarInset>
      <header className="flex items-center gap-2 p-2">
        <SidebarTrigger />
        <span className="text-sm font-medium">Dashboard</span>
      </header>
      <p className="p-4 text-sm">Page content.</p>
    </SidebarInset>
  );
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      {props.side === "right" && inset}
      <Sidebar {...props}>
        <SidebarHeader>
          <SidebarInput aria-label="Search" placeholder="Search" className="group-data-[collapsible=icon]:hidden" />
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add project">
              <Dot />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                {loading ? (
                  [0, 1, 2].map((i) => (
                    <SidebarMenuItem key={i}>
                      <SidebarMenuSkeleton showIcon />
                    </SidebarMenuItem>
                  ))
                ) : (
                  <>
                    <SidebarMenuItem>
                      <SidebarMenuButton isActive tooltip="Home" render={<a href="#home" />}>
                        <Dot />
                        <span>Home</span>
                      </SidebarMenuButton>
                      <SidebarMenuAction aria-label="Home options">
                        <Dot />
                      </SidebarMenuAction>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton tooltip="Inbox">
                        <Dot />
                        <span>Inbox</span>
                      </SidebarMenuButton>
                      <SidebarMenuBadge>12</SidebarMenuBadge>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton tooltip="Settings" variant="outline">
                        <Dot />
                        <span>Settings</span>
                      </SidebarMenuButton>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton href="#profile" isActive>
                            <span>Profile</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton href="#billing" size="sm">
                            <span>Billing</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                  </>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Account">
                {/* An `lg` entry loses its padding when collapsed to icons: lead it with a `size-8` avatar. */}
                <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                  A
                </span>
                <span>Account</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      {props.side !== "right" && inset}
    </SidebarProvider>
  );
}

const meta = {
  title: "Sidebar",
  component: Sidebar,
  render: (args) => <Example {...args} />,
  // The mobile sheet and the tooltips live in portals outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

// Written out in full: this is the example the agent docs show.
export const Default: Story = {
  render: (args) => (
    <SidebarProvider>
      <Sidebar {...args}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Home" render={<a href="#home" />}>
                    <Dot />
                    <span>Home</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox">
                    <Dot />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center gap-2 p-2">
          <SidebarTrigger />
          <span className="text-sm font-medium">Dashboard</span>
        </header>
      </SidebarInset>
    </SidebarProvider>
  ),
};

// Spread into stories instead of written inline, so they don't repeat as `<Example>` in the agent docs.
const closed: Story = { render: (args) => <Example {...args} defaultOpen={false} /> };

export const Full: Story = {};

export const Collapsed: Story = { ...closed };

export const Icon: Story = { ...closed, args: { collapsible: "icon" } };

export const IconExpanded: Story = { args: { collapsible: "icon" } };

export const IconTooltip: Story = {
  ...Icon,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    const link = within(canvasElement).getByRole("link", { name: "Home" });
    link.focus();
    await waitFor(() => expect(within(document.body).getByRole("tooltip")).toHaveTextContent("Home"));
  },
};

export const Floating: Story = { args: { variant: "floating" } };

export const FloatingIcon: Story = { ...closed, args: { variant: "floating", collapsible: "icon" } };

export const Inset: Story = { args: { variant: "inset" } };

export const Right: Story = { args: { side: "right" } };

export const NotCollapsible: Story = { args: { collapsible: "none" } };

const skeletons: Story = { render: (args) => <Example {...args} loading /> };

export const Loading: Story = { ...skeletons };

function opensSheet(name: string): Story {
  return {
    globals: { viewport: { value: "mobile1" } },
    play: async ({ canvasElement }) => {
      await userEvent.click(within(canvasElement).getByRole("button", { name: "Toggle Sidebar" }));
      const dialog = await waitFor(() => within(document.body).getByRole("dialog", { name }));
      await expect(within(dialog).getByRole("link", { name: "Home" })).toBeVisible();
    },
  };
}

export const Mobile: Story = { ...opensSheet("Sidebar") };

// `aria-label` names the mobile sheet; axe checks that no element without a role receives it.
export const Labelled: Story = { args: { "aria-label": "Main navigation" } };

export const LabelledNotCollapsible: Story = { args: { "aria-label": "Main navigation", collapsible: "none" } };

export const LabelledMobile: Story = { ...opensSheet("Main navigation"), args: { "aria-label": "Main navigation" } };

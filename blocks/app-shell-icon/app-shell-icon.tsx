import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  type SidebarProviderProps,
  SidebarRail,
  SidebarTrigger,
} from "@robzepdev/trama";

const links = [
  { name: "Dashboard", icon: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" },
  { name: "Projects", icon: "M3 6h6l2 2h10v11H3z" },
  { name: "Team", icon: "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4 21a8 8 0 0 1 16 0" },
  { name: "Settings", icon: "M4 7h16M4 17h16M9 4v6M15 14v6" },
];

function Placeholder() {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="aspect-video rounded-lg bg-muted" />
        <div className="aspect-video rounded-lg bg-muted" />
        <div className="aspect-video rounded-lg bg-muted" />
      </div>
      <div className="min-h-64 flex-1 rounded-lg bg-muted" />
    </>
  );
}

/** Page shell with a sidebar that shrinks to its icons, each named by a tooltip. `children` replace the placeholder content. */
export function AppShellIcon({ children = <Placeholder />, ...props }: SidebarProviderProps) {
  return (
    <SidebarProvider {...props}>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <nav aria-label="Main">
            <SidebarGroup>
              <SidebarGroupLabel>Application</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {links.map(({ name, icon }, index) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton isActive={index === 0} tooltip={name} render={<a href="#" aria-current={index === 0 ? "page" : undefined} />}>
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d={icon} />
                        </svg>
                        <span>{name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </nav>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b-(length:--ui-border-width) border-border px-4">
          <SidebarTrigger />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

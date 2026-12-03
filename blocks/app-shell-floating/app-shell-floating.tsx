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

const links = ["Dashboard", "Projects", "Team", "Settings"];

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

/** Page shell with a sidebar that floats as a card over the page. `children` replace the placeholder content. */
export function AppShellFloating({ children = <Placeholder />, ...props }: SidebarProviderProps) {
  return (
    <SidebarProvider {...props}>
      <Sidebar variant="floating">
        <SidebarContent>
          <nav aria-label="Main">
            <SidebarGroup>
              <SidebarGroupLabel>Application</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {links.map((name, index) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton isActive={index === 0} render={<a href="#" aria-current={index === 0 ? "page" : undefined} />}>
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

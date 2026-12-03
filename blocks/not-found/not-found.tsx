// buttonClasses lives in a client module: a Server Component cannot call it.
"use client";

import { buttonClasses, cn, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@robzepdev/trama";

/** Full page "not found" message with a link back to `/`. */
export function NotFound({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main {...props} className={cn("flex min-h-svh flex-col p-4", className)}>
      <Empty>
        <EmptyHeader>
          <EmptyTitle render={<h1 />}>Page not found</EmptyTitle>
          <EmptyDescription>The page you are looking for does not exist or has moved.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          {/* A real link: `Button` would announce it as a button. */}
          <a href="/" className={buttonClasses("default", "default")}>
            Back to home
          </a>
        </EmptyContent>
      </Empty>
    </main>
  );
}

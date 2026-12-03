import { cn, Text } from "@robzepdev/trama";

const heading = "font-heading font-(weight:--font-weight-heading)";

/** Typography content: headings, paragraphs, lists and a quote with `Text` and the theme's tokens. It has no shell: put it inside your page, e.g. `SidebarInset`. */
export function Typography({ className, ...props }: React.ComponentProps<"article">) {
  return (
    <article {...props} className={cn("flex max-w-2xl min-w-0 flex-col gap-4", className)}>
      <Text size="3xl" className={heading} render={<h1 />}>
        Writing for the interface
      </Text>
      <Text size="lg" tone="muted">
        Short texts help people finish what they came to do.
      </Text>
      <Text size="2xl" className={cn("mt-4", heading)} render={<h2 />}>
        Say one thing at a time
      </Text>
      <Text>A paragraph carries one idea. When a second one shows up, give it a paragraph of its own and let the reader breathe.</Text>
      <Text render={<blockquote />} tone="muted" className="border-s-(length:--ui-border-width,1px) border-border ps-4 italic">
        If a label needs an explanation, the label is the thing to fix.
      </Text>
      <Text size="xl" className={cn("mt-2", heading)} render={<h3 />}>
        Before you publish
      </Text>
      <Text render={<ul />} className="flex list-disc flex-col gap-1 ps-6">
        <li>Use the words your readers use.</li>
        <li>Put the answer before the reasons.</li>
        <li>Name buttons after what they do.</li>
      </Text>
      <Text>Then review the page in this order:</Text>
      <Text render={<ol />} className="flex list-decimal flex-col gap-1 ps-6">
        <li>Read the headings alone.</li>
        <li>Cut every sentence that repeats one.</li>
        <li>Read the rest aloud.</li>
      </Text>
    </article>
  );
}

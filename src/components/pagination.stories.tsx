import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "./pagination";

const meta = {
  title: "Pagination",
  component: Pagination,
  decorators: [(Story) => <div className="p-4"><Story /></div>],
  render: (args) => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#1" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#2" isActive>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#3">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#3" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <Pagination>
      <PaginationContent className="flex-wrap gap-2">
        {(["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const).map((size, i) => (
          <PaginationItem key={size}>
            <PaginationLink href={`#${size}`} size={size} isActive={i === 0}>{i + 1}</PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  ),
};

export const TranslatedLabels: Story = {
  render: () => (
    <Pagination aria-label="Paginazione">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#1" text="Indietro" aria-label="Indietro, pagina precedente" />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#3" text="Avanti" aria-label="Avanti, pagina successiva" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

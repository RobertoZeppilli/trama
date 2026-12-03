import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "./table";

const invoices = [
  { id: "INV-001", status: "Paid", method: "Card", amount: "$250.00" },
  { id: "INV-002", status: "Pending", method: "PayPal", amount: "$150.00" },
  { id: "INV-003", status: "Unpaid", method: "Transfer", amount: "$350.00" },
];

const header = (
  <TableHeader>
    <TableRow>
      <TableHead>Invoice</TableHead>
      <TableHead>Status</TableHead>
      <TableHead>Method</TableHead>
      <TableHead className="text-end">Amount</TableHead>
    </TableRow>
  </TableHeader>
);

const rows = (selected?: string) =>
  invoices.map((invoice) => (
    <TableRow key={invoice.id} data-state={invoice.id === selected ? "selected" : undefined}>
      <TableCell className="font-medium">{invoice.id}</TableCell>
      <TableCell>{invoice.status}</TableCell>
      <TableCell>{invoice.method}</TableCell>
      <TableCell className="text-end">{invoice.amount}</TableCell>
    </TableRow>
  ));

const meta = {
  title: "Table",
  component: Table,
  decorators: [(Story) => <div className="p-4"><Story /></div>],
  render: (args) => (
    <Table {...args}>
      <TableCaption>Recent invoices</TableCaption>
      {header}
      <TableBody>{rows()}</TableBody>
    </Table>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Footer: Story = {
  render: () => (
    <Table aria-label="Invoices with total">
      {header}
      <TableBody>{rows()}</TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-end">$750.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

export const SelectedRow: Story = {
  render: () => (
    <Table aria-label="Invoices with a selection">
      {header}
      <TableBody>{rows("INV-002")}</TableBody>
    </Table>
  ),
};

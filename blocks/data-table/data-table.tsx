"use client";

import { Button, cn, Input, Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@robzepdev/trama";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";

interface Payment {
  email: string;
  status: "Failed" | "Paid" | "Pending";
  amount: number;
}

// Sample rows: replace them with your data. Keep the array stable between renders (module scope, state or memo).
const payments: Payment[] = [
  { email: "ken@example.com", status: "Paid", amount: 316 },
  { email: "ada@example.com", status: "Pending", amount: 242 },
  { email: "linus@example.com", status: "Failed", amount: 837 },
  { email: "grace@example.com", status: "Paid", amount: 874 },
  { email: "alan@example.com", status: "Paid", amount: 721 },
  { email: "margaret@example.com", status: "Pending", amount: 159 },
  { email: "dennis@example.com", status: "Paid", amount: 95 },
  { email: "barbara@example.com", status: "Failed", amount: 480 },
  { email: "edsger@example.com", status: "Paid", amount: 1250 },
  { email: "radia@example.com", status: "Pending", amount: 63 },
  { email: "donald@example.com", status: "Paid", amount: 408 },
  { email: "frances@example.com", status: "Paid", amount: 592 },
];

const features = tableFeatures({
  columnFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const helper = createColumnHelper<typeof features, Payment>();
const columns = helper.columns([
  helper.accessor("email", { header: "Email", filterFn: "includesString" }),
  helper.accessor("status", { header: "Status" }),
  helper.accessor("amount", { header: "Amount", cell: (cell) => money.format(cell.getValue()) }),
]);

/** Data table content: sortable columns, a filter by email and pages, on `@tanstack/react-table`. It has no shell: put it inside your page, e.g. `SidebarInset`. */
export function DataTable({ className, ...props }: React.ComponentProps<"div">) {
  const table = useTable({ features, columns, data: payments, sortDescFirst: false, initialState: { pagination: { pageIndex: 0, pageSize: 5 } } });
  const email = table.getColumn("email");
  const { rows } = table.getRowModel();
  return (
    <div {...props} className={cn("flex min-w-0 flex-col gap-4", className)}>
      <h1 className="text-2xl font-heading font-(weight:--font-weight-heading)">Payments</h1>
      <Input
        aria-label="Filter by email"
        placeholder="Filter by email"
        className="max-w-sm"
        value={String(email?.getFilterValue() ?? "")}
        onChange={(event) => email?.setFilterValue(event.target.value)}
      />
      <Table>
        <TableCaption>Recent payments</TableCaption>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                return (
                  <TableHead key={header.id} aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}>
                    <Button variant="ghost" size="sm" className="-ms-3 text-sm" onClick={header.column.getToggleSortingHandler()}>
                      <table.FlexRender header={header} />
                      <span aria-hidden="true" className="w-3">
                        {sorted === "asc" ? "↑" : sorted === "desc" ? "↓" : ""}
                      </span>
                    </Button>
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              {row.getAllCells().map((cell) => (
                <TableCell key={cell.id}>
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center text-muted-foreground">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex items-center justify-end gap-2">
        <p aria-live="polite" className="me-auto text-sm text-muted-foreground">
          Page {table.state.pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
        </p>
        <Button variant="outline" size="sm" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
          Previous
        </Button>
        <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
          Next
        </Button>
      </div>
    </div>
  );
}

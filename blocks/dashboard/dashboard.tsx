"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, cn, Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@robzepdev/trama";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@robzepdev/trama/chart";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

const metrics = [
  { name: "Revenue", value: "$45,231", change: "+20% from last month" },
  { name: "Orders", value: "1,210", change: "+12% from last month" },
  { name: "Customers", value: "573", change: "+4% from last month" },
];

const config = { revenue: { label: "Revenue", color: "var(--ui-primary)" } } satisfies ChartConfig;

const revenue = [
  { month: "Jan", revenue: 18600 },
  { month: "Feb", revenue: 30500 },
  { month: "Mar", revenue: 23700 },
  { month: "Apr", revenue: 27300 },
  { month: "May", revenue: 37600 },
  { month: "Jun", revenue: 45231 },
];

const orders = [
  { customer: "Ada Rossi", status: "Paid", amount: "$250.00" },
  { customer: "Luca Bianchi", status: "Pending", amount: "$150.00" },
  { customer: "Sara Conti", status: "Paid", amount: "$350.00" },
  { customer: "Marco Greco", status: "Refunded", amount: "$45.00" },
];

/** Dashboard content: metric cards, a revenue chart and a table of recent orders. It has no shell: put it inside your page, e.g. `SidebarInset`. */
export function Dashboard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div {...props} className={cn("flex min-w-0 flex-col gap-4", className)}>
      <h1 className="text-2xl font-heading font-(weight:--font-weight-heading)">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {metrics.map(({ name, value, change }) => (
          <Card key={name}>
            <CardHeader>
              <CardDescription render={<h2 />}>{name}</CardDescription>
              <CardTitle render={<p />} className="text-2xl tabular-nums">
                {value}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{change}</CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle render={<h2 />}>Revenue</CardTitle>
          <CardDescription>The last six months.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={config} className="aspect-auto h-64 w-full">
            <BarChart accessibilityLayer title="Revenue by month" data={revenue}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} isAnimationActive={false} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle render={<h2 />}>Recent orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption className="sr-only">Recent orders</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-end">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map(({ customer, status, amount }) => (
                <TableRow key={customer}>
                  <TableCell>{customer}</TableCell>
                  <TableCell>{status}</TableCell>
                  <TableCell className="text-end tabular-nums">{amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

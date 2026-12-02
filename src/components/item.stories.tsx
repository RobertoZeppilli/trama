import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemHeader, ItemMedia, ItemSeparator, ItemTitle } from "./item";

const picture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='gray'/%3E%3C/svg%3E";

const star = (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="m8 1 2 5h5l-4 3 1.5 5L8 11l-4.5 3L5 9 1 6h5z" />
  </svg>
);

const meta = {
  title: "Item",
  component: Item,
  decorators: [(Story) => <div className="flex max-w-md flex-col gap-4 p-4"><Story /></div>],
  render: (args) => (
    <Item {...args}>
      <ItemMedia variant="icon">{star}</ItemMedia>
      <ItemContent>
        <ItemTitle>Starred project</ItemTitle>
        <ItemDescription>Updated two days ago.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">Open</Button>
      </ItemActions>
    </Item>
  ),
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <>
      {(["default", "outline", "muted"] as const).map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemContent>
            <ItemTitle>{variant}</ItemTitle>
            <ItemDescription>Description of the item.</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </>
  ),
};

export const Sizes: Story = {
  render: () => (
    <>
      {(["default", "sm", "xs"] as const).map((size) => (
        <Item key={size} size={size} variant="outline">
          <ItemMedia variant="image">
            <img src={picture} alt="" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{size}</ItemTitle>
            <ItemDescription>Description of the item.</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </>
  ),
};

export const Group: Story = {
  render: () => (
    <ItemGroup>
      <Item>
        <ItemContent>
          <ItemTitle>Ada Lovelace</ItemTitle>
          <ItemDescription>ada@example.com</ItemDescription>
        </ItemContent>
      </Item>
      <ItemSeparator />
      <Item render={<a href="#grace" />}>
        <ItemContent>
          <ItemTitle>Grace Hopper</ItemTitle>
          <ItemDescription>grace@example.com</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
};

export const HeaderAndFooter: Story = {
  render: () => (
    <Item variant="outline">
      <ItemHeader>Release</ItemHeader>
      <ItemContent>
        <ItemTitle>Version 1.0</ItemTitle>
      </ItemContent>
      <ItemFooter>Published today</ItemFooter>
    </Item>
  ),
};

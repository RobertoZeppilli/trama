import type { Meta, StoryObj } from "@storybook/react-vite";
import { Marker, MarkerContent, MarkerIcon } from "./marker";
import { Spinner } from "./spinner";

const check = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="m3 8 3.5 3.5L13 5" />
  </svg>
);

const meta = {
  title: "Marker",
  component: Marker,
  decorators: [(Story) => <div className="flex max-w-md flex-col gap-4 p-4"><Story /></div>],
  render: (args) => (
    <Marker {...args}>
      <MarkerIcon>{check}</MarkerIcon>
      <MarkerContent>Explored 4 files</MarkerContent>
    </Marker>
  ),
} satisfies Meta<typeof Marker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <>
      {(["default", "border", "separator"] as const).map((variant) => (
        <Marker key={variant} variant={variant}>
          <MarkerContent>{variant}</MarkerContent>
        </Marker>
      ))}
    </>
  ),
};

export const Status: Story = {
  render: () => (
    <Marker role="status">
      <MarkerIcon>
        <Spinner />
      </MarkerIcon>
      <MarkerContent>Compacting conversation</MarkerContent>
    </Marker>
  ),
};

export const Interactive: Story = {
  render: () => (
    <>
      <Marker render={<a href="#files" />}>
        <MarkerIcon>{check}</MarkerIcon>
        <MarkerContent>Open the changed files</MarkerContent>
      </Marker>
      <Marker render={<button type="button" />}>
        <MarkerContent>Show earlier messages</MarkerContent>
      </Marker>
    </>
  ),
};

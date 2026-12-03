import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "./attachment";
import { Spinner } from "./spinner";

const picture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='gray'/%3E%3C/svg%3E";

const file = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M4 1.5h5l3 3v10H4zM9 1.5v3h3" />
  </svg>
);

const cross = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="m4 4 8 8M12 4l-8 8" />
  </svg>
);

const meta = {
  title: "Attachment",
  component: Attachment,
  decorators: [(Story) => <div className="flex max-w-md flex-col items-start gap-4 p-4"><Story /></div>],
  render: (args) => (
    <Attachment {...args}>
      <AttachmentMedia>{file}</AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>sales-dashboard.pdf</AttachmentTitle>
        <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Remove sales-dashboard.pdf">{cross}</AttachmentAction>
      </AttachmentActions>
    </Attachment>
  ),
} satisfies Meta<typeof Attachment>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <>
      {(["idle", "uploading", "processing", "error", "done"] as const).map((state) => (
        <Attachment key={state} state={state}>
          <AttachmentMedia>{state === "uploading" || state === "processing" ? <Spinner aria-label={state} /> : file}</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>report.csv</AttachmentTitle>
            <AttachmentDescription>{state}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </>
  ),
};

export const Sizes: Story = {
  render: () => (
    <>
      {(["default", "sm", "xs"] as const).map((size) => (
        <Attachment key={size} size={size}>
          <AttachmentMedia>{file}</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{size}.txt</AttachmentTitle>
            <AttachmentDescription>TXT · 1 KB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Attachment orientation="vertical">
      <AttachmentMedia variant="image">
        <img src={picture} alt="" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>photo.png</AttachmentTitle>
        <AttachmentDescription>PNG · 80 KB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction variant="secondary" aria-label="Remove photo.png">{cross}</AttachmentAction>
      </AttachmentActions>
    </Attachment>
  ),
};

export const Clickable: Story = {
  // The click of the trigger bubbles to the card.
  args: { onClick: fn() },
  render: (args) => (
    <Attachment {...args}>
      <AttachmentMedia>{file}</AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>research-summary.pdf</AttachmentTitle>
        <AttachmentDescription>PDF · 900 KB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Remove research-summary.pdf">{cross}</AttachmentAction>
      </AttachmentActions>
      <AttachmentTrigger aria-label="Preview research-summary.pdf" />
    </Attachment>
  ),
};

export const Group: Story = {
  render: () => (
    <AttachmentGroup className="w-full" aria-label="Files">
      {["alpha.md", "beta.md", "gamma.md", "delta.md"].map((name) => (
        <Attachment key={name}>
          <AttachmentMedia>{file}</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{name}</AttachmentTitle>
            <AttachmentDescription>Markdown</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </AttachmentGroup>
  ),
};

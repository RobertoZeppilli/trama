import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

const meta = {
  title: "Accordion",
  component: Accordion,
  render: (args) => (
    <div className="max-w-md p-4">
      <Accordion {...args}>
        <AccordionItem value="accessible">
          <AccordionTrigger>Is it accessible?</AccordionTrigger>
          <AccordionContent>Yes. It follows the WAI-ARIA pattern.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="styled">
          <AccordionTrigger>Is it styled?</AccordionTrigger>
          <AccordionContent>Yes. It reads the tokens of the active theme.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = { args: { defaultValue: ["accessible"] } };

export const Multiple: Story = { args: { multiple: true, defaultValue: ["accessible", "styled"] } };

export const Disabled: Story = { args: { disabled: true } };

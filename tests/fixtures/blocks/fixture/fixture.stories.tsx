import type { Meta, StoryObj } from "@storybook/react-vite";
import { Fixture } from "./fixture";

const meta = { title: "Blocks/Fixture", component: Fixture } satisfies Meta<typeof Fixture>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

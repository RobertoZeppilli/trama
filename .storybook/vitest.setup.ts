import * as a11yAnnotations from "@storybook/addon-a11y/preview";
import { setProjectAnnotations } from "@storybook/react-vite";
import { afterEach } from "vitest";
import { userEvent } from "vitest/browser";
import * as previewAnnotations from "./preview";

setProjectAnnotations([a11yAnnotations, previewAnnotations]);

// A real hover leaves the cursor parked: a popup that opens under it in the next test gets hovered and steals focus.
afterEach(() => userEvent.unhover(document.body, { position: { x: 0, y: 0 }, force: true }));

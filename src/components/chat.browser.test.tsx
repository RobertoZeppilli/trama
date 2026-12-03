import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as attachmentStories from "./attachment.stories";
import * as bubbleStories from "./bubble.stories";
import * as markerStories from "./marker.stories";
import * as messageStories from "./message.stories";
import * as traceStories from "./trace.stories";

const { Clickable } = composeStories(attachmentStories);
const { CustomClasses } = composeStories(bubbleStories);
const { Interactive } = composeStories(markerStories);
const { Default: MessageDefault } = composeStories(messageStories);
const { Default: TraceDefault } = composeStories(traceStories);

const body = () => within(document.body);
const all = (slot: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)];

it("message: the assistant sits at the start, the user at the end, mirrored", async () => {
  await MessageDefault.run();
  const [assistant, user] = all("message");
  const [assistantAvatar, userAvatar] = all("message-avatar").map((el) => el.getBoundingClientRect());
  const [assistantBubble, userBubble] = all("bubble").map((el) => el.getBoundingClientRect());
  const row = assistant!.getBoundingClientRect();
  expect(assistantAvatar!.left).toBeCloseTo(row.left, 0);
  expect(assistantBubble!.left).toBeGreaterThan(assistantAvatar!.right);
  expect(userAvatar!.right).toBeCloseTo(user!.getBoundingClientRect().right, 0);
  expect(userBubble!.right).toBeLessThan(userAvatar!.left);
  expect(userBubble!.left).toBeGreaterThan(assistantBubble!.left);
  const footer = body().getByText("Delivered");
  const text = document.createRange();
  text.selectNodeContents(footer);
  const padding = parseFloat(getComputedStyle(footer).paddingRight);
  expect(text.getBoundingClientRect().right).toBeCloseTo(footer.getBoundingClientRect().right - padding, 0);
});

it("bubble: a className on BubbleContent beats the variant surface", async () => {
  await CustomClasses.run();
  const probe = document.body.appendChild(document.createElement("div"));
  probe.className = "bg-secondary";
  const expected = getComputedStyle(probe).backgroundColor;
  probe.remove();
  expect(getComputedStyle(all("bubble-content")[0]!).backgroundColor).toBe(expected);
});

it("attachment: the trigger covers the card and the actions stay clickable above it", async () => {
  let opened = 0;
  await Clickable.run({ args: { ...Clickable.args, onClick: () => void opened++ } });
  await userEvent.click(body().getByRole("button", { name: "Preview research-summary.pdf" }));
  expect(opened).toBe(1);
  const hit = (el: Element) => {
    const box = el.getBoundingClientRect();
    return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest("[data-slot]")?.getAttribute("data-slot");
  };
  expect(hit(all("attachment-title")[0]!)).toBe("attachment-trigger");
  expect(hit(body().getByRole("button", { name: "Remove research-summary.pdf" }))).toBe("attachment-action");
});

it("marker: render swaps the element and keeps slot and variant", async () => {
  await Interactive.run();
  const link = body().getByRole("link", { name: "Open the changed files" });
  expect(link).toHaveAttribute("data-slot", "marker");
  expect(link).toHaveAttribute("data-variant", "default");
  expect(body().getByRole("button", { name: "Show earlier messages" })).toHaveAttribute("data-slot", "marker");
});

it("trace: the trigger shows and hides the detail", async () => {
  await TraceDefault.run();
  expect(body().queryByText("v24.18.0")).toBeNull();
  const trigger = body().getByRole("button", { name: "Ran node --version" });
  await userEvent.click(trigger);
  expect(await body().findByText("v24.18.0")).toBeVisible();
  expect(trigger).toHaveAttribute("aria-expanded", "true");
});

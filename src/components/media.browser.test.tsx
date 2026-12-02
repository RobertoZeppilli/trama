import { DirectionProvider as BaseDirectionProvider } from "@base-ui/react/direction-provider";
import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import * as avatarStories from "./avatar.stories";
import { DirectionProvider } from "./direction-provider";
import * as directionStories from "./direction-provider.stories";
import * as otpStories from "./input-otp.stories";
import * as scrollStories from "./scroll-area.stories";

const { Default: AvatarDefault, BrokenImage } = composeStories(avatarStories);
const { Controlled, Default: OtpDefault } = composeStories(otpStories);
const { Default: ScrollDefault, Horizontal } = composeStories(scrollStories);
const { RightToLeft } = composeStories(directionStories);

const body = () => within(document.body);
const slots = () => [...document.querySelectorAll<HTMLInputElement>('input[data-slot="input-otp-slot"]')];
const values = () => slots().map((slot) => slot.value);
const bySlot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);

it("input otp: pasting a six-digit code fills every slot and sets the value", async () => {
  await Controlled.run();
  expect(slots()).toHaveLength(6);
  await userEvent.click(slots()[0]!);
  await userEvent.paste("123456");
  await waitFor(() => expect(body().getByText("Value: 123456")).toBeVisible());
  expect(values()).toEqual(["1", "2", "3", "4", "5", "6"]);
});

it("input otp: typing advances to the next slot and Backspace goes back", async () => {
  await OtpDefault.run();
  await userEvent.click(slots()[0]!);
  await userEvent.keyboard("12");
  expect(values()).toEqual(["1", "2", "", "", "", ""]);
  await waitFor(() => expect(slots()[2]).toHaveFocus());
  await userEvent.keyboard("{Backspace}");
  await waitFor(() => expect(slots()[1]).toHaveFocus());
  expect(values()).toEqual(["1", "", "", "", "", ""]);
  for (const name of ["input-otp", "input-otp-group", "input-otp-separator"]) expect(bySlot(name), name).not.toBeNull();
});

it("avatar: a loaded image replaces the fallback", async () => {
  await AvatarDefault.run();
  await waitFor(() => expect(body().getByRole("img", { name: "Ada Lovelace" })).toBeVisible());
  expect(bySlot("avatar-image")).not.toBeNull();
  expect(body().queryByText("AL")).toBeNull();
});

it("avatar: an image that fails to load leaves the fallback visible", async () => {
  await BrokenImage.run();
  // The same source in a probe tells when loading has failed: the fallback also shows while loading.
  await new Promise((resolve) => {
    const probe = new Image();
    probe.onerror = resolve;
    probe.src = "data:image/png;base64,broken";
  });
  await waitFor(() => expect(body().getByText("AL")).toBeVisible());
  expect(bySlot("avatar-fallback")).toHaveTextContent("AL");
  expect(document.querySelector("img")).toBeNull();
});

it("scroll area: the viewport scrolls and shows a scrollbar for each overflowing axis", async () => {
  await ScrollDefault.run();
  const viewport = bySlot("scroll-area-viewport")!;
  expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight);
  await waitFor(() => expect(bySlot("scroll-area-scrollbar")).toHaveAttribute("data-orientation", "vertical"));
  expect(bySlot("scroll-area-thumb")!.getBoundingClientRect().height).toBeGreaterThan(0);
  await userEvent.tab();
  expect(viewport).toHaveFocus();
  expect(getComputedStyle(viewport).outlineStyle).toBe("solid");
  document.body.innerHTML = "";
  await Horizontal.run();
  await waitFor(() => expect(document.querySelector('[data-slot="scroll-area-scrollbar"][data-orientation="horizontal"]')).not.toBeNull());
});

it("direction provider: is Base UI's own, and in rtl ArrowLeft increases a slider", async () => {
  expect(DirectionProvider).toBe(BaseDirectionProvider);
  await RightToLeft.run();
  const slider = body().getByRole("slider", { name: "Volume" });
  slider.focus();
  await userEvent.keyboard("{ArrowLeft}");
  await waitFor(() => expect(slider).toHaveAttribute("aria-valuenow", "51"));
});

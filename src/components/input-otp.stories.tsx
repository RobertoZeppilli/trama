import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, type InputOTPProps } from "./input-otp";

function Code({ id = "code", label = "Verification code", ...props }: Partial<InputOTPProps> & { label?: string }) {
  return (
    <div className="flex flex-col items-start gap-2 p-4">
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
      <InputOTP maxLength={6} {...props} id={id}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}

const meta = {
  title: "InputOTP",
  component: InputOTP,
  args: { maxLength: 6, onValueChange: () => {} },
  render: (args) => <Code {...args} />,
} satisfies Meta<typeof InputOTP>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Filled: Story = { args: { defaultValue: "123456" } };

function ControlledCode() {
  const [value, setValue] = useState("");
  return (
    <div>
      <Code value={value} onValueChange={setValue} />
      <p className="px-4 text-sm">Value: {value || "empty"}</p>
    </div>
  );
}

export const Controlled: Story = { render: () => <ControlledCode /> };

export const Alphanumeric: Story = { args: { validationType: "alphanumeric", defaultValue: "A1B" } };

export const Masked: Story = { args: { mask: true, defaultValue: "123" } };

export const Invalid: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-2 p-4">
      <label htmlFor="invalid-code" className="text-sm">
        Verification code
      </label>
      <InputOTP id="invalid-code" maxLength={4} defaultValue="12">
        <InputOTPGroup>
          <InputOTPSlot aria-invalid />
          <InputOTPSlot aria-invalid />
          <InputOTPSlot aria-invalid />
          <InputOTPSlot aria-invalid />
        </InputOTPGroup>
      </InputOTP>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: "123" } };

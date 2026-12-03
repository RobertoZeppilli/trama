"use client";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  type FieldProps,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@robzepdev/trama";

// A submit the browser blocks does not reach Base UI: validate on `invalid` so FieldError also shows for untouched fields.
function RequiredField(props: FieldProps) {
  // No useRef, a Block imports only trama: Field fills whichever object the current render passes.
  const actions: NonNullable<FieldProps["actionsRef"]> = { current: null };
  return <Field {...props} validationMode="onBlur" actionsRef={actions} onInvalid={() => actions.current?.validate()} />;
}

/** Full page one-time code form with six digits. Sending is yours: pass `onSubmit`. */
export function Otp(props: React.ComponentProps<"form">) {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle render={<h1 />}>Check your email</CardTitle>
          <CardDescription>Enter the six digit code we sent you.</CardDescription>
        </CardHeader>
        <CardContent>
          <form method="post" {...props}>
            <FieldGroup>
              <RequiredField name="code">
                <FieldLabel>Verification code</FieldLabel>
                <InputOTP maxLength={6} required>
                  <InputOTPGroup>
                    <InputOTPSlot />
                    <InputOTPSlot />
                    <InputOTPSlot />
                  </InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup>
                    <InputOTPSlot />
                    <InputOTPSlot />
                    <InputOTPSlot />
                  </InputOTPGroup>
                </InputOTP>
                <FieldError />
              </RequiredField>
              <Button type="submit">Verify</Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Field, FieldError, FieldGroup, FieldLabel, type FieldProps, Input } from "@robzepdev/trama";

// A submit the browser blocks does not reach Base UI: validate on `invalid` so FieldError also shows for untouched fields.
function RequiredField(props: FieldProps) {
  // No useRef, a Block imports only trama: Field fills whichever object the current render passes.
  const actions: NonNullable<FieldProps["actionsRef"]> = { current: null };
  return <Field {...props} validationMode="onBlur" actionsRef={actions} onInvalid={() => actions.current?.validate()} />;
}

/** Full page sign up form: name, email and password. Sending is yours: pass `onSubmit`. */
export function Signup(props: React.ComponentProps<"form">) {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle render={<h1 />}>Create an account</CardTitle>
          <CardDescription>Enter your details to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* post: without an onSubmit that prevents it, a get would put the password in the URL. */}
          <form method="post" {...props}>
            <FieldGroup>
              <RequiredField name="name">
                <FieldLabel>Name</FieldLabel>
                <Input autoComplete="name" required />
                <FieldError />
              </RequiredField>
              <RequiredField name="email">
                <FieldLabel>Email</FieldLabel>
                <Input type="email" autoComplete="email" required />
                <FieldError />
              </RequiredField>
              <RequiredField name="password">
                <FieldLabel>Password</FieldLabel>
                <Input type="password" autoComplete="new-password" required />
                <FieldError />
              </RequiredField>
              <Button type="submit">Sign up</Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

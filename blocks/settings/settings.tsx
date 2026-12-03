"use client";

import { Button, cn, Field, FieldDescription, FieldError, FieldGroup, FieldLabel, type FieldProps, Input, Split, Textarea } from "@robzepdev/trama";

const sections = ["Profile", "Account", "Notifications"];

// A submit the browser blocks does not reach Base UI: validate on `invalid` so FieldError also shows for untouched fields.
function RequiredField(props: FieldProps) {
  // No useRef, a Block imports only trama: Field fills whichever object the current render passes.
  const actions: NonNullable<FieldProps["actionsRef"]> = { current: null };
  return <Field {...props} validationMode="onBlur" actionsRef={actions} onInvalid={() => actions.current?.validate()} />;
}

/** Settings content: section navigation beside a profile form. It has no shell: put it inside your page, e.g. `SidebarInset`. The props go to the form; sending is yours: pass `onSubmit`. */
export function Settings({ className, ...props }: React.ComponentProps<"form">) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <h1 className="text-2xl font-heading font-(weight:--font-weight-heading)">Settings</h1>
      <Split gap="6" align="start">
        <nav aria-label="Settings sections">
          <ul className="flex flex-col gap-1">
            {sections.map((name, index) => (
              <li key={name}>
                <a
                  href="#"
                  aria-current={index === 0 ? "page" : undefined}
                  className={cn(
                    "block rounded-md px-2.5 py-1.5 text-sm font-medium text-foreground hover:bg-muted",
                    "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    index === 0 && "bg-muted",
                  )}
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* post: without an onSubmit that prevents it, a get would put the email in the URL. */}
        <form method="post" aria-labelledby="settings-profile" {...props} className={cn("min-w-0", className)}>
          <FieldGroup className="max-w-lg">
            <h2 id="settings-profile" className="text-lg font-heading font-(weight:--font-weight-heading)">
              Profile
            </h2>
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
            <Field name="bio">
              <FieldLabel>Bio</FieldLabel>
              <Textarea />
              <FieldDescription>A few words about you.</FieldDescription>
            </Field>
            <Button type="submit" className="self-start">
              Save changes
            </Button>
          </FieldGroup>
        </form>
      </Split>
    </div>
  );
}

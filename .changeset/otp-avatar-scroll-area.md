---
"@robzepdev/trama": minor
---

Add `InputOTP`, `Avatar`, `ScrollArea` and `DirectionProvider`. `InputOTP` keeps the names and parts of shadcn/ui but is built on Base UI's OTP Field instead of input-otp: the value changes through `onValueChange` and some input-otp props are not supported (listed on the `InputOTP` docs page). `Avatar` and `ScrollArea` have the parts of shadcn/ui on top of Base UI, and `DirectionProvider` is Base UI's own, exported with `useDirection`.

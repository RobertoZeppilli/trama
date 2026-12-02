---
"@robzepdev/trama": minor
---

Add `Autocomplete`, `Combobox`, `Command` and `InputGroup`. `Combobox` and `InputGroup` have the parts of shadcn/ui on top of Base UI, and `Autocomplete` has the Base UI parts in flat form. `Command` keeps the names and parts of shadcn/ui but is built on Base UI's Autocomplete instead of cmdk: matching is "contains" without sorting, and some cmdk props are not supported (listed on the `Command` docs page).

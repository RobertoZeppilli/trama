---
"@robzepdev/trama": minor
---

`align` and `gap` are deprecated and will be removed in 2.0. They are internal helpers of the layout components: do not use them. `trama swizzle` now defines them inside the copied file of `grid`, `split` and `switcher`, which no longer imports them from the package. Files you swizzled before this version still import them: swizzle them again with `--force`, or copy the two tables into the file, before you move to 2.0.

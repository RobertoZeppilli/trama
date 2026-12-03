---
"@robzepdev/trama": minor
---

Add `trama swizzle <component>`. It copies the source of a component into `components/trama/<name>.tsx` (under `src/` if present, or in the folder given with `--path`), with the internal imports pointing to `@robzepdev/trama`. It never overwrites a file without `--force`, and `--dry-run` writes nothing. The package now ships the sources of `src/components/` and exports the helpers they share.

---
"@robzepdev/trama": minor
---

Add `trama add <block>`. It copies a Block into `components/blocks/<block>/` (under `src/` if present, or in `<dir>/<block>/` with `--path <dir>`), without its `block.json` and stories, and prints the command that installs its external dependencies with the package manager of your lockfile (`npm` without one). It never overwrites a file without `--force`, and `--dry-run` writes nothing. The package now ships the `blocks/` folder, where each Block describes itself in a `block.json`.

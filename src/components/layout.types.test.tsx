import { Grid } from "./grid";
import { Split } from "./split";
import { Switcher } from "./switcher";

// Type-level test, checked by `pnpm typecheck`: if a value became valid, the directive would be unused and tsc would fail.
// @ts-expect-error only `--container-*` names are valid for `min`, not CSS lengths
export const gridWithLength = <Grid min="20rem" />;
// @ts-expect-error only `--container-*` names are valid for `threshold`
export const switcherWithLength = <Switcher threshold="36rem" />;
// @ts-expect-error `limit` goes from 2 to 5
export const switcherWithLimit = <Switcher limit={6} />;
// @ts-expect-error only `--container-*` names are valid for `sideWidth`
export const splitWithLength = <Split sideWidth="16rem" />;

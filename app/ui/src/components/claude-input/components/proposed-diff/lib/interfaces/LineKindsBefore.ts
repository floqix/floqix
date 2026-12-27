import type { ChangeLine } from './ChangeLine.ts';

// For each kind of line of a change (see ChangeLine), the kinds of line it comes after in
// one place of the change, where it has any: as ChangeLines puts a change's lines in places.
export interface LineKindsBefore {
  add?: ChangeLine['kind'][];
  remove?: ChangeLine['kind'][];
  context?: ChangeLine['kind'][];
  hunk?: ChangeLine['kind'][];
  note?: ChangeLine['kind'][];
  plain?: ChangeLine['kind'][];
}

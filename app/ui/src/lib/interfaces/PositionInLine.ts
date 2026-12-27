import type { PlaceInLine } from './PlaceInLine.ts';

// Where a session that waits its turn to run is in its project's line (see
// ConcurrencyLimit): its position, 1 for the next to run; when it joined the line (since, a
// Date.now() time), and whether it waits with your answer to something Claude asked
// (answered), rather than with a message; the most sessions the project runs at the same
// time (limit), or undefined once it runs any number; and whether there's room for this one
// now (mayRun), so that its chat sends what waits.
export interface PositionInLine extends PlaceInLine {
  since: number;
  answered: boolean;
  mayRun: boolean;
}

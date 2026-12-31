import type { PlaceInLine } from './PlaceInLine.ts';
import type { WaitInLine } from './WaitInLine.ts';

// Where a session that waits its turn to run is in its project's line (see
// ConcurrencyManager): its position, 1 for the next to run; when it joined the line (since, a
// Date.now() time), and whether it waits with your answer to something Claude asked
// (answered), rather than with a message; and the most sessions the project runs at the same
// time (limit), left out once it runs any number.
export interface PositionInLine extends PlaceInLine, WaitInLine {}

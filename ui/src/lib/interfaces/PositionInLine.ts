// Where a session that waits its turn to run is in its project's line (see
// ConcurrencyLimit): its position, 1 for the next to run; when it joined the line (since, a
// Date.now() time); the most sessions the project runs at the same time (limit), or
// undefined once it runs any number; and whether there's room for this one now (mayRun), so
// that its chat sends what waits.
export interface PositionInLine {
  position: number;
  since: number;
  limit?: number;
  mayRun: boolean;
}

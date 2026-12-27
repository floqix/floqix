// Where a session that waits its turn to run is in its project's line, as ConcurrencyLimitWords
// says it: its position, 1 for the next to run, and the most sessions the project runs at the
// same time (limit), or undefined once it runs any number (see PositionInLine).
export interface PlaceInLine {
  position: number;
  limit?: number;
}

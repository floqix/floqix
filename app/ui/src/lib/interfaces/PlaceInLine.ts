// Where a session that waits its turn is in its project's line, as ConcurrencyLimitWords
// says it (see PositionInLine, which has what each field is): its position, and the most
// sessions the project runs at the same time (limit), left out once it runs any number.
export interface PlaceInLine {
  position: number;
  limit?: number;
}

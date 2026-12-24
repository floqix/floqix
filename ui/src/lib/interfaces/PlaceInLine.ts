// Where a session that waits its turn to run is in its project's line (see SessionLine):
// its place, 1 for the next to go; when it joined the line (since, a Date.now() time); the
// most sessions the project runs at the same time (limit), or undefined once it runs any
// number; and whether there's room for this one now (hasTurn), so that its chat sends what
// waits.
export interface PlaceInLine {
  place: number;
  since: number;
  limit?: number;
  hasTurn: boolean;
}

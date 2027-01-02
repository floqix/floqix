// How a made-up turn goes (see SampleTurn): how many seconds it takes, whether Claude asks for your
// permission in it, and whether claude exits before it's done, rather than finish it.
export interface TurnCourse {
  seconds: number;
  asks?: boolean;
  exits?: boolean;
}

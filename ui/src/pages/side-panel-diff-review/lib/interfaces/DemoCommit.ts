// A commit in a demo's Artifacts, by its abbreviated hash (sha) and the first line of its message
// (title), with when Claude made it (at, a Date.now() time), and whether it came while you
// watched (arrived) rather than before the demo started.
export interface DemoCommit {
  sha: string;
  title: string;
  at: number;
  arrived: boolean;
}

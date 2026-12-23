// A commit in the demos, as Claude made it in the sample session (see SampleCommits): its
// hash in full (sha), its whole message as git keeps it (message), its first line the
// title, the branch it's on, and when Claude made it (madeAt, a Date.now() time).
export interface DemoCommit {
  sha: string;
  message: string;
  branch: string;
  madeAt: number;
}

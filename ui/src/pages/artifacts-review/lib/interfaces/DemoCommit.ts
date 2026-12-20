import type { DemoFile } from './DemoFile.ts';

// A commit Claude made in the demos' session (see SampleSession), as it stands at a step:
// its short hash (sha), which also names it among what Claude made, the first line of its
// message (title), the files it changed, how many lines it added and took away in all,
// when Claude made it (time), and whether it's been pushed to its branch (pushed), which
// puts it in the pull request once there is one.
export interface DemoCommit {
  sha: string;
  title: string;
  files: DemoFile[];
  additions: number;
  deletions: number;
  time: string;
  pushed: boolean;
}

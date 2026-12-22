import type { DemoFile } from './DemoFile.ts';

// A commit Claude made in the sample session, as the side panel shows it: its hash cut
// short (sha), the first line of its message (title), the branch it's on, the files it
// changed, when Claude made it (time), and whether it's pushed, which the app would ask
// git (see the review's intro).
export interface DemoCommit {
  sha: string;
  title: string;
  branch: string;
  files: DemoFile[];
  time: string;
  pushed: boolean;
}

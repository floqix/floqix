// A file a commit in the demos changed: its path, and how many lines it added and took
// away.
export interface DemoFile {
  path: string;
  additions: number;
  deletions: number;
}

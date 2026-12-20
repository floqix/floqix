// A file a commit in the demos changed (see DemoCommit): its path, and how many lines the
// commit added to it and took away.
export interface DemoFile {
  path: string;
  additions: number;
  deletions: number;
}

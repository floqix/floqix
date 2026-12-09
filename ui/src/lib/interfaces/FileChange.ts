// The change a tool made to a file: the file's path, whether the tool created it (added),
// how many lines it added and deleted, and the change as unified-diff hunks (patch), cut
// short when patchCut.
export interface FileChange {
  path?: string;
  added: boolean;
  additions: number;
  deletions: number;
  patch: string;
  patchCut: boolean;
}

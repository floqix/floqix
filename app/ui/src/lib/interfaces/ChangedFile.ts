// The file a tool changed (see FileChange): its path, when claude gives it, and whether the
// tool created it (added).
export interface ChangedFile {
  path?: string;
  added: boolean;
}

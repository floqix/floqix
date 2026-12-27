// What came of having claude restore the files Claude changed (see ClaudeClient.rewindFiles):
// those it changes, or would, by their absolute paths (files), or why it can't (error). It
// has one or the other.
export interface Rewind {
  files?: string[];
  error?: string;
}

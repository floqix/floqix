// What came of having a host's host server update itself: the version it has installed, which
// it then restarts as, or why it couldn't, in a sentence (error).
export interface HostUpdateResult {
  version?: string;
  error?: string;
}

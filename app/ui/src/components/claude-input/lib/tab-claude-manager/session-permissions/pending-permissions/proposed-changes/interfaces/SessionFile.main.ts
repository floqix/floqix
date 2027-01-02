// What a file that a session's Claude names holds (text), or why that can't be said
// (unavailable): as TextFiles gives it ('not-found', 'too-big', 'not-text' or 'unreadable'), or
// on a host, as HostClient.readTextFile does, which adds 'outdated', for a host server too old to
// read it, and 'offline' (see SessionFiles).
export interface SessionFile {
  text?: string;
  unavailable?: string;
}

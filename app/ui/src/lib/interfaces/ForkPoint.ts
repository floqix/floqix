// Where a conversation can be forked: claude's session (sessionId), as it was at the
// entry with the ID at, the last Claude wrote in it for a reply. Both are claude's UUIDs.
// A fork starts a new session from it (see claude's --fork-session and
// --resume-session-at), so the session forked goes on as it was.
export interface ForkPoint {
  sessionId: string;
  at: string;
}

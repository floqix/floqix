// Where a chat rolls back to, for the files Claude changed (see FileCheckpoint): to how they
// were when claude took in the message with the ID messageId, the one you sent that starts the
// turn rolled back, in claude's session sessionId, the conversation's latest, whose checkpoints
// say how they were, when there's one; in the session's folder (cwd: its project's, or a fork's
// own, or left out where the app started).
export interface RollbackTarget {
  sessionId?: string;
  messageId: string;
  cwd?: string;
}

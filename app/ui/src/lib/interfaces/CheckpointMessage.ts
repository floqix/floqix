// Where a chat rolls back to, but for the session (see FileCheckpoint): the message with the
// ID messageId, the one you sent that starts the turn rolled back, in the session's folder
// (cwd: its project's, or a fork's own, or null where the app started).
export interface CheckpointMessage {
  messageId: string;
  cwd: string | null;
}

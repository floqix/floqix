// Where a chat rolls back to (see Rollback.points in
// src/components/claude-input/lib/rollback/rollback.ts), for the files Claude changed: to
// how they were when claude took in the message with the ID messageId, the one you sent
// that starts the exchange rolled back, in claude's session sessionId, the conversation's
// latest, whose checkpoints say how they were; in the session's folder (cwd: its
// project's, or a fork's own, or null where the app started).
export interface FileCheckpoint {
  sessionId: string;
  messageId: string;
  cwd: string | null;
}

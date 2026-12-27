import type { CheckpointMessage } from './CheckpointMessage.ts';

// Where a chat rolls back to (see Rollback.points in
// src/components/claude-input/lib/rollback/rollback.ts), for the files Claude changed: to
// how they were when claude took in the message with the ID messageId, in claude's session
// sessionId, the conversation's latest, whose checkpoints say how they were, in the
// session's folder (see CheckpointMessage).
export interface FileCheckpoint extends CheckpointMessage {
  sessionId: string;
}

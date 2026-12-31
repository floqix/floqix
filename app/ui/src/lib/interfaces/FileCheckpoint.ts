import type { RollbackTarget } from './RollbackTarget.ts';

// Where a chat rolls back to (see RollbackPoints.of in
// src/components/claude-input/lib/rollback-points/rollbackPoints.ts), for the files Claude
// changed, as the app asks what a rollback would do to them (see RollbackTarget): in a session
// whose checkpoints say how they were, so sessionId is always there.
export interface FileCheckpoint extends RollbackTarget {
  sessionId: string;
}

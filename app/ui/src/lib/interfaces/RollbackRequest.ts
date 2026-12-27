import type { CheckpointMessage } from './CheckpointMessage.ts';

// A chat's rollback, in the tab with the ID tabId (see FileCheckpoint and CheckpointMessage), with the files
// restored as they were (restoreFiles), or left as they are; sessionId is null when
// there's no session to restore them from.
export interface RollbackRequest extends CheckpointMessage {
  tabId: number;
  sessionId: string | null;
  restoreFiles: boolean;
}

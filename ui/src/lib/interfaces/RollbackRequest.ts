import type { FileCheckpoint } from './FileCheckpoint.ts';

// A chat's rollback, in the tab with the ID tabId (see FileCheckpoint), with the files
// put back as they were (restoreFiles), or left as they are; sessionId is null when
// there's no session to put them back from.
export interface RollbackRequest extends Omit<FileCheckpoint, 'sessionId'> {
  tabId: number;
  sessionId: string | null;
  restoreFiles: boolean;
}

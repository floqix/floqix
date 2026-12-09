import type { RollbackFiles } from './RollbackFiles.ts';

// A chat's rollback, in the tab numbered tabId (see RollbackFiles), with the files put
// back as they were (restoreFiles), or left as they are; sessionId is null when there's
// no session to put them back from.
export interface RollbackRequest extends Omit<RollbackFiles, 'sessionId'> {
  tabId: number;
  sessionId: string | null;
  restoreFiles: boolean;
}

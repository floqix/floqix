import type { ChatRollback } from './ChatRollback.ts';

// A chat's rollback (see ChatRollback), as the page asks the main process for it, with the
// files restored as they were (restoreFiles), or left as they are.
export interface RollbackRequest extends ChatRollback {
  restoreFiles: boolean;
}

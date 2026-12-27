import type { RollbackTarget } from './RollbackTarget.ts';

// A chat's rollback, in the tab with the ID tabId, to where RollbackTarget says; sessionId is
// left out when there's no session to restore the files from.
export interface ChatRollback extends RollbackTarget {
  tabId: number;
}

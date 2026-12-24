import type { SyncState } from '../demoSync.ts';

// How a skill stands on one target: its state, when it was last synced there (syncedAt, in
// words), and why it couldn't be (problem), when it failed.
export interface SkillSync {
  state: SyncState;
  syncedAt?: string;
  problem?: string;
}

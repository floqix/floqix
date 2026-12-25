import type { SkillSyncState } from '../bridge.ts';

// A skill (its folder on the local machine) that's synced to a project's folder on a host,
// or, in a container, to the folder all its projects share (hostId, folder): how it stands
// there (state); when it was last copied or found to be the same there (syncedAt, in ms);
// and why it couldn't be copied (problem), once it has failed.
export interface SkillSync {
  skill: string;
  hostId: number;
  folder: string;
  state: SkillSyncState;
  syncedAt?: number;
  problem?: string;
}

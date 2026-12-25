// A sync of a skill as the app keeps it from one run to the next (see SkillSyncList): the
// skill's folder on the local machine, and the host and the folder there it's synced to.
// pending is set while it has yet to be copied, and off while it has yet to be deleted
// there, as either can wait for a host that's offline.
export interface SyncRecord {
  skill: string;
  hostId: number;
  folder: string;
  syncedAt?: number;
  problem?: string;
  pending?: boolean;
  off?: boolean;
}

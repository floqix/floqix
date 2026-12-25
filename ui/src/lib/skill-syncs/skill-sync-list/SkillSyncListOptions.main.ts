import type { HostConnection } from '../../host-connection/hostConnection.main.ts';
import type { SyncRecord } from '../interfaces/SyncRecord.main.ts';

// What a SkillSyncList needs: the syncs saved when the app last ran (saved), as its file
// holds them; the app's connection to a host, by the host's ID; what to do as the syncs
// change (onChange), such as saving them; and what to do once the skills in a folder on a
// host have changed (onSynced).
export interface SkillSyncListOptions {
  saved: SyncRecord[];
  connectionOf: (hostId: number) => HostConnection | undefined;
  onChange: (records: SyncRecord[]) => void;
  onSynced: (hostId: number, folder: string) => void;
}

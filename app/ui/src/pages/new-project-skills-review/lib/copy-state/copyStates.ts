import type { CopyState } from './copyState';
import { CouldntSyncState } from './couldntSyncState';
import { OfflineState } from './offlineState';
import { OutOfSyncState } from './outOfSyncState';
import { SyncedState } from './syncedState';
import { SyncingState } from './syncingState';

// Every CopyState, each made once, so that a copy's state is told by which it is.
export class CopyStates {
  static readonly SYNCED: CopyState = new SyncedState();
  static readonly OUT_OF_SYNC: CopyState = new OutOfSyncState();
  static readonly COULDNT_SYNC: CopyState = new CouldntSyncState();
  static readonly SYNCING: CopyState = new SyncingState();
  static readonly OFFLINE: CopyState = new OfflineState();

  // Those that a project's copies are said to be in, taken together, the one that matters most
  // first: one failed copy matters more than ten that are synced.
  static readonly WORST_FIRST = [CopyStates.SYNCING, CopyStates.COULDNT_SYNC, CopyStates.OUT_OF_SYNC, CopyStates.OFFLINE, CopyStates.SYNCED];
}

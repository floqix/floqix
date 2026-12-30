import { CheckingState } from './checkingState';
import type { CopyState } from './copyState';
import { CouldntSyncState } from './couldntSyncState';
import { EditedCopyState } from './editedCopyState';
import { NoCopyState } from './noCopyState';
import { OfflineState } from './offlineState';
import { OlderCopyState } from './olderCopyState';
import { SyncedState } from './syncedState';
import { SyncingState } from './syncingState';

// Every CopyState, each made once, so that a copy's state is told by which it is, as in
// copy.state === CopyStates.SYNCED.
export class CopyStates {
  static readonly SYNCED: CopyState = new SyncedState();
  static readonly OLDER: CopyState = new OlderCopyState();
  static readonly EDITED: CopyState = new EditedCopyState();
  static readonly NO_COPY: CopyState = new NoCopyState();
  static readonly COULDNT_SYNC: CopyState = new CouldntSyncState();
  static readonly SYNCING: CopyState = new SyncingState();
  static readonly CHECKING: CopyState = new CheckingState();
  static readonly OFFLINE: CopyState = new OfflineState();
}

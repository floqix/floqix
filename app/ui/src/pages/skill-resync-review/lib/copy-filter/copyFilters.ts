import type { CopyFilter } from './copyFilter';
import { OfflineFilter } from './offlineFilter';
import { OutOfSyncFilter } from './outOfSyncFilter';
import { SyncedFilter } from './syncedFilter';

// Every CopyFilter, in the order that the bar and the row of filters under it have them.
export class CopyFilters {
  static readonly ALL: CopyFilter[] = [new OutOfSyncFilter(), new SyncedFilter(), new OfflineFilter()];
}

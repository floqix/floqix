import type { ProjectCopy } from '../../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';
import type { CopyFilter } from './copyFilter.ts';
import { OffFilter } from './offFilter.ts';
import { OfflineFilter } from './offlineFilter.ts';
import { OutOfSyncFilter } from './outOfSyncFilter.ts';
import { SyncedFilter } from './syncedFilter.ts';
import { UncheckedFilter } from './uncheckedFilter.ts';

// Every CopyFilter, each made once, so that the one picked is told by which it is, in the order that
// the Projects tab's bar has them: what needs you first.
export class CopyFilters {
  private static readonly ALL: CopyFilter[] = [new OutOfSyncFilter(), new SyncedFilter(), new OfflineFilter(), new UncheckedFilter(), new OffFilter()];

  // Every group, with how many of copies are in it.
  static groupsOf(copies: ProjectCopy[]) {
    return CopyFilters.ALL.map((filter) => ({ filter, count: copies.filter((copy) => filter.matches(copy)).length }));
  }
}

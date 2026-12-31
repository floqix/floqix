import type { MeterTone } from '../../../../../../../common/lib/meter-tone/meterTone.ts';
import type { ProjectCopy } from '../../../../../../../../lib/project-copies/interfaces/ProjectCopy.ts';

// A group that the Projects tab counts the projects in, and can show alone: those whose copy is out
// of sync (OutOfSyncFilter) or synced (SyncedFilter), those that are offline (OfflineFilter), those
// that Floqix can't check for another reason (UncheckedFilter), and those you've turned it off in
// (OffFilter). Each has the colour of its part of the tab's bar, and of its dot under it. A copy
// that's still being checked is in none of them. CopyFilters has one of each.
export abstract class CopyFilter {
  abstract readonly tone: MeterTone;

  // What's said of the projects in it after how many there are, as in "4 out of sync".
  abstract readonly label: string;

  // Whether copy is in it.
  abstract matches(copy: ProjectCopy): boolean;
}

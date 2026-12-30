import type { MeterTone } from '@/components/common/lib/meter-tone/meterTone';
import type { SkillCopy } from '../interfaces/SkillCopy';

// One of the groups that a page's table counts its projects in, and can show alone: out of sync
// (OutOfSyncFilter), synced (SyncedFilter) or offline (OfflineFilter). Each has its name, the
// colour of its part of the bar and of its dot, and says which copies are in it. CopyFilters has
// one of each.
export abstract class CopyFilter {
  abstract readonly label: string;
  abstract readonly tone: MeterTone;
  abstract matches(copy: SkillCopy): boolean;
}

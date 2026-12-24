import { SyncIcon } from '@/pages/skill-sync-review/components/SyncIcon';
import type { SkillSyncProps } from '@/pages/skill-sync-review/lib/interfaces/SkillSyncProps';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';

// How many badges a row has before the rest are counted.
const MOST = 2;

// Option B's end of a row: a badge for each place the skill is synced, with its icon and
// name, up to two, then how many more. One that failed comes first.
export function SyncBadges({ sync, skill }: SkillSyncProps) {
  const targets = sync.targetsOf(skill).toSorted((a, b) => Number(sync.of(skill, b).state === 'failed') - Number(sync.of(skill, a).state === 'failed'));

  return (
    <span className="flex max-w-[60%] shrink-0 items-center gap-1">
      {targets.slice(0, MOST).map((target) => {
        const at = sync.of(skill, target);
        return (
          <span
            key={target.id}
            title={`${SyncWords.target(target)}: ${SyncWords.state(at)}`}
            className="flex h-6 min-w-0 items-center gap-1 rounded-md border border-border bg-card px-1.5 text-caption text-foreground"
          >
            <SyncIcon state={at.state} />
            <span className="truncate">{target.project ?? target.host}</span>
          </span>
        );
      })}
      {targets.length > MOST && <span className="text-caption text-muted-foreground">+{targets.length - MOST}</span>}
    </span>
  );
}

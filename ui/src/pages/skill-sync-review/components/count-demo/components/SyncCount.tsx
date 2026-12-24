import { SyncIcon } from '@/pages/skill-sync-review/components/SyncIcon';
import type { SkillSyncProps } from '@/pages/skill-sync-review/lib/interfaces/SkillSyncProps';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';

// Option A's end of a row: one icon and a word or two for all the skill's hosts, as an MCP
// server's row ends with its state. What needs you comes first (see SyncWords.summary).
export function SyncCount({ sync, skill }: SkillSyncProps) {
  const { state, words } = SyncWords.summary(sync, skill);

  return (
    <span
      className={`flex shrink-0 items-center gap-1.5 text-caption tabular-nums ${state === 'failed' ? 'font-medium text-destructive' : 'text-muted-foreground'}`}
    >
      {state !== 'off' && <SyncIcon state={state} />}
      {words}
    </span>
  );
}

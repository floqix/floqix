import type { Skill, SyncTarget } from '@/lib/bridge';
import { SkillSyncs } from '@/services/skillSyncs';
import { SyncTotals } from '@/components/skills-page/lib/syncTotals';
import { SyncIcon } from './SyncIcon';

// The end of a skill's row on the Skills page: one icon and a word or two for all the
// containers and hosts (targets) the skill is synced to, as an MCP server's row ends with
// its state, such as "3 synced", or "1 of 3 failed" in red, or "Local only" for one that's
// synced nowhere (see SyncTotals).
interface SyncSummaryProps {
  skill: Skill;
  targets: SyncTarget[];
}

export function SyncSummary({ skill, targets }: SyncSummaryProps) {
  const syncs = SkillSyncs.useSkillSyncs();
  const states = targets.flatMap((target) => syncs.on(skill.path, target)?.state ?? []);
  const { state, words } = SyncTotals.of(states);

  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-caption tabular-nums ${state === 'failed' ? 'text-destructive' : 'text-muted-foreground'}`}>
      {state && <SyncIcon state={state} />}
      {words}
    </span>
  );
}

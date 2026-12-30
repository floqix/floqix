import type { SyncSummary } from '../lib/syncSummary';
import { CopyStates } from '../lib/copy-state/copyStates';
import { SyncIcon } from './SyncIcon';

// How a skill's copies are, at the end of its row in the list (summary): the worst of them, with
// its icon and in its colour, such as "4 out of sync". A synced skill says so in grey, with no
// icon, so that the rows that need you stand out, as GOV.UK's task list leaves what's done plain.
interface SkillSyncLabelProps {
  summary: SyncSummary;
}

export function SkillSyncLabel({ summary }: SkillSyncLabelProps) {
  const state = summary.state();
  if (summary.total() === 0) return null;
  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-caption tabular-nums ${state.labelTone}`}>
      {state !== CopyStates.SYNCED && <SyncIcon state={state} />}
      {summary.text()}
    </span>
  );
}

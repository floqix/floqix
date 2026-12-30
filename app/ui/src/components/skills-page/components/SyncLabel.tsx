import { CopyStateIcon } from '@/components/skills-page/components/CopyStateIcon';
import { CopyStates } from '@/components/skills-page/lib/copy-state/copyStates';
import type { ProjectCopy } from '@/components/skills-page/lib/ProjectCopy';
import { SyncSummary } from '@/components/skills-page/lib/syncSummary';

// How the copies of something you've added are (copies, one in each project), at the end of its row
// on the Skills page, in a few words, such as "4 out of sync" (see SyncSummary), so that you see
// what needs you without opening each. It says nothing while they're being checked, or while you
// have no projects.
//
// Its look: 11px, in its state's colour after its state's icon (CopyStateIcon), so that the rows
// that need you stand out. One that's synced everywhere says so in grey, with no icon.
interface SyncLabelProps {
  copies: ProjectCopy[];
}

export function SyncLabel({ copies }: SyncLabelProps) {
  const { words, state } = new SyncSummary(copies);

  if (!words) return null;

  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-caption whitespace-nowrap tabular-nums ${state.labelTone}`}>
      {state !== CopyStates.SYNCED && <CopyStateIcon state={state} />}
      {words}
    </span>
  );
}

import { CopyStateIcon } from '@/components/skills-page/components/CopyStateIcon';
import type { ProjectCopy } from '@/components/skills-page/lib/ProjectCopy';
import { AgeWords } from '@/lib/ageWords';
import { TimeAgo } from '@/lib/timeAgo';

// How a project's copy is (copy), in its row's Status cell: its state's icon (CopyStateIcon) and
// words, such as "Out of sync", and under them what more there is to say of it, such as "Changed in
// the project" or why it couldn't be synced. Where the table is too narrow for its Last synced
// column, it says that too, all of it in one text that wraps: "Out of sync · last synced 6d ago".
//
// Its look: the state in 12px, in its colour while it needs you, and the rest in 11px grey; in a
// narrow table, all of it in 11px.
interface CopyStatusProps {
  copy: ProjectCopy;
}

export function CopyStatus({ copy }: CopyStatusProps) {
  const { state, syncedAt } = copy;
  const age = TimeAgo.useAge(syncedAt ?? 0);
  const reason = state.reason(copy);
  const note = state.note(copy, syncedAt === undefined ? '' : AgeWords.inWords(age));

  return (
    <span className="flex min-w-0 items-start gap-1.5">
      <span className="flex h-4 items-center">
        <CopyStateIcon state={state} />
      </span>
      <span className="flex min-w-0 flex-col wrap-anywhere @max-xl:hidden">
        <span className={`text-small ${state.labelTone}`}>{state.label}</span>
        {reason && <span className="text-caption text-muted-foreground">{reason}</span>}
      </span>
      <span className="min-w-0 text-caption text-pretty wrap-anywhere text-muted-foreground @xl:hidden">
        <span className={state.labelTone}>{state.label}</span>
        {note && `${state.separator}${note}`}
      </span>
    </span>
  );
}

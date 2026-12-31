import { CopyStateIcon } from '@/components/CopyStateIcon';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import { AgeWords } from '@/lib/ageWords';
import { TimeAgo } from '@/lib/timeAgo';

// How a project's copy of something you've added is (copy), in words after its state's icon
// (CopyStateIcon), with what more there is to say of it, such as why it couldn't be synced, or else
// how long ago it was last synced: "Out of sync · last synced 6d ago". It's under what the copy is of
// on a project's page (ProjectSkillsTab), and in a project's row of the table that the Skills page
// has of one thing's copies (CopyRow; inTable). While that table has a column for when each was last
// synced, it says no more than its state here, and under it what else there is to say, such as
// "Changed in the project".
//
// Its look: all of it in 11px grey, wrapping, with the state in its colour while it needs you. In a
// table with that column, the state is in 12px, over the rest.
interface CopyStatusProps {
  copy: ProjectCopy;
  inTable?: boolean;
}

export function CopyStatus({ copy, inTable = false }: CopyStatusProps) {
  const { state, syncedAt } = copy;
  const age = TimeAgo.useAge(syncedAt ?? 0);
  const reason = state.reason(copy);
  const note = state.note(copy, syncedAt === undefined ? '' : AgeWords.inWords(age));

  return (
    <span className="flex min-w-0 items-start gap-1.5">
      <span className="flex h-4 items-center">
        <CopyStateIcon state={state} />
      </span>
      {inTable && (
        <span className="flex min-w-0 flex-col wrap-anywhere @max-xl:hidden">
          <span className={`text-small ${state.labelTone}`}>{state.label}</span>
          {reason && <span className="text-caption text-muted-foreground">{reason}</span>}
        </span>
      )}
      <span className={`min-w-0 text-caption text-pretty wrap-anywhere text-muted-foreground ${inTable ? '@xl:hidden' : ''}`}>
        <span className={state.labelTone}>{state.label}</span>
        {note && `${state.separator}${note}`}
      </span>
    </span>
  );
}

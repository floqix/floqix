import type { ProjectCopy } from '../lib/interfaces/ProjectCopy';
import { CopyIcon } from './CopyIcon';

// How a project's copy is (copy): its icon, then the state in words, in its colour while it needs
// something of you, and what more there is to say of it in grey, in 11px, such as "Out of sync ·
// last synced 6d ago".
interface CopyStatusProps {
  copy: ProjectCopy;
}

export function CopyStatus({ copy }: CopyStatusProps) {
  const { state } = copy;
  const note = state.note(copy);
  return (
    <span className="flex min-w-0 items-start gap-1.5 text-caption text-pretty text-muted-foreground">
      <span className="flex h-4 items-center">
        <CopyIcon state={state} />
      </span>
      <span className="min-w-0">
        <span className={state.labelTone}>{state.label}</span>
        {note && `${state.separator}${note}`}
      </span>
    </span>
  );
}

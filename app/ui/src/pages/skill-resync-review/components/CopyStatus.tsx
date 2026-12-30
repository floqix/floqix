import type { SkillCopy } from '../lib/interfaces/SkillCopy';

// How a project's copy of a skill is, in words (copy): the state, in its colour while it needs
// something of you, and what more there is to say of it in grey, such as "Out of sync · last
// synced 6d ago", in 11px.
interface CopyStatusProps {
  copy: SkillCopy;
}

export function CopyStatus({ copy }: CopyStatusProps) {
  const { state } = copy;
  const note = state.note(copy);
  return (
    <span className="text-caption text-pretty text-muted-foreground">
      <span className={state.labelTone}>{state.label}</span>
      {note && `${state.separator}${note}`}
    </span>
  );
}

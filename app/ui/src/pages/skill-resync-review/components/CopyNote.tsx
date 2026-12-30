import type { SkillCopy } from '../lib/interfaces/SkillCopy';

// What there is to say of a project's copy of a skill (copy) where its icon already says the state,
// at the end of a short line: "Last synced 6d ago", "Changed in the project" or "Synced 1d ago".
// Screen readers hear the state first, where the words don't start with it.
interface CopyNoteProps {
  copy: SkillCopy;
}

export function CopyNote({ copy }: CopyNoteProps) {
  const { state } = copy;
  const words = state.alone(copy);
  return (
    <span className="min-w-0 truncate text-right text-caption text-muted-foreground tabular-nums" title={words}>
      {!words.startsWith(state.label) && <span className="sr-only">{state.label}, </span>}
      {words}
    </span>
  );
}

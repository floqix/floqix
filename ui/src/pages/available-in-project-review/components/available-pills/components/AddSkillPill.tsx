import { Plus } from '@mynaui/icons-react';

// A skill (name) that Claude has and the description doesn't name yet, which a click names
// there, where the cursor is (onAdd): a grey pill 24px tall with a 12px + before its /name.
// A press keeps the cursor in the description, as in the list of the skills it names (see
// SkillList).
interface AddSkillPillProps {
  name: string;
  onAdd: () => void;
}

export function AddSkillPill({ name, onAdd }: AddSkillPillProps) {
  return (
    <button
      type="button"
      aria-label={`Add /${name} to the description`}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onAdd}
      className="flex h-6 max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-full bg-secondary pr-2 pl-1.5 text-small text-muted-foreground outline-none hover:bg-agents-pill-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Plus size={12} aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 truncate">/{name}</span>
    </button>
  );
}

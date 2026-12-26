import { BookOpen, DangerTriangle } from '@mynaui/icons-react';
import type { DemoTask } from '../lib/demoTask';

// A pill for each skill that task's description names, once each, as the app's own list of
// them has it (see SkillList), for a row that holds more: a skill with a book, and a typo or
// a name the project has no skill for with an amber warning triangle and a dashed edge.
// Clicking one puts the cursor on it in the description.
interface NamedSkillPillsProps {
  task: DemoTask;
}

export function NamedSkillPills({ task }: NamedSkillPillsProps) {
  const references = task.references();
  const named = references.filter((reference, index) => references.findIndex((each) => each.name.toLowerCase() === reference.name.toLowerCase()) === index);

  return named.map((reference) => (
    <button
      key={reference.name}
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => task.showSkill(reference.name)}
      className={`flex h-6 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-2 text-small outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${reference.status === 'skill' ? 'border-border bg-card text-foreground' : 'border-dashed border-border-strong bg-transparent text-muted-foreground'}`}
    >
      {reference.status === 'skill' ? (
        <BookOpen size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      ) : (
        <DangerTriangle size={12} aria-label={`No skill named /${reference.name} ${task.whereLabel()}`} className="shrink-0 text-caution" />
      )}
      <span className="min-w-0 truncate">/{reference.name}</span>
    </button>
  ));
}

import type { DemoTask } from '../../../lib/demoTask';
import { NamedSkillPills } from '../../NamedSkillPills';

// The skills task's description names, under it, as the app's own list has them, in its words
// too (see SkillList), but called "Named skills", as the names under the project say Skills
// as well.
interface NamedSkillsProps {
  task: DemoTask;
}

export function NamedSkills({ task }: NamedSkillsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-divider pt-2">
      <span className="mr-1 text-small font-medium text-muted-foreground">Named skills</span>
      {task.stage() === 'checking' && <span className="text-small text-passive">Loading skills…</span>}
      {task.stage() === 'offline' && (
        <span className="text-small text-passive">
          Couldn't read the skills Claude has {task.whereLabel()}.{' '}
          <button type="button" onClick={task.check} className="cursor-pointer text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover">
            Try again
          </button>
        </span>
      )}
      {task.answered() && <NamedSkillPills task={task} />}
      {task.answered() && task.references().length === 0 && (
        <span className="text-small text-passive">None named yet. Type / in the description to name one.</span>
      )}
    </div>
  );
}

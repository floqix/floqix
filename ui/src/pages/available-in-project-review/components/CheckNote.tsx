import { AvailableWords } from '../lib/availableWords';
import type { DemoTask } from '../lib/demoTask';

// What a demo says in the place of what the task's project adds until claude has said: that
// it's being checked, in light grey, or, while the project's host is offline, that it can't
// be, with Try again, in the look of the list of the task's skills (see SkillList). It calls
// the project subject, or "it" beside its name.
interface CheckNoteProps {
  task: DemoTask;
  subject?: string;
}

export function CheckNote({ task, subject }: CheckNoteProps) {
  if (task.stage() === 'checking') return <span className="text-small text-passive">{AvailableWords.summary(task, subject)}</span>;

  return (
    <span className="text-small text-muted-foreground">
      {AvailableWords.summary(task, subject)}{' '}
      <button type="button" onClick={task.check} className="cursor-pointer text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover">
        Try again
      </button>
    </span>
  );
}

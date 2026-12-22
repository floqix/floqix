import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { StatusPill } from '@/pages/tasks-review/components/StatusPill';
import type { DemoTask } from '@/pages/tasks-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-review/lib/sampleTasks';

// A task's ticket at the top of its chat, where your first message would be: where it
// stands (StatusPill), which you can change there (onStatusChange), and the project it's
// for; its title; and what to do (description). While it's to do, Start hands it to
// Claude as the chat's first message (onStart), and Claude answers under it; while it
// waits in review, Mark done says it's done.
//
// Its look: a white card across the chat's column, with the hairline edge and 12px
// corners, 16px in, its title in the 15px subtitle over what to do in the reply's 14px
// text, and its button at the bottom left.
interface TicketCardProps {
  task: DemoTask;
  onStart: () => void;
  onStatusChange: (status: DemoTask['status']) => void;
}

export function TicketCard({ task, onStart, onStatusChange }: TicketCardProps) {
  function handleStart() {
    onStart();
  }

  function handleMarkDone() {
    onStatusChange('done');
  }

  return (
    <div className="flex flex-col gap-3 rounded-[12px] border border-border bg-card px-4 pt-3 pb-4">
      <div className="flex items-center gap-2.5">
        <StatusPill status={task.status} onChange={onStatusChange} />
        <span className="text-small text-muted-foreground">Task in {SampleTasks.PROJECT}</span>
      </div>
      <div className="flex flex-col gap-1">
        <h4 className="text-subtitle text-foreground">{task.title}</h4>
        <p className="text-reply text-foreground">{task.description || 'No description.'}</p>
      </div>
      {task.status === 'todo' && (
        <div className="flex">
          <button type="button" onClick={handleStart} className={DIALOG_BUTTONS_SMALL.primary}>
            Start
          </button>
        </div>
      )}
      {task.status === 'in-review' && (
        <div className="flex">
          <button type="button" onClick={handleMarkDone} className={DIALOG_BUTTONS_SMALL.secondary}>
            Mark done
          </button>
        </div>
      )}
    </div>
  );
}

import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoSession } from '@/pages/tasks-review/lib/interfaces/DemoSession';
import type { DemoTask } from '@/pages/tasks-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-review/lib/sampleTasks';
import { DemoSessionRow } from '@/pages/tasks-review/components/DemoSessionRow';
import { StatusPill } from '@/pages/tasks-review/components/StatusPill';

// A task's ticket in a demo's panel, in the chat's place, as the Skills and Settings
// pages open there: where it stands (StatusPill), which you can change there
// (onStatusChange), and the project it's for; its title in the pages' 21px heading; and
// what to do (description). While it's to do, Start hands it to Claude (onStart); while
// it waits in review, Mark done says it's done. Given the sessions Claude worked on it in
// (sessions), it lists them under Sessions, each opening its chat (onOpenSession), as
// Jira lists a work item's agent sessions.
interface TicketPageProps {
  task: DemoTask;
  sessions?: DemoSession[];
  onStart: () => void;
  onStatusChange: (status: DemoTask['status']) => void;
  onOpenSession?: (id: number) => void;
}

export function TicketPage({ task, sessions, onStart, onStatusChange, onOpenSession }: TicketPageProps) {
  function handleStart() {
    onStart();
  }

  function handleMarkDone() {
    onStatusChange('done');
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:none]">
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-5 px-6 pt-10 pb-6">
        <div className="flex items-center gap-2.5">
          <StatusPill status={task.status} onChange={onStatusChange} />
          <span className="text-small text-muted-foreground">Task in {SampleTasks.PROJECT}</span>
        </div>
        <div className="flex flex-col gap-2">
          <h4 className="text-heading text-foreground">{task.title}</h4>
          <p className="text-body text-foreground">{task.description || 'No description.'}</p>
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
        {sessions && (
          <div className="flex flex-col gap-1.5 border-t border-divider pt-4">
            <h5 className="text-small font-medium text-muted-foreground">Sessions</h5>
            {sessions.length > 0 ? (
              <div className="-mx-1.5 flex flex-col gap-0.5">
                {sessions.map((session) => (
                  <DemoSessionRow
                    key={session.id}
                    title={session.title}
                    selected={false}
                    working={session.working}
                    unread={session.unread}
                    onOpen={() => onOpenSession?.(session.id)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-small text-muted-foreground">None yet. Start hands the task to Claude, in a session of its own under {SampleTasks.PROJECT}.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

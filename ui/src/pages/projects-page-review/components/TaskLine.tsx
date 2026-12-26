import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import type { Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';
import type { DemoSessions } from '../lib/demoSessions';

// A task on a demo's page (task), a button that opens the task's page: its status, as the Tasks
// page marks it, its name, and at its end the status in words and its ID.
interface TaskLineProps {
  demo: DemoSessions;
  task: Task;
}

export function TaskLine({ demo, task }: TaskLineProps) {
  function handleClick() {
    demo.sayOpensTask(task.name);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-1.5 text-left text-control text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <StatusIcon status={task.status} />
      <span className="min-w-0 flex-1 truncate">{task.name}</span>
      <span className="shrink-0 text-small text-muted-foreground">{TaskFields.statusLabel(task.status)}</span>
      <span className="w-8 shrink-0 text-right text-small text-passive tabular-nums">{TaskFields.displayId(task)}</span>
    </button>
  );
}

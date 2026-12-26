import type { Task } from '@/lib/bridge';

// How many of a project's tasks aren't done (tasks), or None, in light grey.
interface OpenTasksProps {
  tasks: Task[];
}

export function OpenTasks({ tasks }: OpenTasksProps) {
  return <span className={`text-small tabular-nums ${tasks.length ? 'text-foreground' : 'text-passive'}`}>{tasks.length || 'None'}</span>;
}

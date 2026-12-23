import type { Task } from '@/lib/bridge';

// The Tasks page's search: which tasks the words typed into it find.
export class TaskSearch {
  // The tasks whose name or description has the words in it (query), in any case; all
  // of them while it's empty.
  static found<T extends Task>(tasks: T[], query: string) {
    const words = query.trim().toLowerCase();
    if (!words) return tasks;
    return tasks.filter((task) => `${task.name} ${task.description}`.toLowerCase().includes(words));
  }
}

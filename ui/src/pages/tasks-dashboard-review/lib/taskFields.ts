import type { DemoTask } from './interfaces/DemoTask';
import { SampleTasks } from './sampleTasks';

// A column the Jira-style table can sort by.
export type SortColumn = 'key' | 'name' | 'project' | 'status' | 'priority' | 'created';

// The fields a task's row shows, as the demos say them: its key, its status and its
// priority, each in the order a menu lists them, and how a list sorts by them.
export class TaskFields {
  static readonly STATUSES: { value: DemoTask['status']; label: string }[] = [
    { value: 'todo', label: 'To do' },
    { value: 'doing', label: 'In progress' },
    { value: 'done', label: 'Done' },
  ];

  static readonly PRIORITIES: { value: DemoTask['priority']; label: string }[] = [
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
    { value: 'none', label: 'No priority' },
  ];

  // The key a task goes by, as an issue's does in Jira: T and its number, such as T-12.
  static key(task: DemoTask) {
    return `T-${task.id}`;
  }

  static statusLabel(status: DemoTask['status']) {
    return TaskFields.STATUSES.find((each) => each.value === status)?.label ?? '';
  }

  static priorityLabel(priority: DemoTask['priority']) {
    return TaskFields.PRIORITIES.find((each) => each.value === priority)?.label ?? '';
  }

  // The day a task was made, as a row says it, such as "Dec 18".
  static createdLabel(task: DemoTask) {
    return `Dec ${task.created}`;
  }

  // The tasks sorted by column, ascending or not; tasks alike there keep their order.
  static sorted(tasks: DemoTask[], column: SortColumn, ascending: boolean) {
    const sign = ascending ? 1 : -1;
    return [...tasks].sort((a, b) => sign * TaskFields.compare(a, b, column));
  }

  private static compare(a: DemoTask, b: DemoTask, column: SortColumn) {
    switch (column) {
      case 'key':
        return a.id - b.id;
      case 'name':
        return a.name.localeCompare(b.name);
      case 'project':
        return SampleTasks.projectName(a.projectId).localeCompare(SampleTasks.projectName(b.projectId));
      case 'status':
        return TaskFields.indexOf(TaskFields.STATUSES, a.status) - TaskFields.indexOf(TaskFields.STATUSES, b.status);
      case 'priority':
        return TaskFields.indexOf(TaskFields.PRIORITIES, a.priority) - TaskFields.indexOf(TaskFields.PRIORITIES, b.priority);
      case 'created':
        return a.created - b.created;
    }
  }

  private static indexOf<V>(options: { value: V }[], value: V) {
    return options.findIndex((each) => each.value === value);
  }
}

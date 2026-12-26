// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the chat asks you when Claude wants to delete tasks (see DeleteTasksTool),
// with each of the tasks under it, and what your Allow does. It's about the tasks it was made
// with, whatever you've changed of them by the time you answer.
import type { Task } from '../../bridge.ts';
import { TaskFields } from '../../taskFields.ts';
import type { ToolPermission } from '../interfaces/ToolPermission.main.ts';

export class TaskDeletion implements ToolPermission {
  readonly question: string;
  readonly reason = "This can't be undone.";
  readonly subject: string;
  private readonly tasks: Task[];
  private readonly deleteTasks: (tasks: Task[]) => void;

  // The deletion of tasks, at least one, which deleteTasks carries out.
  constructor(tasks: Task[], deleteTasks: (tasks: Task[]) => void) {
    this.question = tasks.length === 1 ? 'Do you want to delete this task?' : `Do you want to delete these ${tasks.length} tasks?`;
    this.subject = tasks.map(TaskFields.idAndName).join('\n');
    this.tasks = tasks;
    this.deleteTasks = deleteTasks;
  }

  allowed() {
    this.deleteTasks(this.tasks);
  }
}

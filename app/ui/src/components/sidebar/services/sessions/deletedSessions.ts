import type { Tab, Task } from '../../../../lib/bridge.ts';

// Which tasks have had their session deleted (sessionDeleted in Task), so that the Tasks
// page and a task's page can say so, rather than look as if no session had ever worked on
// the task. As the user asked, the task's status stays as it was. Its tests run it in Node,
// which finds our files by their paths, with .ts.
export class DeletedSessions {
  // The tasks (tasks), once the sessions in gone are deleted, with those they worked on
  // marked. When they worked on none, they're the same list, so the tasks aren't saved again
  // when nothing has changed.
  static marked(tasks: Task[], gone: Tab[]): Task[] {
    const workedOn = new Set(gone.map((tab) => tab.taskId));
    if (!tasks.some((task) => workedOn.has(task.id))) return tasks;
    return tasks.map((task) => (workedOn.has(task.id) ? { ...task, sessionDeleted: true } : task));
  }

  // The tasks, once Claude starts on those in started, each in a session: no longer marked.
  static unmarked(tasks: Task[], started: Task[]): Task[] {
    return tasks.map((task) => (task.sessionDeleted && started.includes(task) ? { ...task, sessionDeleted: undefined } : task));
  }
}

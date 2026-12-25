// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the task a session works on, for a session started on one (see taskId in
// Tab), which the app's own MCP server lets the session's Claude read, and set the status
// of, without naming it (see TaskFinder in app-mcp-server/).
import type { SavedTasks } from './savedTasks.main.ts';

export class SessionTask {
  // What Claude is told once its session no longer works on a task (see now).
  static readonly GONE =
    'This session works on no task any more: the user has deleted the task, or put it in another project, where another session has picked it up.';

  // The session's ID, and the tasks on the Tasks page, among which its own is.
  private readonly tabId: number;
  private readonly tasks: SavedTasks;

  private constructor(tabId: number, tasks: SavedTasks) {
    this.tabId = tabId;
    this.tasks = tasks;
  }

  // The task among tasks that the session whose ID is tabId works on, or undefined when it
  // works on none.
  static of(tabId: number, tasks: SavedTasks) {
    const task = new SessionTask(tabId, tasks);
    return task.now() ? task : undefined;
  }

  // The task as it is now, or undefined once the session no longer works on one: you've
  // deleted the task, or put it in another project and set it to To do there, which has
  // another session pick it up (see withTabsOn in sessions.ts).
  now() {
    return this.tasks.ofSession(this.tabId);
  }
}

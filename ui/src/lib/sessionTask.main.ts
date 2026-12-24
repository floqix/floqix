// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the task a session works on, for a session started on one (see taskId in
// Tab), which the app's own MCP server lets the session's Claude read and set the status
// of (see GetTaskTool and SetTaskStatusTool in app-mcp-server/). It's read from the saved
// sessions each time, as you may change the task, or delete it, while Claude works.
import type { SavedTabs, Task } from './bridge.ts';
import { TaskFields } from './taskFields.ts';

export class SessionTask {
  // What Claude is told once its session no longer works on a task (see now).
  static readonly GONE =
    'This session works on no task any more: the user has deleted the task, or put it in another project, where another session has picked it up.';

  // The session's ID, how the saved sessions are read, and how a task's status is set in
  // them (see SessionStore in sessionStore.main.ts).
  private readonly tabId: number;
  private readonly savedTabs: () => SavedTabs | undefined;
  private readonly saveStatus: (taskId: number, status: Task['status']) => void;

  private constructor(tabId: number, savedTabs: () => SavedTabs | undefined, saveStatus: (taskId: number, status: Task['status']) => void) {
    this.tabId = tabId;
    this.savedTabs = savedTabs;
    this.saveStatus = saveStatus;
  }

  // The task that the session whose ID is tabId works on, among the saved sessions, or
  // undefined when it works on none.
  static of(tabId: number, savedTabs: () => SavedTabs | undefined, saveStatus: (taskId: number, status: Task['status']) => void) {
    const task = new SessionTask(tabId, savedTabs, saveStatus);
    return task.now() ? task : undefined;
  }

  // The task as it is now, or undefined once the session no longer works on one: you've
  // deleted the task, or put it in another project and set it to To do there, which has
  // another session pick it up (see withTabsOn in sessions.ts).
  now(): Task | undefined {
    const saved = this.savedTabs();
    const taskId = saved?.tabs?.find((tab) => tab.id === this.tabId)?.taskId;
    const task = taskId === undefined ? undefined : saved?.tasks?.find((each) => each.id === taskId);
    return task && { status: 'none', priority: 'none', createdAt: 0, ...task };
  }

  // The name of the project the task is for, or "No project" for none.
  projectName() {
    return TaskFields.projectName(this.now()?.projectId ?? null, this.savedTabs()?.projects ?? []);
  }

  // Sets the task's status, for the Tasks page to show.
  setStatus(status: Task['status']) {
    const task = this.now();
    if (task && task.status !== status) this.saveStatus(task.id, status);
  }
}

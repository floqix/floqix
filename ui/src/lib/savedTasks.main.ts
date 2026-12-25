// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every task on the Tasks page, which the app's own MCP server lets the Claude
// of any session list, read and set the status of (see ListTasksTool, GetTaskTool and
// SetTaskStatusTool in app-mcp-server/). They're read from the saved sessions each time, as
// you may change a task, or delete it, while Claude works.
import type { SavedTabs, Task } from './bridge.ts';
import { TaskFields } from './taskFields.ts';

export class SavedTasks {
  // How the saved sessions are read, and how a task's status is set there, by its ID (see
  // SessionStore in sessionStore.main.ts).
  private readonly savedTabs: () => SavedTabs | undefined;
  private readonly saveStatus: (taskId: number, status: Task['status']) => void;

  constructor(savedTabs: () => SavedTabs | undefined, saveStatus: (taskId: number, status: Task['status']) => void) {
    this.savedTabs = savedTabs;
    this.saveStatus = saveStatus;
  }

  // The tasks among the saved sessions, or undefined while there are none. Tasks is a
  // feature in development, off until you turn it on in the page, which alone knows whether
  // it's on (see FeaturesInDevelopment in src/services/features-in-development/), so a
  // session's Claude hears of the Tasks page only once you've written a task there.
  static of(savedTabs: () => SavedTabs | undefined, saveStatus: (taskId: number, status: Task['status']) => void) {
    const tasks = new SavedTasks(savedTabs, saveStatus);
    return tasks.all().length > 0 ? tasks : undefined;
  }

  // Every task as it is now, in the order you keep them on the Tasks page. One saved before
  // tasks had a status and a priority has neither.
  all(): Task[] {
    return (this.savedTabs()?.tasks ?? []).map((task) => ({ status: 'none', priority: 'none', createdAt: 0, ...task }));
  }

  // The task whose ID the app shows as displayId, such as T-12, in capitals or not, as it
  // is now, or undefined when none has it.
  withDisplayId(displayId: string) {
    return this.all().find((task) => TaskFields.displayId(task) === displayId.trim().toUpperCase());
  }

  // The task that the session whose ID is tabId works on (see taskId in Tab), as it is now,
  // or undefined when it works on none.
  ofSession(tabId: number) {
    const taskId = this.savedTabs()?.tabs?.find((tab) => tab.id === tabId)?.taskId;
    return this.all().find((task) => task.id === taskId);
  }

  // The projects, for the name of the one each task is for (see TaskFields.projectName).
  projects() {
    return this.savedTabs()?.projects ?? [];
  }

  // Sets the status of task, for the Tasks page to show.
  setStatus(task: Task, status: Task['status']) {
    if (task.status !== status) this.saveStatus(task.id, status);
  }
}

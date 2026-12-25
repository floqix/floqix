// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every task on the Tasks page, which the app's own MCP server lets the Claude
// of any session list and read (see ListTasksTool and GetTaskTool in app-mcp-server/).
// They're read from the saved sessions each time, as you may change a task, or delete it,
// while Claude works.
import type { SavedTabs, Task } from './bridge.ts';
import { TaskFields } from './taskFields.ts';

export class SavedTasks {
  // How the saved sessions are read (see SessionStore in sessionStore.main.ts).
  private readonly savedTabs: () => SavedTabs | undefined;

  constructor(savedTabs: () => SavedTabs | undefined) {
    this.savedTabs = savedTabs;
  }

  // The tasks among the saved sessions, or undefined while there are none. Tasks is a
  // feature in development, off until you turn it on in the page, which alone knows whether
  // it's on (see FeaturesInDevelopment in src/services/features-in-development/), so a
  // session's Claude hears of the Tasks page only once you've written a task there.
  static of(savedTabs: () => SavedTabs | undefined) {
    const tasks = new SavedTasks(savedTabs);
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

  // The projects, for the name of the one each task is for (see TaskFields.projectName).
  projects() {
    return this.savedTabs()?.projects ?? [];
  }
}

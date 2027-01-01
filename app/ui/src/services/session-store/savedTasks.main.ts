// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every task on the Tasks page, which the app's own MCP server lets the Claude
// of any session list, read, set the status of, add to, change and, once you've allowed it,
// delete (see ListTasksTool, GetTaskTool, SetTaskStatusTool, CreateTaskTool, UpdateTaskTool and
// DeleteTasksTool in app-mcp-server/). They're read from the saved sessions each time, as you
// may change a task, or delete it, while Claude works.
import type { SessionStore } from './sessionStore.main.ts';
import type { ClaudeTaskDraft, SavedTabs, Task, TaskAuthor } from '../../lib/bridge.ts';
import type { ClaudeTaskFields } from '../../lib/interfaces/ClaudeTaskFields.ts';
import type { TaskContents } from '../../lib/interfaces/TaskContents.ts';
import { TaskFields } from '../../lib/task-fields/taskFields.ts';

// What changes of a task: each of its fields that does, as it is from then on, with
// projectId there but undefined for a task moved to no project; and what Claude may change
// of one besides its status.
type TaskChanges = Partial<TaskContents>;
export type ClaudeTaskChanges = Partial<ClaudeTaskFields>;

export class SavedTasks {
  // How the saved sessions are read, and how a task is changed there, by its ID, a new one
  // added, and tasks deleted, by their IDs (see SessionStore in sessionStore.main.ts).
  private readonly savedTabs: typeof SessionStore.savedTabs;
  private readonly saveChanges: (taskId: number, changes: TaskChanges) => void;
  private readonly saveNew: (task: Task) => void;
  private readonly saveWithout: (taskIds: number[]) => void;

  constructor(
    savedTabs: typeof SessionStore.savedTabs,
    saveChanges: (taskId: number, changes: TaskChanges) => void,
    saveNew: (task: Task) => void,
    saveWithout: (taskIds: number[]) => void,
  ) {
    this.savedTabs = savedTabs;
    this.saveChanges = saveChanges;
    this.saveNew = saveNew;
    this.saveWithout = saveWithout;
  }

  // The saved sessions (saved) with task, one that create has just made, after the others. Its
  // ID is the next one there, unless you've created a task in the same moment, which has that
  // ID already: then it gets the one after, as the page gives it too (see
  // ItemFactory.taskFromClaude).
  static withNew(saved: SavedTabs, task: Task): SavedTabs {
    const id = Math.max(task.id, saved.nextTaskId ?? 1);
    return { ...saved, tasks: [...(saved.tasks ?? []), { ...task, id }], nextTaskId: id + 1 };
  }

  // The saved sessions (saved) with the task whose ID is taskId changed (changes).
  static withChanged(saved: SavedTabs, taskId: number, changes: TaskChanges): SavedTabs {
    return { ...saved, tasks: saved.tasks?.map((task) => (task.id === taskId ? { ...task, ...changes } : task)) };
  }

  // The saved sessions (saved) without the tasks whose IDs are taskIds.
  static without(saved: SavedTabs, taskIds: number[]): SavedTabs {
    return { ...saved, tasks: saved.tasks?.filter((task) => !taskIds.includes(task.id)) };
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

  // The task that the session whose ID is tabId has created just as draft has it, while it
  // isn't done yet, or undefined when there's none.
  createdAs(draft: ClaudeTaskDraft, tabId: number) {
    return this.all().find(
      ({ name, description, projectId, status, createdBy }) =>
        createdBy?.tabId === tabId && status !== 'done' && name === draft.name && description === draft.description && projectId === draft.projectId,
    );
  }

  // Creates the task that the Claude of the session whose ID is tabId has written (draft), for
  // the Tasks page to show after the others, with no status or priority, and gives it back.
  create(draft: ClaudeTaskDraft, tabId: number): Task {
    const id = this.savedTabs()?.nextTaskId ?? 1;
    const task: Task = { ...draft, id, status: 'none', priority: 'none', createdAt: Date.now(), createdBy: this.author(tabId) };
    this.saveNew(task);
    return task;
  }

  // Changes task as the Claude of the session whose ID is tabId has it (changes), for the
  // Tasks page to show. A task of yours whose name or description that changes keeps the
  // session, so it says that its words aren't all yours. One that a Claude created says so
  // already.
  change(task: Task, changes: ClaudeTaskChanges, tabId: number) {
    const rewords = changes.name !== undefined || changes.description !== undefined;
    this.saveChanges(task.id, rewords && !task.createdBy ? { ...changes, changedBy: this.author(tabId) } : changes);
  }

  // Sets the status of task, for the Tasks page to show.
  setStatus(task: Task, status: string) {
    if (task.status !== status) this.saveChanges(task.id, { status });
  }

  // Deletes tasks, for the Tasks page to show without them.
  delete(tasks: Task[]) {
    this.saveWithout(tasks.map((task) => task.id));
  }

  // The session whose ID is tabId, as a task that its Claude has written keeps it.
  private author(tabId: number): TaskAuthor {
    const title = this.savedTabs()?.tabs.find((tab) => tab.id === tabId)?.title ?? `Session ${tabId}`;
    return { tabId, title };
  }
}

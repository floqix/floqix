// What the tests give SavedTasks, AllSessions and SavedProjectAccess in place of the
// sessions the app has saved, which only SessionStore can read, as it needs Electron: two
// sessions, kept in memory, the first on no task (ON_NO_TASK) and the second on T-12
// (ON_TASK), which is the only task until a test adds others.
import { AllSessions } from './allSessions.main.ts';
import type { Host, Project, ProjectAccess, SavedTab, SavedTabs, SavedTask, Task, TaskContents } from './bridge.ts';
import type { NamedProject } from './interfaces/NamedProject.ts';
import type { NamedTask } from './interfaces/NamedTask.ts';
import type { ConversationNow } from './interfaces/ConversationNow.main.ts';
import { SavedProjectAccess } from './savedProjectAccess.main.ts';
import { SavedTasks } from './savedTasks.main.ts';
import { SessionTask } from './sessionTask.main.ts';

export class MockSavedTabs {
  // The sessions' IDs.
  static readonly ON_NO_TASK = 2;
  static readonly ON_TASK = 3;

  // The saved sessions as they are now, which a test may change, as you do in the app.
  saved: SavedTabs;

  // What isn't saved with them: the IDs of the sessions Claude works in, of those where only
  // a command or subagent works on in the background, and of those it waits on you in, what
  // has been said in a session, by its ID, and the app's connection to each host it keeps one
  // to, by the host's ID (see addHost).
  working: number[] = [];
  withBackgroundWork: number[] = [];
  asking: number[] = [];
  readonly conversations = new Map<number, ConversationNow>();
  private readonly connections = new Map<number, ReturnType<AllSessions['connectionTo']>>();

  // T-12 is in progress, with a name, a description, a project and a priority, unless a
  // test gives it others (task).
  constructor(task: Partial<Task> = {}) {
    this.saved = {
      tabs: [
        { id: MockSavedTabs.ON_NO_TASK, title: 'Session 2' },
        { id: MockSavedTabs.ON_TASK, title: 'Water the tomatoes', projectId: 1, taskId: 12 },
      ],
      selectedId: MockSavedTabs.ON_NO_TASK,
      nextId: 4,
      projects: [{ id: 1, name: 'Garden', path: '/projects/garden', open: true }],
      nextProjectId: 2,
      tasks: [{ id: 12, name: 'Water the tomatoes', description: 'The south bed first.', projectId: 1, status: 'doing', priority: 'high', createdAt: 0, ...task }],
      nextTaskId: 13,
    };
  }

  // Adds a task after the others, as you do on the Tasks page, with no description and no
  // project, and as one saved before tasks had a status and a priority, unless it's given
  // them (task).
  addTask(task: Partial<SavedTask> & NamedTask) {
    this.saved = { ...this.saved, tasks: [...(this.saved.tasks ?? []), { description: '', ...task }] };
  }

  // Adds a session after the others, in no project unless it's given one (session).
  addSession(session: SavedTab) {
    this.saved = { ...this.saved, tabs: [...this.saved.tabs, { ...session }] };
  }

  // Adds a project after the others, on the local machine unless it's given a host (project).
  addProject(project: Partial<Project> & NamedProject) {
    this.saved = { ...this.saved, projects: [...this.saved.projects, { path: `/projects/${project.id}`, open: true, ...project }] };
  }

  // Adds a host after the others, with the app's connection to it: its status, and when it
  // dropped (offlineSince), if it did. The app keeps none to a host for the status 'none'.
  addHost(host: Host, status = 'connected', offlineSince?: number) {
    this.saved = { ...this.saved, hosts: [...(this.saved.hosts ?? []), host] };
    if (status !== 'none') this.connections.set(host.id, { status: () => status, offlineSince: () => offlineSince });
  }

  // Every session, as any session has them.
  allSessions() {
    const activityOf = (tabId: number) => ({
      working: this.working.includes(tabId),
      hasBackgroundWork: this.withBackgroundWork.includes(tabId),
      asking: this.asking.includes(tabId),
    });
    return new AllSessions(
      () => this.saved,
      activityOf,
      (hostId) => this.connections.get(hostId),
      (tabId) => this.conversations.get(tabId) ?? { messages: [] },
    );
  }

  // Which projects' sessions may read those in another: none, until something allows it.
  projectAccess() {
    return new SavedProjectAccess(() => this.saved, this.saveAccess);
  }

  // Every task, as any session has them.
  savedTasks() {
    return new SavedTasks(() => this.saved, this.saveTaskChanges, this.saveNewTask, this.saveWithoutTasks);
  }

  // The task that the session whose ID is tabId works on, or undefined for none.
  taskOf(tabId: number) {
    return SessionTask.of(tabId, this.savedTasks());
  }

  // T-12, as the session on it has it.
  sessionTask() {
    const task = this.taskOf(MockSavedTabs.ON_TASK);
    if (!task) throw new Error('The session works on no task.');
    return task;
  }

  // The status of each task, in turn.
  statuses() {
    return this.saved.tasks?.map((task) => task.status);
  }

  private readonly saveAccess = (access: ProjectAccess) => {
    this.saved = { ...this.saved, projectAccess: [...(this.saved.projectAccess ?? []), access] };
  };

  private readonly saveTaskChanges = (taskId: number, changes: Partial<TaskContents>) => {
    this.saved = SavedTasks.withChanged(this.saved, taskId, changes);
  };

  private readonly saveNewTask = (task: Task) => {
    this.saved = SavedTasks.withNew(this.saved, task);
  };

  private readonly saveWithoutTasks = (taskIds: number[]) => {
    this.saved = SavedTasks.without(this.saved, taskIds);
  };
}

// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the null that stands for no project in the saved sessions' file (see SessionStore
// in sessionStore.main.ts). In the app, a tab, a task, the task you're writing and what you've
// let a project's sessions read leave out a project that they don't have (projectId,
// readerId). In the file each has null for it, as every version up to 1.8.0 wrote it. Go back
// (see RecentVersions) has one of those open the file this version saved, and each drops a
// task, the task you're writing or an access that has no such field, then saves the rest.
import type { SavedTabs } from '../../lib/bridge.ts';

export class NoProjectNulls {
  // What JSON.parse makes of each value it reads (value, under key): none, which leaves it
  // out, for a project's ID that's null, and the value itself for anything else.
  static readonly reviver = (key: string, value: unknown) => ((key === 'projectId' || key === 'readerId') && value === null ? undefined : value);

  // What the file holds of the sessions as they are in the app (saved): the same, with null
  // for each project left out.
  static putBack(saved: SavedTabs) {
    const { tabs, tasks, taskDraft, projectAccess } = saved;
    return {
      ...saved,
      tabs: tabs.map((tab) => ({ ...tab, projectId: tab.projectId ?? null })),
      tasks: tasks?.map((task) => ({ ...task, projectId: task.projectId ?? null })),
      taskDraft: taskDraft && { ...taskDraft, projectId: taskDraft.projectId ?? null },
      projectAccess: projectAccess?.map(({ readerId, projectId }) => ({ readerId: readerId ?? null, projectId: projectId ?? null })),
    };
  }
}

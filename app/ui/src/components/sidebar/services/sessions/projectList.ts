// The list of projects, with a change made to it, and the tasks that are for them once some
// of them go. Its test runs it in Node, which finds our files by their paths, with .ts.
import type { Project, TaskDraft } from '../../../../lib/bridge.ts';

export class ProjectList {
  // The projects, with the one whose ID is projectId opened if it's folded, to show a tab
  // in it, a new one or one you open from outside the sidebar. A tab in no project
  // (projectId left out) has nothing to open, and they're the same list when there's nothing
  // to open.
  static withOpen(projects: Project[], projectId?: number) {
    if (!projects.some((project) => project.id === projectId && !project.open)) return projects;
    return projects.map((project) => (project.id === projectId ? { ...project, open: true } : project));
  }

  // The tasks, or the one you're writing, with those for any of the projects whose IDs are
  // ids, which are going, in no project. When there are none, they're the same list.
  static tasksWithout<T extends TaskDraft>(tasks: T[], ids: number[]) {
    const forThem = (task: T) => task.projectId !== undefined && ids.includes(task.projectId);
    return tasks.some(forThem) ? tasks.map((task) => (forThem(task) ? { ...task, projectId: undefined } : task)) : tasks;
  }

  // The ID of the project that Claude has a task be for (projectId): undefined, for none,
  // when you've just deleted that project, which leaves it out of projects.
  static idForTask(projects: Project[], projectId?: number) {
    return projects.some((project) => project.id === projectId) ? projectId : undefined;
  }
}

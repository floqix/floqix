import type { Project, Task } from '../../../../lib/bridge.ts';
import { ProjectGroup } from '../projectGroup.ts';
import { TaskGrouping } from '../taskGrouping.ts';
import { TaskRows } from '../taskRows.ts';

// Grouping by project: a group for each project, in the sidebar's order (projects), then
// No project, for the tasks in none, or in one that's gone.
export class ProjectGrouping extends TaskGrouping {
  readonly label = 'Project';

  groups(tasks: Task[], projects: Project[]) {
    const inProjects = projects.map((project) => new ProjectGroup(tasks.filter((task) => TaskRows.projectIdOf(task, projects) === project.id), project.id));
    const inNone = new ProjectGroup(tasks.filter((task) => TaskRows.projectIdOf(task, projects) === undefined));
    return [...inProjects, inNone].filter((group) => group.tasks.length > 0);
  }
}

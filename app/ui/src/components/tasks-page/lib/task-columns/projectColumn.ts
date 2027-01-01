import type { Project, Task } from '../../../../lib/bridge.ts';
import { TaskFields } from '../../../../lib/task-fields/taskFields.ts';
import { TaskColumn } from '../taskColumn.ts';
import { TaskRows } from '../taskRows.ts';

// The column of the projects the tasks are for, which sorts them by the projects' names,
// with the tasks in no project after them.
export class ProjectColumn extends TaskColumn {
  readonly key = 'project';
  readonly label = 'Project';

  compare(a: Task, b: Task, projects: Project[]) {
    const first = TaskRows.projectIdOf(a, projects);
    const second = TaskRows.projectIdOf(b, projects);
    if (first === undefined || second === undefined) return Number(first === undefined) - Number(second === undefined);
    return TaskFields.projectName(projects, first).localeCompare(TaskFields.projectName(projects, second));
  }
}

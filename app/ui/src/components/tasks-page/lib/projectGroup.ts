import type { Project, Task } from '../../../lib/bridge.ts';
import { TaskFields } from '../../../lib/task-fields/taskFields.ts';
import { HeadedTaskGroup } from './headedTaskGroup.ts';

// The rows of the tasks in one project (projectId), or in none, under No project, where
// it's left out, as Group by Project has them.
export class ProjectGroup extends HeadedTaskGroup {
  readonly projectId?: number;

  constructor(tasks: Task[], projectId?: number) {
    super(projectId === undefined ? 'none' : String(projectId), tasks);
    this.projectId = projectId;
  }

  label(projects: Project[]) {
    return TaskFields.projectName(projects, this.projectId);
  }
}

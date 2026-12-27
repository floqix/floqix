import type { Project, Task } from '../../../lib/bridge.ts';
import type { TaskGroup } from './taskGroup.ts';

// What the Tasks page's rows can be grouped by, as Group by offers it (see TaskGroupings,
// which lists them): its name in the menu (label), and the groups it puts the tasks in.
export abstract class TaskGrouping {
  abstract readonly label: string;

  // The tasks in groups, with projects the sidebar's, leaving out the groups with none in
  // them.
  abstract groups(tasks: Task[], projects: Project[]): TaskGroup[];
}

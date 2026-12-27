import type { TaskGrouping } from '../taskGrouping.ts';
import { NoGrouping } from './noGrouping.ts';
import { ProjectGrouping } from './projectGrouping.ts';
import { StatusGrouping } from './statusGrouping.ts';

// What Group by offers on the Tasks page (see TaskGrouping), in the order its menu lists
// them, None first, which the page starts with.
export class TaskGroupings {
  static readonly NONE: TaskGrouping = new NoGrouping();
  static readonly STATUS: TaskGrouping = new StatusGrouping();
  static readonly PROJECT: TaskGrouping = new ProjectGrouping();

  static readonly ALL: TaskGrouping[] = [TaskGroupings.NONE, TaskGroupings.STATUS, TaskGroupings.PROJECT];
}

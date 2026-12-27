import type { Task } from '../../../../lib/bridge.ts';
import { TaskGroup } from '../taskGroup.ts';
import { TaskGrouping } from '../taskGrouping.ts';

// No grouping: every task in one group, under no heading.
export class NoGrouping extends TaskGrouping {
  readonly label = 'None';

  groups(tasks: Task[]) {
    return [new TaskGroup('all', tasks)];
  }
}

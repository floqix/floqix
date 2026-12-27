import type { Task } from '../../../../lib/bridge.ts';
import { TaskColumn } from '../taskColumn.ts';

// The column of the tasks' names, which sorts them in alphabetical order.
export class NameColumn extends TaskColumn {
  readonly key = 'name';
  readonly label = 'Name';

  compare(a: Task, b: Task) {
    return a.name.localeCompare(b.name);
  }
}

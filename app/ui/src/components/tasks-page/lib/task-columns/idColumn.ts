import type { Task } from '../../../../lib/bridge.ts';
import { TaskColumn } from '../taskColumn.ts';

// The column of the tasks' IDs, which sorts them from the first created.
export class IdColumn extends TaskColumn {
  readonly key = 'id';
  readonly label = 'ID';

  compare(a: Task, b: Task) {
    return a.id - b.id;
  }
}

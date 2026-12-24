import type { SortColumn } from './taskRows.ts';

// The columns of the Tasks page's table: the checkbox's, then those of a task's fields,
// in order, each with the name in its column header (label). ColumnLayout says how wide
// those are.
export class TaskColumns {
  static readonly CHECKBOX_WIDTH = 36;

  static readonly ALL: { column: SortColumn; label: string }[] = [
    { column: 'key', label: 'Key' },
    { column: 'name', label: 'Task' },
    { column: 'project', label: 'Project' },
    { column: 'status', label: 'Status' },
    { column: 'priority', label: 'Priority' },
    { column: 'created', label: 'Created' },
  ];

  // How many columns a row across the whole table spans, the checkbox's included.
  static readonly SPAN = TaskColumns.ALL.length + 1;
}

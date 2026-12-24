import type { SortColumn } from './taskRows.ts';

// The columns of the Tasks page's table: the checkbox's, then those of a task's fields,
// in order, each with the name in its column header (label). ColumnLayout says how wide
// those are.
//
// As the user asked, everything in the table lines up on them. A field's column header
// starts where its cells do, 6px into the column, whether they start with text or with an
// icon, as text and IDs are read from their left. What spans the table, a group's heading
// and the row that adds tasks, keeps to the same lines: its icon is centred under the
// checkboxes, and its words start where a field does.
export class TaskColumns {
  static readonly CHECKBOX_WIDTH = 32;

  static readonly ALL: { column: SortColumn; label: string }[] = [
    { column: 'id', label: 'ID' },
    { column: 'name', label: 'Task' },
    { column: 'project', label: 'Project' },
    { column: 'status', label: 'Status' },
    { column: 'priority', label: 'Priority' },
    { column: 'created', label: 'Created' },
  ];

  // How many columns a row across the whole table spans, the checkbox's included.
  static readonly SPAN = TaskColumns.ALL.length + 1;
}

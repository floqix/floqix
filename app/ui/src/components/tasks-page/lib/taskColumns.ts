import type { SortColumn } from './taskRows.ts';

// The columns of the Tasks page's table: the checkbox's, then those of a task's fields
// and of the session that picked it up, in order, each with the name in its column header
// (label), and the ⋮ menu's. ColumnLayout says how wide those with a name are.
//
// As the user asked, everything in the table lines up on them. A column header starts
// where its cells do, 6px into the column, whether they start with text, an icon or a
// button, as text and IDs are read from their left. What spans the table, a group's heading
// and the row that adds tasks, keeps to the same lines: its icon is centred under the
// checkboxes, and its words start where a field does. The checkboxes and the ⋮s are each in
// the middle of a column as wide as the other's, so they sit as far in from the table's
// two edges.
export class TaskColumns {
  static readonly CHECKBOX_WIDTH = 32;
  static readonly MENU_WIDTH = 32;

  static readonly ALL: { column: SortColumn; label: string }[] = [
    { column: 'id', label: 'ID' },
    { column: 'name', label: 'Name' },
    { column: 'project', label: 'Project' },
    { column: 'status', label: 'Status' },
    { column: 'priority', label: 'Priority' },
    { column: 'session', label: 'Session' },
  ];

  // How many columns a row across the whole table spans, the checkbox's and the menu's
  // included.
  static readonly SPAN = TaskColumns.ALL.length + 2;

  // The name in a column's header.
  static labelOf(column: SortColumn) {
    return TaskColumns.ALL.find((each) => each.column === column)?.label ?? '';
  }
}

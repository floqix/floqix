import type { TaskColumnWidths } from '../../../../lib/interfaces/TaskColumnWidths.ts';
import { TaskColumns } from '../../../../lib/task-columns/taskColumns.ts';
import type { TaskColumn } from '../../../../lib/taskColumn.ts';

// The widths you've chosen, by dragging the edges between the column headers. A column
// without one has its default width, and the names' never has one, as it takes what's
// left.
export type ChosenWidths = Partial<TaskColumnWidths>;

// How the Tasks page's table shares out its width among its columns, so that it always
// fits the page: each has the width you've chosen, or its default, and the tasks' names
// take what the others leave. When that's too little to read a name, the others give
// width back to the names, from the nearest to them on. It also works out what a drag of
// the edge between two column headers chooses (dragged).
export class ColumnLayout {
  // The narrowest each column goes: room for its column header, with the arrow that shows
  // while the table is sorted by it well clear of the next one, about 11px, or it would
  // look like that one's; for a few words of a name; and for the Open button in Session,
  // which has no words to give up.
  private static readonly NARROWEST: TaskColumnWidths = { id: 40, name: 80, project: 68, status: 64, priority: 68, session: 80 };

  // The widest each column goes by dragging its edge. Past its default, which is already
  // room for its longest text with the gap after it, a column of short words that don't
  // change, such as ID, Status and Priority, only gains an empty space that the names pay
  // for, so each goes about 32px past it. Session, as wide as its button, can't be
  // widened at all. Project holds names of any length, so it goes as far as a long one
  // takes. The names have no widest: they take what's left.
  private static readonly WIDEST: TaskColumnWidths = { id: 80, name: Infinity, project: 320, status: 132, priority: 128, session: 80 };

  // The narrowest the widths you choose may take the names: room for a name of about four
  // words, or what the default widths leave them where that's less, in a narrow table, so
  // the widths you choose never leave the names less than the defaults would. At their
  // narrowest, 80px, a name is a word or two, cut off, which is for a narrow window alone.
  private static readonly READABLE_NAME = 200;

  // Each column's width, 0 for one that's hidden. Such a column stays in the
  // table, as the rows that span all of it would make an empty column in its place.
  private readonly widths: TaskColumnWidths;
  // The narrowest the names go in this table (see READABLE_NAME).
  private readonly nameFloor: number;

  private constructor(widths: TaskColumnWidths, nameFloor: number) {
    this.widths = widths;
    this.nameFloor = nameFloor;
  }

  // The layout of a table this wide (table), with the widths you've chosen (chosen).
  static fitting(table: number, chosen: ChosenWidths) {
    const defaults = ColumnLayout.defaults(table);
    const nameFloor = Math.max(ColumnLayout.NARROWEST.name, Math.min(ColumnLayout.READABLE_NAME, ColumnLayout.nameIn(table, defaults)));
    const widths = { ...defaults };
    for (const column of TaskColumns.ALL) {
      if (widths[column.key] > 0) widths[column.key] = Math.min(chosen[column.key] ?? widths[column.key], ColumnLayout.WIDEST[column.key]);
    }
    const layout = new ColumnLayout({ ...widths, name: ColumnLayout.nameIn(table, widths) }, nameFloor);
    return layout.widened(TaskColumns.NAME, nameFloor, [...layout.after(TaskColumns.NAME), ...layout.before(TaskColumns.NAME)]);
  }

  // The widths chosen as saved, or none when it's undefined. What's saved may be anything, so
  // only what can be a column's width is taken.
  static chosenIn(saved: unknown): ChosenWidths {
    const chosen: ChosenWidths = {};
    const entries = new Map<string, unknown>(Object.entries(saved ?? {}));
    for (const column of TaskColumns.ALL) {
      const width = entries.get(column.key);
      if (column === TaskColumns.NAME || typeof width !== 'number') continue;
      if (Number.isInteger(width) && width >= ColumnLayout.NARROWEST[column.key]) chosen[column.key] = Math.min(width, ColumnLayout.WIDEST[column.key]);
    }
    return chosen;
  }

  widthOf(column: TaskColumn) {
    return this.widths[column.key];
  }

  // Whether the table shows column, rather than hides it. The names always
  // show, however little room there is.
  shows(column: TaskColumn) {
    return column === TaskColumns.NAME || this.widths[column.key] > 0;
  }

  // The column after column's edge, or undefined when it has no edge to drag: the last one
  // shown, whose edge is the table's own, and one that's hidden.
  next(column: TaskColumn) {
    return this.shows(column) ? this.after(column)[0] : undefined;
  }

  // The widths that dragging the edge after column chooses, once the pointer has taken the
  // column to the width to: those of the columns it changes. The edge goes with the
  // pointer, but no column goes past its widest, nor the names under their floor. On its
  // way right, the columns after it make room for the column, from the nearest on, each
  // down to its narrowest, and when they have none left to give, the names do. On its way
  // left, the next column widens, into the room of the column first, then of the names,
  // then of the columns before it; once the next column is at its widest, the column goes
  // on narrowing, down to its own narrowest, and the names take what it gives up.
  dragged(column: TaskColumn, to: number): ChosenWidths {
    const next = this.next(column);
    if (!next) return {};
    const by = to - this.widths[column.key];
    const moved =
      by > 0
        ? this.widened(column, Math.min(to, ColumnLayout.WIDEST[column.key]), [...this.after(column), TaskColumns.NAME])
        : this.widened(next, Math.min(this.widths[next.key] - by, ColumnLayout.WIDEST[next.key]), [column, TaskColumns.NAME, ...this.before(column)]).narrowed(column, to);
    return moved.changedFrom(this);
  }

  // Each column's default width in a table this wide, the names' yet to be worked out.
  // Each leaves the same gap, about 19px, between its longest text, such as In progress,
  // and the next column's, but for Session, which is as wide as its button takes. So that
  // the names have room to be read, ID is hidden where the table is narrower than 42rem,
  // Status and Priority are at their narrowest, with room for their icons alone, where it's
  // narrower than 40rem, Priority is hidden where it's narrower than 30rem, and Project has
  // room for a project's name without its folder where it's narrower than 28rem. The cells
  // of a column hide where it does (see TaskRow and FieldCells).
  private static defaults(table: number): TaskColumnWidths {
    const words = table >= 640;
    const { status, priority, session } = ColumnLayout.NARROWEST;
    return {
      id: table >= 672 ? 48 : 0,
      name: 0,
      project: table >= 448 ? 96 : 76,
      status: words ? 100 : status,
      priority: words ? 96 : table >= 480 ? priority : 0,
      session,
    };
  }

  // This layout with column widened to the width to, as far as the others (from) can make
  // room for it: each gives what it has over its narrowest, one after another.
  private widened(column: TaskColumn, to: number, from: TaskColumn[]) {
    const widths = { ...this.widths };
    for (const each of from) {
      const given = Math.max(0, Math.min(to - widths[column.key], widths[each.key] - this.narrowest(each)));
      widths[each.key] -= given;
      widths[column.key] += given;
    }
    return new ColumnLayout(widths, this.nameFloor);
  }

  // This layout with column narrowed to the width to, but no narrower than its narrowest,
  // and the names given what it gives up.
  private narrowed(column: TaskColumn, to: number) {
    if (column === TaskColumns.NAME) return this;
    const given = Math.max(0, this.widths[column.key] - Math.max(to, ColumnLayout.NARROWEST[column.key]));
    return new ColumnLayout({ ...this.widths, [column.key]: this.widths[column.key] - given, name: this.widths.name + given }, this.nameFloor);
  }

  // The narrowest column goes in this table: the names' floor for theirs.
  private narrowest(column: TaskColumn) {
    return column === TaskColumns.NAME ? this.nameFloor : ColumnLayout.NARROWEST[column.key];
  }

  // What's left for the names in a table this wide (table), with the other columns as
  // wide as widths has them.
  private static nameIn(table: number, widths: TaskColumnWidths) {
    const others = TaskColumns.ALL.reduce(
      (sum, column) => sum + (column === TaskColumns.NAME ? 0 : widths[column.key]),
      TaskColumns.CHECKBOX_WIDTH + TaskColumns.MENU_WIDTH,
    );
    return Math.floor(table - others);
  }

  // The widths here that aren't as they were in before, but for the names'.
  private changedFrom(before: ColumnLayout): ChosenWidths {
    const changed: ChosenWidths = {};
    for (const column of TaskColumns.ALL) {
      if (column !== TaskColumns.NAME && this.widths[column.key] !== before.widths[column.key]) changed[column.key] = this.widths[column.key];
    }
    return changed;
  }

  // The columns shown after column, and before it, the nearest first.
  private after(column: TaskColumn) {
    const shown = this.shown();
    return shown.slice(shown.indexOf(column) + 1);
  }

  private before(column: TaskColumn) {
    const shown = this.shown();
    return shown.slice(0, shown.indexOf(column)).reverse();
  }

  private shown() {
    return TaskColumns.ALL.filter((column) => this.shows(column));
  }
}

import { TaskColumns } from '../../../../lib/taskColumns.ts';
import type { SortColumn } from '../../../../lib/taskRows.ts';

// A width in px for each column of the Tasks page's table.
type Widths = Record<SortColumn, number>;

// The widths you've chosen, by dragging the edges between the column headers. A column
// without one has its default width, and the names' never has one, as it takes what's
// left.
export type ChosenWidths = Partial<Widths>;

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
  private static readonly NARROWEST: Widths = { id: 40, name: 80, project: 68, status: 64, priority: 68, session: 80 };

  // Each column's width, 0 for one that's hidden. Such a column stays in the
  // table, as the rows that span all of it would make an empty column in its place.
  private readonly widths: Widths;

  private constructor(widths: Widths) {
    this.widths = widths;
  }

  // The layout of a table this wide (table), with the widths you've chosen (chosen).
  static fitting(table: number, chosen: ChosenWidths) {
    const widths = ColumnLayout.defaults(table);
    for (const { column } of TaskColumns.ALL) {
      if (widths[column] > 0) widths[column] = chosen[column] ?? widths[column];
    }
    const others = Object.values(widths).reduce((sum, width) => sum + width, TaskColumns.CHECKBOX_WIDTH + TaskColumns.MENU_WIDTH);
    const layout = new ColumnLayout({ ...widths, name: Math.floor(table - others) });
    return layout.widened('name', ColumnLayout.NARROWEST.name, [...layout.after('name'), ...layout.before('name')]);
  }

  // The widths chosen as saved, the text localStorage holds, or none for null. What's
  // there may be anything, so only what can be a column's width is taken.
  static chosenIn(saved: string | null): ChosenWidths {
    const chosen: ChosenWidths = {};
    try {
      const parsed: unknown = JSON.parse(saved ?? '{}');
      const entries = new Map<string, unknown>(Object.entries(parsed ?? {}));
      for (const { column } of TaskColumns.ALL) {
        const width = entries.get(column);
        if (column === 'name' || typeof width !== 'number') continue;
        if (Number.isInteger(width) && width >= ColumnLayout.NARROWEST[column]) chosen[column] = width;
      }
    } catch {
      // It isn't JSON, so it holds no widths.
    }
    return chosen;
  }

  widthOf(column: SortColumn) {
    return this.widths[column];
  }

  // Whether the table shows column, rather than hides it. The names always
  // show, however little room there is.
  shows(column: SortColumn) {
    return column === 'name' || this.widths[column] > 0;
  }

  // The column after column's edge, or undefined when it has no edge to drag: the last one
  // shown, whose edge is the table's own, and one that's hidden.
  next(column: SortColumn): SortColumn | undefined {
    return this.shows(column) ? this.after(column)[0] : undefined;
  }

  // The widths that dragging the edge after column chooses, once the pointer has taken the
  // column to the width to: those of the columns it changes. The edge goes with the
  // pointer. On its way right, the columns after it make room for the column, from the
  // nearest on, each down to its narrowest, and when they have none left to give, the
  // names do. On its way left, the next column widens, into the room of the column first,
  // then of the names, then of the columns before it.
  dragged(column: SortColumn, to: number): ChosenWidths {
    const next = this.next(column);
    if (!next) return {};
    const by = to - this.widths[column];
    const moved =
      by > 0
        ? this.widened(column, to, [...this.after(column), 'name'])
        : this.widened(next, this.widths[next] - by, [column, 'name', ...this.before(column)]);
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
  private static defaults(table: number): Widths {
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
  private widened(column: SortColumn, to: number, from: SortColumn[]) {
    const widths = { ...this.widths };
    for (const each of from) {
      const given = Math.max(0, Math.min(to - widths[column], widths[each] - ColumnLayout.NARROWEST[each]));
      widths[each] -= given;
      widths[column] += given;
    }
    return new ColumnLayout(widths);
  }

  // The widths here that aren't as they were in before, but for the names'.
  private changedFrom(before: ColumnLayout): ChosenWidths {
    const changed: ChosenWidths = {};
    for (const { column } of TaskColumns.ALL) {
      if (column !== 'name' && this.widths[column] !== before.widths[column]) changed[column] = this.widths[column];
    }
    return changed;
  }

  // The columns shown after column, and before it, the nearest first.
  private after(column: SortColumn) {
    const shown = this.shown();
    return shown.slice(shown.indexOf(column) + 1);
  }

  private before(column: SortColumn) {
    const shown = this.shown();
    return shown.slice(0, shown.indexOf(column)).reverse();
  }

  private shown() {
    return TaskColumns.ALL.map((each) => each.column).filter((column) => this.shows(column));
  }
}

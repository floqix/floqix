import { useRef } from 'react';
import type { Checkbox as RadixCheckbox } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import { Edges } from '@/components/common/lib/edge/edges';
import { ResizeHandle } from '@/components/common/ResizeHandle';
import { SortButton } from '@/components/common/SortButton';
import { TaskColumns } from '@/components/tasks-page/lib/task-columns/taskColumns';
import type { TaskSort } from '@/components/tasks-page/lib/interfaces/TaskSort';
import type { TaskColumn } from '@/components/tasks-page/lib/taskColumn';
import { ColumnWidths } from './lib/column-widths/columnWidths';

// The column headers of the Tasks page's table, which also say how wide its columns are.
// First comes the checkbox that selects every row (onSelectAll), checked once as many are
// selected (selected) as there are (shown), and with a dash while only some are; then
// each column's name (SortButton), which sorts the rows by it, then the other way, as
// Jira's list does, and then no more, which puts the tasks back in the order you dragged
// them into (sort, onSort); and over the ⋮s, nothing to see, only a name for screen
// readers.
//
// On the edge between two headers is a resize handle (ResizeHandle), as on a panel's:
// drag it to resize the columns on both sides of it, or double-click it to put the two
// back to their default widths. The table goes on fitting the page, so one column widens
// into the others' room, and the widths are remembered between runs (see ColumnWidths).
// They're kept here rather than in the page, so a drag draws only the column headers
// again, however many rows there are.
//
// Its look: 36px tall over a hairline, staying at the table's top as the rows scroll.
interface ColumnHeadersProps {
  shown: number;
  selected: number;
  sort?: TaskSort;
  onSelectAll: (checked: RadixCheckbox.CheckedState) => void;
  onSort: (column: TaskColumn) => void;
}

export function ColumnHeaders({ shown, selected, sort, onSelectAll, onSort }: ColumnHeadersProps) {
  const header = useRef<HTMLTableSectionElement>(null);
  const widths = ColumnWidths.useColumnWidths(header);
  const layout = widths.layout();
  const allSelected = shown > 0 && selected === shown;

  return (
    <>
      <colgroup>
        <col style={{ width: TaskColumns.CHECKBOX_WIDTH }} />
        {/* The names' column has no width of its own, so it takes all that's left, down to
            a fraction of a pixel. */}
        {TaskColumns.ALL.map((column) => (
          <col key={column.key} style={{ width: column === TaskColumns.NAME ? undefined : layout.widthOf(column) }} />
        ))}
        <col style={{ width: TaskColumns.MENU_WIDTH }} />
      </colgroup>
      <thead ref={header} className="sticky top-0 z-10 bg-background">
        <tr className="h-9 border-b border-border">
          <th className="font-normal">
            <span className="flex justify-center">
              <Checkbox
                checked={allSelected ? true : selected > 0 ? 'indeterminate' : false}
                disabled={shown === 0}
                onCheckedChange={onSelectAll}
                aria-label="Select every task shown"
              />
            </span>
          </th>
          {TaskColumns.ALL.map((column) => (
            <th
              key={column.key}
              aria-sort={sort?.column === column ? (sort.ascending ? 'ascending' : 'descending') : undefined}
              className={`relative font-normal ${layout.shows(column) ? '' : 'invisible overflow-hidden'}`}
            >
              <SortButton label={column.label} sorted={sort?.column === column} ascending={sort?.ascending ?? true} onSort={() => onSort(column)} />
              {layout.next(column) && (
                <ResizeHandle
                  edge={Edges.RIGHT}
                  resizing={widths.resizing() === column}
                  onStart={(event) => widths.startDrag(column, event)}
                  onMove={widths.dragTo}
                  onEnd={widths.endDrag}
                  onReset={() => widths.reset(column)}
                />
              )}
            </th>
          ))}
          <th className="font-normal">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
    </>
  );
}

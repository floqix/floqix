import { Checkbox } from '@/components/common/Checkbox';
import { SortButton } from '@/components/tasks-page/components/column-headers/components/SortButton';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';
import type { DemoSort, DemoSortColumn } from '../lib/sessionSort';

// The names of the columns a demo's table can have, in their column headers.
const LABELS: Record<DemoSortColumn, string> = {
  id: 'ID',
  name: 'Name',
  project: 'Project',
  status: 'Status',
  priority: 'Priority',
  created: 'Created',
  session: 'Session',
};

// The columns between the checkbox's and the ⋮'s, by where the option puts its own. Right
// before the names, it's no column of the table's but the end of the ID's, so that the
// app's last row, which counts on the table having eight columns, lines up with the names.
const COLUMNS: Record<SessionColumn['place'], DemoSortColumn[]> = {
  'before-name': ['id', 'name', 'project', 'status', 'priority', 'created'],
  last: ['id', 'name', 'project', 'status', 'priority', 'session'],
};

// The columns' default widths (see ColumnLayout), at the same widths of the table, all but
// the option's own: ID and Created hide where it's narrower than 42rem, and Status and
// Priority have room for their icons alone where it's narrower than 36rem. The names take
// what's left.
const WIDTHS: Record<Exclude<DemoSortColumn, 'session'>, string> = {
  id: 'w-12 @max-2xl:w-0',
  name: '',
  project: 'w-24',
  status: 'w-25 @max-xl:w-16',
  priority: 'w-24 @max-xl:w-17',
  created: 'w-21 @max-2xl:w-0',
};

// The ID's column with room at its end for the option's (28px), which stays as the IDs
// hide.
const ID_WITH_SESSION = 'w-19 @max-2xl:w-8.5';

// The column headers of a demo's table, drawn as the app's are (ColumnHeaders), which also
// say how wide the columns are, with the option's column (column) among them. A click on
// one sorts by it (onSort).
interface TableHeadersProps {
  column: SessionColumn;
  shown: number;
  selected: number;
  sort: DemoSort | null;
  onSelectAll: (checked: boolean | 'indeterminate') => void;
  onSort: (by: DemoSortColumn) => void;
}

export function TableHeaders({ column, shown, selected, sort, onSelectAll, onSort }: TableHeadersProps) {
  const columns = COLUMNS[column.place];
  const allSelected = shown > 0 && selected === shown;

  return (
    <>
      <colgroup>
        <col style={{ width: TaskColumns.CHECKBOX_WIDTH }} />
        {columns.map((each) => {
          if (each === 'session') return <col key={each} style={{ width: column.width }} />;
          return <col key={each} className={each === 'id' && column.place === 'before-name' ? ID_WITH_SESSION : WIDTHS[each]} />;
        })}
        <col style={{ width: TaskColumns.MENU_WIDTH }} />
      </colgroup>
      <thead className="sticky top-0 z-10 bg-background">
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
          {columns.map((each) => (
            <th
              key={each}
              aria-sort={sort?.column === each ? (sort.ascending ? 'ascending' : 'descending') : undefined}
              className={`font-normal ${each === 'id' || each === 'created' ? '@max-2xl:invisible @max-2xl:overflow-hidden' : ''}`}
            >
              <SortButton label={LABELS[each]} sorted={sort?.column === each} ascending={sort?.ascending ?? true} onSort={() => onSort(each)} />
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

import { SortButton } from '@/components/tasks-page/components/column-headers/components/SortButton';
import { ColumnHiding, type HidingWidth } from '../lib/columnHiding';
import type { ProjectColumn, ProjectSort } from '../lib/projectListings';

// The columns that a first click puts from the most, or the latest, to the least. Any other goes
// from A to Z, or what needs you most first.
const FROM_THE_MOST: ProjectColumn[] = ['tasks', 'active'];

// A column's header (label, column), which sorts the table by it (onSort), then the other way on
// a second click, with the Tasks page's own button. In a table narrower than hiddenBelow, it's
// hidden, with its column.
interface SortHeaderProps {
  label: string;
  column: ProjectColumn;
  sort: ProjectSort;
  hiddenBelow?: HidingWidth;
  onSort: (sort: ProjectSort) => void;
}

export function SortHeader({ label, column, sort, hiddenBelow, onSort }: SortHeaderProps) {
  const sorted = sort.column === column;

  function handleSort() {
    onSort({ column, ascending: sorted ? !sort.ascending : !FROM_THE_MOST.includes(column) });
  }

  return (
    <th
      aria-sort={sorted ? (sort.ascending ? 'ascending' : 'descending') : undefined}
      className={`overflow-hidden font-normal ${hiddenBelow ? ColumnHiding.CLASSES[hiddenBelow] : ''}`}
    >
      <SortButton label={label} sorted={sorted} ascending={sort.ascending} onSort={handleSort} />
    </th>
  );
}

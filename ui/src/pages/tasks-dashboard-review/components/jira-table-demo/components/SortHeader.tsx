import { ArrowDown, ArrowUp } from '@mynaui/icons-react';

// A column's heading in option A's table (label), which sorts the table by the column, or
// the other way when it's sorted by it already (onSort), as Jira's list does. While it
// sorts the table (sorted), an arrow after the word says which way (ascending), and screen
// readers hear it.
//
// Its look: 12px medium grey, near-black while you point at it or it sorts the table, with
// a 12px arrow 4px after it.
interface SortHeaderProps {
  label: string;
  sorted: boolean;
  ascending: boolean;
  onSort: () => void;
}

export function SortHeader({ label, sorted, ascending, onSort }: SortHeaderProps) {
  function handleClick() {
    onSort();
  }

  return (
    <th aria-sort={sorted ? (ascending ? 'ascending' : 'descending') : undefined} className="font-normal">
      <button
        type="button"
        onClick={handleClick}
        className={`flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-small font-medium outline-none hover:text-foreground focus-visible:bg-interactive-hover ${sorted ? 'text-foreground' : 'text-muted-foreground'}`}
      >
        {label}
        {sorted && (ascending ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />)}
      </button>
    </th>
  );
}

import { ArrowDown, ArrowUp } from '@mynaui/icons-react';

// The name of a column of the Tasks page's table (label), in its column header, a button
// that sorts the table by the column, then the other way, as Jira's list does, and then no
// more, which puts the tasks back in the order you dragged them into (onSort). While it
// sorts the table (sorted), an arrow after the word says which way (ascending); the header
// around it tells screen readers.
//
// Its look: 12px medium grey, near-black while you point at it or it sorts the table, with
// a 12px arrow 4px after it.
interface SortButtonProps {
  label: string;
  sorted: boolean;
  ascending: boolean;
  onSort: () => void;
}

export function SortButton({ label, sorted, ascending, onSort }: SortButtonProps) {
  function handleClick() {
    onSort();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`flex max-w-full cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-small font-medium whitespace-nowrap outline-none hover:text-foreground focus-visible:bg-interactive-hover ${sorted ? 'text-foreground' : 'text-muted-foreground'}`}
    >
      {label}
      {sorted && (ascending ? <ArrowUp size={12} aria-hidden="true" className="shrink-0" /> : <ArrowDown size={12} aria-hidden="true" className="shrink-0" />)}
    </button>
  );
}

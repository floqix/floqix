import { ChevronDown } from '@mynaui/icons-react';

// The head of a column of the list (name), which sorts the list by that column as you
// click it (onSort), the largest first. The one it's sorted by (sorted) says so with an
// arrow, and to screen readers as a pressed button.
//
// Its look: 11px grey, right-aligned over its figures, darkening as you point at it, and
// near-black, with a 10px arrow before it, while the list is sorted by it. Keyboard focus
// shows the app's grey outline.
interface ColumnHeadProps {
  name: string;
  sorted: boolean;
  onSort: () => void;
}

export function ColumnHead({ name, sorted, onSort }: ColumnHeadProps) {
  function handleClick() {
    onSort();
  }

  return (
    <button
      type="button"
      aria-label={`Sort by ${name}`}
      aria-pressed={sorted}
      onClick={handleClick}
      className={`flex cursor-pointer items-center justify-end gap-0.5 rounded-xs text-caption outline-none transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none ${sorted ? 'text-foreground' : 'text-muted-foreground'}`}
    >
      {sorted ? <ChevronDown size={10} stroke={2} aria-hidden="true" /> : null}
      {name}
    </button>
  );
}

import { Play } from '@mynaui/icons-react';

// The Session cell of a task that has no session yet (displayId, such as T-3) in option C:
// Start, where the session will be, which sets the task to To do, so Claude starts on it in
// a new one (onStart).
//
// Its look: a cell you click, as the table's others (see FieldMenu), with a grey play icon
// in line with the sessions' own.
interface StartCellProps {
  displayId: string;
  onStart: () => void;
}

export function StartCell({ displayId, onStart }: StartCellProps) {
  function handleClick() {
    onStart();
  }

  return (
    <button
      type="button"
      aria-label={`Start ${displayId}`}
      title="Sets it to To do, and Claude starts on it in a new session"
      onClick={handleClick}
      className="flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <Play size={16} aria-hidden="true" className="-mx-px shrink-0 text-muted-foreground" />
      Start
    </button>
  );
}

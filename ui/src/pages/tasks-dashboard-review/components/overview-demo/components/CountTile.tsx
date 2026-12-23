import type { ComponentType } from 'react';

// A tile at the top of option C's Tasks page: what it counts (label), such as All tasks
// or a project, with its icon (Icon) and how many tasks it holds (count). A click on it
// shows only its tasks under the tiles (onSelect); the one picked (selected) is filled.
// As Apple Reminders' smart lists open its sidebar, each with its count.
//
// Its look: a white tile with a card's hairline for an edge, 10px corners and 12px of
// padding, its 16px icon at the top left and the count, in the pages' 21px heading, at
// the top right, with the label in 12px medium grey under them. Picked, it takes the
// sidebar's 7% fill of what's selected in place of white, and its text turns near-black;
// pointing at another tints it 4%.
interface CountTileProps {
  label: string;
  count: number;
  Icon: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean | 'true' }>;
  selected: boolean;
  onSelect: () => void;
}

export function CountTile({ label, count, Icon, selected, onSelect }: CountTileProps) {
  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={handleClick}
      className={[
        'flex min-w-0 cursor-pointer flex-col gap-1 rounded-[10px] border p-3 text-left outline-none',
        selected
          ? 'border-transparent bg-interactive-active text-foreground'
          : 'border-border bg-card text-muted-foreground hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="flex items-center justify-between gap-2">
        <Icon size={16} aria-hidden="true" className="shrink-0" />
        <span className="text-heading text-foreground tabular-nums">{count}</span>
      </span>
      <span className="truncate text-small font-medium">{label}</span>
    </button>
  );
}

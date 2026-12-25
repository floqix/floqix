import type { DeletedSessionCellProps } from '../lib/interfaces/DeletedSessionCellProps';

// Option B's cell: the icon and the word Deleted, grey, lined up with the indicator and the
// word in Open, but with no button's fill, as there's nothing to open.
export function WordCell({ Icon }: DeletedSessionCellProps) {
  return (
    <span className="flex h-7 w-fit items-center gap-1.5 pl-2.5 text-small whitespace-nowrap text-muted-foreground">
      <Icon size={14} aria-hidden="true" className="-mx-px shrink-0" />
      <span>
        <span className="sr-only">Session </span>Deleted
      </span>
    </span>
  );
}

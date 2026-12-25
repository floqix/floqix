import type { DeletedSessionCellProps } from '../lib/interfaces/DeletedSessionCellProps';

// Option A's cell: the icon alone, grey, where the indicator in Open would be, with what it
// means in its tooltip and for screen readers.
export function IconCell({ displayId, Icon }: DeletedSessionCellProps) {
  return (
    <span role="img" aria-label={`The session on ${displayId} was deleted`} title="Session deleted" className="flex h-7 w-fit items-center px-2.5 text-muted-foreground">
      <Icon size={14} aria-hidden="true" className="-mx-px" />
    </span>
  );
}

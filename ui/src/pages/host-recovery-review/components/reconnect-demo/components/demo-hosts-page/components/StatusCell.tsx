// Whether Claude can work on a host (works), as the Hosts page's HostStatusCell has it, with one
// word and one button for all that can be wrong: a green dot and Connected, or a red one and
// Offline, with Reconnect after it (onReconnect), in place of Retry, Install and Sign in. It's
// named for the host (name) for screen readers.
interface StatusCellProps {
  name: string;
  works: boolean;
  onReconnect?: () => void;
}

export function StatusCell({ name, works, onReconnect }: StatusCellProps) {
  function handleReconnect() {
    onReconnect?.();
  }

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${works ? 'bg-success' : 'bg-destructive'}`} />
      <span className="truncate">{works ? 'Connected' : 'Offline'}</span>
      {!works && (
        <button
          type="button"
          aria-label={`Reconnect ${name}`}
          onClick={handleReconnect}
          className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
        >
          Reconnect
        </button>
      )}
    </span>
  );
}

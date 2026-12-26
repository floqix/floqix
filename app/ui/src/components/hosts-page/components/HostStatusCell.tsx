import type { HostListing } from '../lib/HostListing';

// Each status in words, with the colour of its dot: green while Claude can work there, red
// while it can't, and grey while the app tries to reach the host.
const STATUSES: Record<HostListing['status'], { words: string; dot: string }> = {
  connected: { words: 'Connected', dot: 'bg-success' },
  connecting: { words: 'Connecting', dot: 'bg-status-quiet' },
  offline: { words: 'Offline', dot: 'bg-destructive' },
};

// Whether Claude can work on a host (status): a dot and its word, as a colour alone would be
// lost on some. As the user picked in a design review, Offline doesn't say what's wrong, and
// has one button after it for all that can be, Reconnect (onReconnect), as a task's Status
// holds Start. It's named for the host (name) for screen readers.
interface HostStatusCellProps {
  name: string;
  status: HostListing['status'];
  onReconnect: () => void;
}

export function HostStatusCell({ name, status, onReconnect }: HostStatusCellProps) {
  const { words, dot } = STATUSES[status];

  function handleReconnect() {
    onReconnect();
  }

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
      <span className="truncate">{words}</span>
      {status === 'offline' && (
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

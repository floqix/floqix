import type { HealthStatusName } from '../lib/demoHealth';

// Each status in words, with the colour of its dot: green while every check passes, red while
// one fails or the app can't reach the host, and grey while the app can't tell.
const STATUSES: Record<HealthStatusName, { words: string; dot: string }> = {
  healthy: { words: 'Healthy', dot: 'bg-success' },
  unhealthy: { words: 'Unhealthy', dot: 'bg-destructive' },
  connected: { words: 'Connected', dot: 'bg-status-quiet' },
  connecting: { words: 'Connecting', dot: 'bg-status-quiet' },
  offline: { words: 'Offline', dot: 'bg-destructive' },
};

// How a host is (status), as the Hosts page's Status column says it (see HostStatusCell): a dot
// and its word, and Reconnect after them, or under them in little room, where that puts it right
// (onReconnect), named for the host (name) for screen readers.
interface HealthStatusProps {
  name: string;
  status: HealthStatusName;
  onReconnect?: () => void;
}

export function HealthStatus({ name, status, onReconnect }: HealthStatusProps) {
  const { words, dot } = STATUSES[status];

  function handleReconnect() {
    onReconnect?.();
  }

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-small text-foreground">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
      <span className="truncate">{words}</span>
      {onReconnect && (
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

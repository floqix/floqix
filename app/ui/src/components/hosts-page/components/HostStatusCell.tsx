import type { Availability } from '@/lib/host-availability/availabilityStatus';
import { HostAvailability } from '@/lib/host-availability/hostAvailability';

// How a host is (status), in the Hosts page's table and at the top of the host's own page: a dot
// and its word, as a colour alone would be lost on some, which the user picked in a design review
// as Healthy, Unhealthy, or Offline while the app can't reach it. After it, or under it where
// there's no room beside it, is the one button for all that Reconnect puts right (onReconnect),
// where there's something it does, named for the host (name) for screen readers.
interface HostStatusCellProps {
  name: string;
  status: Availability;
  onReconnect?: () => void;
}

export function HostStatusCell({ name, status, onReconnect }: HostStatusCellProps) {
  const { words, dot } = HostAvailability.labelOf(status);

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

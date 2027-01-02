import { useEffect, useRef } from 'react';
import { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import { AgeWords } from '@/lib/ageWords';
import { FigureFormat } from '@/lib/figureFormat';
import { TimeAgo } from '@/lib/timeAgo';
import type { DemoHost } from '../lib/demo-host/demoHost';

// What a host's page says of its event bus beside its status and its version (host): how long ago the
// last event came in, over a link that opens all of them on a page of their own (onShowEvents), as
// Version has its update under it. It's read as the page shows, and once more when the app has
// reconnected to the host, as there's no Refresh here to press. Where the host server is too old to
// keep its events, it says which version does instead. The link takes the focus once you're back from
// that page (returned).
interface BusFactProps {
  host: DemoHost;
  returned: boolean;
  onShowEvents: () => void;
}

export function BusFact({ host, returned, onShowEvents }: BusFactProps) {
  const readings = BusEventReadings.useBusEventReadings(host.keepsEvents() && !host.isConnecting(), host.readEvents);
  const linkRef = useRef<HTMLButtonElement>(null);
  const [last] = readings.listed();
  const count = readings.count() ?? 0;
  const age = TimeAgo.useAge(last?.receivedAt ?? 0);

  useEffect(() => {
    if (returned) linkRef.current?.focus({ preventScroll: true });
  }, [returned]);

  function handleShowEvents() {
    onShowEvents();
  }

  // When the last one came in, or why there's none to say it of. While the host is offline, others
  // may have come in since.
  function lastInWords() {
    const offline = readings.problem() !== undefined;
    if (last) return `Last ${offline ? 'known ' : ''}event ${AgeWords.inWords(age)}`;
    if (offline) return 'Unknown while offline';
    return readings.count() === undefined ? 'Reading the events…' : 'No events yet';
  }

  if (!host.keepsEvents()) return <span className="text-small text-muted-foreground">Needs version 1.9.0 or later</span>;

  return (
    <span className="flex min-w-0 flex-col items-start">
      <span className={`text-small tabular-nums ${last ? 'text-foreground' : 'text-muted-foreground'}`}>{lastInWords()}</span>
      <button
        ref={linkRef}
        type="button"
        onClick={handleShowEvents}
        className="max-w-full cursor-pointer truncate rounded-sm text-caption text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover focus-visible:outline-2 focus-visible:outline-ring"
      >
        {count > 1 ? `Show all ${FigureFormat.count(count)} events` : 'Show events'}
      </button>
    </span>
  );
}

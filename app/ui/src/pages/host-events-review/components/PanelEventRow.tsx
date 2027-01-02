import { useEffect, useRef, type MouseEvent } from 'react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { EventStatus } from '@/components/performance-monitor/components/events-section/components/EventStatus';
import { EventTime } from '@/components/performance-monitor/lib/eventTime';
import type { BusEventListing } from '@/lib/bridge';

// An event's row in the list of a side panel (event): its type, and when it was received. While it's
// still on the bus, which few of a host's ever are for long enough to be seen, a line under it says
// so. A click anywhere on it opens the event in the list's place (onOpen, with its ID and the row).
// It lights up as a Refresh brings the event in (arrivedAt), and takes the focus once you've gone
// back from the event (returned). In a narrow panel, every row has its time under its type.
interface PanelEventRowProps {
  event: BusEventListing;
  arrivedAt?: number;
  returned: boolean;
  onOpen: (id: string, row: Element) => void;
}

export function PanelEventRow({ event, arrivedAt, returned, onOpen }: PanelEventRowProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { id, type, onBus, receivedAt } = event;

  useEffect(() => {
    if (returned) buttonRef.current?.focus({ preventScroll: true });
  }, [returned]);

  function handleClick({ currentTarget }: MouseEvent) {
    onOpen(id, currentTarget);
  }

  return (
    <li className="relative border-b border-divider last:border-b-0">
      {arrivedAt !== undefined && <ArrivalGlow at={arrivedAt} />}
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${type}, received ${EventTime.dateAndTime(receivedAt)}`}
        onClick={handleClick}
        className="flex w-full cursor-pointer flex-col gap-1 px-2.5 py-2.5 text-left text-small text-foreground outline-none hover:bg-interactive-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-interactive-active"
      >
        <span className="flex w-full flex-wrap justify-between gap-x-3 @max-xs:flex-col">
          <span className="font-mono font-medium">{type}</span>
          <span className="whitespace-nowrap tabular-nums">
            <span className="text-muted-foreground">{EventTime.date(receivedAt)},</span> {EventTime.time(receivedAt)}
          </span>
        </span>
        {onBus && <EventStatus onBus />}
      </button>
    </li>
  );
}

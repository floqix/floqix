import { memo, type MouseEvent } from 'react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import type { BusEventSummary } from '@/lib/interfaces/BusEventSummary';
import { EventTime } from '../../../lib/eventTime';
import { EventDate } from './EventDate';
import { EventStatus } from './EventStatus';

// An event's row in the table (see BusEventSummary): its type, its status, and when it was received
// and removed. Its button is its type, whose hit target is the whole row, and which opens the
// event's metadata in the panel beside the table, or closes it while it's open (open); onToggle
// gets the event's ID and its row. The row lights up as a Refresh brings the event in (arrivedAt, a
// Date.now() time, which those that were there as the tab opened don't have).
//
// It's memoized, as the page draws again every two seconds and there can be hundreds of rows.
//
// Its look: 12px text, 10px above and below, the type in medium monospace, with a hairline under
// it, tinted 4% as you point at it and 7% while it's open. In a narrow table, its type and its
// status share the first line, and its dates follow on the next, or on one each, under the type's
// first letter.
interface EventRowProps extends BusEventSummary {
  arrivedAt?: number;
  open: boolean;
  onToggle: (id: string, row: Element) => void;
}

export const EventRow = memo(function EventRow({ id, type, onBus, receivedAt, removedAt, arrivedAt, open, onToggle }: EventRowProps) {
  function handleClick({ currentTarget }: MouseEvent) {
    const row = currentTarget.closest('tr');
    if (row) onToggle(id, row);
  }

  return (
    <tr
      data-event={id}
      className={[
        'relative border-b border-divider align-top text-foreground last:border-b-0 @max-2xl:flex @max-2xl:flex-wrap @max-2xl:gap-x-4 @max-2xl:gap-y-1 @max-2xl:px-4 @max-2xl:py-2.5 @2xl:[&>td]:py-2.5',
        open ? 'bg-interactive-active' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <td className="@max-2xl:min-w-0 @max-2xl:basis-[calc(100%-6.5rem)] @2xl:pr-3 @2xl:pl-4">
        {arrivedAt !== undefined && <ArrivalGlow at={arrivedAt} />}
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${type}, received ${EventTime.dateAndTime(receivedAt)}`}
          onClick={handleClick}
          className="max-w-full cursor-pointer text-left font-mono font-medium break-words outline-none after:absolute after:inset-0 focus-visible:underline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
        >
          {type}
        </button>
      </td>
      <td className="@max-2xl:w-22 @2xl:px-3">
        <EventStatus onBus={onBus} />
      </td>
      <td className="@2xl:px-3">
        <EventDate name="Received" at={receivedAt} />
      </td>
      <td className="@2xl:pr-4 @2xl:pl-3">
        <EventDate name="Removed" at={removedAt} none={EventTime.noRemoval(onBus)} />
      </td>
    </tr>
  );
});

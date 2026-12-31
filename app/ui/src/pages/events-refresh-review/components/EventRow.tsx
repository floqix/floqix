import { memo, type MouseEvent } from 'react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { EventDate } from '@/components/performance-monitor/components/events-section/components/EventDate';
import { EventStatus } from '@/components/performance-monitor/components/events-section/components/EventStatus';
import { EventTime } from '@/components/performance-monitor/lib/eventTime';
import type { BusEventSummary } from '@/lib/interfaces/BusEventSummary';

// An event's row in a demo's table, which is the app's own (see EventRow in the Performance page's
// events-section/) but for when it lights up: as it comes into the table (litAt, a Date.now() time)
// rather than as its event was received, which can be a while before.
interface EventRowProps extends BusEventSummary {
  litAt: number;
  open: boolean;
  onToggle: (id: string, row: Element) => void;
}

export const EventRow = memo(function EventRow({ id, type, onBus, receivedAt, removedAt, litAt, open, onToggle }: EventRowProps) {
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
        <ArrivalGlow at={litAt} />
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

import type { MouseEvent, ReactNode } from 'react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { EventTime } from '../../../lib/eventTime';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';
import { EventDate } from './EventDate';
import { EventStatus } from './EventStatus';

// An event's row in the table (event), and what's under it (children), if anything is. Where a
// click opens it, the button is its type, whose hit target is the whole row, and it's tinted 4% as
// you point at it and 7% while it's open (open); one that unfolds what's under it has a chevron
// before its type (unfolds). A row that has just come in lights up.
//
// Its look: 12px text, 10px above and below, the type in medium monospace, with a hairline under
// the whole. In a narrow table, its type and its status share the first line, and its dates follow
// on the next, or on one each, under the type's first letter.
interface EventRowProps {
  event: DemoEvent;
  open: boolean;
  unfolds: boolean;
  onToggle?: (id: number, row: Element) => void;
  children: ReactNode;
}

export function EventRow({ event, open, unfolds, onToggle, children }: EventRowProps) {
  const { id, type, receivedAt, removedAt } = event;
  const tint = open ? 'bg-interactive-active' : 'hover:bg-interactive-hover';
  // What only sits under the row, rather than unfolds from it, is a part of it.
  const under = onToggle || !children ? '@max-2xl:pb-2.5 @2xl:[&>td]:pb-2.5' : '@max-2xl:pb-1.5 @2xl:[&>td]:pb-1.5';
  const pastChevron = unfolds ? '@max-2xl:pl-5' : '';

  function handleClick({ currentTarget }: MouseEvent) {
    const row = currentTarget.closest('tbody');
    if (row) onToggle?.(id, row);
  }

  return (
    <tbody className="relative border-b border-divider last:border-b-0 @max-2xl:block">
      <tr
        className={[
          'align-top text-foreground @max-2xl:flex @max-2xl:flex-wrap @max-2xl:gap-x-4 @max-2xl:gap-y-1 @max-2xl:px-4 @max-2xl:pt-2.5 @2xl:[&>td]:pt-2.5',
          under,
          onToggle ? `relative ${tint}` : '',
        ].join(' ')}
      >
        <td className="@max-2xl:basis-[calc(100%-6.5rem)] @2xl:pr-3 @2xl:pl-4">
          <ArrivalGlow at={receivedAt} />
          <span className="flex min-w-0 items-start gap-1.5 font-mono font-medium">
            {unfolds && (
              <span className="flex h-4 items-center">
                <CollapseChevron open={open} tone="muted" />
              </span>
            )}
            {onToggle ? (
              <button
                type="button"
                aria-expanded={open}
                aria-label={`${type}, received ${EventTime.date(receivedAt)}, ${EventTime.time(receivedAt)}`}
                onClick={handleClick}
                className="min-w-0 cursor-pointer text-left break-words outline-none after:absolute after:inset-0 focus-visible:underline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
              >
                {type}
              </button>
            ) : (
              <span className="min-w-0 break-words">{type}</span>
            )}
          </span>
        </td>
        <td className="@max-2xl:w-22 @2xl:px-3">
          <EventStatus onBus={removedAt === undefined} />
        </td>
        <td className={`@2xl:px-3 ${pastChevron}`}>
          <EventDate name="Received" at={receivedAt} />
        </td>
        <td className={`@2xl:pr-4 @2xl:pl-3 ${pastChevron}`}>
          <EventDate name="Removed" at={removedAt} />
        </td>
      </tr>
      {children && (
        <tr className="@max-2xl:block">
          <td colSpan={4} className="px-4 pb-3 @max-2xl:block">
            {children}
          </td>
        </tr>
      )}
    </tbody>
  );
}

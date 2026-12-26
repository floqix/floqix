import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import type { DemoBus } from '../../../lib/demoBus';
import { EventSubject } from '../../../lib/eventSubject';
import { EventTime } from '../../../lib/eventTime';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';
import { EventIcon } from '../../EventIcon';
import { EventTitle } from '../../EventTitle';

// An event's row in option B's table (event): its icon and what happened, what it's about, its
// host, once there's more than the local machine (showsHost), and when it happened. A click
// anywhere on it, or Enter on what happened, opens the panel beside the table (open, onToggle),
// and again closes it. The row of one that has just come lights up.
//
// Its look: a 36px row of 13px text with a hairline under it, tinted 4% as you point at it and 7%
// while its panel is open, what it's about in near-black, and its host and time in 12px grey. In a
// narrow table, the host's column is hidden, and then what it's about goes under what happened,
// with the host, in 11px grey.
interface EventRowProps {
  bus: DemoBus;
  event: DemoEvent;
  showsHost: boolean;
  open: boolean;
  onToggle: () => void;
}

export function EventRow({ bus, event, showsHost, open, onToggle }: EventRowProps) {
  const subject = EventSubject.nameOf(event);
  const host = bus.hostOf(event.hostId)?.name;

  function handleClick() {
    onToggle();
  }

  return (
    <tr className={`relative h-9 border-b border-divider last:border-b-0 ${open ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pr-3 pl-4">
        <ArrivalGlow at={event.arrivedAt ?? 0} />
        <span className="flex min-w-0 items-center gap-2.5">
          <EventIcon event={event} />
          <span className="flex min-w-0 flex-col items-start @max-md:py-1.5">
            {/* Its hit target is the whole row. */}
            <button
              type="button"
              aria-expanded={open}
              onClick={handleClick}
              className="max-w-full cursor-pointer truncate text-left text-control outline-none after:absolute after:inset-0 focus-visible:underline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
            >
              <EventTitle event={event} />
            </button>
            <span className="max-w-full truncate text-caption text-muted-foreground @md:hidden">{[subject, showsHost && host].filter(Boolean).join(' · ')}</span>
          </span>
        </span>
      </td>
      <td className="overflow-hidden pr-3 @max-md:invisible">
        <span className="block truncate text-control text-foreground">{subject ?? <span className="text-muted-foreground">–</span>}</span>
      </td>
      {showsHost && (
        <td className="overflow-hidden pr-3 @max-lg:invisible">
          <span className="block truncate text-small text-muted-foreground">{host}</span>
        </td>
      )}
      <td className="pr-4 text-small text-muted-foreground tabular-nums">{EventTime.toSecond(event.occurredAt)}</td>
    </tr>
  );
}

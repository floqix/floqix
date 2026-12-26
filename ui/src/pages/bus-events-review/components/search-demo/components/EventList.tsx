import { useState } from 'react';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { FigureFormat } from '@/lib/figureFormat';
import type { BusItem, DemoBus } from '../../../lib/demoBus';
import { EventDays } from '../../../lib/eventDays';
import { EventTime } from '../../../lib/eventTime';
import type { Outage } from '../../../lib/interfaces/Outage';
import { HostNotices } from '../../HostNotices';
import { OlderEvents } from '../../OlderEvents';
import type { EventFilter } from '../lib/eventFilter';
import { EventRow } from './EventRow';

// How many events it shows at first, and how many more each time you ask.
const STEP = 100;

// Option B's table: a row for each of the events that show (items, the oldest first), the newest
// at the top, under a heading for each day once they're of more than one. Over the rows are the
// hosts whose events don't reach the app. When filter leaves nothing of what there is, it says so,
// with the button that shows them again.
//
// Its look is the page's own tables': a white card with 8px corners, its column headers in 12px
// medium grey over a hairline. What happened has room for its longest words, Requires action →
// Running, beside the panel too, and what it's about takes the rest.
interface EventListProps {
  bus: DemoBus;
  items: BusItem[];
  filter: EventFilter;
  openId: number | null;
  onToggle: (id: number) => void;
  onFilterChange: (filter: EventFilter) => void;
}

export function EventList({ bus, items, filter, openId, onToggle, onFilterChange }: EventListProps) {
  const [limit, setLimit] = useState(STEP);
  const showsHost = bus.hosts.length > 1;
  const latest = items.slice(-limit).toReversed();
  const days = EventDays.of(latest);

  function handleShowMore() {
    setLimit(limit + STEP);
  }

  function handleClearSearch() {
    onFilterChange(filter.withQuery(''));
  }

  function handleShowAll() {
    onFilterChange(filter.withAllShown());
  }

  return (
    <div className="@container flex flex-col divide-y divide-border overflow-hidden rounded-md bg-card">
      <HostNotices bus={bus} />
      {bus.items().length === 0 && (
        <p className="px-4 py-3 text-control text-pretty text-muted-foreground">No events yet. Send a message in any session, and what its host publishes shows here.</p>
      )}
      {bus.items().length > 0 && items.length === 0 && (
        <div className="flex flex-col items-center gap-1 py-12 text-center">
          <p className="text-control font-medium text-foreground">{filter.query ? 'No events match.' : 'No events of the types and hosts shown.'}</p>
          <button type="button" onClick={filter.query ? handleClearSearch : handleShowAll} className={PageButtons.QUIET_SM}>
            {filter.query ? 'Clear search' : 'Show all'}
          </button>
        </div>
      )}
      {items.length > 0 && (
        <table aria-label="Events on the event bus" className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-56 @max-md:w-auto" />
            <col className="@max-md:w-0" />
            {showsHost && <col className="w-28 @max-lg:w-0" />}
            <col className="w-20" />
          </colgroup>
          <thead>
            <tr className="h-9 border-b border-border text-small text-muted-foreground">
              <th className="pl-4 font-medium">Event</th>
              <th className="overflow-hidden font-medium @max-md:invisible">Subject</th>
              {showsHost && <th className="overflow-hidden font-medium @max-lg:invisible">Host</th>}
              <th className="pr-4 font-medium">Time</th>
            </tr>
          </thead>
          {days.map((day) => (
            <tbody key={day.start}>
              {days.length > 1 && (
                <tr>
                  <th colSpan={showsHost ? 4 : 3} scope="rowgroup" className="px-4 pt-4 pb-1.5 text-left text-small font-medium text-muted-foreground">
                    {ChatTime.day(day.start)}
                  </th>
                </tr>
              )}
              {day.items.map((item) =>
                item.is === 'outage' ? (
                  <OutageRow key={item.id} bus={bus} outage={item} span={showsHost ? 4 : 3} />
                ) : (
                  <EventRow key={item.id} bus={bus} event={item} showsHost={showsHost} open={item.id === openId} onToggle={() => onToggle(item.id)} />
                ),
              )}
            </tbody>
          ))}
        </table>
      )}
      <OlderEvents bus={bus} more={items.length - latest.length} step={STEP} onShowMore={handleShowMore} />
    </div>
  );
}

// The row of a while in which a host was offline (outage), across every column (span), as what was
// published there meanwhile is missing.
interface OutageRowProps {
  bus: DemoBus;
  outage: Outage;
  span: number;
}

function OutageRow({ bus, outage, span }: OutageRowProps) {
  return (
    <tr className="border-b border-divider">
      <td colSpan={span} className="py-2 pr-4 pl-10 text-small text-pretty text-muted-foreground">
        {bus.hostOf(outage.hostId)?.name} was offline for {FigureFormat.seconds((outage.to - outage.from) / 1_000)}, until {EventTime.toSecond(outage.to)}. What was published
        there meanwhile isn't here.
      </td>
    </tr>
  );
}

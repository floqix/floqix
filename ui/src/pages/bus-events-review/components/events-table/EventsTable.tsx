import { useState, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import type { DemoBus } from '../../lib/demoBus';
import type { DemoEvent } from '../../lib/interfaces/DemoEvent';
import { EventCount } from './components/EventCount';
import { EventRow } from './components/EventRow';

// How many events it shows at first, and how many more each time you ask, so the page stays quick
// however many there are.
const STEP = 100;

// Every event that the bus has received, a row to each: its type, whether it's still on the bus,
// and when it was received and removed. The newest come first, but those still on the bus come
// before the rest, so one that never leaves it stays in sight. What an option has for an event's
// metadata goes under its row (under), across the table. Where a click on a row opens it, onToggle
// takes its event's ID and its row, open has the IDs of those that are, and those that unfold what's
// under them have a chevron (unfolds).
//
// Its look is that of the page's own tables (see MonitorTable): a white card with 8px corners, 12px
// text, its column headers medium and grey over a hairline, 12px between the columns. In a card with
// no room for its columns, the dates go under the type, each after its name (see EventRow).
interface EventsTableProps {
  bus: DemoBus;
  open?: ReadonlySet<number>;
  unfolds?: boolean;
  onToggle?: (id: number, row: Element) => void;
  under?: (event: DemoEvent) => ReactNode;
}

export function EventsTable({ bus, open, unfolds = false, onToggle, under }: EventsTableProps) {
  const events = bus.events();
  // The ID of the oldest event that shows, so new ones don't push it out.
  const [oldestId, setOldestId] = useState(events.at(STEP - 1)?.id ?? 0);
  const shown = events.filter((event) => event.id >= oldestId || event.removedAt === undefined);
  const older = events.length - shown.length;

  function handleShowOlder() {
    setOldestId(events.at(shown.length + STEP - 1)?.id ?? 0);
  }

  return (
    <MonitorSection title="Event bus" action={<EventCount all={events.length} onBus={bus.onBus()} />}>
      {events.length === 0 ? (
        <p className="px-4 py-2.5 text-control text-pretty text-muted-foreground">No events yet. Send a message in any session, and the events that it causes show here.</p>
      ) : (
        <div className="@container">
          <table aria-label="Events" className="w-full border-collapse text-left text-small tabular-nums @2xl:table-fixed @max-2xl:block">
            <colgroup className="@max-2xl:hidden">
              <col />
              <col className="w-27" />
              <col className="w-40" />
              <col className="w-41" />
            </colgroup>
            <thead className="@max-2xl:hidden">
              <tr className="border-b border-border text-muted-foreground">
                <th className="pt-2 pr-3 pb-2 pl-4 font-medium">Event type</th>
                <th className="px-3 pt-2 pb-2 font-medium">Status</th>
                <th className="px-3 pt-2 pb-2 font-medium">Received</th>
                <th className="pt-2 pr-4 pb-2 pl-3 font-medium">Removed</th>
              </tr>
            </thead>
            {shown.map((event) => (
              <EventRow key={event.id} event={event} open={open?.has(event.id) ?? false} unfolds={unfolds} onToggle={onToggle}>
                {under?.(event)}
              </EventRow>
            ))}
          </table>
        </div>
      )}
      {older > 0 && (
        <div className="flex justify-center py-1.5">
          <button type="button" onClick={handleShowOlder} className={PageButtons.QUIET_SM}>
            Show {Math.min(older, STEP)} older
          </button>
        </div>
      )}
    </MonitorSection>
  );
}

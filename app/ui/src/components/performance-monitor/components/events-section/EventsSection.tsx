import { CardSection } from '@/components/common/CardSection';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { BusEventReadings } from '../../lib/bus-event-readings/busEventReadings';
import { MonitorRow } from '../MonitorRow';
import { EventCount } from './components/EventCount';
import { EventRow } from './components/EventRow';
import { RefreshLine } from './components/RefreshLine';

// What the Performance page's Events tab shows, as the user picked in a design review: every event
// that the event bus has received (readings), a row to each, with its type, whether it's still on
// the bus, and when it was received and removed. The newest come first, but those still on the bus
// come before the rest, so one that never leaves it stays in sight. A click on a row opens the
// event's metadata in the panel beside the table (openId is the ID of the event that's open), and
// onToggle gets the event's ID and its row. Under the table is a button that lists more.
//
// The heading ends in how many events there are, when they were read, and Refresh, which reads them
// again and then says for a while what came of it (see RefreshLine), with little room in place of
// how many there are. Over the table is why some may be missing, when the app knows of a reason,
// such as a host that it couldn't reach, which Refresh tries again.
//
// Its look is that of the page's own tables (see MonitorTable): a white card with 8px corners, 12px
// text, its column headers medium and grey over a hairline, 12px between the columns. In a card with
// no room for its columns, the dates go under the type, each after its name (see EventRow).
interface EventsSectionProps {
  readings: BusEventReadings;
  openId?: string;
  onToggle: (id: string, row: Element) => void;
}

export function EventsSection({ readings, openId, onToggle }: EventsSectionProps) {
  const events = readings.listed();
  const count = readings.count();
  const older = readings.older();
  const problem = readings.problem();
  const refreshed = readings.refreshed();

  function handleRefresh() {
    readings.refresh();
  }

  function handleShowOlder() {
    readings.showOlder();
  }

  return (
    <CardSection
      title="Event bus"
      action={
        <span className="flex items-center gap-4">
          {count !== undefined && (
            <span className={`flex ${refreshed ? '@max-lg:hidden' : ''}`}>
              <EventCount all={count} onBus={readings.onBus()} />
            </span>
          )}
          <RefreshLine at={readings.readAt()} refreshing={readings.isRefreshing()} result={refreshed} onRefresh={handleRefresh} />
        </span>
      }
    >
      {problem && <MonitorRow label="Some events may be missing" detail={`${problem} Press Refresh to try again.`} />}
      {events.length === 0 && !problem && (
        <p className="px-4 py-2.5 text-control text-pretty text-muted-foreground">
          {count === undefined ? 'Reading the events…' : 'No events yet. Send a message in any session, and the events that it causes show here.'}
        </p>
      )}
      {events.length > 0 && (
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
            <tbody className="@max-2xl:block">
              {events.map(({ id, type, onBus, receivedAt, removedAt }) => (
                <EventRow
                  key={id}
                  id={id}
                  type={type}
                  onBus={onBus}
                  receivedAt={receivedAt}
                  removedAt={removedAt}
                  arrivedAt={readings.arrivedAt(id)}
                  open={id === openId}
                  onToggle={onToggle}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {older > 0 && (
        <div className="flex justify-center py-1.5">
          <button type="button" onClick={handleShowOlder} className={PageButtons.QUIET_SM}>
            Show {Math.min(older, BusEventReadings.STEP)} older
          </button>
        </div>
      )}
    </CardSection>
  );
}

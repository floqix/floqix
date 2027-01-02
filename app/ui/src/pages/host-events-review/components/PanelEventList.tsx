import { PageButtons } from '@/components/common/lib/pageButtons';
import { EventCount } from '@/components/performance-monitor/components/events-section/components/EventCount';
import { RefreshLine } from '@/components/performance-monitor/components/events-section/components/RefreshLine';
import { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { MissingEvents } from '../lib/missingEvents';
import { PanelEventRow } from './PanelEventRow';

// What a host's event bus has received (host, readings), as a list for a side panel: how many events
// there are, when they were read, and Refresh, over a row to each event, which opens it in the list's
// place (onOpen, with its ID and its row), and a button that lists more. The row of the one you've
// gone back from takes the focus (returnedId).
interface PanelEventListProps {
  host: DemoHost;
  readings: BusEventReadings;
  returnedId?: string;
  onOpen: (id: string, row: Element) => void;
}

export function PanelEventList({ host, readings, returnedId, onOpen }: PanelEventListProps) {
  const events = readings.listed();
  const count = readings.count();
  const older = readings.older();
  const missing = readings.problem() === undefined ? undefined : MissingEvents.of(host);

  function handleRefresh() {
    readings.refresh();
  }

  function handleShowOlder() {
    readings.showOlder();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-7 items-center justify-between gap-3">
        <span className="flex">{count !== undefined && <EventCount all={count} onBus={readings.onBus()} />}</span>
        <RefreshLine at={missing ? host.lastReadAt() : readings.readAt()} refreshing={readings.isRefreshing()} result={readings.refreshed()} onRefresh={handleRefresh} />
      </div>
      {missing && (
        <div className="flex flex-col gap-0.5">
          <p className="text-control font-medium text-foreground">{missing.label}</p>
          <p className="text-small-relaxed text-pretty text-muted-foreground">{missing.detail}</p>
        </div>
      )}
      {events.length === 0 && !missing && (
        <p className="text-control text-pretty text-muted-foreground">
          {count === undefined
            ? 'Reading the events…'
            : `No events yet. Send a message in a session on ${host.nameInSentence()}, then press Refresh to see the events that it causes.`}
        </p>
      )}
      {events.length > 0 && (
        <ul aria-label="Events" className="@container overflow-hidden rounded-md bg-card py-1">
          {events.map((event) => (
            <PanelEventRow key={event.id} event={event} arrivedAt={readings.arrivedAt(event.id)} returned={event.id === returnedId} onOpen={onOpen} />
          ))}
        </ul>
      )}
      {older > 0 && (
        <div className="flex justify-center">
          <button type="button" onClick={handleShowOlder} className={PageButtons.QUIET_SM}>
            Show {Math.min(older, BusEventReadings.STEP)} older
          </button>
        </div>
      )}
    </div>
  );
}

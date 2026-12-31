import type { ReactNode } from 'react';
import { CardSection } from '@/components/common/CardSection';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { EventReadings } from '../lib/eventReadings';
import type { ListedEvent } from '../lib/interfaces/ListedEvent';
import { EventsTable } from './EventsTable';
import { MissingEventsRow } from './MissingEventsRow';

// What a demo's Events tab shows: the table of events in its card, as the app draws it (see
// EventsSection, in the Performance page's events-section/), under a heading that ends in what the
// option puts there (heading), such as how many events there are. An option may have a bar over the
// table (bar), which stays in sight as the page scrolls. While an SSH host is offline, a row says so,
// with a button that tries it again, unless the option has a button of its own for that
// (reconnects).
interface EventsCardProps {
  readings: EventReadings;
  events: ListedEvent[];
  heading: ReactNode;
  bar?: ReactNode;
  reconnects: boolean;
  openId?: string;
  onToggle: (id: string, row: Element) => void;
}

export function EventsCard({ readings, events, heading, bar, reconnects, openId, onToggle }: EventsCardProps) {
  const missing = readings.missing();
  const older = readings.older();
  const wasRead = readings.readAt() !== undefined;

  function handleShowOlder() {
    readings.showOlder();
  }

  return (
    <CardSection title="Event bus" card={false} action={wasRead && <span className="flex items-center gap-4">{heading}</span>}>
      <div className="flex flex-col divide-y divide-border overflow-clip rounded-md bg-card py-1">
        {wasRead && events.length > 0 && bar}
        {missing && <MissingEventsRow why={missing} onReconnect={reconnects && readings.hasOfflineHost() ? readings.reconnect : undefined} />}
        {events.length === 0 && !missing && (
          <p className="px-4 py-2.5 text-control text-pretty text-muted-foreground">
            {wasRead ? 'No events yet. Send a message in any session, and the events that it causes show here.' : 'Reading the events…'}
          </p>
        )}
        {events.length > 0 && <EventsTable events={events} openId={openId} onToggle={onToggle} />}
        {older > 0 && (
          <div className="flex justify-center py-1.5">
            <button type="button" onClick={handleShowOlder} className={PageButtons.QUIET_SM}>
              Show {Math.min(older, EventReadings.STEP)} older
            </button>
          </div>
        )}
      </div>
    </CardSection>
  );
}

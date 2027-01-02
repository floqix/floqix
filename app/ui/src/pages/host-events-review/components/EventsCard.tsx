import { useState } from 'react';
import { CardSection } from '@/components/common/CardSection';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { OutdatedNote } from '@/components/hosts-page/components/host-page/components/OutdatedNote';
import { EventCount } from '@/components/performance-monitor/components/events-section/components/EventCount';
import { EventRow } from '@/components/performance-monitor/components/events-section/components/EventRow';
import { RefreshLine } from '@/components/performance-monitor/components/events-section/components/RefreshLine';
import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { EventsUnkept } from '../lib/eventsUnkept';
import { MissingEvents } from '../lib/missingEvents';
import type { OpenRow } from '../lib/interfaces/OpenRow';

// What a host's event bus has received (host, readings), in a section named title, as the
// Performance page's Events tab has it (see EventsSection): a row to each event, with its type,
// whether it's still on the bus, and when it was received and removed, with how many there are, when
// they were read, and Refresh. A click on a row opens it in the panel beside the page (openId,
// onToggle). Where first says so, it lists that many of the newest at first, with those that come in
// after them, and the rest as you ask for more.
//
// It's in the words of one host: that it's offline, that its host server is too old to keep its
// events, with the update that puts that right, or that there are none yet. Its columns for the two
// dates are wide enough for one of last year's, which has its year.
interface EventsCardProps extends OpenRow {
  title: string;
  host: DemoHost;
  readings: BusEventReadings;
  first?: number;
}

export function EventsCard({ title, host, readings, first, openId, onToggle }: EventsCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { said, update } = host.listing();
  const listed = readings.listed();
  const arrived = listed.filter(({ id }) => readings.arrivedAt(id) !== undefined).length;
  // When a Refresh is the first to read any, all of them came in with it, and none over others.
  const overOthers = arrived < listed.length ? arrived : 0;
  const events = first === undefined || expanded ? listed : listed.slice(0, first + overOthers);
  const folded = listed.length - events.length;
  const older = folded > 0 ? folded : readings.older();
  const count = readings.count();
  const refreshed = readings.refreshed();
  const missing = readings.problem() === undefined ? undefined : MissingEvents.of(host);

  function handleUpdate() {
    void host.update();
  }

  function handleRefresh() {
    readings.refresh();
  }

  function handleShowOlder() {
    if (folded > 0) setExpanded(true);
    else readings.showOlder();
  }

  if (!host.keepsEvents()) {
    return (
      <CardSection title={title} description={<OutdatedNote unsaid={new EventsUnkept()} version={said?.version} update={update} onUpdate={handleUpdate} />} card={false}>
        {null}
      </CardSection>
    );
  }

  return (
    <CardSection
      title={title}
      action={
        <span className="flex items-center gap-4">
          {count !== undefined && (
            <span className={`flex ${refreshed ? '@max-lg:hidden' : ''}`}>
              <EventCount all={count} onBus={readings.onBus()} />
            </span>
          )}
          <RefreshLine at={missing ? host.lastReadAt() : readings.readAt()} refreshing={readings.isRefreshing()} result={refreshed} onRefresh={handleRefresh} />
        </span>
      }
    >
      {missing && <MonitorRow label={missing.label} detail={missing.detail} />}
      {events.length === 0 && !missing && (
        <p className="px-4 py-2.5 text-control text-pretty text-muted-foreground">
          {count === undefined ? 'Reading the events…' : `No events yet. Send a message in a session on ${host.nameInSentence()}, then press Refresh to see the events that it causes.`}
        </p>
      )}
      {events.length > 0 && (
        <div className="@container">
          <table aria-label="Events" className="w-full border-collapse text-left text-small tabular-nums @2xl:table-fixed @max-2xl:block">
            <colgroup className="@max-2xl:hidden">
              <col />
              <col className="w-25" />
              <col className="w-45" />
              <col className="w-46" />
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

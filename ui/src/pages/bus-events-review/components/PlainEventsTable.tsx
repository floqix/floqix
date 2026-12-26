import { useState } from 'react';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { FigureFormat } from '@/lib/figureFormat';
import type { BusItem, DemoBus } from '../lib/demoBus';
import { EventSubject } from '../lib/eventSubject';
import { EventTime } from '../lib/eventTime';
import { EventWords } from '../lib/eventWords';
import { EventIcon } from './EventIcon';
import { EventTitle } from './EventTitle';
import { OlderEvents } from './OlderEvents';

// How many events it shows at first, and how many more each time you ask.
const STEP = 100;

// Every event in the page's own table, as it is (MonitorTable), the newest first: what happened,
// with the event's type under it, what it's about, with its host under that once there's more than
// the local machine, and when it happened, with the day under that when it wasn't today. The first
// two share the room the time leaves, as a session's title may be long. Nothing in it opens, so an
// event whose type the app doesn't know has its details in place of its type. A while in which a
// host was offline has a row too, as what was published there meanwhile is missing.
interface PlainEventsTableProps {
  bus: DemoBus;
}

export function PlainEventsTable({ bus }: PlainEventsTableProps) {
  const items = bus.items().toReversed();
  // The ID of the oldest event that shows, so new ones don't push it out.
  const [oldestId, setOldestId] = useState(items.at(STEP - 1)?.id ?? 0);
  const rows = items.filter((item) => item.id >= oldestId);

  const columns: MonitorColumn<BusItem>[] = [
    { header: 'Event', cell: (item) => <EventCell item={item} /> },
    { header: 'Subject', cell: (item) => <SubjectCell bus={bus} item={item} /> },
    { header: 'Time', width: 80, cell: (item) => <TimeCell at={item.is === 'outage' ? item.to : item.occurredAt} /> },
  ];

  function handleShowMore() {
    setOldestId(items.at(rows.length + STEP - 1)?.id ?? 0);
  }

  return (
    <>
      <MonitorTable
        label="Events on the event bus"
        columns={columns}
        rows={rows}
        rowKey={(item) => String(item.id)}
        empty="No events yet. Send a message in any session, and what its host publishes shows here."
      />
      <OlderEvents bus={bus} more={items.length - rows.length} step={STEP} onShowMore={handleShowMore} />
    </>
  );
}

// What happened (item), after its icon.
interface EventCellProps {
  item: BusItem;
}

function EventCell({ item }: EventCellProps) {
  if (item.is === 'outage') {
    return (
      <span className="block pl-5.5">
        Offline for {FigureFormat.seconds((item.to - item.from) / 1_000)}
        <span className="block text-muted-foreground">What was published then isn't here</span>
      </span>
    );
  }
  return (
    <span className="relative flex items-start gap-2">
      <span className="flex h-4 items-center">
        <EventIcon event={item} />
      </span>
      <span className="min-w-0">
        <EventTitle event={item} />
        <span aria-hidden={EventWords.knows(item)} className="block text-muted-foreground">
          {EventWords.knows(item) ? EventWords.type(item.type) : EventWords.details(item)}
        </span>
      </span>
    </span>
  );
}

// What it's about, and its host.
interface SubjectCellProps {
  bus: DemoBus;
  item: BusItem;
}

function SubjectCell({ bus, item }: SubjectCellProps) {
  const host = bus.hostOf(item.hostId)?.name;
  if (item.is === 'outage') return host;
  return (
    <>
      {EventSubject.nameOf(item) ?? <span className="text-muted-foreground">–</span>}
      {bus.hosts.length > 1 && <span className="block text-muted-foreground">{host}</span>}
    </>
  );
}

// When it happened (at, a Date.now() time).
interface TimeCellProps {
  at: number;
}

function TimeCell({ at }: TimeCellProps) {
  const day = EventTime.otherDay(at);
  return (
    <>
      {EventTime.toSecond(at)}
      {day && <span className="block text-muted-foreground">{day}</span>}
    </>
  );
}

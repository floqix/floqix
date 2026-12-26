import type { DemoBus } from '../lib/demoBus';
import { TablePlace } from '../lib/tablePlace';
import { DemoFrame } from './demo-frame/DemoFrame';
import { EventsTable } from './events-table/EventsTable';
import { MetadataLine } from './MetadataLine';
import { PerformancePage } from './PerformancePage';

const NONE_OPEN: ReadonlySet<number> = new Set();

// Option A: each event's metadata in its row, always in sight, with nothing to open.
export function InRowDemo() {
  return <DemoFrame hint="There's nothing to click, as each row has all there is of its event.">{(bus) => <InRowPage bus={bus} />}</DemoFrame>;
}

interface InRowPageProps {
  bus: DemoBus;
}

function InRowPage({ bus }: InRowPageProps) {
  const place = TablePlace.useTablePlace(bus.events(), NONE_OPEN);

  return (
    <PerformancePage line="Every event that the event bus has received, the newest first. Any still on the bus are at the top." scrollerRef={place.ref} onScroll={place.scrolled}>
      <EventsTable bus={bus} under={(event) => <MetadataLine metadata={event.metadata} />} />
    </PerformancePage>
  );
}

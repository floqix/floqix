import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import type { DemoBus } from '../lib/demoBus';
import { TablePlace } from '../lib/tablePlace';
import { DemoFrame } from './demo-frame/DemoFrame';
import { EventCount } from './EventCount';
import { HostNotices } from './HostNotices';
import { PerformancePage } from './PerformancePage';
import { PlainEventsTable } from './PlainEventsTable';

// Option A: every event in the page's own table, the newest first, with nothing to click but Clear.
export function TableDemo() {
  return (
    <DemoFrame hint="Send a message, and watch the top of the table. Nothing in it opens, as each row has all that it shows.">
      {(bus) => <TablePage bus={bus} />}
    </DemoFrame>
  );
}

// The page of option A. New events push down the rows at the table's top, but once you've
// scrolled down it, what you read stays where it is.
interface TablePageProps {
  bus: DemoBus;
}

function TablePage({ bus }: TablePageProps) {
  const place = TablePlace.useTablePlace(bus.latestId());

  return (
    <PerformancePage
      bus={bus}
      line="every event published on the event bus, the newest first. Clear, use the app, then come back to see what was published."
      steady
      scrollerRef={place.ref}
      onScroll={place.scrolled}
    >
      <MonitorSection title="Event bus" action={<EventCount bus={bus} />}>
        <HostNotices bus={bus} />
        <PlainEventsTable bus={bus} />
      </MonitorSection>
    </PerformancePage>
  );
}

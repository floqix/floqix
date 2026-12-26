import { useState } from 'react';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import type { DemoBus } from '../../lib/demoBus';
import { DemoClock } from '../../lib/demoClock';
import { TablePlace } from '../../lib/tablePlace';
import { DemoFrame } from '../demo-frame/DemoFrame';
import { EventCount } from '../EventCount';
import { HostNotices } from '../HostNotices';
import { PerformancePage } from '../PerformancePage';
import { PlainEventsTable } from '../PlainEventsTable';
import { RangePicker } from './components/RangePicker';
import { Timeline } from './components/Timeline';
import { TimelineLanes } from './lib/timelineLanes';

// How far back the timeline goes: a quarter of an hour, an hour, or since the app has kept events.
export type TimelineRange = '15min' | '1h' | 'all';

const MINUTE = 60_000;

// Option D: a timeline of what each session was doing, over option A's table of every event.
export function TimelineDemo() {
  return (
    <DemoFrame hint="Pick a bar, or press Tab to get to the timeline and move with the arrow keys. Send two or three messages to see sessions run at the same time.">
      {(bus) => <TimelinePage bus={bus} />}
    </DemoFrame>
  );
}

// The page of option D: the timeline, with how far back it goes, and every event in the page's own
// table under it.
interface TimelinePageProps {
  bus: DemoBus;
}

function TimelinePage({ bus }: TimelinePageProps) {
  const [range, setRange] = useState<TimelineRange>('1h');
  const [pickedId, setPickedId] = useState<number | null>(null);
  const place = TablePlace.useTablePlace(bus.latestId());
  const end = DemoClock.useNow(bus.latestId());
  const starts: Record<TimelineRange, number> = { '15min': end - 15 * MINUTE, '1h': end - 60 * MINUTE, all: Math.min(bus.since(), end - MINUTE) };
  const start = starts[range];

  function handleRangeChange(next: TimelineRange) {
    setRange(next);
  }

  function handlePick(id: number) {
    setPickedId(id);
  }

  function handleClear() {
    setPickedId(null);
  }

  return (
    <PerformancePage
      bus={bus}
      line="what each session was doing, and every event published on the event bus. Clear, use the app, then come back to see what was published."
      steady
      scrollerRef={place.ref}
      onScroll={place.scrolled}
      onClear={handleClear}
    >
      <MonitorSection title="Sessions" action={<RangePicker range={range} onChange={handleRangeChange} />}>
        <Timeline lanes={TimelineLanes.of(bus, start, end)} start={start} end={end} pickedId={pickedId} onPick={handlePick} />
      </MonitorSection>
      <MonitorSection title="Event bus" action={<EventCount bus={bus} />}>
        <HostNotices bus={bus} />
        <PlainEventsTable bus={bus} />
      </MonitorSection>
    </PerformancePage>
  );
}

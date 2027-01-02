import { useCallback, useState, type ReactNode } from 'react';
import { EventPanel } from '@/components/performance-monitor/components/event-panel/EventPanel';
import type { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import { TablePlace } from '@/components/performance-monitor/lib/table-place/tablePlace';
import type { OpenRow } from '../lib/interfaces/OpenRow';
import { DemoPage } from './DemoPage';

// A demo's page with a table of a host's events on it (readings), whose row you click opens the
// event's metadata in the panel beside the page, until you click it again or close the panel, as on
// the Performance page (see PerformanceMonitor). The rows that you read stay where they are as others
// come in over them, or as the panel narrows the page (see TablePlace). children draws the page, given
// which row is open and what a click on one calls. While the page shows something else in the table's
// place, such as another tab (showsEvents), no panel does.
interface EventTablePageProps {
  name: string;
  bar: ReactNode;
  readings: BusEventReadings;
  showsEvents?: boolean;
  children: (row: OpenRow) => ReactNode;
}

export function EventTablePage({ name, bar, readings, showsEvents = true, children }: EventTablePageProps) {
  const [openId, setOpenId] = useState<string>();
  const openEvent = showsEvents ? readings.find(openId) : undefined;
  const place = TablePlace.useTablePlace(readings.listed(), openId);

  function handleScroll() {
    if (showsEvents) place.scrolled();
  }

  const handleToggle = useCallback(
    (id: string, row: Element) => {
      place.hold(row);
      setOpenId((current) => (current === id ? undefined : id));
    },
    [place],
  );

  function handleClosePanel() {
    place.hold();
    setOpenId(undefined);
  }

  return (
    <DemoPage
      name={name}
      bar={bar}
      panel={openEvent && ((covering) => <EventPanel event={openEvent} covering={covering} onClose={handleClosePanel} />)}
      scrollerRef={place.ref}
      onScroll={handleScroll}
    >
      {children({ openId, onToggle: handleToggle })}
    </DemoPage>
  );
}
